import { Link } from '@tanstack/react-router'
import { Button } from 'ui'
import { Admonition } from 'ui-patterns/Admonition'
import { PageSection } from 'ui-patterns/PageSection'

import { SimpleConfigurationDetails } from './SimpleConfigurationDetails'
import { WrapperMeta } from '@/components/interfaces/Integrations/Wrappers/Wrappers.types'
import { getServiceVersionsPath } from '@/components/interfaces/Settings/General/ServiceVersions/ServiceVersions.utils'
import { ApiKeysAccessNote } from '@/components/ui/ApiKeysAccessNote'
import { InlineLink } from '@/components/ui/InlineLink'
import { DatabaseExtension } from '@/data/database-extensions/database-extensions-query'
import { useIcebergWrapperCreateMutation } from '@/data/storage/iceberg-wrapper-create-mutation'
import { DOCS_URL } from '@/lib/constants'
import { splitInternalUrl } from '@/lib/internal-url'
import { isLessThan } from '@/lib/semver'

export const ExtensionNotInstalled = ({
  bucketName,
  projectRef,
  wrapperMeta,
  wrappersExtension,
}: {
  bucketName?: string
  projectRef: string
  wrapperMeta: WrapperMeta
  wrappersExtension: DatabaseExtension
}) => {
  const databaseNeedsUpgrading = isLessThan(
    wrappersExtension?.default_version ?? '',
    wrapperMeta?.minimumExtensionVersion ?? ''
  )

  return (
    <>
      <PageSection>
        <Admonition type="warning" title="Missing required extension">
          <p>
            The Wrappers extension is required in order to query analytics tables.{' '}
            {databaseNeedsUpgrading && (
              <span>Please first upgrade your database and then install the extension.</span>
            )}{' '}
            <InlineLink
              href={`${DOCS_URL}/guides/database/extensions/wrappers/iceberg`}
              target="_blank"
              rel="noreferrer"
              className="text-foreground-lighter hover:text-foreground transition-colors"
            >
              Learn more
            </InlineLink>
          </p>
          <Button asChild className="mt-2" onClick={() => {}}>
            <Link
              {...splitInternalUrl(
                databaseNeedsUpgrading
                  ? getServiceVersionsPath(projectRef)
                  : `/project/${projectRef}/database/extensions?filter=wrappers`
              )}
            >
              {databaseNeedsUpgrading ? 'Upgrade database' : 'Install extension'}
            </Link>
          </Button>
        </Admonition>
      </PageSection>
      <SimpleConfigurationDetails bucketName={bucketName} />
    </>
  )
}

export const ExtensionNeedsUpgrade = ({
  bucketName,
  projectRef,
  wrapperMeta,
  wrappersExtension,
}: {
  bucketName?: string
  projectRef: string
  wrapperMeta: WrapperMeta
  wrappersExtension: DatabaseExtension
}) => {
  // [Joshen] Default version is what's on the DB, so if the installed version is already the default version
  // but still doesnt meet the minimum extension version, then DB upgrade is required
  const databaseNeedsUpgrading =
    wrappersExtension?.installed_version === wrappersExtension?.default_version

  return (
    <>
      <PageSection>
        <Admonition type="warning" title="Outdated extension version">
          <p>
            The {wrapperMeta.label} wrapper requires a minimum extension version of{' '}
            {wrapperMeta.minimumExtensionVersion}. You have version{' '}
            {wrappersExtension?.installed_version} installed. Please{' '}
            {databaseNeedsUpgrading && <span>{'first upgrade your database, and then '}</span>}
            <span>update the extension by disabling and enabling the Wrappers extension.</span>
          </p>
          <p>
            Before reinstalling the wrapper extension, you must first remove all existing wrappers.
            Afterward, you can recreate the wrappers.
          </p>
          <Button asChild>
            <Link
              {...splitInternalUrl(
                databaseNeedsUpgrading
                  ? getServiceVersionsPath(projectRef)
                  : `/project/${projectRef}/database/extensions?filter=wrappers`
              )}
            >
              {databaseNeedsUpgrading ? 'Upgrade database' : 'Extensions'}
            </Link>
          </Button>
        </Admonition>
      </PageSection>
      <SimpleConfigurationDetails bucketName={bucketName} />
    </>
  )
}

export const WrapperMissing = ({ bucketName }: { bucketName?: string }) => {
  const {
    mutateAsync: createIcebergWrapper,
    isPending: isCreatingIcebergWrapper,
    apiKeysGrant,
    apiKeyState,
    isApiKeyReady,
  } = useIcebergWrapperCreateMutation()

  const onSetupWrapper = async () => {
    if (!bucketName) return console.error('Bucket name is required')
    if (!isApiKeyReady) return
    await createIcebergWrapper({ bucketName })
  }

  return (
    <>
      <PageSection>
        <Admonition type="warning" title="Missing integration">
          <p>The Iceberg Wrapper integration is required in order to query analytics tables.</p>
          <Button
            loading={
              isCreatingIcebergWrapper ||
              (apiKeysGrant.status === 'granted' && apiKeyState === 'loading')
            }
            disabled={!isApiKeyReady}
            onClick={onSetupWrapper}
          >
            Install wrapper
          </Button>
          <ApiKeysAccessNote
            className="mt-2"
            grant={apiKeysGrant}
            keyState={apiKeyState}
            fallback="They're needed to set up the Iceberg Wrapper."
          />
        </Admonition>
      </PageSection>
      <SimpleConfigurationDetails bucketName={bucketName} />
    </>
  )
}
