import {
  BookOpenIcon,
  BugIcon,
  CircleDollarSignIcon,
  DatabaseIcon,
  GaugeIcon,
  GlobeIcon,
  HardDriveIcon,
  NotebookTextIcon,
  ShieldCheckIcon,
  type LucideIcon,
} from 'lucide-react'

export type ChatTemplate = {
  title: string
  icon: LucideIcon
  initialMessage: string
}

export const CHAT_TEMPLATES: ChatTemplate[] = [
  {
    title: 'Generate sample data',
    icon: DatabaseIcon,
    initialMessage: 'Generate sample data for a blog with users, posts, and comments tables.',
  },
  {
    title: 'Set up RLS policies',
    icon: ShieldCheckIcon,
    initialMessage: 'Create RLS policies to ensure users can only access their own data.',
  },
  {
    title: 'Build a notebook',
    icon: NotebookTextIcon,
    initialMessage: 'Build me a notebook that tracks weekly signups and active users.',
  },
]

export const ORG_CHAT_TEMPLATES: ChatTemplate[] = [
  {
    title: 'How egress is billed',
    icon: GlobeIcon,
    initialMessage: 'How is egress billed, and what counts toward it?',
  },
  {
    title: 'Database size limits',
    icon: HardDriveIcon,
    initialMessage: 'What counts toward database size, and what happens when I go over my plan?',
  },
  {
    title: 'Spend cap and add-ons',
    icon: CircleDollarSignIcon,
    initialMessage: 'How do the spend cap and add-ons affect my bill?',
  },
]

export const codeSnippetPrompts = [
  {
    title: 'Explain code',
    icon: BookOpenIcon,
    prompt: 'Explain what this code does and how it works',
  },
  {
    title: 'Improve code',
    icon: GaugeIcon,
    prompt: 'How can I improve this code for better performance and readability?',
  },
  {
    title: 'Debug issues',
    icon: BugIcon,
    prompt: 'Help me debug any potential issues with this code',
  },
]
