import { join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isStringLiteralLikeNode } from 'typescript/ast'
import { createFileSystem } from 'typescript/fs'
import { API, ModuleKind, ModuleResolutionKind } from 'typescript/sync'
import { expect, it } from 'vitest'

import { items } from '../public/r/registry.json'
import { readRegistryItem } from './process-registry'
import { getInstalledPath, resolveRegistryItem } from './registry-resolution'

const registryAlias = /^@\/registry\/default\/(?:blocks|clients|platform)\/[^/]+\//

it('resolves local TypeScript imports using only the files each registry item ships', () => {
  const dir = fileURLToPath(new URL('../public/r/', import.meta.url))
  const registry = new Map(
    items.map(({ name }) => [name, readRegistryItem(join(dir, name + '.json'))])
  )
  const compilerOptions = {
    module: ModuleKind.ESNext,
    moduleResolution: ModuleResolutionKind.Bundler,
    noLib: true,
    types: [],
  }
  const missing: string[] = []
  let checked = 0
  using api = new API({ useCaseSensitiveFileNames: true })

  for (const name of registry.keys()) {
    const item = resolveRegistryItem((key) => registry.get(key), name)
    const paths: Record<string, string[]> = {}
    const aliasSources = new Set<string>()
    const files = item.files.map((file) => {
      if (file.content == null) throw new Error(`Missing content for ${file.path}`)
      const path = '/' + getInstalledPath(file)
      // The installer maps each block, bundled client and platform prefix to the app root.
      const prefix = ('@/' + file.path).match(registryAlias)?.[0]
      if (prefix) {
        paths[prefix + '*'] = ['/*']
        aliasSources.add(path)
      }
      return [path, file.content] as const
    })
    const rootFiles = files.map(([path]) => path).filter((path) => /\.tsx?$/.test(path))
    if (!rootFiles.length) continue

    // A file in the checkout or a different block must not satisfy a missing import.
    using snapshot = api.createSnapshot({
      fileSystem: createFileSystem(files),
      createPrograms: [{ rootFiles, compilerOptions: { ...compilerOptions, paths } }],
    })
    const [program] = snapshot.operation.createdPrograms
    for (const path of rootFiles) {
      const source = program.getSourceFile(path)
      if (!source) throw new Error(`${name}: could not load ${path}`)
      for (const specifier of source.imports.filter(isStringLiteralLikeNode)) {
        const request = specifier.text
        const relative = request.startsWith('./') || request.startsWith('../')
        const alias = aliasSources.has(path) && registryAlias.test(request)
        if (!relative && !alias) continue
        // Leave assets and Vue single-file components to their respective loaders.
        const extension = posix.extname(request)
        if (extension && !/^\.[cm]?[jt]sx?$/.test(extension)) continue
        checked++
        if (!program.getResolvedModuleFromModuleSpecifier(specifier)) {
          missing.push(`${name}: ${path} imports ${request}`)
        }
      }
    }
  }

  expect(checked).toBeGreaterThan(0)
  expect(missing).toEqual([])
})
