import { Link } from '@tanstack/react-router'
import { ExternalLinkIcon, EyeIcon, EyeOffIcon, LoaderIcon } from 'lucide-react'
import { useState } from 'react'
import { Button, CardContent, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { Input } from 'ui-patterns/DataInputs/Input'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { useVaultSecretDecryptedValueQuery } from '@/data/vault/vault-secret-decrypted-value-query'
import { useProjectRef } from '@/hooks/misc/routeParams'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

export const DecryptedReadOnlyInput = ({
  value,
  secureEntry,
  descriptionText,
  label,
}: {
  value?: string
  secureEntry: boolean
  descriptionText: string
  label: string
}) => {
  const ref = useProjectRef()
  const { data: project } = useSelectedProjectQuery()
  const [showHidden, setShowHidden] = useState(false)

  const { data: decryptedValue, isPending: isDecryptedValueLoading } =
    useVaultSecretDecryptedValueQuery(
      {
        projectRef: project?.ref,
        connectionString: project?.connectionString,
        id: value ?? '',
      },
      { enabled: secureEntry && showHidden }
    )

  const isLoading = isDecryptedValueLoading && showHidden
  const renderedValue = secureEntry
    ? isLoading
      ? 'Fetching value from Vault...'
      : showHidden
        ? decryptedValue
        : value
    : value

  return (
    <CardContent className="py-6 border-b border-panel-border-interior-light">
      <FormItemLayout
        layout="horizontal"
        label={
          <div className="flex items-center gap-x-2">
            <span>{label}</span>
            {secureEntry && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    target="_blank"
                    rel="noreferrer noopener"
                    to="/project/$ref/integrations/$id/$pageId"
                    params={{ ref, id: 'vault', pageId: 'secrets' }}
                    search={{ search: value }}
                  >
                    <ExternalLinkIcon
                      size={14}
                      className="text-foreground-lighter hover:text-foreground transition"
                    />
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="bottom">Open in Vault</TooltipContent>
              </Tooltip>
            )}
          </div>
        }
        description={descriptionText}
        isReactForm={false}
      >
        <Input
          readOnly
          // If the value is secure, allow copying to clipboard if the value is revealed. Otherwise, always allow copying
          copy={!secureEntry || (!isDecryptedValueLoading && showHidden)}
          value={renderedValue}
          type={secureEntry ? (isLoading ? 'text' : showHidden ? 'text' : 'password') : 'text'}
          actions={
            secureEntry ? (
              isLoading ? (
                <div className="flex items-center justify-center">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        disabled
                        focusableWhenDisabled
                        className="w-7"
                        icon={<LoaderIcon className="animate-spin" />}
                        aria-label="Loading value"
                        // Tooltip repeats the label; screen readers would read it twice
                        aria-describedby={undefined}
                      />
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Loading value</TooltipContent>
                  </Tooltip>
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        className="w-7"
                        loading={showHidden && isDecryptedValueLoading}
                        icon={showHidden ? <EyeIcon /> : <EyeOffIcon />}
                        onClick={() => setShowHidden(!showHidden)}
                        aria-label={showHidden ? 'Hide value' : 'Show value'}
                        // Tooltip repeats the label; screen readers would read it twice
                        aria-describedby={undefined}
                      />
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      {showHidden ? 'Hide value' : 'Show value'}
                    </TooltipContent>
                  </Tooltip>
                </div>
              )
            ) : null
          }
        />
      </FormItemLayout>
    </CardContent>
  )
}
