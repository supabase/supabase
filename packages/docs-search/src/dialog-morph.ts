// dialog-morph.css styles these names, so a morph source must use these classes
export const SEARCH_DIALOG_MORPH_CLASS = {
  dialog: '[view-transition-name:search-dialog]',
  icon: '[view-transition-name:search-dialog-icon]',
  input: '[view-transition-name:search-dialog-input]',
} as const

export const morphSearchDialog = (update: () => void): Promise<void> => {
  if (
    typeof document.startViewTransition !== 'function' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    update()
    return Promise.resolve()
  }
  const transition = document.startViewTransition(update)
  // a newer transition skips this one, and update still runs
  transition.ready.catch(() => {})
  return transition.finished
}
