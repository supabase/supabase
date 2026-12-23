import { render, screen } from '@testing-library/react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { ServiceVersionsSection } from './ServiceVersionsSection'

const {
  mockUseFeatures,
  mockUseIsOrioleDb,
  mockUseProject,
  mockUseReadReplicas,
  mockUseServiceVersions,
  mockUseUpgradeEligibility,
  mockIsAwsK8sCloudProvider,
} = vi.hoisted(() => ({
  mockUseFeatures: vi.fn(),
  mockUseIsOrioleDb: vi.fn(),
  mockUseProject: vi.fn(),
  mockUseReadReplicas: vi.fn(),
  mockUseServiceVersions: vi.fn(),
  mockUseUpgradeEligibility: vi.fn(),
  mockIsAwsK8sCloudProvider: vi.fn(),
}))

vi.mock('common', () => ({
  useParams: () => ({ ref: 'project-ref' }),
}))

vi.mock('ui', () => ({
  Badge: ({ children }: { children: ReactNode }) => <span>{children}</span>,
  Card: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  CardContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Skeleton: () => <div />,
  Input: (props: InputHTMLAttributes<HTMLInputElement>) => <input {...props} />,
  InputGroup: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  InputGroupAddon: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  InputGroupInput: (props: InputHTMLAttributes<HTMLInputElement>) => <input {...props} />,
  Tooltip: ({ children }: { children: ReactNode }) => <>{children}</>,
  TooltipContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  TooltipTrigger: ({ children }: { children: ReactNode }) => <>{children}</>,
}))

vi.mock('ui-patterns/Admonition', () => ({
  Admonition: ({
    title,
    description,
    children,
  }: {
    title?: ReactNode
    description?: ReactNode
    children?: ReactNode
  }) => (
    <div>
      <div>{title}</div>
      <div>{description}</div>
      {children}
    </div>
  ),
}))

vi.mock('ui-patterns/form/FormItemLayout/FormItemLayout', () => ({
  FormItemLayout: ({
    label,
    description,
    children,
  }: {
    label: ReactNode
    description?: ReactNode
    children: ReactNode
  }) => (
    <label>
      {label}
      {children}
      {description && <div>{description}</div>}
    </label>
  ),
}))

vi.mock('ui-patterns/PageSection', () => ({
  PageSection: ({ children, id }: { children: ReactNode; id?: string }) => (
    <section id={id}>{children}</section>
  ),
  PageSectionContent: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  PageSectionDescription: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  PageSectionMeta: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  PageSectionSummary: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  PageSectionTitle: ({ children }: { children: ReactNode }) => <h2>{children}</h2>,
}))

vi.mock('../Infrastructure/UpgradeWarnings', () => ({
  ReadReplicasWarning: ({ latestPgVersion }: { latestPgVersion?: string }) => (
    <div>Read replicas block upgrade to {latestPgVersion}</div>
  ),
  ValidationErrorsWarning: ({ validationErrors }: { validationErrors?: string[] }) => (
    <div>Validation errors: {validationErrors?.join(', ')}</div>
  ),
}))

vi.mock('./ProjectUpgradeAlert', () => ({
  ProjectUpgradeAlert: () => <div>Project upgrade available</div>,
}))

vi.mock('@/components/ui/AlertError', () => ({
  AlertError: ({ subject }: { subject: string }) => <div>{subject}</div>,
}))

vi.mock('@/components/ui/InlineLink', () => ({
  InlineLink: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}))

vi.mock('@/data/config/project-upgrade-eligibility-query', () => ({
  useProjectUpgradeEligibilityQuery: mockUseUpgradeEligibility,
}))

vi.mock('@/data/projects/project-service-versions', () => ({
  useProjectServiceVersionsQuery: mockUseServiceVersions,
}))

vi.mock('@/data/read-replicas/replicas-query', () => ({
  useReadReplicasQuery: mockUseReadReplicas,
}))

vi.mock('@/hooks/misc/useIsFeatureEnabled', () => ({
  useIsFeatureEnabled: mockUseFeatures,
}))

vi.mock('@/hooks/misc/useSelectedProject', () => ({
  useIsOrioleDb: mockUseIsOrioleDb,
  useSelectedProjectQuery: mockUseProject,
  useIsAwsK8sCloudProvider: mockIsAwsK8sCloudProvider,
}))

const LATEST_VERSION_HINT = 'This project is already on the latest version of Postgres'

const latestVersionEligibility = {
  data: {
    current_app_version: 'supabase-postgres-17.4.1.060',
    latest_app_version: 'supabase-postgres-17.4.1.060',
    eligible: false,
    validation_errors: [],
    warnings: [],
  },
  error: undefined,
  isPending: false,
  isError: false,
  isSuccess: true,
}

describe('ServiceVersionsSection', () => {
  beforeEach(() => {
    mockUseFeatures.mockReturnValue({
      projectAuthAll: true,
      projectSettingsDatabaseUpgrades: true,
    })
    mockUseIsOrioleDb.mockReturnValue(false)
    mockUseProject.mockReturnValue({ data: { status: 'ACTIVE_HEALTHY' } })
    mockIsAwsK8sCloudProvider.mockReturnValue(false)
    mockUseReadReplicas.mockReturnValue({
      data: [{ identifier: 'project-ref' }],
      isSuccess: true,
      isFetching: false,
    })
    mockUseUpgradeEligibility.mockReturnValue({
      data: {
        current_app_version: 'supabase-postgres-15.8.1.060',
        current_app_version_release_channel: 'ga',
        latest_app_version: 'supabase-postgres-17.4.1.060',
        eligible: true,
        target_upgrade_versions: [
          {
            postgres_version: '17',
            release_channel: 'ga',
            app_version: 'supabase-postgres-17.4.1.060',
          },
        ],
        validation_errors: [],
        warnings: [],
      },
      error: undefined,
      isPending: false,
      isError: false,
      isSuccess: true,
    })
    mockUseServiceVersions.mockReturnValue({
      data: {
        gotrue: '2.180.0',
        postgrest: '12.2.8',
        'supabase-postgres': '15.8.1.060',
      },
      error: undefined,
      isPending: false,
      isError: false,
      isSuccess: true,
    })
  })

  it('preserves the paused-project state without showing stale version values', () => {
    mockUseProject.mockReturnValue({ data: { status: 'INACTIVE' } })

    const { container } = render(<ServiceVersionsSection projectRef="project-ref" />)

    expect(
      screen.getByText('Service versions cannot be retrieved while project is paused')
    ).toBeInTheDocument()
    expect(screen.queryByDisplayValue('12.2.8')).not.toBeInTheDocument()
    expect(container.querySelector('#service-versions')).toBeInTheDocument()
  })

  it('renders Auth, PostgREST, and Postgres versions with release metadata', () => {
    mockUseIsOrioleDb.mockReturnValue(true)
    mockUseUpgradeEligibility.mockReturnValue({
      data: {
        current_app_version: 'supabase-postgres-17.4.1.060-orioledb',
        current_app_version_release_channel: 'beta',
        latest_app_version: 'supabase-postgres-17.4.1.060-orioledb',
        eligible: false,
        validation_errors: [],
        warnings: [],
      },
      error: undefined,
      isPending: false,
      isError: false,
      isSuccess: true,
    })

    render(<ServiceVersionsSection projectRef="project-ref" />)

    expect(screen.getByDisplayValue('2.180.0')).toBeInTheDocument()
    expect(screen.getByDisplayValue('12.2.8')).toBeInTheDocument()
    expect(screen.getByDisplayValue('17.4.1.060')).toBeInTheDocument()
    expect(screen.getAllByText('beta').length).toBeGreaterThan(0)
    expect(screen.getAllByText('OrioleDB').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Latest').length).toBeGreaterThan(0)
  })

  it('offers upgrade guidance when a newer image has no reported blockers or dashboard action', () => {
    mockUseUpgradeEligibility.mockReturnValue({
      ...latestVersionEligibility,
      data: {
        ...latestVersionEligibility.data,
        latest_app_version: 'supabase-postgres-17.12.0.012',
      },
    })
    render(<ServiceVersionsSection projectRef="project-ref" />)
    expect(screen.getByRole('heading', { name: 'Available' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Installed' })).toBeInTheDocument()
    expect(screen.getByText('A newer version of Postgres is available')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Read upgrade guide' })).toHaveAttribute(
      'href',
      expect.stringContaining('/guides/platform/upgrading')
    )
    expect(screen.queryByText('Project upgrade available')).not.toBeInTheDocument()
  })

  it('labels blockers even when the reported versions match', () => {
    mockUseUpgradeEligibility.mockReturnValue({
      ...latestVersionEligibility,
      data: { ...latestVersionEligibility.data, validation_errors: ['Remove read replicas'] },
    })
    render(<ServiceVersionsSection projectRef="project-ref" />)
    expect(screen.getByText('Validation errors: Remove read replicas')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Available' })).toBeInTheDocument()
  })

  it('shows the read-replica upgrade block instead of the upgrade action', () => {
    mockUseReadReplicas.mockReturnValue({
      data: [{ identifier: 'project-ref' }, { identifier: 'replica-1' }],
      isSuccess: true,
      isFetching: false,
    })

    render(<ServiceVersionsSection projectRef="project-ref" />)

    expect(screen.getByText('Read replicas block upgrade to 17.4.1.060')).toBeInTheDocument()
    expect(screen.queryByText('Project upgrade available')).not.toBeInTheDocument()
    expect(screen.queryByText(LATEST_VERSION_HINT, { exact: false })).not.toBeInTheDocument()
  })

  it('shows blockers without preparation warnings for an ineligible project', () => {
    mockUseUpgradeEligibility.mockReturnValue({
      data: {
        current_app_version: 'supabase-postgres-15.8.1.060',
        latest_app_version: 'supabase-postgres-17.4.1.060',
        eligible: false,
        validation_errors: ['Remove read replicas'],
        warnings: ['Review extension compatibility'],
      },
      error: undefined,
      isPending: false,
      isError: false,
      isSuccess: true,
    })

    render(<ServiceVersionsSection projectRef="project-ref" />)

    expect(screen.getByText('Validation errors: Remove read replicas')).toBeInTheDocument()
    expect(
      screen.queryByText('Validation warnings: Review extension compatibility')
    ).not.toBeInTheDocument()
    expect(screen.queryByText('Project upgrade available')).not.toBeInTheDocument()
    expect(screen.queryByText(LATEST_VERSION_HINT, { exact: false })).not.toBeInTheDocument()
  })

  it.each([false, true])(
    'shows one installed loading state with Auth enabled: %s',
    (authEnabled) => {
      mockUseFeatures.mockReturnValue({
        projectAuthAll: authEnabled,
        projectSettingsDatabaseUpgrades: true,
      })
      mockUseServiceVersions.mockReturnValue({ isPending: true, isSuccess: false })
      mockUseUpgradeEligibility.mockReturnValue({ isPending: true, isSuccess: false })

      render(<ServiceVersionsSection projectRef="project-ref" />)

      expect(screen.getAllByRole('status', { name: 'Loading service versions' })).toHaveLength(1)
      expect(screen.getByText('PostgREST version')).toBeInTheDocument()
      expect(screen.getByText('Postgres version')).toBeInTheDocument()
      expect(!!screen.queryByText('Auth version')).toBe(authEnabled)
    }
  )

  it('preserves eligibility and service-version loading and error states', () => {
    mockUseUpgradeEligibility
      .mockReturnValueOnce({
        data: undefined,
        error: undefined,
        isPending: true,
        isError: false,
        isSuccess: false,
      })
      .mockReturnValueOnce({
        data: undefined,
        error: new Error('eligibility failed'),
        isPending: false,
        isError: true,
        isSuccess: false,
      })

    const { rerender } = render(<ServiceVersionsSection projectRef="project-ref" />)
    expect(screen.getByDisplayValue('12.2.8')).toBeInTheDocument()
    expect(
      screen.queryByRole('status', { name: 'Loading service versions' })
    ).not.toBeInTheDocument()

    rerender(<ServiceVersionsSection projectRef="project-ref" />)
    expect(screen.getByText('Failed to check for Postgres upgrades')).toBeInTheDocument()
    expect(screen.getByDisplayValue('12.2.8')).toBeInTheDocument()
    expect(screen.queryByText('Latest')).not.toBeInTheDocument()

    mockUseUpgradeEligibility.mockReturnValue({
      data: {
        current_app_version: 'supabase-postgres-15.8.1.060',
        latest_app_version: 'supabase-postgres-17.4.1.060',
        eligible: true,
        validation_errors: [],
      },
      error: undefined,
      isPending: false,
      isError: false,
      isSuccess: true,
    })
    mockUseServiceVersions.mockReturnValue({
      data: undefined,
      error: new Error('versions failed'),
      isPending: false,
      isError: true,
      isSuccess: false,
    })

    rerender(<ServiceVersionsSection projectRef="project-ref" />)
    expect(screen.getByText('Failed to retrieve versions')).toBeInTheDocument()
  })

  it('shows the latest-version description with a docs link when on the latest version', () => {
    mockUseUpgradeEligibility.mockReturnValue(latestVersionEligibility)

    render(<ServiceVersionsSection projectRef="project-ref" />)

    expect(screen.queryByRole('heading', { name: 'Available' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Installed' })).toBeInTheDocument()
    expect(screen.getByText(LATEST_VERSION_HINT, { exact: false })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Learn more' })).toHaveAttribute(
      'href',
      expect.stringContaining('/guides/platform/upgrading')
    )
  })

  it('hides the latest-version description when database upgrades are disabled', () => {
    mockUseFeatures.mockReturnValue({
      projectAuthAll: true,
      projectSettingsDatabaseUpgrades: false,
    })
    mockUseUpgradeEligibility.mockReturnValue(latestVersionEligibility)

    render(<ServiceVersionsSection projectRef="project-ref" />)

    expect(screen.queryByText(LATEST_VERSION_HINT, { exact: false })).not.toBeInTheDocument()
  })

  it.each([
    ['an eligible upgrade', { eligible: true }],
    ['a validation error', { validation_errors: ['Remove read replicas'] }],
    ['a warning', { warnings: ['Review extension compatibility'] }],
  ])('hides the latest-version description when eligibility reports %s', (_, overrides) => {
    mockUseUpgradeEligibility.mockReturnValue({
      ...latestVersionEligibility,
      data: { ...latestVersionEligibility.data, ...overrides },
    })

    render(<ServiceVersionsSection projectRef="project-ref" />)

    expect(screen.queryByText(LATEST_VERSION_HINT, { exact: false })).not.toBeInTheDocument()
  })

  it('shows Latest for K8s projects without offering an upgrade', () => {
    mockIsAwsK8sCloudProvider.mockReturnValue(true)
    mockUseUpgradeEligibility.mockReturnValue(latestVersionEligibility)

    render(<ServiceVersionsSection projectRef="project-ref" />)

    expect(screen.getByText('Latest')).toBeInTheDocument()
    expect(screen.queryByText('Project upgrade available')).not.toBeInTheDocument()
    expect(screen.queryByText(LATEST_VERSION_HINT, { exact: false })).not.toBeInTheDocument()
  })
})
