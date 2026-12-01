import { VariantSkeleton } from '../../SkeletonVariant/VariantSkeleton'

// Experimental: renders the skeleton variant selected in the dev toolbar. Defaults to the
// GIF-masked dithered skeleton with its compositor-driven shine.
function Skeleton(props: React.HTMLAttributes<HTMLDivElement>) {
  return <VariantSkeleton data-slot="skeleton" original="pulse" {...props} />
}

export { Skeleton }
