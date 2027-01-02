import {
  NavSectionCaret,
  NavSectionContent,
  NavSectionList,
} from '~/components/Navigation/NavSection'
import { listsPage } from '~/components/Navigation/NavigationMenu/navTree'
import { useTheme } from 'next-themes'
import Image from 'next/legacy/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Accordion } from 'radix-ui'
import React, { useState, type PropsWithChildren } from 'react'
import { cn } from 'ui'

import { SidebarGroupLabel } from './SidebarGroupLabel'

type NavAccordionItem = {
  name?: string
  url?: string
  enabled?: boolean
  isDeprecated?: boolean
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
  const pathname = usePathname()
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
                'flex items-center gap-2 w-full min-h-8 py-1.5',
                'cursor-pointer text-sm text-left',
                'focus-inset rounded-md',
                activeItem ? 'text-foreground' : 'text-foreground-light hover:text-foreground',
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
                <NavSectionCaret className="h-lh self-start" />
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
                            'relative flex items-center justify-between gap-2',
                            'py-1.5 pl-3 -ml-3 -mr-0.5 pr-2.5 cursor-pointer text-sm',
                            'focus-inset rounded-r-md',
                            child.url === pathname
                              ? 'text-foreground'
                              : 'text-foreground-light hover:text-foreground',
                          ].join(' ')}
                        >
                          {child.url === pathname && (
                            <span
                              aria-hidden
                              className="absolute -left-px top-1/2 h-4 w-px -translate-y-1/2 bg-brand"
                            />
                          )}
                          {child.name}
                          {child.isDeprecated && (
                            <span className="pt-0.5 text-2xs font-normal text-warning dark:text-warning-600">
                              Deprecated
                            </span>
                          )}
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
            'flex items-center justify-between gap-2',
            'min-h-8 -ml-2.5 -mr-0.5 px-2.5 py-1.5',
            'cursor-pointer text-sm',
            'focus-inset rounded-md',
            activeItem
              ? 'bg-selection font-medium text-foreground'
              : 'text-foreground-light hover:text-foreground',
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
          {props.subItem.isDeprecated && (
            <span className="pt-0.5 text-2xs font-normal text-warning dark:text-warning-600">
              Deprecated
            </span>
          )}
        </LinkContainer>
      )}
    </li>
  )
})

const ContentLink = React.memo(function ContentLink(props: any) {
  const pathname = usePathname()

  return (
    <li>
      <Link
        ref={props.url === pathname ? scrollIntoViewRef : undefined}
        href={props.url}
        aria-current={props.url === pathname ? 'page' : undefined}
        className={[
          'flex min-h-8 items-center gap-2',
          '-ml-2.5 -mr-0.5 px-2.5 py-1.5',
          'cursor-pointer text-sm',
          'focus-inset rounded-md',
          props.url === pathname
            ? 'bg-selection font-medium text-foreground'
            : 'text-foreground-light hover:text-foreground',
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
  const { menu } = props

  if (menu.enabled === false) {
    return null
  }

  return (
    <div className="relative w-full flex flex-col gap-0 pb-5">
      <ul data-testid="docs-guide-navigation-list" className="flex flex-col gap-0">
        {menu.items.map((entry) => {
          if (entry.enabled === false) return null

          if (entry.items && entry.items.length > 0) {
            const enabledItems = entry.items.filter(isRenderable)
            if (enabledItems.length === 0) return null

            return (
              <li key={entry.name} className="group/entry">
                <div className="flex flex-col gap-1">
                  <SidebarGroupLabel
                    className={cn(
                      'flex pt-6 pb-1.5 group-first/entry:pt-2',
                      // the docs sidebar nav sets data-has-overview when the getting started row is above the first section label
                      'lg:in-data-has-overview:group-first/entry:pt-6'
                    )}
                  >
                    {entry.shortName ?? entry.name}
                  </SidebarGroupLabel>
                  <ul className="flex flex-col">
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
