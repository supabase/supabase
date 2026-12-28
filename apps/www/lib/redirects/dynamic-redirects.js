module.exports = [
  {
    permanent: true,
    source: '/images/customers/logos/light/:path*',
    destination: '/images/customers/logos/on-dark/:path*',
  },
  // Legacy root wordmarks moved to on-light/. Keep dreambase-mark.png at logos/ root.
  {
    permanent: true,
    source: '/images/customers/logos/:slug((?!dreambase-mark\\.png)[^/.]+).png',
    destination: '/images/customers/logos/on-light/:slug.png',
  },
  {
    permanent: true,
    source: '/ui/:path*',
    destination: '/library/:path*',
  },
  { permanent: false, source: '/blog/page/:number', destination: '/blog' },
  {
    permanent: true,
    source: '/project/:path+',
    destination: 'https://supabase.com/dashboard/project/:path+',
  },
  // Catch-all: any other /partners/integrations/<slug> not covered by a specific rule above.
  // Must come after all specific /partners/integrations/* rules
  {
    permanent: true,
    source: '/partners/integrations/:slug*',
    destination: '/partners/catalog/:slug*',
  },
  {
    permanent: false,
    source: '/special-announcement/tickets/:path*',
    destination: '/ga-week/tickets/:path*',
  },
  {
    permanent: true,
    source: '/partners/experts/:path*',
    destination: '/partners',
  },
  // design
  {
    permanent: true,
    source: '/:path*',
    has: [
      {
        type: 'host',
        value: 'supabase.design',
      },
    ],
    destination: 'https://supabase.com/design-system/:path*',
  },
  {
    source: '/redeem',
    has: [
      {
        type: 'query',
        key: 'code',
      },
    ],
    destination: '/dashboard/redeem?code=:code',
    permanent: false,
  },
  {
    permanent: true,
    source: '/downloads/docs/Supabase\\+DPA\\+:version.pdf',
    destination: '/legal/customer-resources/data-processing-addendum',
  },
  {
    permanent: true,
    source: '/downloads/docs/Supabase\\+TIA\\+250314.pdf',
    destination: 'https://trust.supabase.io',
  },
  {
    permanent: true,
    source: '/builder-day/:path*',
    destination: '/builderday/:path*',
  },
  {
    permanent: true,
    source: '/buildersday/:path*',
    destination: '/builderday/:path*',
  },
]
