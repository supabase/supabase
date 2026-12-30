import { useParams } from '@tanstack/react-router'

export function useProjectRef() {
  return useParams({ from: '/project/$ref', select: (p) => p.ref })
}

export function useOptionalProjectRef() {
  return useParams({ strict: false, shouldThrow: false, select: (p) => p?.ref })
}

export function useOrganizationSlug() {
  return useParams({ from: '/_app/org/$slug', select: (p) => p.slug })
}

export function useOptionalOrganizationSlug() {
  return useParams({ strict: false, shouldThrow: false, select: (p) => p?.slug })
}
