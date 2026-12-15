import { UseFormReturn } from 'react-hook-form'
import {
  FormControl,
  FormField,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  useWatch,
} from 'ui'
import { FormItemLayout } from 'ui-patterns/form/FormItemLayout/FormItemLayout'

import { CreateProjectForm } from './ProjectCreation.schema'
import { isProductionEnvironment } from './ProjectCreation.utils'
import { useCustomContent } from '@/hooks/custom-content/useCustomContent'
import { PROVIDERS } from '@/lib/constants'

const HA_SUPPORTED_PROVIDERS = ['AWS_K8S']
const CLOUD_PROVIDERS = Object.values(PROVIDERS)

interface CloudProviderSelectorProps {
  form: UseFormReturn<CreateProjectForm>
}

export const CloudProviderSelector = ({ form }: CloudProviderSelectorProps) => {
  const { infraCloudProviders: validCloudProviders } = useCustomContent(['infra:cloud_providers'])
  const highAvailability = useWatch({ control: form.control, name: 'highAvailability' })
  const isProduction = isProductionEnvironment()

  return (
    <FormField
      control={form.control}
      name="cloudProvider"
      // Whether OrioleDB is allowed depends on the cloud provider, so re-validate it on change
      rules={{ deps: ['useOrioleDb'] }}
      render={({ field }) => (
        <FormItemLayout
          label="Cloud provider"
          layout="horizontal"
          description={
            highAvailability ? (
              <p className="text-warning">High availability is only supported on AWS (Revamped)</p>
            ) : (
              'Select which cloud provider to spin up project from'
            )
          }
        >
          <Select
            onValueChange={(value) => {
              // The underlying select can emit an empty value when a configured Nimbus
              // default is absent from the production options.
              if (value) field.onChange(value)
            }}
            defaultValue={field.value}
            value={field.value}
          >
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="Select a cloud provider">
                  {CLOUD_PROVIDERS.find((provider) => provider.id === field.value)?.name}
                </SelectValue>
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectGroup>
                {CLOUD_PROVIDERS.filter(
                  (provider) => validCloudProviders?.includes(provider.id) ?? true
                )
                  .filter((provider) => !isProduction || provider.id !== 'AWS_NIMBUS')
                  .map((providerObj) => {
                    const label = providerObj['name']
                    const value = providerObj['id']
                    const isDisabled = highAvailability && !HA_SUPPORTED_PROVIDERS.includes(value)
                    return (
                      <SelectItem key={value} value={value} disabled={isDisabled}>
                        {label}
                      </SelectItem>
                    )
                  })}
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormItemLayout>
      )}
    />
  )
}
