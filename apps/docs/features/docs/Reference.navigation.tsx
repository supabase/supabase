import { isFeatureEnabled } from 'common'
import { cn } from 'ui'

import MenuIconPicker from '~/components/Navigation/NavigationMenu/MenuIconPicker'
import RefVersionDropdown from '~/components/RefVersionDropdown'
import { getReferenceSections } from '~/features/docs/Reference.generated.singleton'
import {
  RefLink,
  ReferenceActiveCrumb,
  ReferenceNavigationScrollHandler,
} from '~/features/docs/Reference.navigation.client'
import { type AbbrevApiReferenceSection } from '~/features/docs/Reference.utils'
import { type CrumbHeading } from '~/layouts/HeadingSlot'
import { BASE_PATH } from '~/lib/constants'

export interface ReferenceNavigationProps {
  libraryId: string
  name: string
  menuData: { icon?: string }
  libPath: string
  version: string
  isLatestVersion: boolean
  // Spike (DOCS-1268): API reference sidebar links navigate to real pages
  // instead of scrolling within one giant page. SDK/CLI/self-hosting callers
  // never pass this, so their behavior is unchanged.
  realNavigation?: boolean
  className?: string
}

type ReferenceHeadingCrumbProps = Pick<
  ReferenceNavigationProps,
  'libraryId' | 'libPath' | 'version' | 'isLatestVersion'
>

interface RefCategoryProps {
  basePath: string
  section: AbbrevApiReferenceSection
  realNavigation?: boolean
}

interface HeadingCrumbMark {
  prefix: string
  titles: Record<string, string>
}

const flattenSections = (sections: AbbrevApiReferenceSection[]): AbbrevApiReferenceSection[] =>
  sections.flatMap((section) => [section, ...flattenSections(section.items ?? [])])

const getCrumbHeadings = (basePath: string, sections: AbbrevApiReferenceSection[]) =>
  flattenSections(sections).reduce<CrumbHeading[]>((headings, section) => {
    if (section.slug && section.title) {
      headings.push({ url: `${basePath}/${section.slug}`, title: section.title })
    }
    return headings
  }, [])

const getBasePath = ({ libPath, version, isLatestVersion }: ReferenceHeadingCrumbProps) =>
  `/reference/${libPath}${isLatestVersion ? '' : `/${version}`}`

const getDisplayedSections = async ({ libraryId, version }: ReferenceHeadingCrumbProps) => {
  const navSections = await getReferenceSections(libraryId, version)
  return isFeatureEnabled('sdk:auth')
    ? navSections
    : navSections?.filter((section) => section.title !== 'Auth')
}

// the page inlines this function's source, so it must not use anything outside its own body
const markHeadingCrumb = ({ prefix, titles }: HeadingCrumbMark) => {
  try {
    const title = titles[location.pathname.slice(prefix.length + 1)]
    if (!title) return
    const root = document.documentElement
    root.setAttribute('data-heading-crumb', '')
    root.style.setProperty('--heading-crumb', JSON.stringify(title))
  } catch {}
}

export async function ReferenceNavigation(props: ReferenceNavigationProps) {
  const { name, menuData, libPath, version, realNavigation, className } = props
  const displayedNavSections = await getDisplayedSections(props)
  const basePath = getBasePath(props)

  return (
    <ReferenceNavigationScrollHandler
      aria-label={`${name} reference`}
      className={cn('w-full flex flex-col gap-4', className)}
    >
      <div className="flex items-center gap-3 lg:hidden">
        {'icon' in menuData ? (
          <MenuIconPicker icon={menuData.icon || ''} width={21} height={21} className="size-4" />
        ) : null}
        <span className="text-sm font-medium text-foreground">{name}</span>
        <RefVersionDropdown library={libPath} currentVersion={version} />
      </div>
      <ul className="flex flex-col gap-1">
        {displayedNavSections?.map((section) =>
          section.type === 'category' ? (
            <li key={section.id}>
              <RefCategory basePath={basePath} section={section} realNavigation={realNavigation} />
            </li>
          ) : (
            <li key={section.id} className={topLvlRefNavItemStyles}>
              <RefLink basePath={basePath} section={section} realNavigation={realNavigation} />
            </li>
          )
        )}
      </ul>
    </ReferenceNavigationScrollHandler>
  )
}

export async function ReferenceHeadingCrumb(props: ReferenceHeadingCrumbProps) {
  const sections = await getDisplayedSections(props)
  if (!sections) return null

  const basePath = getBasePath(props)
  // every section url gets the same html, so only the browser knows the section before hydration
  const titles = flattenSections(sections).reduce<Record<string, string>>((titles, section) => {
    if (section.slug && section.title) titles[section.slug] = section.title
    return titles
  }, {})
  // the base path shows the introduction
  titles[''] = titles.introduction
  // a title can hold "</script", which ends the inline script early
  const mark = JSON.stringify({ prefix: `${BASE_PATH}${basePath}`, titles }).replaceAll(
    '<',
    '\\u003c'
  )

  return (
    <ReferenceActiveCrumb
      basePath={basePath}
      headings={getCrumbHeadings(basePath, sections)}
      crumbScript={`(${markHeadingCrumb.toString()})(${mark})`}
    />
  )
}

const topLvlRefNavItemStyles = 'leading-5'

function RefCategory({ basePath, section, realNavigation }: RefCategoryProps) {
  if (!('items' in section && section.items && section.items.length > 0)) return null

  return (
    <div className="pt-2">
      {'title' in section ? (
        <div className="py-1 text-sm font-medium text-foreground-light">{section.title}</div>
      ) : null}
      <ul className="docs-rail-sublist">
        {section.items?.map((item) => (
          <li key={item.id} className={topLvlRefNavItemStyles}>
            <RefLink
              basePath={basePath}
              section={item}
              className="docs-active-bar"
              realNavigation={realNavigation}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
