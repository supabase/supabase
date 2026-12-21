export type CustomerStoryType = {
  type: 'Customer Story'
  title: string
  description: string
  organization: string
  imgUrl: string
  logo: string
  logo_inverse?: string
  url: string
  ctaText?: string
  path?: string
  postMeta?: {
    name: string
    avatarUrl: string
    publishDate: string
    readLength: number
  }
}

export const data: CustomerStoryType[] = [
  {
    type: 'Customer Story',
    title: 'How Dreambase shipped a mobile app in a weekend on Supabase and Expo',
    description:
      'Dreambase runs observability for Supabase projects on Supabase itself. Using Expo, its five-person team shipped a native iOS app over a weekend with no mobile engineer, and now pushes 20 test releases in two hours.',
    organization: 'Dreambase',
    imgUrl: 'images/customers/logos/on-light/dreambase.png',
    logo: '/images/customers/logos/on-light/dreambase.png',
    logo_inverse: '/images/customers/logos/on-dark/dreambase.png',
    url: '/customers/dreambase',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'How Lingo.dev clears enterprise security reviews without a single database question',
    description:
      'Lingo.dev is the localization engineering platform behind retrieval augmented localization: translation APIs with a memory for glossary, brand voice, and quality. It has run on Supabase since day one.',
    organization: 'Lingo.dev',
    imgUrl: 'images/customers/logos/on-light/lingo-dev.png',
    logo: '/images/customers/logos/on-light/lingo-dev.png',
    logo_inverse: '/images/customers/logos/on-dark/lingo-dev.png',
    url: '/customers/lingodotdev',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'How QA.tech built enterprise-ready AI testing agents on Supabase',
    description:
      'QA.tech is an autonomous AI testing platform whose QA agents run end-to-end testing of web and mobile products by goal and intent. Three years on Supabase took QA.tech from three founders to a global customer base, enterprise-scale daily test volume, and SOC 2 compliance.',
    organization: 'QA.tech',
    imgUrl: 'images/customers/logos/on-light/qa-tech.png',
    logo: '/images/customers/logos/on-light/qa-tech.png',
    logo_inverse: '/images/customers/logos/on-dark/qa-tech.png',
    url: '/customers/qa-tech',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Cofounder builds autonomous companies on Supabase',
    description:
      "Cofounder gives every customer an entire engineering, sales, marketing, support, and product team made of agents. Supabase for Platforms gives Cofounder the database platform to run an entire software company on every customer's behalf, from day one.",
    organization: 'Cofounder',
    imgUrl: 'images/customers/logos/on-light/cofounder.png',
    logo: '/images/customers/logos/on-light/cofounder.png',
    logo_inverse: '/images/customers/logos/on-dark/cofounder.png',
    url: '/customers/cofounder',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Hyper builds AI marketing agents on Supabase',
    description:
      'Hyper is an AI-native marketing platform with agents that operate across the entire marketing workflow. Supabase gives their three-person team the database platform to do it at enterprise scale.',
    organization: 'Hyper',
    imgUrl: 'images/customers/logos/on-light/hyper.png',
    logo: '/images/customers/logos/on-light/hyper.png',
    logo_inverse: '/images/customers/logos/on-dark/hyper.png',
    url: '/customers/hyper',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title:
      'How Brevo built AI-powered sales workflows on Supabase, without waiting for engineering',
    description:
      "Brevo's Revenue Operations team built three production AI workflows connecting their CRM to Dust's AI agents via Supabase MCP—without a single engineering ticket.",
    organization: 'Brevo',
    imgUrl: 'images/customers/logos/on-light/brevo.png',
    logo: '/images/customers/logos/on-light/brevo.png',
    logo_inverse: '/images/customers/logos/on-dark/brevo.png',
    url: '/customers/brevo',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title:
      'Juniver built automated B2B workflows with Supabase Edge Functions and Row Level Security',
    description:
      'Juniver switched from Firebase to Supabase and saw immediate improvements in developer experience and performance.',
    organization: 'Juniver',
    imgUrl: 'images/customers/logos/on-light/juniver.png',
    logo: '/images/customers/logos/on-light/juniver.png',
    logo_inverse: '/images/customers/logos/on-dark/juniver.png',
    url: '/customers/juniver',
  },
  {
    type: 'Customer Story',
    title: 'Kayhan Space saw 8x improvement in developer speed when moving to Supabase',
    description:
      'The Kayhan Space team migrated to Supabase from Amazon RDS and Auth0 to simplify infrastructure and unlock developer velocity.',
    organization: 'Kayhan Space',
    imgUrl: 'images/customers/logos/on-light/kayhanspace.png',
    logo: '/images/customers/logos/on-light/kayhanspace.png',
    logo_inverse: '/images/customers/logos/on-dark/kayhanspace.png',
    url: '/customers/kayhanspace',
  },
  {
    type: 'Customer Story',
    title: 'Udio hits the right notes with Supabase',
    description:
      'Udio built a scalable, AI-driven music platform on a Supabase backend from day one.',
    organization: 'Udio',
    imgUrl: 'images/customers/logos/on-light/udio.png',
    logo: '/images/customers/logos/on-light/udio.png',
    logo_inverse: '/images/customers/logos/on-dark/udio.png',
    url: '/customers/udio',
  },
  {
    type: 'Customer Story',
    title: 'Euka used Supabase to unlock faster growth',
    description:
      'Supabase helped Euka accelerate development, simplify AI feature rollout, and scale creator marketing faster than ever.',
    organization: 'Euka',
    imgUrl: 'images/customers/logos/on-light/euka.png',
    logo: '/images/customers/logos/on-light/euka.png',
    logo_inverse: '/images/customers/logos/on-dark/euka.png',
    url: '/customers/euka',
  },
  {
    type: 'Customer Story',
    title: "Bree's Migration to Supabase from Fauna",
    description:
      'Discover how Bree found 10X performance gains, greater developer velocity, and a better foundation for AI when switching to Supabase.',
    organization: 'Bree',
    imgUrl: 'images/customers/logos/on-light/bree.png',
    logo: '/images/customers/logos/on-light/bree.png',
    logo_inverse: '/images/customers/logos/on-dark/bree.png',
    url: '/customers/bree',
  },
  {
    type: 'Customer Story',
    title: 'Deriv: Accelerating Online Trading with a Scalable Postgres Backend',
    description: 'Accelerating Online Trading with a Scalable Postgres Backend',
    organization: 'Deriv',
    imgUrl: 'images/customers/logos/on-light/deriv.png',
    logo: '/images/customers/logos/on-light/deriv.png',
    logo_inverse: '/images/customers/logos/on-dark/deriv.png',
    url: '/customers/deriv',
  },
  {
    type: 'Customer Story',
    title:
      'Quilia Empowers Personal Injury Clients with Streamlined Data Management using Supabase',
    description:
      'Migrating to Supabase resulted in a 75% reduction in development time, 50% lower costs, and enhanced security for sensitive client data.',
    organization: 'Quilia',
    imgUrl: 'images/customers/logos/on-light/quilia.png',
    logo: '/images/customers/logos/on-light/quilia.png',
    logo_inverse: '/images/customers/logos/on-dark/quilia.png',
    url: '/customers/quilia',
  },
  {
    type: 'Customer Story',
    title: "Resend's Journey with Supabase: Scaling Email Infrastructure with Ease",
    description:
      'Scaling seamlessly to 5,000+ paying customers & millions of emails sent daily with Supabase',
    organization: 'Resend',
    imgUrl: 'images/customers/logos/on-light/resend.png',
    logo: '/images/customers/logos/on-light/resend.png',
    logo_inverse: '/images/customers/logos/on-dark/resend.png',
    url: '/customers/resend',
  },
  {
    type: 'Customer Story',
    title: 'Scaling Innovation with Supabase: Meshy’s Migration to Cost-Effective Authentication',
    description:
      'Discover how a rapidly growing Meshy migrated from an expensive authentication model with Auth0 to Supabase Auth, and significantly reduced their costs.',
    organization: 'Meshy',
    imgUrl: 'images/customers/logos/on-light/meshy.png',
    logo: '/images/customers/logos/on-light/meshy.png',
    logo_inverse: '/images/customers/logos/on-dark/meshy.png',
    url: '/customers/meshy',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title:
      'Scaling Beyond No-Code: asap.work’s Journey to a Faster, Flexible Solution with Supabase',
    description:
      'asap.work is a construction recruitment startup founded by industry experts from Adecco and Manpower. Using their knowledge and experience of the construction recruitment industry, asap.work focuses on providing a fair marketplace for temporary construction workers and fair pricing for clients.',
    organization: 'Asap.work',
    imgUrl: 'images/customers/logos/on-light/asap-work.png',
    logo: '/images/customers/logos/on-light/asap-work.png',
    logo_inverse: '/images/customers/logos/on-dark/asap-work.png',
    url: '/customers/asap-work',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title:
      "Maergo's Express Delivery: How Supabase Helped Achieve Scalability, Speed, and Cost Saving",
    description:
      'Discover how Maergo, a nationwide expedited parcel delivery service, reduced its codebase by 90%, decreased deployment times to just seconds, and achieved unprecedented scalability with Supabase.',
    organization: 'Maergo',
    imgUrl: 'images/customers/logos/on-light/maergo.png',
    logo: '/images/customers/logos/on-light/maergo.png',
    logo_inverse: '/images/customers/logos/on-dark/maergo.png',
    url: '/customers/maergo',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Streamlining Success: How Tinloof Scaled Seamlessly with Supabase',
    description:
      'Discover Tinloof, how a full-stack development agency, managed and scaled backend services using Supabase, without having to dedicate resources to infrastructure management.',
    organization: 'Tinloof',
    imgUrl: 'images/customers/logos/on-light/tinloof.png',
    logo: '/images/customers/logos/on-light/tinloof.png',
    logo_inverse: '/images/customers/logos/on-dark/tinloof.png',
    url: '/customers/tinloof',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'HappyTeams unlocks better performance and reduces cost with Supabase.',
    description:
      'How a bootstrapped startup migrated from Heroku to Supabase in 30 minutes and never looked back.',
    organization: 'HappyTeams',
    imgUrl: 'images/customers/logos/on-light/happyteams.png',
    logo: '/images/customers/logos/on-light/happyteams.png',
    logo_inverse: '/images/customers/logos/on-dark/happyteams.png',
    url: '/customers/happyteams',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title:
      'How Mobbin migrated 200,000 users from Firebase for a better authentication experience.',
    description:
      'Mobbin helps over 200,000 creators globally search and view the latest design patterns from well-known apps.',
    organization: 'Mobbin',
    imgUrl: 'images/customers/logos/on-light/mobbin.png',
    logo: '/images/customers/logos/on-light/mobbin.png',
    logo_inverse: '/images/customers/logos/on-dark/mobbin.png',
    url: '/customers/mobbin',
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Supabase migration drives shotgun to an 83% reduction in data infrastructure costs',
    description:
      "Explore how Shotgun achieved remarkable database efficiency and reduced costs by 80% through their successful migration to Supabase's managed services.",
    imgUrl: 'images/customers/logos/on-light/shotgun.png',
    logo: '/images/customers/logos/on-light/shotgun.png',
    logo_inverse: '/images/customers/logos/on-dark/shotgun.png',
    organization: 'Shotgun',
    url: '/customers/shotgun',
    path: '/customers/shotgun',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Nov 30, 2023',
      readLength: 3,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title:
      'Good Tape migrates to Supabase managed Postgres and Authentication and achieves database efficiency and a 60% cost reduction',
    description:
      "Explore how Good Tape achieved remarkable database efficiency and reduced costs by 60% through their successful migration to Supabase's managed services.",
    imgUrl: 'images/customers/logos/on-light/good-tape.png',
    logo: '/images/customers/logos/on-light/good-tape.png',
    logo_inverse: '/images/customers/logos/on-dark/good-tape.png',
    organization: 'Good Tape',
    url: '/customers/good-tape',
    path: '/customers/good-tape',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Oct 31, 2023',
      readLength: 4,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'How Next Door Lending leveraged Supabase to become a top 10 mortgage broker',
    description: '',
    imgUrl: 'images/customers/logos/on-light/next-door-lending.png',
    logo: '/images/customers/logos/on-light/next-door-lending.png',
    logo_inverse: '/images/customers/logos/on-dark/next-door-lending.png',
    organization: 'Next Door Lending',
    url: '/customers/next-door-lending',
    path: '/customers/next-door-lending',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Oct 25, 2023',
      readLength: 4,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Scaling securely: one million users in 7 months protected with Supabase Auth',
    description:
      'Learn how Pebblely, an AI image generation company, used Supabase Auth for rapid growth and adaptable security solutions.',
    imgUrl: 'images/customers/logos/on-light/pebblely.png',
    logo: '/images/customers/logos/on-light/pebblely.png',
    logo_inverse: '/images/customers/logos/on-dark/pebblely.png',
    organization: 'Pebblely',
    url: '/customers/pebblely',
    path: '/customers/pebblely',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Sep 29, 2023',
      readLength: 4,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Chatbase goes upmarket on Supabase',
    description:
      'The consolidation play that took a single founder from zero to 10 million in ARR, and the bet that takes him to 100.',
    imgUrl: 'images/customers/logos/on-light/chatbase.png',
    logo: '/images/customers/logos/on-light/chatbase.png',
    logo_inverse: '/images/customers/logos/on-dark/chatbase.png',
    organization: 'Chatbase',
    url: '/customers/chatbase',
    path: '/customers/chatbase',
    postMeta: {
      name: 'Prashant Sridharan',
      avatarUrl: 'https://avatars.githubusercontent.com/u/914007?v=4',
      publishDate: 'May 18, 2026',
      readLength: 12,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Quivr launch 5,000 Vector databases on Supabase.',
    description:
      'Learn how one of the most popular Generative AI projects uses Supabase as their Vector Store.',
    imgUrl: 'images/customers/logos/on-light/quivr.png',
    logo: '/images/customers/logos/on-light/quivr.png',
    logo_inverse: '/images/customers/logos/on-dark/quivr.png',
    organization: 'Quivr',
    url: '/customers/quivr',
    path: '/customers/quivr',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Sep 5, 2023',
      readLength: 6,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Berri AI Boosts Productivity by Migrating from AWS RDS to Supabase with pgvector.',
    description:
      'Learn how Berri AI overcame challenges with self-hosting their vector database on AWS RDS and successfully migrated to Supabase.',
    imgUrl: 'images/customers/logos/on-light/berriai.png',
    logo: '/images/customers/logos/on-light/berriai.png',
    logo_inverse: '/images/customers/logos/on-dark/berriai.png',
    organization: 'Berri AI',
    url: '/customers/berriai',
    path: '/customers/berriai',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Jun 6, 2023',
      readLength: 6,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Firecrawl switches from Pinecone to Supabase for PostgreSQL vector embeddings',
    description:
      'How Firecrawl boosts efficiency and accuracy of chat powered search for documentation using Supabase with pg_vector',
    imgUrl: 'images/customers/logos/on-light/firecrawl.png',
    logo: '/images/customers/logos/on-light/firecrawl.png',
    logo_inverse: '/images/customers/logos/on-dark/firecrawl.png',
    organization: 'Firecrawl.dev',
    url: '/customers/firecrawl',
    path: '/customers/firecrawl',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Feb 16, 2023',
      readLength: 6,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'HappyTeams unlocks better performance and reduces cost with Supabase.',
    description:
      'How a bootstrapped startup migrated from Heroku to Supabase in 30 minutes and never looked back.',
    imgUrl: 'images/customers/logos/on-light/happyteams.png',
    logo: '/images/customers/logos/on-light/happyteams.png',
    logo_inverse: '/images/customers/logos/on-dark/happyteams.png',
    organization: 'HappyTeams',
    url: '/customers/happyteams',
    path: '/customers/happyteams',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Feb 16, 2023',
      readLength: 6,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title:
      'Xendit use Supabase and create a full solution shipped to production in less than one week.',
    description:
      'As a payment processor, Xendit are responsible for verifying that all transactions are legal.',
    imgUrl: 'images/customers/logos/on-light/xendit.png',
    logo: '/images/customers/logos/on-light/xendit.png',
    logo_inverse: '/images/customers/logos/on-dark/xendit.png',
    organization: 'Xendit',
    url: '/customers/xendit',
    path: '/customers/xendit',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Feb 14, 2023',
      readLength: 6,
    },
    ctaText: 'View story',
  },
  {
    type: 'Customer Story',
    title: 'Replenysh uses Supabase to implement OTP in less than 24 hours.',
    description:
      'With Supabase, Replenysh gets a slick auth experience, reduces DevOps overhead, and continues to scale with Postgres.',
    imgUrl: 'images/customers/logos/on-light/replenysh.png',
    logo: '/images/customers/logos/on-light/replenysh.png',
    logo_inverse: '/images/customers/logos/on-dark/replenysh.png',
    organization: 'Replenysh',
    url: '/customers/replenysh',
    path: '/customers/replenysh',
    postMeta: {
      name: 'Paul Copplestone',
      avatarUrl: 'https://avatars0.githubusercontent.com/u/10214025?v=4',
      publishDate: 'Feb 14, 2023',
      readLength: 6,
    },
    ctaText: 'View story',
  },
]

export default data
