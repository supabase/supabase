import { createFileRoute, Outlet } from '@tanstack/react-router'

// Thin layout shell so org sub-pages share a typed `/_app/org/$slug` parent match
// for `useParams({ from: '/_app/org/$slug', select: (p) => p.slug })`.
export const Route = createFileRoute('/_app/org/$slug')({
  component: Outlet,
})
