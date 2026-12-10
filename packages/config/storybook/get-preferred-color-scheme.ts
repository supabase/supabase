// The default color scheme is light so unless the preferred color
// scheme is set to dark we always want to use the light theme
export const getPreferredColorScheme = () => {
  if (!globalThis.matchMedia) {
    return 'light'
  }

  const isDarkThemePreferred = globalThis.matchMedia('(prefers-color-scheme: dark)').matches

  if (isDarkThemePreferred) {
    return 'dark'
  }

  return 'light'
}
