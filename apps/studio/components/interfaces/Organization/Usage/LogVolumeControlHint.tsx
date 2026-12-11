import { Link } from '@tanstack/react-router'

interface LogVolumeControlHintProps {
  projectRef?: string | null
}

export const LogVolumeControlHint = ({ projectRef }: LogVolumeControlHintProps) => {
  return (
    <p className="text-sm text-foreground-light pr-8">
      Want to reduce log volume and save costs? Find log volume controls in your{' '}
      {projectRef ? (
        <Link
          to="/project/$ref/settings/general"
          params={{ ref: projectRef }}
          hash="logs"
          className="text-foreground underline"
        >
          project settings
        </Link>
      ) : (
        <span>project settings</span>
      )}
      <span>.</span>
    </p>
  )
}
