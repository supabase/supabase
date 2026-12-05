import { useAppHotkeyList } from '@tanstack/react-hotkeys'
import { Card } from 'ui'
import {
  PageSection,
  PageSectionContent,
  PageSectionDescription,
  PageSectionMeta,
  PageSectionSummary,
  PageSectionTitle,
} from 'ui-patterns/PageSection'

import { HotkeyToggle } from './HotkeyToggle'

export const HotkeySettings = () => {
  const items = useAppHotkeyList().filter((item) => item.appHotkey.meta?.showInSettings !== false)

  return (
    <PageSection>
      <PageSectionMeta>
        <PageSectionSummary>
          <PageSectionTitle id="keyboard-shortcuts">Keyboard shortcuts</PageSectionTitle>
          <PageSectionDescription>
            Choose which shortcuts stay active while working in the dashboard.
          </PageSectionDescription>
        </PageSectionSummary>
      </PageSectionMeta>
      <PageSectionContent>
        <Card>
          {items.map((item, index) => (
            <HotkeyToggle key={item.appHotkey.id} item={item} isLast={index === items.length - 1} />
          ))}
        </Card>
      </PageSectionContent>
    </PageSection>
  )
}
