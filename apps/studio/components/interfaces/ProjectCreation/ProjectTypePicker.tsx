import { CheckIcon } from 'lucide-react'
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import { RadioGroup } from 'radix-ui'
import { useEffect, useId, useState } from 'react'
import { Badge, Button, cn, Tooltip, TooltipContent, TooltipTrigger } from 'ui'
import { IsoShape } from 'ui-patterns/IsoShape/IsoShape'
import type { IsoShapeName } from 'ui-patterns/IsoShape/IsoShape.shapes'
import { PageContainer } from 'ui-patterns/PageContainer'
import {
  PageHeader,
  PageHeaderDescription,
  PageHeaderMeta,
  PageHeaderSummary,
  PageHeaderTitle,
} from 'ui-patterns/PageHeader'

import { monthlyInstancePrice } from './ProjectCreation.utils'
import { getSparkProjectCost, SPARK_FREE_PROJECTS } from '@/lib/project-types/project-types'

export type NewProjectType = 'spark' | 'standard'

export const NEW_PROJECT_TYPE_LABELS: Record<NewProjectType, string> = {
  spark: 'Spark',
  standard: 'Dedicated',
}

interface ProjectTypeOption {
  id: NewProjectType
  shape: IsoShapeName
  description: string
  details: string[]
}

const OPTIONS: ProjectTypeOption[] = [
  {
    id: 'spark',
    shape: 'Spark',
    description: 'Lightweight Postgres with an instant API',
    details: ['Auth and Storage included', 'Ready in seconds', 'Upgrade to Dedicated any time'],
  },
  {
    id: 'standard',
    shape: 'Database',
    description: 'Every Supabase product on your own instance',
    details: [
      'Edge Functions, Realtime and backups',
      'Choose compute size and region',
      'Direct database connections',
    ],
  },
]

const ACTIVATE_DURATION_S = 0.4

/** Raises the shape's moving parts while its card is hovered or picked, as on the docs cards */
const useShapeActivation = (isActive: boolean) => {
  const activation = useMotionValue(isActive ? 1 : 0)
  const [rendered, setRendered] = useState(activation.get())
  const shouldReduceMotion = useReducedMotion()
  useMotionValueEvent(activation, 'change', setRendered)

  useEffect(() => {
    const controls = animate(activation, isActive ? 1 : 0, {
      duration: shouldReduceMotion ? 0 : ACTIVATE_DURATION_S,
      ease: 'easeOut',
    })
    return () => controls.stop()
  }, [activation, isActive, shouldReduceMotion])

  return rendered
}

interface ProjectTypePickerProps {
  /** Spark projects the organization already has, for what the next one costs */
  sparkProjectCount: number
  onCreate: (type: NewProjectType) => void
  onCancel: () => void
}

/**
 * First step of project creation, laid out like the form that follows: the type decides how much
 * of that form there is.
 */
export function ProjectTypePicker({
  sparkProjectCount,
  onCreate,
  onCancel,
}: ProjectTypePickerProps) {
  const [selected, setSelected] = useState<NewProjectType>('spark')
  const titleId = useId()

  return (
    <>
      <PageHeader size="small">
        <PageHeaderMeta>
          <PageHeaderSummary>
            <PageHeaderTitle id={titleId}>Create a new project</PageHeaderTitle>
            <PageHeaderDescription>
              Start light with Spark and upgrade when you need more, or go straight to Dedicated
            </PageHeaderDescription>
          </PageHeaderSummary>
        </PageHeaderMeta>
      </PageHeader>
      <PageContainer size="small" className="flex flex-col gap-6 pb-16 pt-6">
        <RadioGroup.Root
          aria-labelledby={titleId}
          value={selected}
          onValueChange={(value) => {
            const option = OPTIONS.find((o) => o.id === value)
            if (option) setSelected(option.id)
          }}
          className="grid w-full grid-cols-1 gap-4 md:grid-cols-2"
        >
          {OPTIONS.map((option) => (
            <ProjectTypeCard
              key={option.id}
              option={option}
              isSelected={selected === option.id}
              price={getPriceLabel(option.id, sparkProjectCount)}
            />
          ))}
        </RadioGroup.Root>

        {/* The same actions, in the same place, as the form that follows */}
        <div className="flex items-center justify-end gap-x-2">
          <Button variant="default" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="primary" onClick={() => onCreate(selected)}>
            Continue
          </Button>
        </div>
      </PageContainer>
    </>
  )
}

/** One short line under the type's name: what the next project of that type costs */
type PriceLabel = { label: string; detail?: string }

function getPriceLabel(type: NewProjectType, sparkProjectCount: number): PriceLabel {
  if (type === 'standard') return { label: `$${monthlyInstancePrice('micro')}/month` }
  const cost = getSparkProjectCost(sparkProjectCount)
  return cost.isFree
    ? {
        label: 'Free',
        detail: `${cost.freeRemaining} of ${SPARK_FREE_PROJECTS} free Spark projects left`,
      }
    : {
        label: `$${cost.monthlyPrice}/month`,
        detail: `All ${SPARK_FREE_PROJECTS} free Spark projects used`,
      }
}

/** The price as a badge; the detail behind it, such as free projects left, shows on hover */
const PriceBadge = ({ price }: { price: PriceLabel }) => {
  const badge = (
    <Badge variant={price.label === 'Free' ? 'success' : 'default'} className="shrink-0">
      {price.label}
    </Badge>
  )
  if (price.detail === undefined) return badge

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="flex shrink-0">
          {badge}
          <span className="sr-only">{price.detail}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="top">{price.detail}</TooltipContent>
    </Tooltip>
  )
}

const ProjectTypeCard = ({
  option,
  isSelected,
  price,
}: {
  option: ProjectTypeOption
  isSelected: boolean
  price: PriceLabel
}) => {
  const [isHovered, setIsHovered] = useState(false)
  const activation = useShapeActivation(isSelected || isHovered)
  const grainId = useId().replace(/[^a-zA-Z0-9_-]/g, '')

  return (
    <RadioGroup.Item
      value={option.id}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-lg border bg-surface-100 text-left transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
        isSelected ? 'border-foreground-muted bg-surface-200' : 'hover:border-strong'
      )}
    >
      <span
        aria-hidden
        style={{ filter: `url(#${grainId})` }}
        className="flex h-44 items-center justify-center border-b bg-surface-75"
      >
        <svg className="absolute size-0">
          {/* srgb keeps the fill's color. the default linear rgb shifts it toward green */}
          <filter id={grainId} colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency={1.1} numOctaves={1} seed={7} />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -0.55"
              result="grain"
            />
            <feComposite in="SourceGraphic" in2="grain" operator="in" />
          </filter>
        </svg>
        <IsoShape
          name={option.shape}
          activation={activation}
          preserveAspectRatio="xMidYMid meet"
          className={cn(
            'h-32 w-48 fill-background-200 transition-colors',
            isSelected ? 'text-foreground-light' : 'text-foreground-muted'
          )}
        />
      </span>

      {/* Outside the illustration, so the grain filter leaves it crisp */}
      <span
        aria-hidden
        className={cn(
          'absolute right-3 top-3 flex size-5 items-center justify-center rounded-full border',
          isSelected
            ? 'border-foreground bg-foreground text-background'
            : 'border-strong bg-surface-100'
        )}
      >
        {isSelected && <CheckIcon size={12} strokeWidth={3} />}
      </span>

      <span className="flex flex-1 flex-col gap-4 p-5">
        <span className="flex flex-col gap-1">
          <span className="flex items-center justify-between gap-4">
            <span className="text-base text-foreground">{NEW_PROJECT_TYPE_LABELS[option.id]}</span>
            <PriceBadge price={price} />
          </span>
          <span className="text-sm text-foreground-light">{option.description}</span>
        </span>

        <span className="flex flex-col gap-1.5">
          {option.details.map((detail) => (
            <span key={detail} className="flex items-start gap-2 text-sm text-foreground-light">
              <CheckIcon
                size={14}
                className="mt-0.5 shrink-0 text-foreground-lighter"
                aria-hidden
              />
              <span>{detail}</span>
            </span>
          ))}
        </span>
      </span>
    </RadioGroup.Item>
  )
}
