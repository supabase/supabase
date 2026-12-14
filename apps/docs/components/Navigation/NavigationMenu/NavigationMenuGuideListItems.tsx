import {
  NavSectionCaret,
  NavSectionContent,
  NavSectionList,
} from '~/components/Navigation/NavSection'
import { useDocsPathname } from '~/features/IaNav'
import { OVERVIEW_SECTION_GAP_CLASS } from '@/features/IaNav/constants'
import { listsPage } from '~/features/IaNav/navTree'
import { useTheme } from 'next-themes'
import Image from 'next/legacy/image'
import Link from 'next/link'
import { Accordion } from 'radix-ui'
import React, { useState, type PropsWithChildren } from 'react'
import { cn } from 'ui'

import MenuIconPicker from './MenuIconPicker'
import { SidebarGroupLabel } from './SidebarGroupLabel'

type NavAccordionItem = {
  name?: string
  url?: string
  enabled?: boolean
  items?: NavAccordionItem[]
}

interface LinkContainerProps extends PropsWithChildren {
  url: string
  isCurrent: boolean
  className: string
}

function isRenderable(item: NavAccordionItem): boolean {
  if (item.enabled === false) return false
  if (item.url) return true

  return item.items?.some(isRenderable) ?? false
}

function groupLinks(item: NavAccordionItem): Array<{ name: string; url: string }> {
  return (item.items ?? [])
    .filter((child) => isRenderable(child))
    .flatMap((child) => [
      ...(child.url && child.name ? [{ name: child.name, url: child.url }] : []),
      ...groupLinks(child),
    ])
}

const scrollIntoViewRef = (node: HTMLElement | null) => {
  node?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
}

const HeaderLink = React.memo(function HeaderLink(props: {
  title: string
  id: string
  url: string
}) {
  const pathname = useDocsPathname()

  return (
    <span
      className={[
        ' ',
        !props.title && 'capitalize',
        props.url === pathname ? 'text-primary' : 'hover:text-primary text-foreground',
      ].join(' ')}
    >
      {props.title ?? props.id}
    </span>
  )
})

const LinkContainer = ({ url, isCurrent, className, children }: LinkContainerProps) => {
  const isExternal = url.startsWith('https://')

  return (
    <Link
      ref={isCurrent ? scrollIntoViewRef : undefined}
      href={url}
      aria-current={isCurrent ? 'page' : undefined}
      className={className}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
    >
      {children}
    </Link>
  )
}

const ContentAccordionLink = React.memo(function ContentAccordionLink(props: any) {
  const pathname = useDocsPathname()
  const { resolvedTheme } = useTheme()
  const childItems = props.subItem.items ?? []
  const activeItem =
    props.subItem.url === pathname &&
    !childItems.some((child: NavAccordionItem) => child.url === pathname)
  const enabledChildren = childItems.filter(isRenderable)
  const hasChildren = enabledChildren.length > 0

  const isChildActive = enabledChildren.some((child: NavAccordionItem) =>
    listsPage(child, pathname)
  )
  const [isOpen, setIsOpen] = useState(isChildActive)
  const [openedPathname, setOpenedPathname] = useState(pathname)

  // a route change to a page in the group opens it, and the user can still close it after that
  if (pathname !== openedPathname) {
    setOpenedPathname(pathname)
    if (isChildActive) setIsOpen(true)
  }

  const accordionValue = props.subItem.url || props.subItem.name
  const handleValueChange = (value: string) => setIsOpen(value === accordionValue)

  if (!hasChildren && !props.subItem.url) return null

  return (
    <li>
      {hasChildren ? (
        <Accordion.Root
          collapsible
          type="single"
          className="space-y-0.5"
          value={isOpen ? accordionValue : ''}
          onValueChange={handleValueChange}
        >
          <Accordion.Item key={accordionValue} value={accordionValue}>
            <Accordion.Trigger
              ref={activeItem ? scrollIntoViewRef : undefined}
              aria-current={activeItem ? 'page' : undefined}
              className={[
                'flex items-center gap-2 w-full layout-v2:min-h-8 layout-v2:py-1.5',
                'cursor-pointer transition layout-v2:transition-none text-sm text-left',
                'focus-inset rounded-md',
                activeItem
                  ? 'text-primary font-medium layout-v2:text-foreground layout-v2:[font-weight:inherit]'
                  : 'hover:text-foreground text-foreground-lighter layout-v2:text-foreground-light layout-v2:hover:text-foreground',
              ].join(' ')}
            >
              <span className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  {props.subItem.icon && (
                    <Image
                      alt=""
                      src={`${props.subItem.icon}${props.subItem.hasLightIcon && !resolvedTheme?.includes('dark') ? '-light' : ''}.svg`}
                      width={15}
                      height={15}
                    />
                  )}
                  {props.subItem.name}
                </div>
                <NavSectionCaret className="layout-v2:h-lh layout-v2:self-start" />
              </span>
            </Accordion.Trigger>
            <Accordion.Content asChild>
              <NavSectionContent>
                <NavSectionList>
                  {enabledChildren.map((child) => {
                    if (child.items && child.items.length > 0) {
                      return <ContentAccordionLink key={child.name} subItem={child} />
                    }

                    return (
                      <li key={`${props.subItem.name}-${child.url}`}>
                        <Link
                          ref={child.url === pathname ? scrollIntoViewRef : undefined}
                          href={child.url}
                          aria-current={child.url === pathname ? 'page' : undefined}
                          className={[
                            'relative block py-1.25 pl-1 -ml-1 cursor-pointer transition layout-v2:transition-none text-sm',
                            'layout-v2:py-1.5 layout-v2:pl-3 layout-v2:-ml-3 layout-v2:-mr-0.5 layout-v2:pr-2.5',
                            'focus-inset rounded-md layout-v2:rounded-l-none',
                            child.url === pathname
                              ? 'text-primary layout-v2:text-foreground'
                              : 'hover:text-primary text-foreground-lighter layout-v2:text-foreground-light layout-v2:hover:text-foreground',
                          ].join(' ')}
                        >
                          {child.url === pathname && (
                            <span
                              aria-hidden
                              className="absolute left-[-13px] top-1/2 h-[1em] w-px -translate-y-1/2 bg-current layout-v2:-left-px layout-v2:h-4 layout-v2:bg-brand"
                            />
                          )}
                          {child.name}
                        </Link>
                      </li>
                    )
                  })}
                </NavSectionList>
              </NavSectionContent>
            </Accordion.Content>
            <ul hidden>
              {groupLinks(props.subItem).map((child) => (
                <li key={`${child.name}-${child.url}`}>
                  <Link href={child.url}>{child.name}</Link>
                </li>
              ))}
            </ul>
          </Accordion.Item>
        </Accordion.Root>
      ) : (
        <LinkContainer
          url={props.subItem.url}
          isCurrent={activeItem}
          className={[
            'flex items-center gap-2',
            'layout-v2:min-h-8 layout-v2:-ml-2.5 layout-v2:-mr-0.5 layout-v2:px-2.5 layout-v2:py-1.5',
            'cursor-pointer transition layout-v2:transition-none text-sm',
            'focus-inset rounded-md',
            activeItem
              ? 'text-primary font-medium layout-v2:bg-selection layout-v2:text-foreground'
              : 'hover:text-foreground text-foreground-lighter layout-v2:text-foreground-light layout-v2:hover:text-foreground',
          ].join(' ')}
        >
          <div className="flex items-center gap-2">
            {props.subItem.icon && (
              <Image
                alt=""
                src={`${props.subItem.icon}${props.subItem.hasLightIcon && !resolvedTheme?.includes('dark') ? '-light' : ''}.svg`}
                width={15}
                height={15}
              />
            )}
            {props.subItem.name}
          </div>
        </LinkContainer>
      )}
    </li>
  )
})

const ContentLink = React.memo(function ContentLink(props: any) {
  const pathname = useDocsPathname()

  return (
    <li className="mb-1.5 layout-v2:mb-0">
      <Link
        ref={props.url === pathname ? scrollIntoViewRef : undefined}
        href={props.url}
        aria-current={props.url === pathname ? 'page' : undefined}
        className={[
          'layout-v2:flex layout-v2:min-h-8 layout-v2:items-center layout-v2:gap-2',
          'layout-v2:-ml-2.5 layout-v2:-mr-0.5 layout-v2:px-2.5 layout-v2:py-1.5',
          'cursor-pointer transition layout-v2:transition-none text-sm',
          'focus-inset rounded-md',
          props.url === pathname
            ? 'text-primary layout-v2:bg-selection layout-v2:font-medium layout-v2:text-foreground'
            : 'hover:text-foreground text-foreground-lighter layout-v2:text-foreground-light layout-v2:hover:text-foreground',
        ].join(' ')}
      >
        {props.icon && (
          <Image alt={props.icon} width={12} height={12} src={`${pathname}${props.icon}`} />
        )}
        {props.name}
      </Link>
    </li>
  )
})

const Content = (props) => {
  const { menu, id } = props

  if (menu.enabled === false) {
    return null
  }

  return (
    <div className="relative w-full flex flex-col gap-0 pb-5">
      <Link href={menu.url ?? ''} className="max-lg:hidden layout-v2:hidden">
        <div className="flex items-center gap-3 my-3 text-primary">
          <MenuIconPicker icon={menu.icon} />
          <HeaderLink title={menu.title} url={menu.url} id={id} />
        </div>
      </Link>

      <ul data-testid="docs-guide-navigation-list" className="flex flex-col gap-0">
        {menu.items.map((entry) => {
          if (entry.enabled === false) return null

          if (entry.items && entry.items.length > 0) {
            const enabledItems = entry.items.filter(isRenderable)
            if (enabledItems.length === 0) return null

            return (
              <li key={entry.name} className="group/entry">
                <div className="flex flex-col gap-2.5 layout-v2:gap-1">
                  <div className="h-px w-full bg-border my-3 layout-v2:hidden"></div>
                  <span className="font-mono text-xs uppercase text-foreground font-medium tracking-wider layout-v2:hidden">
                    {entry.name}
                  </span>
                  <SidebarGroupLabel
                    className={cn(
                      'hidden layout-v2:flex pt-6 pb-1.5 group-first/entry:pt-2',
                      OVERVIEW_SECTION_GAP_CLASS
                    )}
                  >
                    {entry.shortName ?? entry.name}
                  </SidebarGroupLabel>
                  <ul className="flex flex-col gap-2.5 layout-v2:gap-0">
                    {enabledItems.map((subItem) => (
                      <ContentAccordionLink key={subItem.name} subItem={subItem} />
                    ))}
                  </ul>
                </div>
              </li>
            )
          }

          return entry.url ? (
            <ContentLink url={entry.url} icon={entry.icon} name={entry.name} key={entry.name} />
          ) : null
        })}
      </ul>
    </div>
  )
}

export const NavigationMenuGuideListItems = React.memo(Content)
