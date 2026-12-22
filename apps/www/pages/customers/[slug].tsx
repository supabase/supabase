import CTABanner from '~/components/CTABanner'
import DefaultLayout from '~/components/Layouts/Default'
import { breadcrumbs } from '~/lib/breadcrumbs'
import { SITE_ORIGIN } from '~/lib/constants'
import { breadcrumbListSchema, serializeJsonLd } from '~/lib/json-ld'
import mdxComponents from '~/lib/mdx/mdxComponents'
import { mdxSerialize } from '~/lib/mdx/mdxSerialize'
import { getAllPostSlugs, getPostdata, getSortedPosts } from '~/lib/posts'
import matter from 'gray-matter'
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react'
import { MDXClient } from 'next-mdx-remote-client/csr'
import { NextSeo } from 'next-seo'
import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from 'ui'

import { AiTools } from '@/components/AiTools'
import SectionContainer from '@/components/Layouts/SectionContainer'

export async function getStaticPaths() {
  const paths = getAllPostSlugs('_customers')
  return {
    paths,
    fallback: false,
  }
}

export async function getStaticProps({ params }: any) {
  const filePath = `${params.slug}`
  const postContent = await getPostdata(filePath, '_customers')
  const { data, content } = matter(postContent)
  const mdxSource: any = await mdxSerialize(content)

  const relatedPosts = getSortedPosts({
    directory: '_customers',
    limit: 5,
    tags: mdxSource.scope.tags,
    currentPostSlug: filePath,
  })

  const allPosts = getSortedPosts({ directory: '_customers' })
  const currentIndex = allPosts
    .map(function (e) {
      return e.slug
    })
    .indexOf(filePath)
  const nextPost = allPosts[currentIndex + 1]
  const prevPost = allPosts[currentIndex - 1]
  const payload = {
    props: {
      prevPost: currentIndex === 0 ? null : prevPost ? prevPost : null,
      nextPost: currentIndex === allPosts.length ? null : nextPost ? nextPost : null,
      relatedPosts,
      blog: {
        slug: `${params.slug}`,
        content: mdxSource,
        source: content,
        ...data,
      },
    },
  }
  return payload
}

function CaseStudyPage(props: any) {
  const {
    about,
    company_url,
    content,
    date,
    description,
    logo,
    meta_description,
    meta_title,
    misc,
    name,
    partner_logo,
    slug,
    stats,
    title,
  } = props.blog

  const ogImageUrl = encodeURI(
    `${process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:54321' : 'https://obuldanrptloktxcffvn.supabase.co'}/functions/v1/og-images?site=customers&customer=${slug}&title=${meta_title ?? title}`
  )

  const meta = {
    title: meta_title ?? `${name} | Supabase Customer Stories`,
    description: meta_description ?? description,
    image: ogImageUrl ?? `${SITE_ORIGIN}/images/customers/og/customer-stories.jpg`,
    url: `${SITE_ORIGIN}/customers/${slug}`,
  }

  // Skip the "00,000 / Example stat" placeholders some stories still carry
  const keyResults: { stat: string; label: string }[] = (stats ?? []).filter(
    (x: any) => x?.stat && x?.label && x.stat !== '00,000'
  )

  const breadcrumbItems = [
    ...breadcrumbs.customersIndex,
    { name: meta_title ?? title, url: `https://supabase.com/customers/${slug}` },
  ]

  return (
    <>
      <NextSeo
        title={meta.title}
        openGraph={{
          title: meta.title,
          description: meta.description,
          url: meta.url,
          type: 'article',
          article: {
            //
            // to do: add expiration and modified dates
            // https://github.com/garmeeh/next-seo#article
            publishedTime: date,
          },
          images: [
            {
              url: meta.image,
              alt: `${meta.title} thumbnail`,
            },
          ],
        }}
      />
      <Head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(breadcrumbListSchema(breadcrumbItems)),
          }}
        />
      </Head>
      <DefaultLayout>
        <SectionContainer className="py-8 sm:py-16!">
          <div className="grid grid-cols-12 gap-4">
            <div className="hidden xl:block col-span-12 mb-2 xl:col-span-2">
              {/* Back button */}
              <Link
                href="/customers"
                className="text-foreground-lighter hover:text-foreground flex cursor-pointer items-center text-sm transition"
              >
                <ChevronLeft style={{ padding: 0 }} />
                Back
              </Link>
            </div>

            <div className="col-span-12 lg:col-span-8">
              <div>
                <article className="flex flex-col gap-8">
                  <div className="flex flex-col gap-4 sm:gap-8 max-w-xxl">
                    <Link
                      href="/customers"
                      className="text-primary hover:text-brand-600 sm:mb-2 mt-0"
                    >
                      Customer Stories
                    </Link>
                    <h1 className="text-foreground text-4xl font-semibold xl:text-5xl">{title}</h1>
                    <p className="text-foreground text-xl xl:text-2xl">{description}</p>
                  </div>

                  <div className="grid grid-cols-12 prose max-w-none gap-8 lg:gap-20">
                    <div className="col-span-12 lg:col-span-4 lg:block xl:col-span-4">
                      <div className="space-y-8 lg:sticky lg:top-24 lg:mb-24">
                        {/* Logo */}
                        <div className="flex items-center gap-4 lg:mt-5">
                          <div className="relative h-16 w-32 shrink-0">
                            <Image
                              fill
                              src={logo}
                              alt={`${title} logo`}
                              sizes="128px"
                              priority
                              placeholder="blur"
                              blurDataURL="/images/blur.png"
                              draggable={false}
                              className="
                                bg-no-repeat
                                object-left
                                object-contain
                                m-0

                                in-data-[theme*=dark]:brightness-200
                                in-data-[theme*=dark]:contrast-0
                                in-data-[theme*=dark]:filter
                              "
                            />
                          </div>
                          {partner_logo && (
                            <>
                              <span className="text-foreground-lighter" aria-hidden>
                                ×
                              </span>
                              <div className="relative h-16 w-20 shrink-0">
                                <Image
                                  fill
                                  src={partner_logo}
                                  alt="Expo logo"
                                  sizes="80px"
                                  draggable={false}
                                  className="
                                bg-no-repeat
                                object-left
                                object-contain
                                m-0

                                in-data-[theme*=dark]:brightness-200
                                in-data-[theme*=dark]:contrast-0
                                in-data-[theme*=dark]:filter
                                  "
                                />
                              </div>
                            </>
                          )}
                        </div>

                        <div className="flex flex-col space-y-2">
                          <span className="text-foreground-lighter">About</span>
                          <p>{about}</p>
                          {company_url && (
                            <span className="not-prose ">
                              <a
                                href={company_url}
                                className="flex cursor-pointer items-center space-x-1 transition-opacity text-foreground-lightround-ligtext-foreground-light:text-foreground-light"
                                target="_blank"
                              >
                                <span>{company_url}</span>
                                <ExternalLink size={14} />
                              </a>
                            </span>
                          )}
                        </div>

                        {misc?.map((x: any) => {
                          return (
                            <div className="flex flex-col gap-0">
                              <span className="text-foreground-lighter">{x.label}</span>
                              <span className="text-foreground-light">{x.text}</span>
                            </div>
                          )
                        })}

                        <AiTools
                          pagePath={`/customers/${slug}`}
                          pageType="customers"
                          titleClassName="sr-only"
                          className="not-prose"
                        />

                        <div>
                          <p>Ready to get started?</p>
                          <div>
                            <Button asChild iconRight={<ChevronRight />}>
                              <Link
                                href="https://forms.supabase.com/enterprise"
                                className="no-underline"
                              >
                                Contact sales
                              </Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="xm:col-span-7 col-span-12 lg:col-span-8 xl:col-span-8 ">
                      {keyResults.length > 0 && (
                        <div className="not-prose mb-10 overflow-hidden rounded-lg border bg-border">
                          <div className="bg-surface-100 px-5 py-3">
                            <h2 className="text-foreground-lighter text-sm font-normal">
                              Key results
                            </h2>
                          </div>
                          <div className="grid grid-cols-1 gap-px sm:grid-cols-2">
                            {keyResults.map((x) => (
                              <div key={x.stat} className="flex flex-col gap-1 bg-surface-100 p-5">
                                <span className="text-foreground text-2xl font-medium">
                                  {x.stat}
                                </span>
                                <span className="text-foreground-light text-sm">{x.label}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <MDXClient {...content} components={mdxComponents()} />
                    </div>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </SectionContainer>

        <CTABanner />
      </DefaultLayout>
    </>
  )
}

export default CaseStudyPage
