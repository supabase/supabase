import { useParams } from '@tanstack/react-router'
import { useFlag } from 'common'
import { WrenchIcon } from 'lucide-react'

import { ButtonTooltip } from '@/components/ui/ButtonTooltip'
import { ADMIN_STUDIO_URL, IS_PLATFORM } from '@/lib/constants'

export const AdminStudioButton = () => {
  const ref = useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
  const adminStudioLinkEnabled = useFlag('adminStudioLink')

  const isVisible = IS_PLATFORM ? adminStudioLinkEnabled : false

  if (!isVisible || !ADMIN_STUDIO_URL || !ref) return null

  return (
    <ButtonTooltip
      asChild
      className="rounded-full w-[26px] h-[26px]"
      icon={<WrenchIcon size={16} strokeWidth={1.5} />}
      tooltip={{
        content: {
          text: 'Open in Admin Studio',
          side: 'bottom',
          align: 'center',
        },
      }}
    >
      <a
        href={`${ADMIN_STUDIO_URL}?identifier=${ref}`}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="Open in Admin Studio"
      />
    </ButtonTooltip>
  )
}
