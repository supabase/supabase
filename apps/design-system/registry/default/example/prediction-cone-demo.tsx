import {
  Bot,
  Boxes,
  ChevronRight,
  CircleChevronRight,
  Code,
  Database,
  FileCode,
  GitBranch,
  Layers,
  Lock,
  MousePointerClick,
  Rocket,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Telescope,
  Terminal,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { useState, type SyntheticEvent } from 'react'
import { cn, Label, Switch } from 'ui'
import {
  PredictionCone,
  PredictionConeArea,
  PredictionConeDrawing,
  PredictionConeSource,
} from 'ui-patterns/PredictionCone/PredictionCone'

interface DemoItem {
  label: string
  icon: LucideIcon
}

interface DemoSection extends DemoItem {
  items?: DemoItem[]
}

interface ActiveSection {
  section: DemoSection
  top: number
}

interface SectionRowProps {
  section: DemoSection
  isActive: boolean
  onSectionEnter: (section: DemoSection, top: number) => void
}

interface ItemLabelProps {
  item: DemoItem
}

const SECTIONS: DemoSection[] = [
  { label: 'Start', icon: CircleChevronRight },
  {
    label: 'Products',
    icon: Boxes,
    items: [
      { label: 'Database', icon: Database },
      { label: 'Auth', icon: Lock },
      { label: 'Realtime', icon: MousePointerClick },
      { label: 'Edge Functions', icon: Zap },
    ],
  },
  {
    label: 'Develop and deploy',
    icon: Rocket,
    items: [
      { label: 'AI tools', icon: Bot },
      { label: 'Local development and CLI', icon: Terminal },
      { label: 'Deploy to production', icon: GitBranch },
    ],
  },
  {
    label: 'Run and manage',
    icon: SlidersHorizontal,
    items: [
      { label: 'Projects and compute', icon: Layers },
      { label: 'Security and compliance', icon: ShieldCheck },
      { label: 'Backups and upgrades', icon: Database },
      { label: 'Logs and monitoring', icon: Telescope },
    ],
  },
  { label: 'Self-hosting', icon: Server },
  {
    label: 'Reference',
    icon: Code,
    items: [
      { label: 'JavaScript', icon: FileCode },
      { label: 'Python', icon: FileCode },
      { label: 'CLI commands', icon: Terminal },
    ],
  },
]

export default function PredictionConeDemo() {
  const [active, setActive] = useState<ActiveSection | null>(null)
  const [isConeShown, setIsConeShown] = useState(true)
  const handleSectionEnter = (section: DemoSection, top: number) =>
    setActive(section.items ? { section, top } : null)
  const closeOnScrollRef = (node: HTMLDivElement | null) => {
    if (!node) return
    const close = () => setActive(null)
    window.addEventListener('scroll', close, { capture: true, passive: true })
    return () => window.removeEventListener('scroll', close, { capture: true })
  }

  return (
    <div
      ref={closeOnScrollRef}
      className="relative flex w-full justify-center-safe overflow-x-auto px-6 py-16"
    >
      <div className="absolute top-3 right-3 flex items-center gap-2 rounded-lg border bg-surface-100 px-3 py-2 shadow-xs">
        <Switch id="show-cone" checked={isConeShown} onCheckedChange={setIsConeShown} />
        <Label htmlFor="show-cone">Show the cone</Label>
      </div>
      <PredictionCone>
        <div className="flex gap-6">
          <nav aria-label="Docs sections" className="relative min-h-72 w-60">
            <ul className="flex flex-col">
              {SECTIONS.map((section) => (
                <SectionRow
                  key={section.label}
                  section={section}
                  isActive={section === active?.section}
                  onSectionEnter={handleSectionEnter}
                />
              ))}
            </ul>
          </nav>
          <div className="flex w-64 flex-col">
            {active ? (
              <>
                <div style={{ height: active.top - 8 }} />
                <section className="shrink-0 rounded-md bg-overlay px-3 py-2 floating-surface-shadow-md">
                  <ul className="flex flex-col">
                    {active.section.items?.map((item) => (
                      <li
                        key={item.label}
                        className="group flex min-h-8 items-center gap-2 py-1.5 text-sm text-foreground-light hover:text-foreground"
                      >
                        <ItemLabel item={item} />
                      </li>
                    ))}
                  </ul>
                  <PredictionConeArea />
                  {isConeShown ? <PredictionConeDrawing /> : null}
                </section>
              </>
            ) : null}
          </div>
        </div>
      </PredictionCone>
    </div>
  )
}

const SectionRow = ({ section, isActive, onSectionEnter }: SectionRowProps) => {
  const handleSectionEnter = (event: SyntheticEvent<HTMLButtonElement>) =>
    onSectionEnter(section, event.currentTarget.offsetTop)

  return (
    <li className="flex flex-col">
      <PredictionConeSource>
        <button
          type="button"
          tabIndex={0}
          aria-expanded={section.items ? isActive : undefined}
          onPointerEnter={handleSectionEnter}
          onFocus={handleSectionEnter}
          className={cn(
            'group -mx-2 flex min-h-8 items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm',
            'focus-inset hover:text-foreground focus-visible:text-foreground',
            isActive ? 'text-foreground' : 'text-foreground-light'
          )}
        >
          <ItemLabel item={section} />
          <ChevronRight aria-hidden className="size-4 shrink-0 text-foreground-muted" />
        </button>
      </PredictionConeSource>
    </li>
  )
}

const ItemLabel = ({ item: { label, icon: Icon } }: ItemLabelProps) => (
  <>
    <Icon
      aria-hidden
      className="size-4 shrink-0 text-foreground-lighter group-hover:text-foreground group-focus-visible:text-foreground"
    />
    <span className="flex-1">{label}</span>
  </>
)
