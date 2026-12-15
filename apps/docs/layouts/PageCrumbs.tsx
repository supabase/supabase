'use client'

import type { BreadcrumbItem } from '~/lib/breadcrumbs'
import { createContext, useCallback, useContext, useState, type PropsWithChildren } from 'react'

interface PageCrumbsContextValue {
  crumbs?: BreadcrumbItem[]
  onCrumbsChange: (crumbs?: BreadcrumbItem[]) => void
}

interface PageCrumbsProps {
  crumbs: BreadcrumbItem[]
}

// the header sits in the root layout, above pages whose crumbs are not in the nav tree
const PageCrumbsContext = createContext<PageCrumbsContextValue>({ onCrumbsChange: () => {} })

export const PageCrumbsProvider = ({ children }: PropsWithChildren) => {
  const [crumbs, setCrumbs] = useState<BreadcrumbItem[]>()

  return (
    <PageCrumbsContext value={{ crumbs, onCrumbsChange: setCrumbs }}>{children}</PageCrumbsContext>
  )
}

export const usePageCrumbs = () => useContext(PageCrumbsContext).crumbs

export const PageCrumbs = ({ crumbs }: PageCrumbsProps) => {
  const { onCrumbsChange } = useContext(PageCrumbsContext)

  const showCrumbs = useCallback(() => {
    onCrumbsChange(crumbs)
    return () => onCrumbsChange(undefined)
  }, [crumbs, onCrumbsChange])

  return <span ref={showCrumbs} hidden />
}
