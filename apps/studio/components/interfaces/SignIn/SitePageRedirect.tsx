import { useEffect } from 'react'
import { LogoLoader } from 'ui'

const replaceLocation = (destination: string) => window.location.replace(destination)

// a sign-in returns through the router, which stays under the dashboard base path. a site
// page outside it, such as /launch-week, gets a full page load on the same domain
export const SitePageRedirect = ({
  path,
  onRedirect = replaceLocation,
}: {
  path: string
  onRedirect?: (destination: string) => void
}) => {
  useEffect(() => {
    onRedirect(`${path}${window.location.search}${window.location.hash}`)
  }, [path, onRedirect])

  return (
    <div className="w-full h-screen flex items-center justify-center">
      <LogoLoader />
    </div>
  )
}
