import { createFileRoute, Outlet, useMatches } from '@tanstack/react-router'

import EdgeFunctionsLayout from '@/components/layouts/EdgeFunctionsLayout/EdgeFunctionsLayout'

export const Route = createFileRoute('/project/$ref/functions')({
  component: FunctionsShell,
})

function FunctionsShell() {
  // `skipFunctionsLayout` is set on the $functionSlug sub-shell's
  // staticData, not on the leaf — so checking only the leaf misses it
  // and we end up double-wrapping (`functions.tsx` adds
  // EdgeFunctionsLayout, then the sub-shell's EdgeFunctionDetailsLayout
  // wraps EdgeFunctionsLayout again internally → duplicated sidebar).
  // Scan the whole match chain instead.
  const skip = useMatches({
    select: (matches) => matches.some((m) => m.staticData.skipFunctionsLayout),
  })
  const title = useMatches({
    select: (matches) => matches[matches.length - 1]?.staticData.functionsLayoutTitle ?? '',
  })

  if (skip) return <Outlet />

  return (
    <EdgeFunctionsLayout title={title}>
      <Outlet />
    </EdgeFunctionsLayout>
  )
}
