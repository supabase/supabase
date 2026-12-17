import { HeartIcon } from 'lucide-react'

/** Menu item content for adding a snippet to, or removing it from, favorites. */
export const SnippetFavoriteLabel = ({ isFavorite }: { isFavorite: boolean }) => (
  <>
    <HeartIcon
      size={14}
      strokeWidth={2}
      className={
        isFavorite ? 'fill-primary-bright stroke-none' : 'fill-none stroke-foreground-light'
      }
    />
    <span>{isFavorite ? 'Remove from favorites' : 'Add to favorites'}</span>
  </>
)
