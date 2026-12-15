import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import BlogPostClient from './BlogPostClient'
import authors from '@/lib/authors.json'
import {
  BLOG_PLACEHOLDER_IMAGE,
  getAbsoluteBlogSocialImage,
  toAbsoluteBlogImageUrl,
} from '@/lib/blog-images'
import { breadcrumbs } from '@/lib/breadcrumbs'
import { canonicalAlternates } from '@/lib/canonical'
import { SITE_ORIGIN } from '@/lib/constants'
import { parseFrontmatter } from '@/lib/frontmatter.mjs'
import { blogPostingSchema, breadcrumbListSchema, serializeJsonLd } from '@/lib/json-ld'
import { mdAlternates } from '@/lib/md-alternates'
import { getAllPostSlugs, getPostdata, getSortedPosts, resolveBlogSlug } from '@/lib/posts'
import type { Blog, BlogData, PostReturnType } from '@/types/post'

function resolveBlogAuthors(authorField: string | undefined) {
  return (authorField ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean)
    .map((id) => authors.find((a) => a.author_id === id))
    .filter((a): a is (typeof authors)[number] => Boolean(a))
    .map((a) => ({ name: a.author, url: a.author_url }))
}

export const revalidate = 30

type MatterReturn = {
  data: BlogData
  content: string
}

type BlogPostPageProps = {
  prevPost: PostReturnType | null
  nextPost: PostReturnType | null
  relatedPosts: (PostReturnType & BlogData)[]
  blog: Blog & BlogData
  isDraftMode: boolean
}

type Params = {
  slug: string
}

export async function generateStaticParams() {
  const staticPaths = getAllPostSlugs('_blog')
  return [...staticPaths].map((p) => ({ slug: p.params.slug }))
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params

  if (!slug) {
    return {
      title: 'Blog Post Not Found',
      description: 'The requested blog post could not be found.',
    }
  }

  // Try to get static markdown post first
  try {
    const postContent = await getPostdata(slug, '_blog')
    const parsedContent = parseFrontmatter(postContent) as unknown as MatterReturn
    const blogPost = parsedContent.data
    const metaImageUrl = getAbsoluteBlogSocialImage(blogPost, SITE_ORIGIN)
    // Aliases (e.g. `/blog/postgres-13`) render the same post, so the canonical is the resolved slug.
    const canonicalSlug = resolveBlogSlug(slug) ?? slug

    return {
      title: blogPost.title,
      description: blogPost.description,
      alternates: {
        ...canonicalAlternates(`/blog/${encodeURIComponent(canonicalSlug)}`),
        ...mdAlternates(`blog/${slug}`),
      },
      openGraph: {
        title: blogPost.title,
        description: blogPost.description,
        url: `${SITE_ORIGIN}/blog/${canonicalSlug}`,
        type: 'article',
        publishedTime: blogPost.date || undefined,
        modifiedTime: blogPost.updated ?? (blogPost.date || undefined),
        images: metaImageUrl ? [metaImageUrl] : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title: blogPost.title,
        description: blogPost.description,
        images: metaImageUrl ? [metaImageUrl] : undefined,
      },
    }
  } catch {}
  return {
    title: 'Blog Post Not Found',
    description: 'The requested blog post could not be found.',
  }
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params

  if (!slug) {
    throw new Error('Missing slug for app/blog/[slug]/page.tsx')
  }

  const { isEnabled: isDraft } = await draftMode()

  try {
    const postContent = await getPostdata(slug, '_blog')
    const parsedContent = parseFrontmatter(postContent) as unknown as MatterReturn
    const content = parsedContent.content
    const tocDepth = (parsedContent.data as any)?.toc_depth ?? 3
    const { preprocessMdxWithCodeTabs } = await import('~/components/CodeTabs')
    const { addSelfClosingTags } = await import('lib/mdx/addSelfClosingTags')
    const { extractToc } = await import('lib/mdx/extractToc')
    const preprocessed = await preprocessMdxWithCodeTabs(addSelfClosingTags(content))
    const tocResult = await extractToc(preprocessed, tocDepth)
    const { generateReadingTime } = await import('lib/helpers')
    const blogPost = {
      ...parsedContent.data,
      slug,
      readingTime: generateReadingTime(content),
    }

    const allStaticPosts = getSortedPosts({ directory: '_blog' })
    const allPosts = [...allStaticPosts].sort((a, b) => {
      const aDate = new Date((a as unknown as { date: string }).date).getTime()
      const bDate = new Date((b as unknown as { date: string }).date).getTime()
      return bDate - aDate
    })
    const currentIndex = allPosts.findIndex((post) => post.slug === slug)
    const nextPost = currentIndex === allPosts.length - 1 ? null : allPosts[currentIndex + 1]
    const prevPost = currentIndex === 0 ? null : allPosts[currentIndex - 1]
    const frontmatterTags = (parsedContent.data as { tags?: Array<string | { name: string }> })
      ?.tags
    const tagNames = Array.isArray(frontmatterTags)
      ? frontmatterTags.map((t) => (typeof t === 'string' ? t : t?.name)).filter(Boolean)
      : undefined
    const relatedPosts = getSortedPosts({
      directory: '_blog',
      limit: 3,
      tags: tagNames,
      currentPostSlug: slug,
    }) as unknown as (BlogData & PostReturnType)[]

    const props: BlogPostPageProps = {
      prevPost,
      nextPost,
      relatedPosts,
      blog: {
        ...(blogPost as any),
        slug,
        content: preprocessed,
        toc: tocResult,
      } as any,
      isDraftMode: isDraft,
    }

    const frontmatter = parsedContent.data
    // Same identity as the canonical, so alias pages publish one post URL.
    const canonicalSlug = resolveBlogSlug(slug) ?? slug
    const blogAuthors = resolveBlogAuthors(frontmatter.author)
    const imageUrl =
      getAbsoluteBlogSocialImage(frontmatter, SITE_ORIGIN) ??
      toAbsoluteBlogImageUrl(BLOG_PLACEHOLDER_IMAGE, SITE_ORIGIN)
    const blogJsonLd = blogPostingSchema({
      url: `${SITE_ORIGIN}/blog/${canonicalSlug}`,
      headline: frontmatter.title,
      description: frontmatter.description,
      image: imageUrl,
      datePublished: frontmatter.date,
      dateModified: frontmatter.updated ?? frontmatter.date,
      authors: blogAuthors.length > 0 ? blogAuthors : [{ name: 'Supabase' }],
    })
    const breadcrumbJsonLd = breadcrumbListSchema([
      ...breadcrumbs.blogIndex,
      { name: frontmatter.title, url: `https://supabase.com/blog/${canonicalSlug}` },
    ])

    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(blogJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd) }}
        />
        <BlogPostClient {...props} />
      </>
    )
  } catch (err) {
    if (err instanceof Error && (err as Error & { code?: string }).code === 'POST_NOT_FOUND')
      notFound()
    throw err
  }
}
