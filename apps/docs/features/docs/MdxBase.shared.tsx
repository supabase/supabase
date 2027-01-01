import { AiPromptsIndex } from '~/app/guides/getting-started/ai-prompts/[slug]/AiPromptsIndex'
import { AiSkillsIndex } from '~/app/guides/getting-started/ai-skills/AiSkillsIndex'
import { AppleSecretGenerator } from '~/components/AppleSecretGenerator'
import AuthProviders from '~/components/AuthProviders'
import { AuthSmsProviderConfig } from '~/components/AuthSmsProviderConfig'
import ButtonCard from '~/components/ButtonCard'
import { ComputeDiskLimitsTable } from '~/components/ComputeDiskLimitsTable'
import { ContentListings } from '~/components/ContentListings'
import { CustomContent } from '~/components/CustomContent'
import { DatabaseAdvisorsIndex } from '~/components/DatabaseAdvisorsIndex'
import { Extensions } from '~/components/Extensions'
import { McpCiConfigBlock } from '~/components/McpCiConfigBlock'
import { Mermaid } from '~/components/Mermaid'
import { MetricsStackCards } from '~/components/MetricsStackCards'
import { NavData } from '~/components/NavData'
import { Price } from '~/components/Price'
import { ProjectConfigVariables } from '~/components/ProjectConfigVariables'
import { QueryParamAnchor } from '~/components/QueryParamAnchor'
import { RealtimeLimitsEstimator } from '~/components/RealtimeLimitsEstimator'
import { RegionsList, SmartRegionsList } from '~/components/RegionsList'
import { SharedData } from '~/components/SharedData'
import { StepHikeCompact } from '~/components/StepHikeCompact'
import { WrapperDashboardIntegration } from '~/components/WrapperDashboardIntegration'
import { CodeSampleDummy, CodeSampleWrapper } from '~/features/directives/CodeSample.client'
import { CodeTabs, NamedCodeBlock } from '~/features/directives/CodeTabs.components'
import { MdxAnchor } from '~/features/docs/MdxAnchor'
import { CodeBlock } from '~/features/ui/CodeBlock/CodeBlock'
import { ShowUntil } from '~/features/ui/ShowUntil'
import { TabPanel, Tabs } from '~/features/ui/Tabs'
import { YouTube } from '~/features/ui/YouTube'
import { ArrowDown, Check, X } from 'lucide-react'
import Link from 'next/link'
import { type ComponentPropsWithoutRef } from 'react'
import { Badge, Button, cn, Heading, Table } from 'ui'
import { Admonition, type AdmonitionProps } from 'ui-patterns/Admonition'
import { GlassPanel } from 'ui-patterns/GlassPanel'
import { Image, type ImageProps } from 'ui-patterns/Image'
import SqlToRest from 'ui-patterns/SqlToRest'

import { GettingStartedStepper } from '../getting-started/GettingStartedStepper'
import { AgentPluginsPanel } from '../ui/AgentPluginsPanel'
import { AgentSetup } from '../ui/AgentSetup'
import { AgentWatchSchedule } from '../ui/AgentWatchSchedule'
import { AiPrompt, type AiPromptProps } from '../ui/AiPrompt'
import { ErrorCodes } from '../ui/ErrorCodes'
import { McpConfigPanel } from '../ui/McpConfigPanel'

// Admonition as it appears in docs pages: sits in MDX prose, so it needs a margin-bottom.
const DocsAdmonition = (props: AdmonitionProps) => {
  return <Admonition {...props} className="mb-8" />
}

/**
 * Route fenced ```mermaid blocks through the Mermaid component; everything else
 * continues through `CodeBlock` for syntax highlighting.
 */
const Pre = (props: any) => {
  const child = Array.isArray(props.children) ? props.children[0] : props.children
  const className: unknown = child?.props?.className
  if (typeof className === 'string' && className.split(' ').includes('language-mermaid')) {
    const code = child.props.children
    if (typeof code === 'string') {
      return <Mermaid chart={code.trim()} />
    }
  }
  return <CodeBlock {...props} />
}

const components = {
  Admonition: DocsAdmonition,
  AgentPluginsPanel,
  AgentSetup,
  AgentWatchSchedule,
  AiPrompt: (props: Omit<AiPromptProps, 'telemetry'>) => (
    <AiPrompt {...props} telemetry={{ source: 'guide' }} />
  ),
  AiPromptsIndex,
  AiSkillsIndex,
  AuthSmsProviderConfig,
  AppleSecretGenerator,
  AuthProviders,
  Badge,
  Button,
  ButtonCard,
  CodeSampleDummy,
  CodeSampleWrapper,
  CodeTabs,
  ComputeDiskLimitsTable,
  CustomContent,
  ContentListings,
  DatabaseAdvisorsIndex,
  ErrorCodes,
  Extensions,
  GettingStartedStepper,
  GlassPanel,
  IconArrowDown: ArrowDown,
  IconCheck: Check,
  IconX: X,
  // an author class replaces the w-full default, so the image keeps the width of its width attribute
  Image: ({ className, ...props }: ImageProps) => (
    <Image zoomable className={cn('image-frame', className ?? 'w-full')} {...props} />
  ),
  Link,
  McpCiConfigBlock,
  McpConfigPanel,
  Mermaid,
  MetricsStackCards,
  NamedCodeBlock,
  NavData,
  ProjectConfigVariables,
  QueryParamAnchor,
  RealtimeLimitsEstimator,
  RegionsList,
  SmartRegionsList,
  SharedData,
  ShowUntil,
  SqlToRest,
  StepHikeCompact,
  Table,
  Tabs,
  TabPanel,
  WrapperDashboardIntegration,
  YouTube,
  a: MdxAnchor,
  h2: (props: ComponentPropsWithoutRef<'h2'>) => (
    <Heading tag="h2" {...props}>
      {props.children}
    </Heading>
  ),
  h3: (props: ComponentPropsWithoutRef<'h3'>) => (
    <Heading tag="h3" {...props}>
      {props.children}
    </Heading>
  ),
  h4: (props: ComponentPropsWithoutRef<'h4'>) => (
    <Heading tag="h4" {...props}>
      {props.children}
    </Heading>
  ),
  // a markdown image opts in to the zoom that the root layout mounts
  img: (props: ComponentPropsWithoutRef<'img'>) => (
    // oxlint-disable-next-line nextjs/no-img-element
    <img alt="" data-zoomable className="image-frame" {...props} />
  ),
  pre: Pre,
  table: (props: ComponentPropsWithoutRef<'table'>) => <Table prose {...props} />,
  /**
   * Force inline code tags to go sync, this prevents Heading anchor resolution fail due to
   * our CodeBlock component being async. We need to find a better solution for more future
   * proof MDX rendering. Definitely improving the anchors utility in the ui/Heading component
   * plus having a more resilient highlighting strategy.
   */
  code: (props: any) => <code {...props}>{props.children}</code>,
  Price,
}

export { components }
