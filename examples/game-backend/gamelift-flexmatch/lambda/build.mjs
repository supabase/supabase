import { build } from 'esbuild'

await build({
  entryPoints: ['handler.ts'],
  outfile: 'dist/index.mjs',
  bundle: true,
  platform: 'node',
  target: 'node26',
  format: 'esm',
  minify: true,
  // The nodejs26.x runtime ships AWS SDK v3, so don't bundle it: the import is resolved by Lambda
  // at runtime. Locally (npm run debug) it resolves from node_modules.
  external: ['@aws-sdk/*'],
  // Safety net for bundled CommonJS dependencies that call require('node:https') etc. An ESM bundle
  // has no `require`, so esbuild's shim throws "Dynamic require of ... is not supported" at init.
  // (Hit when the AWS SDK was bundled; nothing bundled needs it today, but it costs nothing.)
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
  logLevel: 'info',
})
