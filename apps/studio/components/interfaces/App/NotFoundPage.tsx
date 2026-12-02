import { Link } from '@tanstack/react-router'
import { useTheme } from 'next-themes'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Button } from 'ui'

import { getHolidayLogoSuffix, useIsHolidaySeason } from '@/hooks/misc/useIsHolidaySeason'
import { BASE_PATH } from '@/lib/constants'

// Lazy so the game's canvas code only loads for someone who asks to play it.
const SupaSantaGame = lazy(() =>
  import('@/components/interfaces/App/SupaSantaGame/SupaSantaGame').then((module) => ({
    default: module.SupaSantaGame,
  }))
)

export function NotFoundPage() {
  const { resolvedTheme } = useTheme()
  const [show404, setShow404] = useState<boolean>(false)
  const [isPlayingGame, setIsPlayingGame] = useState(false)
  const isHolidaySeason = useIsHolidaySeason()
  const logoSuffix = getHolidayLogoSuffix(isHolidaySeason)

  useEffect(() => {
    setTimeout(() => {
      setShow404(true)
    }, 500)
  }, [])

  return (
    <div className="relative mx-auto flex h-screen w-full flex-col items-center justify-center">
      <div className="absolute top-0 mx-auto w-full max-w-7xl px-8 pt-6 sm:px-6 lg:px-8">
        <nav className="relative flex items-center justify-between sm:h-10">
          <div className="flex shrink-0 grow items-center lg:grow-0">
            <div className="flex w-full items-center justify-between md:w-auto">
              <Link to="/organizations">
                <img
                  src={
                    resolvedTheme?.includes('dark')
                      ? `${BASE_PATH}/img/supabase-dark${logoSuffix}.svg`
                      : `${BASE_PATH}/img/supabase-light${logoSuffix}.svg`
                  }
                  alt="supabase"
                  height={24}
                  width={120}
                />
              </Link>
            </div>
          </div>
        </nav>
      </div>
      <div
        className={`absolute select-none opacity-5 filter transition duration-200 ${
          show404 ? 'blur-xs' : 'blur-none'
        }`}
      >
        <h1 style={{ fontSize: '28rem' }}>404</h1>
      </div>
      <div
        className={`flex flex-col items-center justify-center space-y-6 transition ${
          show404 ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex w-[380px] flex-col items-center justify-center space-y-3 text-center">
          <h3 className="text-xl">Looking for something? 🔍</h3>
          <p className="text-foreground-light">
            We couldn't find the page that you're looking for!
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Button variant="primary" asChild size="small">
            <Link to="/organizations">Head back</Link>
          </Button>
          {isHolidaySeason && !isPlayingGame && (
            <Button variant="default" size="small" onClick={() => setIsPlayingGame(true)}>
              Play Supa Santa
            </Button>
          )}
        </div>
        {isHolidaySeason && isPlayingGame && (
          <Suspense fallback={null}>
            <SupaSantaGame />
          </Suspense>
        )}
      </div>
    </div>
  )
}
