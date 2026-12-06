import { headers } from 'next/headers'
import { notFound } from 'next/navigation'

import { REFERENCES } from '~/content/navigation.references'
import { ApiReferencePage } from '~/features/docs/Reference.apiPage'
import { CliReferencePage } from '~/features/docs/Reference.cliPage'
import { ClientSdkReferencePage } from '~/features/docs/Reference.sdkPage'
import { SelfHostingReferencePage } from '~/features/docs/Reference.selfHostingPage'
import {
  generateReferenceMetadata,
  generateReferenceStaticParams,
  parseReferencePath,
  notFoundForNonexistentReferenceSection,
} from '~/features/docs/Reference.utils'

export const dynamicParams = false

export default async function ReferencePage(props: { params: Promise<{ slug: Array<string> }> }) {
  const params = await props.params

  const originalPath = (await headers()).get('x-reference-original-path')
  const slug = originalPath
    ? (originalPath.split('/reference/')[1]?.split('/').filter(Boolean) ?? params.slug)
    : params.slug

  if (!slug[0] || !Object.keys(REFERENCES).includes(slug[0].replaceAll('-', '_'))) {
    notFound()
  }

  const parsedPath = parseReferencePath(slug)
  const isClientSdkReference = parsedPath.__type === 'clientSdk'
  const isCliReference = parsedPath.__type === 'cli'
  const isApiReference = parsedPath.__type === 'api'
  const isSelfHostingReference = parsedPath.__type === 'self-hosting'

  if (isClientSdkReference) {
    const { sdkId, maybeVersion, path } = parsedPath

    const sdkData = REFERENCES[sdkId]
    if (sdkData.enabled === false) {
      notFound()
    }

    const latestVersion = sdkData.versions[0]
    const version = maybeVersion ?? latestVersion

    await notFoundForNonexistentReferenceSection(sdkId, version, path)

    return <ClientSdkReferencePage sdkId={sdkId} libVersion={version} />
  } else if (isCliReference) {
    if (parsedPath.path[0]) {
      const sections = await import('~/features/docs/Reference.generated.singleton').then(
        ({ getFlattenedSections }) => getFlattenedSections('cli', 'latest')
      )
      if (!sections?.some((section) => section.slug === parsedPath.path[0])) notFound()
    }
    return <CliReferencePage />
  } else if (isApiReference) {
    return <ApiReferencePage path={parsedPath.path} />
  } else if (isSelfHostingReference) {
    const reference = REFERENCES[parsedPath.servicePath.replaceAll('-', '_')]
    if (!reference || reference.type !== 'self-hosting') notFound()
    await notFoundForNonexistentReferenceSection(parsedPath.servicePath, 'latest', parsedPath.path)
    return (
      <SelfHostingReferencePage service={parsedPath.service} servicePath={parsedPath.servicePath} />
    )
  } else {
    notFound()
  }
}

export const generateStaticParams = generateReferenceStaticParams
export const generateMetadata = generateReferenceMetadata
