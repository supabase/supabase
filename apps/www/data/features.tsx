import {
  CsharpIcon,
  FlutterIcon,
  JsIcon,
  KotlinIcon,
  PythonIcon,
  SwiftIcon,
} from '~/components/svg-icons'
import {
  Activity,
  BarChart,
  Braces,
  Brain,
  ChartScatter,
  Clock,
  Cloud,
  CloudCog,
  Database,
  DatabaseBackup,
  DatabaseZap,
  Eye,
  FileCode2,
  FileStack,
  Folders,
  GitBranch,
  Globe,
  Image,
  KeyRound,
  Lock,
  Mail,
  MessageCircle,
  Package,
  Puzzle,
  RectangleEllipsis,
  Server,
  Shield,
  ShieldCheck,
  ShieldPlus,
  Smartphone,
  Terminal,
  UploadCloud,
  Users,
  UserX,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { FunctionComponent } from 'react'
import {
  PRODUCT,
  PRODUCT_MODULE,
  PRODUCT_MODULES_SHORTNAMES,
  PRODUCT_SHORTNAMES,
} from 'shared-data/products'

enum ADDITIONAL_PRODUCTS {
  PLATFORM = 'platform',
  STUDIO = 'studio',
}

/**
 * Placeholder in a feature description where the CTA button is rendered.
 * Renders as nothing in markdown; FeatureDescription splits on it.
 */
export const FEATURE_CTA_MARKER = '<!-- feature-cta -->'

export type FeatureProductType = PRODUCT | PRODUCT_MODULE | ADDITIONAL_PRODUCTS

export enum PRODUCT_STAGES {
  PRIVATE_ALPHA = 'Private Alpha',
  PUBLIC_ALPHA = 'Public Alpha',
  BETA = 'Beta',
  PUBLIC_BETA = 'Public Beta',
  GA = 'General Availability',
}

export type FeatureType = {
  /**
   * name of the feature
   */
  title: string
  /**
   * subtitle will be displayed in the feature card, after the title
   */
  subtitle: string
  /**
   * The body content in the feature page
   */
  description: string
  /**
   * slug of the feature page
   */
  slug: string
  /**
   * icon will be displayed in the feature card
   */
  icon: string | LucideIcon | FunctionComponent
  /**
   * Each feature belongs to one or more products
   */
  products: FeatureProductType[]
  /**
   * heroImage can be an absolute path to either:
   * - an image
   * - a youtube video
   * - a video sourced from supabase storage
   */
  heroImage: string
  /**
   * light-mode version image, if heroImage is not a video
   */
  heroImageLight?: string
  /**
   * omit the hero block (image, video, or icon placeholder) from the feature page
   */
  hideHero?: boolean
  /**
   * url to docs or blog page for this feature
   */
  docsUrl?: string
  /**
   * url to a related blog post
   */
  blogUrl?: string
  /**
   * label for the CTA button rendered at the `FEATURE_CTA_MARKER` position in the description.
   * Defaults to "Start your project".
   */
  ctaLabel?: string
  /**
   * feature metadata on its status
   */
  status?: {
    stage: PRODUCT_STAGES
    availableOnSelfHosted: boolean
    selfHostedTooling?: {
      label: string
      link: string
    }
  }
}

export const features: FeatureType[] = [
  // Database
  {
    title: 'Postgres database',
    subtitle: 'Every project is a full Postgres database.',
    description: `
Every Supabase project is a dedicated [Postgres database](https://www.postgresql.org/), which is a powerful, open source object-relational database. Start building for free.

${FEATURE_CTA_MARKER}

## Key benefits
1. Advanced data types: Utilize JSON, arrays, and custom types to store complex data structures efficiently.
2. Powerful indexing: Improve query performance with various indexing options, including B-tree, Hash, and GiST.
3. Full SQL support: Execute complex queries and leverage advanced SQL features for data manipulation and analysis.
4. ACID compliance: Ensure data integrity and consistency with Postgres's transactional capabilities.
5. Extensibility: Add custom functions and extensions to extend database functionality.
6. Scalability: Handle growing data volumes and user loads with Postgres's proven scalability.
7. Community support: Benefit from a large, active community and extensive documentation.
`,
    icon: Database,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/postgres-database.png',
    heroImageLight: '/images/features/postgres-database-light.png',
    docsUrl: 'https://supabase.com/docs/guides/database/overview',
    slug: 'postgres-database',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Vector database',
    subtitle: 'Store vector embeddings right next to the rest of your data.',
    description: `
Use the Supabase client libraries to store, index, and query your vector embeddings at scale.

${FEATURE_CTA_MARKER}

## Key benefits
1. Unified data storage: Keep vector embeddings and relational data in one place, simplifying your data architecture.
2. Efficient similarity search: Perform fast and accurate similarity searches on high-dimensional data.
3. Seamless integration: Easily incorporate vector search into existing applications without additional infrastructure.
4. Scalability: Handle large volumes of vector data with Postgres's proven scalability.
5. Cost-effective: Eliminate the need for separate vector databases, reducing infrastructure costs.
6. Advanced querying: Combine vector similarity search with traditional SQL queries for powerful hybrid searches.
7. Real-time updates: Continuously update and query vector data without complex ETL processes.
`,
    icon: ChartScatter,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: 'https://www.youtube-nocookie.com/embed/6xchFWcHkaI',
    docsUrl: 'https://supabase.com/docs/guides/ai',
    blogUrl: 'https://supabase.com/blog/openai-embeddings-postgres-vector',
    slug: 'vector-database',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Auto-generated REST API via PostgREST',
    subtitle: 'RESTful APIs auto-generated from your database.',
    description: `
Supabase automatically generates a comprehensive RESTful API from your database schema, powered by PostgREST. This feature dramatically accelerates development by eliminating the need to write boilerplate server-side code for basic CRUD operations.

## Key benefits
1. Rapid development: Instantly access your data through a RESTful API without writing any backend code.
2. Automatic updates: API endpoints automatically reflect changes in your database schema, ensuring consistency.
3. Flexible querying: Use powerful query parameters to filter, sort, and paginate data directly from API calls.
4. Custom operations: Easily expose custom database functions as API endpoints for complex operations.
5. Secure by default: Leverage Postgres's role-based access control for built-in API security.
6. Performance: Benefit from PostgREST's optimized query execution for efficient API responses.
7. Standardized interface: Work with a well-documented, consistent API across all your database tables.
`,
    icon: FileCode2,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/auto-generated-rest-api.png',
    heroImageLight: '/images/features/auto-generated-rest-api-light.png',
    docsUrl: 'https://supabase.com/docs/guides/api#rest-api-overview',
    slug: 'auto-generated-rest-api',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Auto-generated GraphQL API via pg_graphql',
    subtitle: 'Fast GraphQL APIs using our custom Postgres GraphQL extension.',
    description: `
Supabase offers lightning-fast GraphQL APIs through its custom-built Postgres GraphQL extension, _pg_graphql_.

## Key benefits
1. Simplified data fetching: Retrieve exactly the data you need in a single request, reducing over-fetching and under-fetching.
2. Automatic schema generation: GraphQL schema is automatically derived from your Postgres schema, ensuring consistency.
3. Real-time updates: Combine with Supabase's real-time features for live data subscriptions.
4. Improved performance: Leverage Postgres's query optimization capabilities for efficient GraphQL resolvers.
5. Type safety: Benefit from GraphQL's strong typing system, reducing runtime errors and improving developer experience.
6. Flexible querying: Allow clients to request complex, nested data structures in a single query.
7. Built-in documentation: Utilize GraphQL's introspection feature for self-documenting APIs.

## The auto-generated GraphQL API is particularly beneficial for:
- Single-page applications (SPAs) requiring efficient data loading
- Mobile apps needing to minimize data transfer
- Complex UIs with varying data requirements
- Projects requiring rapid iteration on data models
- Applications with deeply nested data structures
`,
    icon: Braces,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/auto-generated-graphql-api.png',
    heroImageLight: '/images/features/auto-generated-graphql-api-light.png',
    docsUrl: 'https://supabase.com/docs/guides/graphql/api',
    blogUrl: 'https://supabase.com/blog/pg-graphql',
    slug: 'auto-generated-graphql-api',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Database backups',
    subtitle: 'Projects are backed up daily with Point in Time recovery options.',
    description: `
Supabase offers comprehensive database backup solutions to protect your data and ensure business continuity. These include daily backups and Point-in-Time Recovery (PITR), providing robust safeguards against various disaster scenarios.

## Key features
1. Daily backups: Automatically created for all Pro, Team, and Enterprise plans.
   - Pro: 7 days retention
   - Team: 14 days retention
   - Enterprise: Up to 30 days retention
2. Point-in-Time Recovery (PITR): Available as an add-on for finer granularity.
   - Allows restoration to any point within seconds
   - Achieves a Recovery Point Objective (RPO) of two minutes in worst-case scenarios
3. Backup types:
   - Logical backups: Used for smaller databases (0-15GB)
   - Physical backups: Used for larger databases (>15GB) and projects with PITR or read replicas
4. Flexible restoration options: Restore to a specific daily backup or a precise moment with PITR.
5. Automated process: Backups are managed and monitored by the Supabase team.

## Database backups are crucial for:
- Protecting against accidental data loss or corruption
- Recovering from infrastructure failures
- Meeting regulatory compliance requirements
- Facilitating data migration or cloning for development

Supabase's backup solutions provide a balance of security, flexibility, and ease of use, ensuring your data remains protected and recoverable as your project grows.
`,
    icon: DatabaseBackup,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/backups.png',
    heroImageLight: '/images/features/backups-light.png',
    docsUrl: 'https://supabase.com/docs/guides/platform/backups',
    blogUrl: 'https://supabase.com/blog/postgres-point-in-time-recovery',
    slug: 'database-backups',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
      selfHostedTooling: {
        label: 'wal-g',
        link: 'https://github.com/wal-g/wal-g',
      },
    },
  },
  {
    title: 'Custom domains',
    subtitle: 'White-label the Supabase APIs for a branded experience.',
    description: `
Supabase's custom domain feature allows you to use your own domain for Supabase services, enhancing your application's branding and professionalism. Available as an add-on for paid plans, this feature offers two options: custom domains and vanity subdomains.

## Benefits:
- Branded experience for OAuth consent screens and API endpoints
- Improved portability between Supabase projects
- Consistent domain usage across development, staging, and production

## Custom domains are particularly useful for:
- Applications using Supabase Auth with OAuth
- APIs for third-party integrations or webhooks
- Long-term API versioning and management

By using custom domains, you create a more cohesive brand experience and gain flexibility in managing your application's infrastructure.
`,
    icon: Globe,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/custom-domains.png',
    heroImageLight: '/images/features/custom-domains-light.png',
    docsUrl: 'https://supabase.com/docs/guides/platform/custom-domains',
    blogUrl: 'https://supabase.com/blog/custom-domain-names',
    slug: 'custom-domains',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Custom Identity Providers',
    subtitle: 'Connect any OAuth2 or OIDC identity provider to Supabase Auth.',
    description: `Supabase Auth ships with 20+ built-in providers. For providers not on that list, Custom Identity Providers lets you add them in two ways:

- **OIDC providers** — supply an issuer URL and Supabase auto-fetches the discovery document, JWKS, and endpoints automatically.
- **OAuth2-only providers** — supply the authorization, token, and userinfo endpoint URLs directly for providers that don't expose an OIDC discovery document.

Once configured, your users sign in with \`signInWithOAuth({ provider: 'custom:my-provider' })\`, the same call used for any built-in provider. Same client libraries (JS, Flutter, Swift, Kotlin), same RLS enforcement, no special client-side handling required.

## Key benefits
1. Auto-discovery (OIDC): Supply an issuer URL and Supabase resolves the discovery document, JWKS, and endpoints automatically. No manual endpoint wiring.
2. Manual endpoint control (OAuth2): Supply the authorization URL, token URL, and userinfo URL directly for providers without OIDC discovery.
3. Any provider: GitHub Enterprise Server, regional compliance IdPs, internal OAuth2 servers, and proprietary identity systems. If it speaks OAuth2 or OIDC, it works.
4. PKCE by default: All custom providers use PKCE (Proof Key for Code Exchange) automatically. No client-side changes needed.
5. Same sign-in flow: One code path for all OAuth flows. Same client libraries and RLS enforcement as built-in providers.
6. Multi-platform support: List additional client IDs via \`acceptable_client_ids\` for web, iOS, and Android apps.
7. Full management via Dashboard and Admin API: Create, update, rotate secrets, toggle enabled state, or delete providers without touching your code.
8. Email-optional: Providers that don't return an email address are supported via the \`email_optional\` setting.
9. Custom authorization params: Append extra query parameters to the authorization URL for consent screens, offline access, login hints, and more.

## Custom Identity Providers are valuable for:
- Teams using a SAML-to-OIDC bridge, GitHub Enterprise Server, or GitLab self-managed for SSO
- Applications in regulated industries with mandated regional identity providers
- Internal tools authenticating against a company's custom OAuth2 server
- Platforms with proprietary OAuth2 implementations that don't expose a discovery document
- Platforms integrating with niche identity networks (gaming, healthcare, device-based auth)
- Multi-platform apps (web, iOS, Android) needing unified auth across client IDs
- Enterprise buyers evaluating Supabase Auth for compliance-sensitive deployments
- Developers who need precise control over endpoint configuration`,
    icon: Shield,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: 'https://www.youtube-nocookie.com/embed/WrX3FfKj6I8',
    docsUrl: 'https://supabase.com/docs/guides/auth/custom-oauth-providers',
    blogUrl: 'https://supabase.com/blog/custom-oauth-oidc-providers',
    slug: 'custom-oidc-providers',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Network restrictions',
    subtitle: 'Restrict IP ranges that can connect to your database.',
    description: `
Supabase's Network Restrictions feature allows you to control which IP addresses or ranges can access your database, enhancing your application's security and helping you meet compliance requirements.

## Key features
1. IP-based access control: Limit database connections to specific IPv4 and IPv6 ranges.
2. Flexible configuration: Easily manage restrictions via Dashboard or CLI.
3. Environment-specific rules: Set different access policies for development, staging, and production.
4. Pre-authentication barrier: Restrictions are enforced before database credential checks.

## Benefits:
- Enhanced security: Reduce the attack surface by limiting access to trusted IP addresses.
- Compliance support: Meet regulatory requirements for data access control in various industries.
- Granular control: Tailor access rules to your specific network infrastructure needs.
- Additional protection layer: Mitigate risks even if database credentials are compromised.

## Network Restrictions are particularly valuable for:
- Enterprise applications handling sensitive data
- Financial services and healthcare systems with strict compliance requirements
- Government and public sector projects needing stringent security measures
- Multi-tenant SaaS platforms isolating client data access

By implementing Network Restrictions, you create a more secure environment for your data, demonstrating a commitment to protection that builds trust with users and stakeholders. This feature provides a crucial first line of defense against unauthorized access attempts, complementing other security measures like strong authentication and encryption.
`,
    icon: UserX,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/network-restrictions.png',
    heroImageLight: '/images/features/network-restrictions-light.png',
    docsUrl: 'https://supabase.com/docs/guides/platform/network-restrictions',
    slug: 'network-restrictions',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'SSL enforcement',
    subtitle: 'Enforce secure connections to your Postgres clients.',
    description: `
Supabase's Postgres SSL Enforcement feature allows you to mandate SSL connections to your database, enhancing security by encrypting data in transit and protecting against potential attacks.

## Key features
1. Optional enforcement: Enable or disable SSL requirements to balance security and client compatibility.
2. Comprehensive protection: Applies to both direct Postgres and connection pooler (Supavisor) connections.
3. Flexible configuration: Manage settings via Dashboard or CLI.
4. Support for various SSL modes: Including the highly secure 'verify-full' mode.

## Benefits:
- Data encryption: Protect all information transmitted between your application and the database.
- Integrity assurance: Prevent data tampering during transmission.
- Authentication: Ensure connections are made to the genuine database server.
- Compliance support: Meet industry standards and regulatory requirements for data protection.
- Simplified security: Automatically enforce best practices for secure database connections.

## SSL Enforcement is particularly valuable for:
- Applications handling sensitive user data
- Financial services requiring secure transactions
- Healthcare applications managing patient information
- E-commerce platforms processing payment data
- Any application prioritizing data privacy and integrity

By enabling SSL Enforcement, you implement a fundamental best practice in data protection. This feature ensures that every interaction with your database is encrypted and secure, whether from application servers, admin tools, or API calls.
`,
    icon: ShieldCheck,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/ssl-enforcement.png',
    heroImageLight: '/images/features/ssl-enforcement-light.png',
    docsUrl: 'https://supabase.com/docs/guides/platform/ssl-enforcement',
    slug: 'ssl-enforcement',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Database token access',
    subtitle: 'Connect to Postgres with a Supabase access token instead of the database password.',
    description: `
Database token access replaces the database password with a Supabase access token. Team members, approved OAuth apps, and automated jobs each connect with their own token. You decide which Postgres roles each person can assume, for how long, and from which networks.

Database token access is in public alpha on the Supabase platform. In the Supabase Dashboard, turn on the [Database token access feature preview](/dashboard/project/_/database/settings?featurePreviewModal=supabase-ui-jit-db-access) to manage it.

## Key features
1. Personal credentials: Each team member connects with their own token. Nobody needs the \`postgres\` password.
2. Supabase access tokens: Connect with a personal access token or an approved OAuth app's token. A scoped personal access token needs the Database token access permission. Vercel Marketplace projects can also connect with Vercel resource tokens.
3. Member access rules: Map each team member to the Postgres roles they can assume. The role's own permissions apply.
4. Expiry and network limits: End a rule on a date you set. Limit it to the IP ranges a team member connects from.
5. Preview branches: Rules on your main project apply to all of its preview branches. You can also limit a role to preview branches only.
6. Existing connection strings: Replace the password in a direct or shared pooler connection string with your token and connect as a role your member access rule allows. Direct connections work as they are. Shared pooler connections also need SSL and the \`jit=true\` option.

## Database token access is particularly valuable for:
- Teams where everyone connects to the database directly or through the shared pooler
- Contractors and support engineers who need database access for a limited time
- CI jobs such as GitHub Actions that should use their own scoped token instead of the role's password
- Removing one person's access without rotating the database password

## Frequently asked questions

### Which permission does a scoped personal access token need?

When you create the token, set **Database token access** to at least **Read only** for the project.

### Does the role's password stop working?

No. The role's own password keeps working. Long-lived service connections that use it don't change.

### Does removing access close open connections?

No. Removing access, an expiry passing, or a revoked token blocks new connections only. Connections that are already open remain open until you terminate them.

The shared pooler in transaction mode is the exception. After one of these changes it can disconnect clients, including team members whose access hasn't changed. Reconnect with a valid token to continue.

Revoking a Trusted Partner app also closes the app's open connections. See [OAuth apps with database token access](/docs/guides/integrations/build-a-supabase-oauth-integration/manage-oauth-app-access#oauth-apps-with-database-token-access).

### What does a project need?

The project needs SSL enforcement turned on and Postgres 17.6.1.081 or later.
`,
    icon: KeyRound,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '',
    hideHero: true,
    docsUrl: 'https://supabase.com/docs/guides/platform/database-token-access',
    slug: 'database-token-access',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Branching',
    subtitle: 'Test schema changes without touching production.',
    description: `
Branching without Git is the default for every Supabase project. Create a branch from the Supabase Dashboard, make schema changes, review the diff, and merge. Git-based branching stays fully supported for teams that manage migrations in version control, and GitHub-connected branches are now ready nearly five times faster than before.

## Two ways to branch

**Dashboard branching (default)**
Create branches directly from the Supabase Dashboard. Each branch gets its own Postgres instance with your current production schema. Make changes in the SQL Editor or Table Editor, preview the diff, and merge. The whole workflow stays inside Supabase.

**Git-based branching**
Connect a GitHub repo to your project. Migrations live in version control, and branches are created when you open a pull request and cleaned up when it closes.

## Key features
1. No-Git workflow: Create and merge branches from the dashboard with no GitHub connection.
2. Git-based workflow: Optionally integrate with GitHub for pull request-driven schema reviews.
3. Inherited configuration: Each branch has its own Supabase instance with separate API credentials and starts with its base project's Postgres, Auth, Storage, network, and Edge Functions configuration.
4. Fast provisioning: GitHub-connected branches are ready in about 20 seconds at the median, down from about a minute and a half.
5. Automatic migrations: Runs new migrations when changes are pushed to \`./supabase/migrations\`.
6. Data seeding: Seed branches with sample data from \`./supabase/seed.sql\`.
7. Merge requests: Review schema diffs and merge directly in the dashboard.
8. CI/CD integration: Supports preview deployments with hosting providers like Vercel.

## When to use branching
- Developers prototyping schema changes who want fast iteration without upfront configuration
- AI agents that create and manage database branches programmatically
- Teams managing migrations in Git who want PR-driven schema reviews
- CI/CD pipelines that ship database changes alongside application code
`,
    icon: GitBranch,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/branching.png',
    heroImageLight: '/images/features/branching-light.png',
    docsUrl: 'https://supabase.com/docs/guides/deployment/branching',
    blogUrl: 'https://supabase.com/blog/branching-2-0',
    slug: 'branching',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Terraform provider',
    subtitle: 'Manage Supabase projects from your Terraform configuration.',
    description: `
Use the Supabase Terraform provider to create projects and manage their settings, branches, API keys, Edge Functions, and third-party auth alongside the rest of your infrastructure. Run \`terraform plan\` to see each change before \`terraform apply\` sends it to your project. The provider is in Beta, so breaking changes wait for the next major release, and your existing configurations keep working. The repo is \`supabase/terraform-provider-supabase\` and the registry address is \`supabase/supabase\`. The Supabase SDK team maintains the provider, reviews community pull requests, and publishes its releases.

## Key benefits
1. Projects in code: Declare a project with \`supabase_project\`, so you can stand up another environment without clicking through the dashboard.
2. Settings in pull requests: Put your API, Auth, database, network, and Storage settings in \`supabase_settings\`, so a change can go through a pull request before it reaches production.
3. Preview branches: Pass production's API settings to every branch with \`for_each\`, so you test against the same ones you ship.
4. Edge Functions and secrets: Deploy a function with \`supabase_edge_function\` and set the project's function secrets with \`supabase_edge_function_secrets\`, so both ship in one \`terraform apply\`.
5. API keys and third-party auth: Create API keys with \`supabase_apikey\` and register an identity provider such as Auth0 with \`supabase_third_party_auth\`, so your project accepts the tokens that provider issues.

## When to use the Terraform provider
- Your staging and production settings keep drifting apart (the same \`supabase_settings\` values declared for both)
- Each preview branch needs the same API settings as production (\`for_each\` over your branches)
- Terraform manages the rest of your stack, but you still set up Supabase by hand (the \`supabase/supabase\` provider in the same configuration)

## Get started
Create a personal access token under **Account preferences > Access Tokens**, set it as \`SUPABASE_ACCESS_TOKEN\`, and add the \`supabase/supabase\` provider to your configuration. The [Supabase Terraform guide](https://supabase.com/docs/guides/iac/terraform) shows how to import an existing project, and the [Terraform Registry](https://registry.terraform.io/providers/supabase/supabase/latest/docs) lists every resource.
`,
    icon: Package,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/features/terraform-provider.png',
    heroImageLight: '/images/features/terraform-provider-light.png',
    docsUrl: 'https://supabase.com/docs/guides/iac/terraform',
    blogUrl: 'https://supabase.com/blog/official-supabase-sdks',
    slug: 'terraform-provider',
    status: {
      stage: PRODUCT_STAGES.BETA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Read replicas',
    subtitle: 'Isolate heavy workloads and reduce global latency',
    description: `
Supabase Read Replicas distribute read traffic across multiple databases. Use them to isolate analytics workloads from production, reduce latency for global users or scale read capacity beyond a single database.

## Key features

1. Workload Isolation: Run heavy read queries (analytics, reports, exports, batch jobs) on dedicated replicas without impacting production response times.
2. Multi-region deployment: Deploy replicas in regions closer to your users. European users query European databases.
3. Dedicated endpoints: Each replica provides separate database and API connection strings for direct access.
4. Automatic routing: API load balancer routes GET requests to the nearest available replica.
5. Centralized configuration: Settings are propagated across all databases in a project.
6. Monitoring tools: Track replication lag and resource usage directly in the Supabase Dashboard.

## When to use Read Replicas

- Your analytics team's reports slow down production (workload isolation)
- Users in Europe or Asia experience 100-150ms latency (geo-distribution)
- You've reached 16XL and need more read capacity (horizontal scaling)
- Your workload is 80%+ reads and needs to scale independently of writes

## Get Started

Deploy your first Read Replica in minutes from Project Settings > Infrastructure. Choose a region—same region for analytics isolation, different region for geo-distribution. Select a compute size to match your workload.
`,
    icon: Database,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: 'https://www.youtube-nocookie.com/embed/PX3R1fXjJ2M',
    docsUrl: 'https://supabase.com/docs/guides/platform/read-replicas',
    blogUrl: 'https://supabase.com/blog/introducing-read-replicas',
    slug: 'read-replicas',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Postgres Extensions',
    subtitle: 'Enhance your database with popular Postgres extensions.',
    description: `
Supabase supports a wide array of Postgres extensions, allowing you to enhance your database with additional functionalities. These extensions enable you to tailor your database to specific needs, from geospatial data to full-text search and advanced analytics.

## Key features
1. Pre-installed extensions: Supabase comes with over 50 pre-configured extensions.
2. Easy management: Enable or disable extensions via the dashboard or SQL commands.
3. Flexible installation: Install custom SQL extensions using Supabase's SQL editor.
4. Automatic upgrades: Access new extension versions through infrastructure upgrades.
5. Schema control: Most extensions are installed under the extensions schema.

## Benefits:
- Enhanced functionality: Add specialized features to your database without changing your application architecture.
- Optimized performance: Leverage extensions for efficient data processing and querying.
- Flexibility: Choose from a vast ecosystem of extensions to meet your project requirements.
- Easy integration: Incorporate powerful features into your existing database structure.
- Cost-effective solutions: Implement complex features without separate, specialized databases.

Popular Postgres extensions supported by Supabase include:
- PostGIS: For working with geospatial data
- pgvector: Enables efficient similarity search and machine learning operations
- pgcrypto: Provides cryptographic functions
- pgjwt: Allows for JSON Web Token (JWT) generation and verification
- pg_net: Enables making HTTP requests from the database
- pgroonga: Provides full-text search capabilities for various languages

Postgres extensions are valuable for a wide range of applications, from GIS and machine learning projects to security-focused applications and IoT systems dealing with time-series data.

By leveraging these extensions, you can implement complex features more easily, reduce the need for external services, and tailor your database to specific project requirements.
`,
    icon: Puzzle,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/postgres-extensions.png',
    heroImageLight: '/images/features/postgres-extensions-light.png',
    docsUrl: 'https://supabase.com/docs/guides/database/extensions',
    slug: 'postgres-extensions',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Dedicated Poolers',
    subtitle: 'Co-located connection pooler for maximum performance.',
    description: `Every project on Micro Compute and above includes a dedicated PgBouncer instance co-located with your database. Dedicated Poolers work alongside Supavisor as an alternative connection pooling option, providing IPv4 compatibility and prepared statement support.

## Key benefits
1. IPv4 compatibility: Unlike Supavisor's transaction mode, Dedicated Poolers support IPv4 connections.
2. Prepared statements: Full support for prepared statements, not available in Supavisor transaction mode.
3. Flexible pooler selection: Swap between Supavisor and PgBouncer pooler types based on your needs.
4. Independent connection limits: Each pooler has its own client connection limits.
5. Shared pool sizing: Both poolers share the same pool size setting but operate independently.
6. Maximum performance: Co-located with your database for minimal latency.

## Dedicated Poolers are valuable for:
- Applications requiring IPv4 compatibility
- Workloads using prepared statements
- Projects needing dedicated connection pooling resources
- High-performance applications requiring co-located infrastructure

Dedicated Poolers provide an alternative to Supavisor for specific use cases, giving you maximum flexibility in how you manage database connections.`,
    icon: Database,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '',
    docsUrl:
      'https://supabase.com/docs/guides/database/connecting-to-postgres/pooling-and-limits#shared-pooler',
    blogUrl: 'https://supabase.com/blog/dedicated-poolers',
    slug: 'dedicated-poolers',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Foreign Data Wrappers',
    subtitle: 'Query external data sources as Postgres tables.',
    description: `Foreign Data Wrappers allow you to query external data sources—databases, APIs, services—as if they were native Postgres tables. Built on Supabase's open-source Wrappers framework written in Rust, this feature transforms how you integrate external data into your application.

## Key benefits
1. Query external data as tables: Access Stripe, Firebase, ClickHouse, BigQuery, Airtable, S3, and more using SQL.
2. No data movement: Data remains in the remote server, eliminating ETL overhead.
3. WebAssembly support: Easier FDW development with Wasm compatibility.
4. SQL-native: Just SQL—no new tools to learn.
5. On-demand data: Always up-to-date without scheduled syncs.
6. Cost savings: Less infrastructure to manage compared to traditional ETL tools.

## Security considerations
Foreign Data Wrappers should be stored in private schemas and do not provide Row Level Security. Use Database Functions with security definer if you need to expose data publicly.

## Foreign Data Wrappers are valuable for:
- Integrating payment data from Stripe
- Syncing data from Firebase or other databases
- Querying analytics data from BigQuery or ClickHouse
- Accessing files from S3
- Any scenario requiring real-time external data access

Foreign Data Wrappers simplify data integration by bringing external data into your Postgres environment without complex ETL pipelines.`,
    icon: Database,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/database/extensions/wrappers/overview',
    blogUrl: 'https://supabase.com/blog/postgres-foreign-data-wrappers-rust',
    slug: 'foreign-data-wrappers',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Supabase Pipelines',
    subtitle: 'Bring your Postgres data into your analytics stack.',
    description: `Supabase Pipelines sends data from Supabase Postgres to BigQuery, ClickHouse, DuckLake, or Snowflake in near real time. Build reports on recent application data in the tools your team already uses.

## Key benefits

- **Start with the data you already have.** Choose which tables to replicate and which ones to include in the first copy.
- **Keep reporting queries off your production database.** Run large reports and dashboards at your destination, leaving Postgres to serve your app.
- **See how current your data is.** Supabase runs the pipeline. In the Dashboard, see which tables are live, check how far behind replication is, and review errors.

## When to use Pipelines

- **Business reporting.** Bring orders, customer accounts, and billing records together to track revenue and retention.
- **Product analytics.** Combine signup and activity data to find where users get stuck during onboarding.
- **Customer dashboards.** Give customers a view of how they use your product over time.

## Get started

Pipelines is available on Pro, Team, and Enterprise plans. In the Supabase Dashboard, go to **Database > Pipelines** and click **Add pipeline**. The [destination guides](/docs/guides/database/replication#supported-destinations) cover the requirements and walk you through setup.`,
    icon: CloudCog,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: 'https://www.youtube-nocookie.com/embed/8o3duiYqppA',
    docsUrl: 'https://supabase.com/docs/guides/database/replication/pipelines',
    blogUrl: 'https://supabase.com/blog/introducing-supabase-pipelines',
    slug: 'supabase-pipelines',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Database Webhooks',
    subtitle: 'Trigger external payloads on database events.',
    description: `
Database Webhooks allow you to send real-time data from your database to another system whenever a table event occurs. You can hook into three table events: INSERT, UPDATE, and DELETE, with all events fired after a database row is changed. This feature provides a convenient way to integrate your Supabase database with external applications and services.

## Key benefits
1. Real-time data transfer: Automatically send data to external systems in response to database changes, ensuring timely updates.
2. Flexibility: Configure webhooks for specific tables and events, allowing for tailored integrations based on your application's needs.
3. Asynchronous processing: Built on the pg_net extension, webhooks operate asynchronously, preventing long-running network requests from blocking database operations.
4. Easy setup: Create webhooks directly from the Supabase Dashboard or through SQL statements, making integration straightforward.
5. Payload customization: Automatically generated payloads provide relevant data about the event, including the new and old record states.

This feature is particularly useful for developers looking to automate workflows and integrate their databases with third-party services like payment processors or notification systems.
`,
    icon: Cloud,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '/images/features/database-webhooks.png',
    heroImageLight: '/images/features/database-webhooks-light.png',
    docsUrl: 'https://supabase.com/docs/guides/database/webhooks',
    slug: 'database-webhooks',
    status: {
      stage: PRODUCT_STAGES.BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Vault',
    subtitle: 'Manage secrets safely in Postgres.',
    description: `
Vault is a Postgres extension and accompanying Supabase UI that simplifies the secure storage of encrypted secrets and other sensitive data in your database. This feature allows developers to utilize Postgres in innovative ways beyond its standard capabilities.

## Key benefits:
1. Secure storage: Secrets are stored on disk in an encrypted format, ensuring they remain protected even in backups or replication streams.
2. Easy management: The Supabase dashboard UI makes it simple to store and manage secrets, including environment variables and API keys.
3. Flexible encryption: Users can create custom encryption keys for different purposes, enhancing data security.
4. Seamless access: Secrets can be accessed from SQL as easily as querying a table, facilitating their use in Postgres Functions, Triggers, and Webhooks.
5. Robust security features: The Vault employs authenticated encryption to ensure that secrets cannot be forged or decrypted without proper authorization.

This feature is particularly useful for teams looking to enhance their security posture by managing sensitive data directly within their database environment.
`,
    icon: Lock,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: 'https://supabase.com/docs/img/guides/database/vault-hello-compressed.mp4',
    docsUrl: 'https://supabase.com/docs/guides/database/vault',
    blogUrl: 'https://supabase.com/blog/supabase-vault',
    slug: 'vault',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Supavisor',
    subtitle: 'A scalable connection pooler for Postgres.',
    description: `
Supavisor is a cloud-native connection pooler designed for Postgres, built to handle millions of connections efficiently. It was developed in Elixir and integrates advanced features such as query load balancing, named prepared statement support, and query cancellation. Supavisor enhances the performance of Postgres by managing connections effectively, ensuring that applications can scale seamlessly under heavy loads.

## Key benefits:
1. Scalable Architecture: Supports high concurrency and rapid I/O, making it suitable for applications with significant connection demands.
2. Query Load Balancing: Automatically distributes read requests across primary and replica servers to optimize performance.
3. Named Prepared Statements: Allows clients to reuse query plans across connections, improving efficiency and reducing overhead.
4. Query Cancellation: Provides the ability to cancel long-running queries easily, enhancing user experience during database interactions.
5. Easy Integration: New Supabase projects come with a Supavisor connection string by default, simplifying setup for developers.

This feature is particularly valuable for teams looking to optimize their database interactions and ensure robust performance as their applications scale.
`,
    icon: Zap,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: 'https://www.youtube-nocookie.com/embed/ogYNmJOFEpk',
    docsUrl: 'https://supabase.com/docs/guides/database/connecting-to-postgres/pooling-and-limits',
    blogUrl: 'https://supabase.com/blog/supavisor-postgres-connection-pooler',
    slug: 'supavisor',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_BETA,
      availableOnSelfHosted: true,
    },
  },
  // Realtime
  {
    title: 'Realtime - Postgres changes',
    subtitle: 'Receive your database changes through websockets.',
    description: `
Supabase's Realtime Postgres Changes feature allows you to listen to database changes in real-time using the Realtime system. This capability enables you to build responsive, live-updating applications that reflect database changes instantly.

## Key features
1. Event-based listening: Subscribe to INSERT, UPDATE, DELETE, or all (*) events.
2. Schema and table targeting: Listen to changes in specific schemas or tables.
3. Granular filtering: Apply filters on one or more columns to receive only relevant changes.
4. Multiple subscriptions: Listen to different combinations of events, schemas, and tables in a single channel.
5. Row-level security integration: Respect database permissions when broadcasting changes.
6. Column selection: Opt in to receive only the columns you choose in the event payload, with the primary key always included.

## Benefits:
- Real-time updates: Receive instant notifications when data changes, enabling live-updating UIs.
- Efficient data syncing: Keep client-side data in sync with the database without constant API calls.
- Flexible subscriptions: Tailor your subscriptions to specific events, schemas, tables, or conditions.
- Improved user experience: Provide users with up-to-date information without page refreshes.
- Simplified architecture: Implement real-time features without separate messaging systems.

## Postgres Changes are valuable for:
- Collaborative applications where multiple users work on shared data
- Real-time dashboards and analytics platforms
- Live chat and messaging systems
- Applications requiring instant updates based on database changes
`,
    icon: DatabaseZap,
    products: [PRODUCT_SHORTNAMES.REALTIME],
    heroImage: 'https://www.youtube-nocookie.com/embed/_-y_Lnujq64',
    docsUrl: 'https://supabase.com/docs/guides/realtime/postgres-changes',
    blogUrl: 'https://supabase.com/blog/postgres-changes-filters-and-column-selection',
    slug: 'realtime-postgres-changes',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Realtime - Broadcast',
    subtitle: 'Send messages between connected users through websockets.',
    description: `
Supabase's Realtime Broadcast feature enables real-time communication between connected clients using the Realtime system. This functionality allows you to build interactive, collaborative applications where users can instantly share messages or data in real-time.

## Key features
1. Channel-based messaging: Send and receive messages within specific channels or rooms.
2. Event filtering: Subscribe to specific event types for targeted message handling.
3. Flexible payload: Transmit various types of data in the message payload.
4. Self-send option: Configure channels to receive messages sent by the sender.
5. Message acknowledgment: Confirm message receipt by the Realtime server.
6. REST API support: Send broadcast messages without an established WebSocket connection.

## Benefits:
- Instant communication: Enable real-time messaging and data sharing between users.
- Low latency: Achieve near-instantaneous data transmission for time-sensitive applications.
- Flexible implementation: Use WebSocket connections or REST API calls to send messages.
- Simplified architecture: Build real-time features without managing complex messaging infrastructure.
- Enhanced user engagement: Create interactive, collaborative experiences that keep users connected.

## Realtime Broadcast is particularly valuable for:
- Chat applications and messaging platforms
- Collaborative tools like shared documents or whiteboards
- Multiplayer games requiring real-time state synchronization
- Live auction or bidding systems
- Real-time commenting systems for blogs or social media platforms
- Interactive presentations or educational platforms

Supabase's Realtime Broadcast feature provides a powerful tool for creating responsive, real-time applications with minimal setup and infrastructure management.
`,
    icon: MessageCircle,
    products: [PRODUCT_SHORTNAMES.REALTIME],
    heroImage: 'https://www.youtube-nocookie.com/embed/_-y_Lnujq64',
    docsUrl: 'https://supabase.com/docs/guides/realtime/broadcast',
    blogUrl: 'https://supabase.com/blog/supabase-realtime-multiplayer-general-availability',
    slug: 'realtime-broadcast',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Realtime - Presence',
    subtitle: 'Synchronize shared state between users through websockets.',
    description: `
Supabase's Realtime Presence feature allows you to track and synchronize shared state between connected users in real-time. This capability enables you to build collaborative applications where users can see each other's status, actions, or any custom state information instantly.

## Key features
1. Real-time state synchronization: Track and update shared state across multiple clients.
2. Event-based tracking: Listen to 'sync', 'join', and 'leave' events for state changes.
3. Custom state definition: Share any type of state information between users.
4. Unique client identification: Use auto-generated or custom keys to identify clients.
5. Channel-based organization: Group users and their states into specific channels or rooms.
6. Easy state management: Track, untrack, and update state with simple method calls.

## Benefits:
- Real-time user tracking: Monitor which users are currently active or online.
- Enhanced interactivity: Create more engaging, collaborative user experiences.
- Reduced complexity: Implement shared state features without building custom synchronization logic.
- Flexible use cases: Adapt the feature for various applications, from simple online indicators to complex collaborative tools.

## Realtime Presence is particularly valuable for:
- Collaborative document editing platforms
- Multiplayer games showing player positions or status
- Team collaboration tools with user availability indicators
- Live streaming platforms displaying viewer counts and engagement
- Project management applications with real-time task assignments
- Social media platforms showing active users in a group or chat

Supabase's Realtime Presence feature provides a powerful tool for creating interactive, real-time applications that require shared state management, allowing developers to focus on creating unique and valuable user experiences.
`,
    icon: Users,
    products: [PRODUCT_SHORTNAMES.REALTIME],
    heroImage: 'https://www.youtube-nocookie.com/embed/_-y_Lnujq64',
    docsUrl: 'https://supabase.com/docs/guides/realtime/presence',
    slug: 'realtime-presence',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Realtime - Broadcast Authorization',
    subtitle: 'Control access to broadcast channels in real-time.',
    description: `
The Realtime Broadcast Authorization feature allows you to manage access permissions for broadcast channels in your application. This functionality ensures that only authorized users can listen to specific channels, enhancing security and control over real-time data streams.

Key benefits:
1. Secure access control: Implement fine-grained access control over who can receive broadcast messages in real-time.
2. Customizable permissions: Define specific authorization rules based on user roles or attributes.
3. Enhanced user experience: Ensure that users only receive relevant updates based on their permissions.
4. Easy integration with existing systems: Seamlessly integrate broadcast authorization into your current application architecture.
5. Comprehensive documentation available: Access detailed guides on how to implement broadcast authorization effectively.

This feature is particularly valuable for applications that require controlled access to live data streams, such as chat applications or collaborative tools.
`,
    icon: Shield,
    products: [PRODUCT_SHORTNAMES.REALTIME, PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: 'https://www.youtube-nocookie.com/embed/IXRrU9MpA8Q',
    docsUrl: 'https://supabase.com/docs/guides/realtime/authorization#broadcast',
    blogUrl: 'https://supabase.com/blog/supabase-realtime-broadcast-and-presence-authorization',
    slug: 'realtime-broadcast-authorization',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Realtime - Presence Authorization',
    subtitle: 'Manage presence information securely in real-time.',
    description: `
The Realtime Presence Authorization feature enables you to control access permissions related to presence information in your application. This allows you to manage who can see the online status of other users in real-time, enhancing privacy and security within collaborative environments.

Key benefits:
1. Controlled Visibility of Presence Data: Ensure that only authorized users can view the online status of others, protecting user privacy.
2. Customizable Presence Rules: Define specific rules based on user roles or attributes for who can see presence information.
3. Improved User Experience: Enhance collaboration by providing relevant presence information while maintaining security protocols.
4. Seamless Integration: Easily incorporate presence authorization into existing systems without significant overhead.
5. Detailed Implementation Guides: Access comprehensive documentation on how to implement presence authorization effectively.

This feature is particularly useful for collaborative applications where knowing the online status of team members is crucial while ensuring privacy and security are maintained.`,
    icon: Eye,
    products: [PRODUCT_SHORTNAMES.REALTIME, PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: 'https://www.youtube-nocookie.com/embed/IXRrU9MpA8Q',
    docsUrl: 'https://supabase.com/docs/guides/realtime/authorization#presence',
    blogUrl: 'https://supabase.com/blog/supabase-realtime-broadcast-and-presence-authorization',
    slug: 'realtime-presence-authorization',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Realtime - Broadcast from the Database',
    subtitle: 'Trigger broadcast messages directly from Postgres.',
    description: `Broadcast from Database allows you to trigger Realtime broadcast messages directly from your database using Postgres triggers. Messages are read from the WAL and stored in the realtime.message table, automatically deleted after 3 days.

## Key benefits
1. Database-native broadcasting: Trigger broadcasts using Postgres functions and triggers.
2. WAL-based delivery: Reads from the Write Append Log for reliable message delivery.
3. Topic-based routing: Define topic patterns to send messages to specific channels.
4. RLS integration: Messages tested against Row Level Security policies before sending.
5. Format compatibility: Use realtime.broadcast_changes for Postgres Changes-compatible format.

## How it works
Create a trigger function using realtime.broadcast_change, set up triggers on your tables for INSERT/UPDATE/DELETE, and define topic patterns. Clients subscribe to specific topics to receive events in real-time.

## Broadcast from Database is valuable for:
- Notifying users of changes to specific records
- Real-time collaborative features
- Activity feeds and live notifications
- Database-driven real-time updates

## Security
Supabase Admin role connects to the database and tests messages against RLS policies. Transactions are rolled back after authorization checks.

Broadcast from Database provides a powerful way to trigger real-time events directly from your database logic.`,
    icon: DatabaseZap,
    products: [PRODUCT_SHORTNAMES.REALTIME],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/realtime/broadcast#broadcast-from-database',
    blogUrl: 'https://supabase.com/blog/realtime-broadcast-from-database',
    slug: 'realtime-broadcast-from-database',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Realtime - Replay',
    subtitle: 'Send users the recent Broadcast messages they missed.',
    description: `Use Realtime Replay to send a user the recent Broadcast messages they missed when they join a private channel late or lose the connection. Realtime stores the messages you choose as rows in \`realtime.messages\`, a table in your own database, and sends the most recent ones to a client that joins. Realtime keeps the messages for 72 hours, so you don't need to build a messages table and a trigger to keep recent messages.

${FEATURE_CTA_MARKER}

## Key benefits
1. Users get the recent messages they missed: A client that joins a private channel with \`replay\` gets the most recent stored messages, so a user who joins late or reconnects sees what was sent while they were away.
2. Replay covers messages from every source: A user who joins late gets messages sent from a client, the REST API, and Broadcast from Database. Realtime stores client and REST API messages when you set \`persist\`, and always stores messages from Broadcast from Database.
3. You choose which messages to store: Your app sets \`persist\` on each message in \`send()\`, so messages you don't mark, like a typing indicator, stay out of your database.
4. Your policies decide who can store: A Row Level Security policy on \`realtime.messages\` decides which users can store messages, so you control who adds rows to your database.
5. Know when a message is stored: Set \`ack: true\` on the channel, and \`send()\` with \`persist\` returns \`'ok'\` only after Realtime stores the message, so your app knows the message is there for a user who joins later.
6. Stored messages are rows you can query: Each stored message is a row in \`realtime.messages\`, so a SQL query shows you the recent messages sent in a room.

## When to use Realtime Replay
- A user's browser tab goes into the background, and the user misses messages while the connection is gone. The client joins the channel again with \`replay\` and gets the most recent stored messages.
- A user joins a chat room or a live event feed late. Send each message with \`persist\`, and a client that joins with \`replay\` loads the most recent messages.
- A score or a status update matters for a short time. Send the message with \`persist: { ttl }\`, and Replay stops returning the message after the \`ttl\` passes.

## How it works
Replay works only on private channels. \`persist: true\` keeps a message available for replay for 72 hours, and \`persist: { ttl }\` sets a shorter time in seconds. A client that joins with \`replay\` sets a \`since\` time and gets the most recent stored messages sent after that time, 25 by default and up to 100 with \`limit\`. Realtime delivers a message you send with \`persist\` before storing it, so a failed write doesn't undo the delivery. Realtime keeps every row in \`realtime.messages\` for 72 hours, even when the \`ttl\` is shorter. For history older than 72 hours, use your own table.

## Get started
- In the SQL Editor, add two policies on \`realtime.messages\`: a \`select\` policy so users can join the private channel, and an \`insert\` policy that allows \`broadcast\` and \`persistence\` in the \`extension\` column, so a sender can send and store a message. Then, with supabase-js 2.119.0 or later, join the channel with \`replay\` and pass \`persist: true\` to \`send()\`.
- Read the [Replay guide](/docs/guides/realtime/broadcast#replay) for the policies, the \`ttl\` option, and the REST API.`,
    icon: MessageCircle,
    products: [PRODUCT_SHORTNAMES.REALTIME],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/realtime/broadcast#replay',
    blogUrl: 'https://supabase.com/blog/realtime-broadcast-replay',
    slug: 'realtime-replay',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  // Auth
  {
    title: 'Email login',
    subtitle: 'Build email logins for your application or website.',
    description: `
Supabase's Email Login feature enables secure email-based authentication for your applications, allowing users to create accounts and sign in using their email addresses.

## Key features
1. Email signup and signin: Implement user registration and login with email and password.
2. Email verification: Option to require email confirmation before account activation.
3. Password reset flow: Built-in functionality for secure password resets.
4. Customizable redirect URLs: Specify where users are directed after email confirmation.
5. Flexible implementation: Support for both implicit and PKCE authentication flows.
6. SMTP integration: Use Supabase's email service or configure a custom SMTP server.

## Benefits:
- Secure authentication: Implement industry-standard security practices.
- Customizable workflows: Tailor the signup and login processes to your needs.
- Seamless integration: Works with Supabase's other auth providers and features.
- Local development support: Test email flows using built-in tools like Mailpit.

## Email login is valuable for:
- SaaS applications requiring user accounts
- E-commerce platforms with customer profiles
- Community websites and forums
- Enterprise applications with employee logins

Supabase's Email Login provides a robust foundation for user authentication, allowing you to focus on building your core application features while ensuring secure account management.
`,
    icon: Mail,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '/images/features/email-login.png',
    heroImageLight: '/images/features/email-login-light.png',
    docsUrl: 'https://supabase.com/docs/guides/auth/passwords',
    slug: 'email-login',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Social sign-in',
    subtitle: 'Provide social sign-in from platforms like Apple, GitHub, and Slack.',
    description: `
Supabase's Social Sign-in feature enables users to authenticate using their existing accounts from popular social platforms and services, providing a streamlined, password-free access to your application.

## Key features
1. Multiple provider support: Integrate with various platforms like Google, Facebook, Twitter, and more.
2. OAuth standard: Implement secure authentication using the open OAuth standard.
3. Provider tokens: Access provider tokens for additional API calls to the OAuth provider.
4. Customizable setup: Configure each social provider according to your needs.
5. User data access: Retrieve additional user information (with permission) from social providers.

## Benefits:
- Simplified onboarding: Reduce friction in the signup process, potentially increasing conversion rates.
- Improved user experience: Offer quick, familiar login options to users.
- Enhanced security: Leverage the robust security measures of established platforms.
- Rich user profiles: Access additional user data to personalize experiences.

## Social sign-in is valuable for:
- Mobile apps seeking to minimize user input
- E-commerce platforms aiming to reduce cart abandonment
- Content platforms looking to personalize user experiences
- Community-driven websites fostering user engagement
- B2B applications integrating with professional networks

Supabase's Social Sign-in feature allows you to improve user experience and potentially increase signup rates while maintaining security and control over user authentication.
`,
    icon: Users,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '/images/features/social-login.png',
    heroImageLight: '/images/features/social-login-light.png',
    docsUrl: 'https://supabase.com/docs/guides/auth/social-sign-in',
    slug: 'social-sign-in',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Phone logins',
    subtitle: 'Provide phone logins using a third-party SMS provider.',
    description: `
Supabase's Phone Login feature allows users to authenticate using their phone numbers, providing a password-free login experience with SMS verification.

## Key features
1. OTP-based authentication: Users sign in with a one-time code sent via SMS.
2. Phone number updates: Allow logged-in users to change their associated phone number.
3. Customizable settings: Configure rate limits and OTP expiration times.
4. Multiple SMS provider support: Integrate with various SMS services like MessageBird, Twilio, and Vonage.
5. Native Mobile Login support: Utilize built-in identity providers for Android and iOS.

## Benefits:
- Simplified authentication: Users can sign up and log in using just their phone number.
- Enhanced security: Implement two-factor authentication (2FA) using SMS verification codes.
- Reduced friction: Eliminate the need for users to remember passwords.
- Verified user base: Ensure each account is associated with a unique, verifiable phone number.

## Phone login is valuable for:
- Mobile apps prioritizing quick and easy onboarding
- Ride-sharing or delivery services requiring verified contact information
- Messaging platforms where phone numbers serve as user identifiers
- Applications targeting regions where phone usage exceeds email usage

Supabase's Phone Login feature enables a seamless authentication experience, particularly suited for mobile and SMS-centric applications, while providing an additional layer of security through phone number verification.
`,
    icon: Smartphone,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '/images/features/phone-login.png',
    heroImageLight: '/images/features/phone-login-light.png',
    docsUrl: 'https://supabase.com/docs/guides/auth/phone-login',
    blogUrl: 'https://supabase.com/blog/supabase-auth-passwordless-sms-login',
    slug: 'phone-logins',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Passwordless login via Magic Links',
    subtitle: 'Build passwordless logins via magic links for your application or website.',
    description: `
Supabase's Passwordless Login via Magic Links allows users to sign in by clicking a unique link sent to their email address, eliminating the need for traditional passwords.

## Key features
1. One-time use links: Each Magic Link is valid for a single login attempt.
2. Automatic user creation: New users can be automatically signed up (optional).
3. Customizable email templates: Modify the Magic Link email content to fit your brand.
4. Configurable settings: Adjust request limits and link expiration times.
5. Redirect URL control: Specify allowed redirect destinations after login.
6. PKCE flow support: Enhanced security for server-side rendering.

## Benefits:
- Enhanced security: Reduce risks associated with password-based vulnerabilities.
- Improved user experience: Remove the friction of remembering and entering passwords.
- Reduced support overhead: Decrease password-related support requests.
- Simplified onboarding: Lower the barrier to entry for new users.

## Passwordless login via Magic Links is valuable for:
- SaaS platforms prioritizing security and user experience
- Financial applications requiring strong authentication
- E-commerce sites aiming to reduce login friction
- Enterprise applications managing access for numerous employees
- Any application targeting users fatigued by managing multiple passwords

Supabase's Magic Links feature offers a secure and user-friendly authentication method, aligning with modern security practices while providing a frictionless login experience.
`,
    icon: Lock,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/auth-email-passwordless',
    slug: 'passwordless-login-via-magicklink',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'SSO with SAML',
    subtitle: 'Enterprise single sign-on using SAML protocol.',
    description: `SSO with SAML enables enterprise single sign-on using the Security Assertion Markup Language protocol. Users authenticate using their organization's identity provider—Okta, Azure AD, Google Workspace, and more.

## Key benefits
1. Enterprise authentication: Support enterprise identity providers for user authentication.
2. Centralized user management: Manage users through existing identity systems.
3. Compliance support: Meet enterprise security and compliance requirements.
4. Single sign-on: Users authenticate once across multiple applications.
5. Standard protocol: SAML is widely supported by enterprise identity providers.

## SSO with SAML is valuable for:
- Enterprise applications requiring corporate identity integration
- B2B SaaS platforms serving enterprise customers
- Applications needing centralized user management
- Compliance scenarios requiring specific authentication methods

SSO with SAML provides the enterprise-grade authentication capabilities required for serving corporate customers.`,
    icon: Lock,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/enterprise-sso/auth-sso-saml',
    slug: 'sso-with-saml',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Third-Party Authentication',
    subtitle: 'Trust JWTs from external authentication providers.',
    description: `Third-Party Authentication allows Supabase APIs to trust JWTs issued by external authentication providers. Your existing auth system issues JWTs that Supabase verifies but doesn't create, enabling integration with Firebase Authentication, Auth0, or custom providers.

## Key benefits
1. Existing auth integration: Use your production auth system with Supabase APIs.
2. No user migration: Avoid migrating users to Supabase Auth.
3. Multi-provider support: Authenticate with multiple providers simultaneously.
4. JWT verification: Supabase verifies tokens against provider signing keys.
5. Works across Supabase: Compatible with Data APIs, Storage, and Realtime.

## Requirements
Provider must use asymmetrically signed JWTs exposed as OIDC Issuer Discovery URL. JWTs must include \`kid\` header parameter for key identification.

## Third-Party Authentication is valuable for:
- Production apps with established auth systems
- Firebase Authentication users migrating to Supabase
- Multi-provider authentication strategies
- Avoiding user migration during platform adoption

## Limitations
Supabase Auth cannot be disabled. Symmetric keys (HS256) not currently supported. 30-minute delay for key rotation updates.

Third-Party Authentication bridges your existing auth system with Supabase's backend services.`,
    icon: ShieldCheck,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/third-party/overview',
    blogUrl: 'https://supabase.com/blog/third-party-auth-mfa-phone-send-hooks',
    slug: 'third-party-authentication',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Auth Hooks',
    subtitle: 'Customize authentication flows with serverless functions.',
    description: `Auth Hooks are customizable serverless functions that run at specific points in the authentication lifecycle. Implement as Postgres functions or HTTP webhooks to add custom logic to authentication flows.

## Key benefits
1. Custom JWT claims: Add roles, permissions, or metadata to access tokens.
2. Custom SMS provider: Integrate your preferred SMS service.
3. Custom email sending: Use external email services for auth emails.
4. Custom MFA verification: Implement custom multi-factor authentication flows.
5. Business logic integration: Add custom validation or processing to auth events.

## Hook types
Custom Access Token Hook modifies JWT claims before issuance. Send SMS Hook customizes SMS sending. Send Email Hook customizes email sending. MFA Verification Hook adds custom MFA verification logic.

## Auth Hooks are valuable for:
- Adding custom claims for authorization
- Integrating custom communication providers
- Implementing custom MFA flows
- Adding business logic to authentication
- Customizing auth emails and SMS messages

Auth Hooks provide the flexibility to customize authentication while leveraging Supabase Auth's foundation.`,
    icon: Puzzle,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/auth-hooks',
    blogUrl: 'https://supabase.com/blog/supabase-auth-identity-linking-hooks',
    slug: 'auth-hooks',
    status: {
      stage: PRODUCT_STAGES.BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'JWT Signing Keys',
    subtitle: 'Asymmetric key management for enhanced JWT security.',
    description: `JWT Signing Keys replace the legacy JWT secret with asymmetric key cryptography. Private keys sign tokens on Supabase servers, while public keys verify them anywhere—enabling local JWT verification without calling Supabase servers.

## Key benefits
1. Faster verification: Verify JWTs locally without server calls.
2. Independent rotation: Rotate each component independently.
3. Roll-back capability: Revert to previous keys if needed.
4. Better mobile support: No forced app updates for key rotation.
5. Shorter JWT expiry: Default 5-minute expiry improves security.
6. Smaller JWTs: Less redundant data in tokens.

## Key features
Asymmetric signing using RSA or Elliptic Curve. Multiple key support with Active, Standby, Previously used, and Revoked states. JWKS endpoint exposes public keys at \`https://<project-ref>.supabase.co/auth/v1/jwks\`.

## Migration
Legacy JWT secret can be imported into the new system. Gradual migration supported. Both systems can coexist during transition.

## JWT Signing Keys are valuable for:
- Applications requiring local JWT verification
- Mobile apps needing flexible key rotation
- Security-conscious applications requiring shorter token expiry
- Projects migrating from legacy JWT secrets

JWT Signing Keys provide modern, secure JWT management with the flexibility required for production applications.`,
    icon: Lock,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/signing-keys',
    blogUrl: 'https://supabase.com/blog/jwt-signing-keys',
    slug: 'jwt-signing-keys',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'OAuth2.1 Server',
    subtitle: 'Turn your project into an OAuth 2.1 identity provider.',
    description: `OAuth 2.1 Server transforms your Supabase project into a complete OAuth 2.1 and OpenID Connect identity provider. Authenticate AI agents, mobile apps, third-party services, and more using your existing Supabase Auth users.

## Key benefits
1. Complete control: Build custom authorization UI for your brand.
2. AI agent authentication: LLM tools and MCP servers authenticate as existing users.
3. First-party mobile apps: Issue tokens to your own mobile and desktop apps.
4. Enterprise SSO: Provide OIDC for enterprise customer integrations.
5. Multi-service auth: Single identity provider for multiple services.
6. RLS policy enforcement: Access tokens respect Row Level Security policies.

## Flows supported
Authorization code flow with PKCE. Refresh token flow. ID tokens when \`openid\` scope requested.

## Endpoints
Authorization endpoint \`/oauth/authorize\`. Token endpoint \`/oauth/token\`. UserInfo endpoint \`/oauth/userinfo\`. JWKS endpoint \`.well-known/jwks.json\`. Discovery endpoints for OpenID and OAuth.

## OAuth 2.1 Server is valuable for:
- Authenticating AI agents and MCP servers
- Building "Login with Your App" for third parties
- First-party mobile and desktop applications
- Enterprise customer integrations
- Multi-service authentication architectures

OAuth 2.1 Server provides enterprise-grade identity provider capabilities built on your Supabase Auth foundation.`,
    icon: ShieldPlus,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/oauth-server',
    blogUrl: 'https://supabase.com/blog/oauth2-provider',
    slug: 'oauth2-1-server',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Web3 Authentication',
    subtitle: 'Wallet-based authentication for Ethereum and Solana.',
    description: `Web3 Authentication enables wallet-based sign-in using Ethereum or Solana wallets. Users authenticate by signing a message with their wallet—no email or phone number required.

## Key benefits
1. Wallet-based identity: Users sign in with MetaMask, Phantom, Solflare, and other wallets.
2. EIP 4361 standard: Uses Sign-In with Ethereum standard for security.
3. Ethereum and Solana: Support for major blockchain ecosystems.
4. Message signing: Secure authentication through cryptographic signatures.
5. No personal data: No email or phone number associated with accounts.

## Security features
Application URLs must be registered in Redirect URL settings. Wallets warn if message domain doesn't match current page. Prevents replay attacks from other applications.

## Message format
Includes wallet address, timestamp, browser location, customizable statement for terms acceptance, and non-transferable security markers.

## Web3 Authentication is valuable for:
- Web3 applications and DeFi platforms
- NFT marketplaces and platforms
- Blockchain-based games
- Crypto wallets and services
- Any application requiring wallet-based identity

## Limitations
Easy to automate account creation. No personal identifying information. Some Solana wallets (Ledger) have known issues with off-chain signing.

Web3 Authentication provides the wallet-based identity infrastructure required for blockchain applications.`,
    icon: Shield,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/auth-web3',
    blogUrl: 'https://supabase.com/blog/login-with-solana-ethereum',
    slug: 'web3-authentication',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Email Templates',
    subtitle: 'Customizable email templates for all authentication flows.',
    description: `Email Templates allow you to customize all authentication emails using Go Templates with HTML support. Edit via the dashboard, use custom SMTP providers, and create branded email experiences for your users.

## Key benefits
1. Complete customization: HTML emails with Go template syntax.
2. Custom SMTP support: Use your preferred email provider.
3. Multiple template types: Authentication emails and security notifications.
4. Variable support: Access user data, confirmation URLs, OTP codes, and more.
5. Conditional rendering: Use Go template logic for dynamic content.
6. Server-side verification: Custom confirmation pages with TokenHash.

## Template types
Authentication: Confirm Signup, Invite User, Magic Link, Change Email Address, Reset Password. Security Notifications: Password Changed, Email Changed, Phone Changed, Identity Linked/Unlinked, MFA Factor Enrolled/Unenrolled.

## Available variables
\`{{ .ConfirmationURL }}\`, \`{{ .Token }}\`, \`{{ .TokenHash }}\`, \`{{ .SiteURL }}\`, \`{{ .Email }}\`, \`{{ .NewEmail }}\`, \`{{ .OldEmail }}\`, \`{{ .Data }}\` for user metadata.

## Email Templates are valuable for:
- Branded authentication experiences
- Custom confirmation flows
- Security notification customization
- Integration with React Email and Resend
- Protection against email link prefetching

## Best practices
Use custom SMTP for production. Disable email tracking in providers. Use OTP for providers that prefetch links. Keep authentication emails simple and separate from marketing.

Email Templates provide complete control over your authentication email experience.`,
    icon: Mail,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/auth-email-templates',
    blogUrl: 'https://supabase.com/blog/introducing-seven-new-email-templates-for-auth',
    slug: 'email-templates',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Multi-Factor Authentication (MFA)',
    subtitle: 'Add an extra layer of security to your application with MFA.',
    description: `
Supabase's Multi-Factor Authentication (MFA) adds an extra layer of security to your application by verifying user identity through additional steps beyond the initial login.

## Key features
1. Multiple authentication methods: Support for App Authenticator (TOTP) and phone messaging.
2. Flexible enrollment: API for building custom MFA setup interfaces.
3. Challenge and Verify APIs: Securely validate user access to additional factors.
4. Authenticator Assurance Levels: JWT claims (aal1, aal2) to indicate the level of identity verification.
5. Customizable enforcement: Options to enforce MFA for all users, new users only, or opt-in basis.
6. Database integration: Row Level Security policies to enforce MFA rules at the database level.

## Benefits:
- Enhanced security: Significantly reduce the risk of unauthorized account access.
- User trust: Demonstrate a commitment to protecting user data and privacy.
- Compliance support: Meet security requirements for regulated industries.
- Flexible implementation: Customize MFA flows to suit your application's needs.

## MFA is particularly valuable for:
- Financial services and banking applications
- Healthcare platforms managing protected health information
- Enterprise applications with access to confidential business data
- E-commerce sites protecting user payment information
- Any application storing sensitive user data

Supabase's MFA feature provides a robust tool for enhancing application security, allowing developers to implement strong authentication measures tailored to their specific requirements.
`,
    icon: Lock,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/auth-mfa',
    blogUrl: 'https://supabase.com/blog/mfa-auth-via-rls',
    slug: 'multi-factor-authentication',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Authorization via Row Level Security',
    subtitle: 'Control the data each user can access with Postgres Policies.',
    description: `
Supabase's Row Level Security (RLS) feature allows you to implement granular authorization rules directly in your Postgres database, securing your data at the row level.

## Key features
1. Policy-based access control: Create SQL rules to determine data access for each table.
2. Role-specific policies: Define different access rules for authenticated and anonymous users.
3. Flexible policy types: Implement SELECT, INSERT, UPDATE, and DELETE policies.
4. Integration with Supabase Auth: Use built-in helper functions like auth.uid() and auth.jwt() in policies.
5. Performance optimization: Utilize indexes and optimized query patterns for efficient policy execution.
6. Bypass options: Use service keys or create roles with bypassrls privilege for administrative tasks.

## Benefits:
- Enhanced data security: Control access to individual rows based on user attributes or roles.
- Simplified application logic: Reduce complex authorization checks in your application code.
- Consistency across clients: Ensure uniform access control regardless of data access method.
- Centralized policy management: Define and manage access rules directly in the database.

## RLS is particularly valuable for:
- Multi-tenant applications requiring data isolation
- Healthcare systems needing patient data privacy
- Financial platforms with strict data access controls
- Collaborative tools where users should only see their own or shared data
- Any application dealing with sensitive or personalized data

Supabase's RLS feature provides a powerful tool for implementing sophisticated access control patterns with minimal application code, enhancing security while simplifying development.
`,
    icon: Lock,
    products: [PRODUCT_SHORTNAMES.DATABASE, PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: `https://xguihxuzqibwxjnimxev.supabase.co/storage/v1/object/public/videos/marketing/website/supabase-rls.mp4`,
    docsUrl: 'https://supabase.com/docs/guides/database/postgres/row-level-security',
    slug: 'row-level-security',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Captcha protection',
    subtitle: 'Add Captcha to your sign-in, sign-up, and password reset forms.',
    description: `
Supabase's Captcha Protection feature allows you to integrate CAPTCHA challenges into your authentication flows, providing an additional layer of security against automated attacks and bot activities.

## Key features
1. Multiple provider support: Integration with hCaptcha and Cloudflare Turnstile.
2. Easy configuration: Enable and configure CAPTCHA through the Supabase Dashboard.
3. Flexible implementation: Support for various JavaScript frameworks and custom frontend integration.
4. Auth flow integration: Seamlessly add CAPTCHA to sign-up, sign-in, and password reset processes.
5. Token-based verification: Use CAPTCHA tokens in Supabase auth functions for enhanced security.

## Benefits:
- Bot protection: Defend against automated attacks on authentication endpoints.
- Reduced spam: Minimize fake account creation and spam submissions.
- Customizable security: Adjust CAPTCHA difficulty based on risk assessment.
- Improved security posture: Demonstrate commitment to security best practices.

## Captcha protection is valuable for:
- High-traffic websites vulnerable to automated attacks
- E-commerce platforms preventing fake account creation
- Forums and community sites reducing spam registrations
- Financial services applications adding an extra layer of security
- Any public-facing forms susceptible to bot submissions

Supabase's Captcha Protection feature provides a powerful tool for enhancing application security, helping to protect against various automated threats while maintaining a user-friendly experience.
`,
    icon: RectangleEllipsis,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '/images/features/auth-captcha-protection.png',
    heroImageLight: '/images/features/auth-captcha-protection-light.png',
    docsUrl: 'https://supabase.com/docs/guides/auth/auth-captcha',
    slug: 'auth-captcha-protection',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Server-side Auth',
    subtitle: 'Helpers for implementing user authentication in popular server-side languages.',
    description: `
Supabase's Server-side Auth feature provides tools and utilities for implementing secure user authentication in server-side environments, complementing client-side auth implementations.

## Key features
1. SSR compatibility: Fully supports Server-Side Rendering frameworks.
2. Cookie-based sessions: Store user sessions in cookies instead of local storage for enhanced security.
3. PKCE flow support: Implement the more secure PKCE authentication flow for server-side apps.
4. @supabase/ssr package: Simplified setup for Supabase client in SSR environments (currently in beta).
5. Framework integration: Easily integrate with popular SSR frameworks like Next.js and SvelteKit.

## Benefits:
- Enhanced security: Implement secure token verification and session management on the server.
- Simplified development: Use pre-built helpers to handle common auth tasks, reducing boilerplate code.
- Consistent auth experience: Maintain a unified auth approach across client and server components.
- SSR support: Enable authenticated server-side rendering for improved performance and SEO.

## Server-side Auth is valuable for:
- Server-rendered web applications requiring authenticated content
- APIs and microservices needing to verify client authenticity
- Hybrid apps combining client and server-side rendering
- Projects leveraging SSR frameworks like Next.js, Nuxt, or SvelteKit
- Applications requiring secure, programmatic access to user session data

Supabase's Server-side Auth feature allows developers to create more secure and robust applications with consistent authentication across both client and server components, adhering to security best practices while leveraging Supabase's auth system.
`,
    icon: Server,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/auth/server-side',
    slug: 'server-side-auth',
    status: {
      stage: PRODUCT_STAGES.BETA,
      availableOnSelfHosted: true,
    },
  },
  // Storage
  {
    title: 'File storage',
    subtitle: 'Supabase Storage makes it simple to store and serve files.',
    description: `
Supabase Storage provides a scalable solution for storing and serving files in your applications, allowing easy management of user-generated content and assets within your Supabase project. Storage supports files up to 500GB on paid plans, offers S3 protocol compatibility for any S3-compatible client, and includes three specialized bucket types: File buckets for traditional storage, Analytics buckets for data warehousing, and Vector buckets for AI embeddings with similarity search.

## Key features
1. 500GB file support: Upload files up to 500GB using the new storage-specific hostname on paid plans.
2. Three bucket types: File buckets for traditional storage, Analytics buckets (Iceberg format) for data lakes, and Vector buckets for AI embeddings with similarity search.
3. S3 compatibility: Use any S3-compatible client to interact with Storage—upload with TUS, manage with S3, serve with REST API.
4. Global CDN: Serve files quickly from over 285 cities worldwide.
5. Smart CDN: Automatic cache revalidation with changes propagating globally within 60 seconds.
6. Image optimization: Resize and compress media files on the fly with automatic WebP conversion.
7. Flexible file types: Store images, videos, documents, and any other file type.
8. Access control: Implement fine-grained access using Postgres RLS policies.
9. Resumable uploads: Support for protocols like TUS for reliable file transfers.
10. Organization: Structure files into buckets and folders for efficient management.

## Benefits:
- Seamless integration: Use the same Supabase client for both database and storage operations.
- Scalability: Handle large numbers of files and high traffic loads without infrastructure management.
- Performance: Quick file serving with global CDN support and Smart CDN optimization.
- Cost-effectiveness: Pay only for the storage you use, with no upfront costs.
- Massive file support: Handle files up to 500GB with reliable multipart upload protocols.

## File storage is valuable for:
- Social media platforms storing user-uploaded media
- E-commerce sites managing product images and documents
- Content management systems handling various file types
- Collaborative tools storing shared assets
- Mobile apps needing to sync user data and media
- Data teams requiring SQL-accessible data lakes
- AI applications storing and searching vector embeddings

Supabase Storage simplifies adding robust file management to your applications, allowing you to focus on building unique features while relying on Supabase for secure, scalable file storage and serving.
`,
    icon: Folders,
    products: [PRODUCT_SHORTNAMES.STORAGE],
    heroImage: '/images/features/file-storage.png',
    heroImageLight: '/images/features/file-storage-light.png',
    docsUrl: 'https://supabase.com/docs/guides/storage',
    blogUrl: 'https://supabase.com/blog/supabase-storage',
    slug: 'file-storage',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Analytics Buckets (with Iceberg)',
    subtitle: 'Large-scale analytics using Apache Iceberg format.',
    description: `Analytics Buckets provide specialized storage optimized for large-scale analytics using Apache Iceberg open table format. Built on Amazon S3 Tables, Analytics Buckets enable petabyte-scale analytics with automatic compaction and snapshot management.

## Key benefits
1. Apache Iceberg format: Open standard with Parquet files for broad tool compatibility.
2. Automatic compaction: S3 Tables merges small files automatically for optimal performance.
3. Built-in time travel: Query historical data using snapshots.
4. Schema evolution: Evolve schema over time without breaking queries.
5. Open ingestion: Populate buckets with your own Iceberg-compatible ingestion pipeline.
6. Query from Postgres: Use Iceberg Foreign Data Wrapper to join with operational data.

## Query tools supported
PyIceberg, Apache Spark, DuckDB, Amazon Athena, and any tool supporting Iceberg REST Catalog API.

## Analytics Buckets are valuable for:
- Data tiering: Archive cold data from Postgres to Analytics Buckets.
- Historical analysis: Query complete change history.
- Cost optimization: S3 pricing for large datasets.
- Separation of workloads: Analytics queries don't impact production.
- Bottomless storage: Virtually unlimited capacity.

## Security
TLS 1.2+ in transit. SSE-S3 or SSE-KMS encryption at rest.

Analytics Buckets provide the scalable, cost-effective storage layer required for modern analytics workflows.`,
    icon: BarChart,
    products: [PRODUCT_SHORTNAMES.STORAGE],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/storage/analytics/introduction',
    blogUrl: 'https://supabase.com/blog/introducing-analytics-buckets',
    slug: 'analytics-buckets-with-iceberg',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Vector Buckets',
    subtitle: 'S3-backed storage for vector embeddings with similarity search.',
    description: `Vector Buckets provide specialized S3-backed storage for vector embeddings with built-in similarity search. Store tens of millions of vectors per index with cosine, Euclidean, or L2 distance metrics.

## Key benefits
1. Massive scale: Store tens of millions of vectors per index.
2. Built-in similarity search: Query vectors using cosine, Euclidean, or L2 distance.
3. Metadata filtering: Filter search results by associated metadata.
4. Batch operations: Process up to 500 vectors per request.
5. S3 reliability: Built on S3-compatible storage infrastructure.
6. Complementary to pgvector: Use both for different use cases.

## When to use Vector Buckets vs pgvector
Use pgvector for lowest latency, core relational model vectors, transactional guarantees, and small to medium datasets. Use Vector Buckets for millions of vectors, S3-style durability, AI-heavy apps (RAG, semantic search), and separate storage tiers.

## Hybrid approach
Keep hot vectors in pgvector, archive large collections in Vector Buckets, and query both from Postgres via Foreign Data Wrapper.

## Vector Buckets are valuable for:
- Semantic search at scale
- Recommendation systems
- RAG (Retrieval-Augmented Generation)
- Image and video similarity search
- Large-scale embedding archives

Vector Buckets provide the scalable vector storage required for AI-powered applications.`,
    icon: ChartScatter,
    products: [PRODUCT_SHORTNAMES.STORAGE],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/storage/vector/introduction',
    blogUrl: 'https://supabase.com/blog/vector-buckets',
    slug: 'vector-buckets',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Content Delivery Network',
    subtitle: 'Cache large files using the Supabase CDN.',
    description: `
Supabase's Content Delivery Network (CDN) feature caches and serves assets uploaded to Supabase Storage efficiently across the globe, improving latency for users worldwide.

## Key features
1. Global distribution: Serve content from geographically distributed servers.
2. Origin caching: Cache content from the storage server in your project's region.
3. Intelligent routing: Direct users to the nearest CDN node for faster access.
4. Cache status tracking: Monitor cache hits and misses via the cf-cache-status header.
5. Public and private bucket support: Optimize caching based on bucket privacy settings.

## Benefits:
- Improved performance: Reduce latency by serving content from servers closest to the user.
- Scalability: Handle high traffic loads without straining your main servers.
- Global reach: Deliver content efficiently to users worldwide without managing global infrastructure.
- Enhanced security: Additional layer of protection against DDoS and other application attacks.
- Improved availability: Increase content redundancy through distributed serving.

## The CDN feature is valuable for:
- Media-heavy websites serving large images or video files
- Global applications requiring fast content delivery across different regions
- E-commerce platforms needing to serve product images quickly
- Content publishers distributing large documents or multimedia files
- Any application dealing with large file downloads or streaming

Supabase's CDN significantly improves the performance and user experience of your applications, especially for users accessing large files or media content globally, without the complexity of managing your own CDN infrastructure.
`,
    icon: Cloud,
    products: [PRODUCT_SHORTNAMES.STORAGE],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/storage/cdn/fundamentals',
    slug: 'cdn',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
      selfHostedTooling: {
        label: 'Cloudflare',
        link: 'https://www.cloudflare.com',
      },
    },
  },
  {
    title: 'Smart Content Delivery Network',
    subtitle: 'Automatically revalidate assets at the edge via the Smart CDN.',
    description: `
Supabase's Smart CDN automatically synchronizes asset metadata to the edge, ensuring content is quickly delivered and remains up-to-date without manual intervention.

## Key features
1. Automatic cache revalidation: Invalidates CDN cache when assets are changed or deleted.
2. Improved cache hit rate: Shields origin server from unchanged asset requests, even with different query strings.
3. Long-term edge caching: Stores assets on the CDN for extended periods while maintaining freshness.
4. Flexible browser caching: Control browser cache duration using the cacheControl option.
5. Rapid propagation: Changes reflect across global data centers within 60 seconds.
6. Cache bypass option: Use unique query strings to fetch directly from the origin when needed.

## Benefits:
- Content freshness: Users always receive the most recent version of assets.
- Reduced origin load: Minimize requests to the origin server by optimizing edge caching.
- Improved user experience: Deliver fast-loading, up-to-date content globally.
- Cost optimization: Reduce egress costs by serving more content from the edge.

## The Smart CDN feature is valuable for:
- Dynamic websites with frequently updated content
- E-commerce platforms with real-time inventory updates
- News and media sites delivering the latest information
- Applications with rapidly changing user-generated content
- Global platforms requiring both speed and content accuracy

Supabase's Smart CDN optimizes both performance and content accuracy, providing a superior user experience for applications with dynamic or frequently updated content, without the complexity of manual cache management.
`,
    icon: Cloud,
    products: [PRODUCT_SHORTNAMES.STORAGE],
    heroImage: 'https://www.youtube-nocookie.com/embed/NpEl20iuOtg',
    docsUrl: 'https://supabase.com/docs/guides/storage/cdn/smart-cdn',
    slug: 'smart-cdn',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
      selfHostedTooling: {
        label: 'Cloudflare',
        link: 'https://www.cloudflare.com',
      },
    },
  },
  {
    title: 'Image transformations',
    subtitle: 'Optimize and resize images on-the-fly directly from your Supabase storage buckets.',
    description: `
Supabase’s Image Transformations feature enables developers to dynamically manipulate images stored in Supabase Storage. This functionality is ideal for applications requiring responsive design, efficient media delivery, and streamlined image management.

## Key features
1. Dynamic resizing: Adjust image dimensions using width and height parameters to suit various display requirements.
2. Quality control: Set image quality on a scale from 20 to 100 to balance visual fidelity and file size.
3. Resize modes: Choose from ‘cover’, ‘contain’, or ‘fill’ to control how images fit within specified dimensions.
4. Automatic format optimization: Automatically convert images to WebP format for supported browsers, enhancing load times and reducing egress usage.
5. Flexible implementation: Utilize with public URLs, signed URLs, or direct downloads to fit various access control needs ([Server-side Auth](/features/server-side-auth)).
6. [Next.js integration](/docs/guides/storage/serving/image-transformations#nextjs-loader): Leverage a custom loader for optimized image handling in Next.js applications.
7. Self-hosting option: Deploy your own image transformation service using Imgproxy for greater control and customization.


## Benefits:
- Performance optimization: Reduce egress usage and improve load times with optimized images.
- Storage efficiency: Store a single high-quality version and generate variants as needed.
- Responsive design support: Serve appropriately sized images for different devices and layouts.
- Simplified workflow: Automate image processing tasks, reducing the need for manual intervention and third-party tools.

## Image transformations are valuable for:
- Responsive web applications: Deliver images optimized for various screen sizes and resolutions.
- Ecommerce platforms: Showcase product images in multiple sizes without storing redundant files.
- Content management systems (CMS): Adapt images for different layouts and templates dynamically.
- Mobile applications: Optimize images for devices with varying egress and display capabilities.
- High-volume image handling: Efficiently manage and serve large quantities of images in diverse contexts with [resumable uploads](/features/resumable-uploads).

Supabase's Image Transformations feature enables you to efficiently manage and serve optimized images, improving your application's performance and user experience while saving time and resources.

## Integration capabilities

Supabase’s Image Transformations seamlessly integrate within its ecosystem and with external tools:
- Supabase Storage: Directly apply transformations to images stored in Supabase buckets, streamlining media management.
- Next.js compatibility: Utilize a custom loader to integrate image transformations within Next.js applications, enhancing performance and user experience.
- Self-hosting with Imgproxy: Deploy your own image transformation service using Imgproxy, offering greater control and customization options.
- API access: Leverage RESTful APIs to programmatically apply transformations, enabling automation and integration with various workflows.

These integration options provide flexibility, allowing developers to tailor image transformation processes to their specific project requirements.
For a deeper understanding and step-by-step guidance on using Image Transformations, please refer to our [documentation](/docs/guides/storage/image-transformations).

## FAQs about image transformations with Supabase

Below are answers to common questions about Supabase Image Transformations.

### What image formats are supported by Supabase Image Transformations?

Supabase Image Transformations primarily support common web-friendly formats such as JPEG, PNG, and WebP. When using the automatic format optimization feature, images can be converted to WebP for supported browsers to enhance performance.

### Can I apply multiple transformations to a single image request?

Yes, you can chain multiple transformation parameters in a single request. For example, you can resize an image and adjust its quality simultaneously by specifying the appropriate query parameters in the image URL.

### How do I implement transformations in my Next.js application?

Supabase provides a custom loader for Next.js, allowing seamless integration of Image Transformations. By configuring the loader, you can optimize images on-the-fly within your Next.js project.

### Are there any limitations on image size or dimensions?

While Supabase does not impose strict limits on image sizes, it’s recommended to optimize images for web use to ensure faster load times and better performance. Large images may consume more egress and affect loading speeds.

### How does automatic format optimization work?

Automatic format optimization detects the capabilities of the user’s browser and serves the most efficient image format supported, such as WebP. This enhances loading times and reduces egress usage without compromising image quality.

`,
    icon: Image,
    products: [PRODUCT_SHORTNAMES.STORAGE],
    heroImage: 'https://www.youtube-nocookie.com/embed/dLqSmxX3r7I',
    docsUrl: 'https://supabase.com/docs/guides/storage/serving/image-transformations',
    slug: 'image-transformations',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Resumable uploads',
    subtitle: 'Upload large files using resumable uploads.',
    description: `
Supabase's Resumable Uploads feature enables reliable transfer of large files, allowing uploads to be paused and resumed, particularly useful for files exceeding 6MB or in unstable network conditions.

## Key features
1. TUS protocol implementation: Utilizes the open protocol for resumable uploads.
2. Progress tracking: Provides upload progress events for better user feedback.
3. Chunk-based uploads: Uses 6MB chunks for efficient transfer and resumption.
4. Retry mechanism: Implements automatic retries with customizable delay intervals.
5. Metadata support: Allows setting of bucket name, object name, content type, and cache control.
6. Upsert option: Provides the ability to overwrite existing files if needed.
7. Flexible integration: Compatible with tus-js-client and other TUS-supporting libraries like Uppy.

## Benefits:
- Reliability: Successfully upload large files even with unstable internet connections.
- User experience: Allow users to pause and resume uploads at their convenience.
- Bandwidth efficiency: Avoid re-uploading already transferred parts of a file after an interruption.
- Large file support: Confidently handle uploads of very large files without worrying about timeouts.

## Resumable uploads are valuable for:
- Cloud storage applications handling large file transfers
- Video sharing platforms dealing with high-quality video uploads
- Backup and sync services ensuring data integrity during transfers
- Content creation tools handling large media files
- Any application where users need to upload sizeable files in potentially unstable conditions

Supabase's Resumable Uploads feature significantly improves the reliability and user experience of file uploads, especially for large files or in scenarios with unpredictable network conditions.
`,
    icon: UploadCloud,
    products: [PRODUCT_SHORTNAMES.STORAGE],
    heroImage: 'https://www.youtube-nocookie.com/embed/pT2PcZFq_M0',
    docsUrl: 'https://supabase.com/docs/guides/storage/uploads/resumable-uploads',
    blogUrl: 'https://supabase.com/blog/storage-v3-resumable-uploads',
    slug: 'resumable-uploads',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'S3 compatibility',
    subtitle: 'Interact with Storage from tools which support the S3 protocol.',
    description: `
Supabase Storage offers compatibility with the S3 protocol, allowing you to use any S3 client to interact with your Storage objects.

## Key features
1. Protocol interoperability: Support for standard, resumable, and S3 uploads, all interoperable.
2. Extensive API support: Implementation of most commonly used S3 endpoints for bucket and object operations.
3. Bucket management: Support for creating, deleting, and listing buckets.
4. Object handling: Capabilities for uploading, downloading, copying, and deleting objects.
5. Multipart uploads: Support for creating, completing, and aborting multipart uploads.
6. Metadata management: Ability to set and retrieve system metadata for objects.
7. Conditional operations: Support for conditional GET and HEAD requests.

## Benefits:
- Ecosystem compatibility: Leverage existing S3-compatible tools and libraries with Supabase Storage.
- Familiar workflows: Use well-known S3 commands and SDKs for storage operations.
- Flexibility: Choose the most suitable client libraries or tools for your specific needs.
- Easy migration: Simplify the process of moving from S3 to Supabase or using both in parallel.

## S3 compatibility is valuable for:
- DevOps teams using S3-based deployment and backup scripts
- Data analysis workflows leveraging S3-compatible data lakes
- Content management systems with existing S3 integrations
- Legacy applications built around S3 storage
- Any project looking to leverage the vast ecosystem of S3-compatible tools

Supabase's S3 compatibility allows seamless integration with existing workflows and tools, providing flexibility in data storage and management while benefiting from Supabase's managed solution.
`,
    icon: UploadCloud,
    products: [PRODUCT_SHORTNAMES.STORAGE],
    heroImage: '/images/features/s3-compatibility.png',
    heroImageLight: '/images/features/s3-compatibility-light.png',
    docsUrl: 'https://supabase.com/docs/guides/storage/s3/compatibility',
    blogUrl: 'https://supabase.com/blog/s3-compatible-storage',
    slug: 's3-compatibility',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Object versioning',
    subtitle: 'Restore a Storage file after a delete or an overwrite.',
    description: `
Use object versioning to restore a file in Supabase Storage after a script, a coding agent, or a wrong click deletes or overwrites the file. Object versioning is a bucket setting that keeps the earlier version of a file after an overwrite or a delete. Your upload, download, and delete calls stay the same, so you protect a bucket without changing how your app reads and writes files.

## Key benefits
1. Overwrites keep the earlier version: When an upload replaces a file, Storage keeps the earlier version under its own version ID, and you can restore the file from before the upload.
2. Deletes hide the file: After a delete, your app gets "not found" and Storage keeps the file, so you can bring the file back. Turn on Show archived in the dashboard to see deleted files.
3. Restore in the dashboard: The file preview panel shows the version history of a file, and you restore the version you pick without a support ticket.
4. Restore from code: supabase-js lists, downloads, and restores versions by version ID, so you can restore a file from your own code.
5. Access rules cover every version: Row Level Security policies on \`storage.objects\` apply to every version of a file, so earlier versions follow the access rules you already wrote.
6. Set how long earlier versions stay: A lifecycle policy on the bucket deletes earlier versions after the number of days you set, so those versions stop counting toward your storage size.

## When to use object versioning
- A migration script overwrites files it should have left alone. List the versions with supabase-js and restore the earlier version of each file.
- A coding agent or an automation has write access to a bucket. With versioning on, Storage keeps the earlier version of each file the agent overwrites or deletes, so you can restore the file.
- A user deletes their own upload, then asks you to bring the upload back. Turn on Show archived in the dashboard, open the file, and restore the file.

## How it works
A bucket keeps earlier versions from the day you turn versioning on, so a file deleted or overwritten before that day stays gone. When you delete by version ID, Storage removes that version for good, and when you empty a bucket, Storage removes every version. Kept versions count toward your storage size. Versioning works on file buckets only, and you list, read, and restore versions in the dashboard or with supabase-js. In a public bucket, anyone with a version ID can fetch an earlier version of a file.

## Get started
- In the dashboard, open Storage, edit a file bucket, and turn on Object versioning. With supabase-js, call \`updateBucket\` with \`versioningStatus: 'ENABLED'\` and the bucket's current \`public\` value.
- Read [Object versioning](https://supabase.com/docs/guides/storage/buckets/object-versioning) to list, read, and restore versions with supabase-js.
`,
    icon: FileStack,
    products: [PRODUCT_SHORTNAMES.STORAGE],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/storage/buckets/object-versioning',
    blogUrl: 'https://supabase.com/blog/storage-versioning',
    slug: 'object-versioning',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  // Functions
  {
    title: 'Deno Edge Functions',
    subtitle: 'Globally distributed TypeScript functions to execute custom business logic.',
    description: `
Supabase's Deno Edge Functions allow you to deploy and run custom TypeScript functions globally at the edge, bringing your code closer to users for enhanced performance and reduced latency.

## Key features
1. Global distribution: Edge Functions run close to users, reducing latency.
2. TypeScript support: Leverage TypeScript's type safety and modern language features.
3. Deno runtime: Benefit from Deno's security-first approach and modern JavaScript APIs.
4. NPM + Node compatibility: Use NPM modules and Node.js built-in APIs when you need them.
5. Seamless integration: Easy integration with other Supabase services like Auth and Database.
6. Versatile use cases: Support for webhooks, third-party integrations, and custom API endpoints.
7. Open-source and portable: Run locally or on any Deno-compatible platform.
8. Rich ecosystem: Wide range of examples and integrations available.
9. Middleware: \`@supabase/middleware\` lets you write per-request logic once and run it on Edge Functions and any other runtime that has fetch.

## Benefits:
- Low-latency responses: Ideal for globally distributed applications.
- Scalability: Automatically handle varying loads without manual intervention.
- Flexibility: Extend Supabase project capabilities beyond database operations.
- Developer-friendly: Fast deployments and rollbacks for agile development.

## Deno Edge Functions are valuable for:
- API backends requiring low-latency responses globally
- Serverless applications needing custom logic close to users
- Webhook handlers for third-party service integrations
- Real-time data processing and transformation
- Custom authentication and authorization flows
- Integration with various services (e.g., Stripe, OpenAI, Hugging Face)
- Building bots for platforms like Discord and Telegram

Supabase's Deno Edge Functions enable you to build responsive, globally distributed applications with custom server-side logic, supporting a wide range of use cases and integrations. You can also tap into the Node and NPM ecosystem when needed.
`,
    icon: FileCode2,
    products: [PRODUCT_SHORTNAMES.FUNCTIONS],
    heroImage: 'https://www.youtube-nocookie.com/embed/EQ5h3NSWMbk',
    docsUrl: 'https://supabase.com/docs/guides/functions',
    blogUrl: 'https://supabase.com/blog/supabase-edge-functions',
    slug: 'deno-edge-functions',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Supabase Middleware',
    subtitle: 'Write per-request logic once and run it on any runtime that has fetch.',
    description: `
\`@supabase/middleware\` is composable, type-safe middleware for Web Fetch handlers. You write per-request logic once, and the same middleware runs on any runtime that has fetch, or inside a framework through a short bridge you copy. Available now.

## Key benefits
1. Write once, run on any fetch runtime: Supabase Edge Functions, Vercel Functions, Cloudflare Workers, Deno, Bun, and Node 22+.
2. Use it inside your framework: copy a short, typechecked bridge for Hono, H3, Elysia, NestJS, or TanStack Start. It adds no dependency.
3. Typed shared context: each middleware adds one typed key to \`ctx\`, and your handler sees everything upstream, typed.
4. Mistakes fail early: duplicate keys, and a middleware placed before the one it needs, fail to compile on TypeScript 5.4+.
5. Stop or change a request anywhere: any middleware can return a \`Response\` and stop the chain, or change the response on the way back.
6. Supabase middleware included: claims, Supabase and admin clients, Postgres clients (one with RLS applied, one that bypasses RLS), and \`withOAuthProtectedResource\` for your app's own MCP server, from \`@supabase/server\`. The engine also ships \`withCors\` and \`withFeatureFlag\`. The Postgres clients don't run on Cloudflare Workers, because \`pg\` needs a TCP socket.
7. Open source and portable: it's built on the Web Fetch standard. If you leave Supabase, you keep the engine and what you wrote with it.

## Supabase Middleware is valuable for:
- Verifying the caller and scoping a database connection to them without rewriting it in every function
- Giving your app its own MCP server that an agent calls as the signed-in user
- Keeping CORS, auth, and flag checks the same across many functions and projects
- Moving logic between Edge Functions and a framework like Hono without a rewrite
- Publishing shared per-request logic as a package for other projects
`,
    icon: Package,
    products: [PRODUCT_SHORTNAMES.FUNCTIONS],
    heroImage: 'https://www.youtube-nocookie.com/embed/kL4M0auf4UU',
    docsUrl: 'https://supabase.com/docs/reference/middleware/introduction',
    blogUrl: 'https://supabase.com/blog/supabase-middleware',
    slug: 'supabase-middleware',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Server SDK',
    subtitle: "Extend your app to users' agents with your Auth and RLS.",
    description: `
Use the Server SDK to give your Supabase app its own MCP server, so your users connect from Claude, Cursor, or ChatGPT (in developer mode) and work with their own records. They sign in with the account they already have, and every tool call runs as that user, so the RLS policies already in your database decide what the agent can read. If your app runs on Supabase Postgres and Supabase Auth, the access rules are already written.

The same SDK, \`@supabase/server\`, checks who's calling your Edge Functions and other server code. The Supabase MCP server is separate: it connects your coding agent to your project so you can build the app.

## Key benefits
1. Give each agent the user's own view: Every tool call runs as the signed-in user, so a user's agent sees what that user can see in your app.
2. Reuse the RLS you already wrote: The RLS policies that scope your web app decide what each MCP client can read, with no per-tool authorization code.
3. Let users sign in with the account they have: Supabase Auth runs the OAuth 2.1 flow, dynamic client registration included, so users approve the MCP client once and never make a new account.
4. Let users manage their own agents: The OAuth grant management endpoints list connected clients, and the Headless App block ships an \`/agents\` page for it. A user removes an agent's access from inside your app.
5. Start from two blocks: The MCP Server block installs the Edge Function with a \`whoami\` tool. The OAuth Consent block adds the \`/oauth/consent\` route for Next.js, React, React Router, or TanStack Start.
6. Keep your runtime: The same code also runs off Edge Functions, in a Next.js route handler, a SvelteKit endpoint, Cloudflare Workers, or a Node, Bun, or Deno server. There, you set the server URLs yourself.

## When to use the Server SDK
- Users of your CRM, ops, or analytics tool want to work on their own records from Claude, ChatGPT, Cursor, or VS Code (tool calls scoped by the RLS policies on those tables)
- Staff need agent access to company data as themselves, with the row filters the web app already applies (a user session for every tool call, through your existing login)
- You run a separate Express server beside your project to own one \`.well-known\` route (one Edge Function replaces it, with OAuth discovery served by the middleware)

## How it works
Turn on the OAuth 2.1 server and dynamic client registration under Authentication > OAuth Server. Host a consent screen in your frontend at the Auth Site URL. The project must sign JWTs with an asymmetric key (ES256 or RS256). Your function composes \`withOAuthProtectedResource()\` and \`withSupabase({ auth: 'user' })\` in a \`pipeline\` ahead of your MCP handler and sets \`verify_jwt = false\`. The first serves the protected resource metadata and the \`WWW-Authenticate\` challenge, so an MCP client needs the server URL and nothing else. The second rejects requests without a valid user token and hands your handler a client for that user, so anything a tool reads or writes goes through RLS. Test your RLS policies before you connect agents.

## Get started
- Start from the [Server SDK reference](https://supabase.com/docs/reference/server/introduction).
- Run \`npx shadcn@latest add https://supabase.com/library/r/mcp.json\` to install the [MCP Server block](https://supabase.com/library/docs/headless/mcp).
- Follow [Add authentication](https://supabase.com/docs/guides/ai-tools/byo-mcp#add-authentication) in the Deploy MCP servers guide.
- Read the [authenticated example](https://github.com/supabase/supabase/tree/master/examples/edge-functions/supabase/functions/mcp/authenticated-mcp-server) with the \`todos\` tools, migration, and RLS policy.
`,
    icon: Server,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION, PRODUCT_SHORTNAMES.FUNCTIONS],
    heroImage: 'https://www.youtube-nocookie.com/embed/vEv87D-eJK4',
    docsUrl: 'https://supabase.com/docs/reference/server/introduction',
    blogUrl: 'https://supabase.com/blog/introducing-supabase-server',
    slug: 'server-sdk',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Persistent Storage',
    subtitle: 'Mount S3 buckets for 97% faster Edge Function cold starts.',
    description: `Persistent Storage allows you to mount S3-compatible buckets as persistent file storage for Edge Functions. Files survive function invocations and can be accessed via \`/s3/YOUR-BUCKET-NAME\` prefix, enabling up to 97% faster cold starts.

## Key benefits
1. Dramatically faster cold starts: Up to 97% improvement in cold start times.
2. Persistent across invocations: Files survive between function executions.
3. S3 protocol compatibility: Mount any S3-compatible bucket, including Supabase Storage.
4. POSIX-like file system: Read and write files using standard Deno APIs.
5. Large file processing: Handle large files without fetching on each invocation.

## Storage types
Persistent Storage backed by S3 protocol survives invocations. Ephemeral Storage (\`/tmp\` directory) resets on each invocation.

## File operations supported
\`Deno.readFile()\`, \`Deno.writeFile()\`, \`Deno.readDir()\`, and other standard file operations.

## Persistent Storage is valuable for:
- Large file processing
- Caching between invocations
- Custom image manipulation workflows
- Processing archives (zip files)
- Machine learning model storage

## Setup
Requires S3 credentials as environment variables: \`S3FS_ACCESS_KEY_ID\`, \`S3FS_SECRET_ACCESS_KEY\`, \`S3FS_REGION\`, \`S3FS_ENDPOINT_URL\`.

Persistent Storage transforms Edge Functions into stateful, high-performance computing environments.`,
    icon: UploadCloud,
    products: [PRODUCT_SHORTNAMES.FUNCTIONS],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/functions/ephemeral-storage',
    blogUrl: 'https://supabase.com/blog/persistent-storage-for-faster-edge-functions',
    slug: 'persistent-storage',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Regional invocations',
    subtitle: 'Execute an Edge Function in a region close to your database.',
    description: `
Supabase's Regional Invocations feature allows you to execute Edge Functions in a region close to your database, optimizing performance for database-intensive operations. This capability ensures low-latency communication between your functions and database, enhancing overall application responsiveness.

## Key benefits
1. Reduced latency: Minimize round-trip time between edge functions and database for faster operations.
2. Improved performance: Enhance the speed of database queries and updates from your edge functions.
3. Data locality: Keep data processing close to where the data is stored for efficiency.
4. Consistency: Ensure that edge functions operate on the most up-to-date data with minimal delay.
5. Cost optimization: Reduce data transfer costs between regions.
6. Simplified architecture: Streamline your application's geographic setup for database operations.
7. Compliance support: Help meet data residency requirements by processing data in specific regions.

## Regional invocations are particularly valuable for:
- Applications with data-intensive serverless functions
- Real-time data processing workflows requiring low latency
- Financial applications needing quick database reads and writes
- Analytics services processing large volumes of data
- Compliance-sensitive applications with data residency requirements
- Any scenario where minimizing function-to-database latency is crucial

By leveraging Supabase's Regional Invocations, you can significantly enhance the performance of your database-centric serverless functions. This feature allows you to build more responsive applications, especially those requiring frequent or complex database interactions, by ensuring that your Edge Functions operate as close as possible to your Supabase database.
`,
    icon: Globe,
    products: [PRODUCT_SHORTNAMES.FUNCTIONS],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/functions/regional-invocation',
    slug: 'regional-invocations',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  // Vector
  {
    title: 'AI Integrations',
    subtitle: 'Enhance applications with OpenAI and Hugging Face integrations.',
    description: `
Supabase's AI Integrations feature provides seamless connectivity with leading AI platforms like OpenAI and Hugging Face, allowing you to easily incorporate advanced AI capabilities into your applications. This powerful feature enables developers to leverage state-of-the-art machine learning models and natural language processing directly within their Supabase projects.

## Key benefits
1. Easy AI integration: Incorporate advanced AI capabilities without managing complex infrastructure.
2. Versatile model access: Utilize a wide range of pre-trained models for various AI tasks.
3. Scalability: Handle AI workloads efficiently with Supabase's managed infrastructure.
4. Cost-effective AI deployment: Leverage powerful AI models without significant upfront investments.
5. Real-time AI processing: Combine AI capabilities with Supabase's real-time features for dynamic applications.
6. Data synergy: Seamlessly use your Supabase data with AI models for personalized experiences.
7. Rapid prototyping: Quickly experiment with and deploy AI-powered features in your applications.

## AI Integrations are particularly valuable for:
- Natural language processing applications like chatbots and content analyzers
- Recommendation systems for e-commerce or content platforms
- Image and video analysis tools for media applications
- Predictive analytics dashboards for business intelligence
- Personalization engines for user experience enhancement
- Any application seeking to incorporate AI-driven insights or automation

By leveraging Supabase's AI Integrations, you can rapidly develop and deploy sophisticated AI-powered applications. This feature bridges the gap between powerful AI models and your application data, enabling you to create more intelligent, responsive, and personalized user experiences without the complexity of managing separate AI infrastructure.
`,
    icon: Brain,
    products: [PRODUCT_MODULES_SHORTNAMES.VECTOR],
    heroImage: 'https://www.youtube-nocookie.com/embed/OgnYxRkxEUw',
    docsUrl: 'https://supabase.com/docs/guides/ai/examples/huggingface-image-captioning',
    slug: 'ai-integrations',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Automatic Embeddings',
    subtitle: 'Automated embedding generation using triggers and queues.',
    description: `Automatic Embeddings provides a system to automatically generate and update vector embeddings using Postgres triggers, queues, and Edge Functions. Embeddings are generated asynchronously with built-in retry logic for failed jobs.

## Key benefits
1. Fully automated: No manual embedding management required.
2. Asynchronous processing: Using pgmq (Postgres message queue) for reliable delivery.
3. Retry logic: Built-in error handling for failed embedding jobs.
4. Generic solution: Works with any table and embedding provider.
5. Cron-based processing: Periodic queue processing via pg_cron.

## Architecture
Trigger detects INSERT/UPDATE on table. Queue function queues embedding job to pgmq. Cron job processes queue periodically (every 5 minutes). Edge Function generates embeddings via AI API. Update stores embedding back to table.

## How it works
1. Create queue using \`pgmq.create('generate_embeddings')\`
2. Create generic queue function taking content and column name
3. Set up triggers on tables for automatic queueing
4. Edge Function calls OpenAI or other providers
5. Cron job processes queue at regular intervals

## Automatic Embeddings are valuable for:
- Semantic search implementations
- Document similarity systems
- Recommendation engines
- RAG (Retrieval-Augmented Generation)
- Content categorization

## Customization
Custom content preparation functions. Different embedding models per table. Batch processing configuration. Custom error handling strategies.

Automatic Embeddings eliminate the manual work of generating and maintaining vector embeddings.`,
    icon: Brain,
    products: [PRODUCT_MODULES_SHORTNAMES.VECTOR],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/ai/automatic-embeddings',
    blogUrl: 'https://supabase.com/blog/automatic-embeddings',
    slug: 'automatic-embeddings',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  // Platform
  {
    title: 'Local development',
    subtitle: 'Run a local Supabase project for every agent, with or without Docker.',
    description: `
The Supabase CLI runs several local projects on one machine, one per git worktree. Each coding agent gets its own Postgres, Storage, Edge Functions, and MCP server. Projects start in seconds. In our Linux benchmark, nine idle projects fit in the memory one used to take because only the services you use are running. In sandboxes and CI runners that have no container engine, the native runtime runs every Supabase service as a plain process at the same pinned versions as the Docker images.

## Key features
1. One project per worktree: The CLI picks and remembers ports for each project. Agents stop coordinating project IDs by hand.
2. Isolated data: Reset one project's database while another is mid test run. Schema changes, resets, and Storage uploads never cross over.
3. Services start on demand: Postgres comes up first and everything else wakes on its first request. Pass \`--eager\` to start everything up front.
4. Native runtime: Run without Docker or Podman on Linux (amd64 and arm64 with glibc 2.35 or later) and macOS 14 or later on Apple silicon. The CLI downloads and verifies the service archives on first start and picks the native runtime when no container engine responds. Use Docker or Podman for several projects on one machine. The native runtime is intended for one project per sandbox or CI runner.
5. Per-project MCP server: Each local project serves its own \`/mcp\` endpoint. An agent only sees the database it's working on.

## When to use it
- Several coding agents working on the same app in parallel
- Hosted sandboxes and CI runners with no Docker daemon
- Laptops where the default stack is too heavy to run more than once

Update to CLI v2.119.0 or later, then turn it on with \`SUPABASE_EXPERIMENTAL_STACK_ENABLED=1 supabase init\` for a new app. For an existing app, add \`stack = true\` under \`[experimental]\` in \`supabase/config.toml\` and remove the fixed ports from it before the first start. Read the [multiple local projects guide](https://supabase.com/docs/guides/local-development/running-multiple-local-projects) and the [Docker and native runtimes guide](https://supabase.com/docs/guides/local-development/docker-and-native-runtimes).
`,
    icon: Terminal,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/features/local-development.png',
    heroImageLight: '/images/features/local-development-light.png',
    docsUrl: 'https://supabase.com/docs/guides/local-development/running-multiple-local-projects',
    blogUrl: 'https://supabase.com/blog/supabase-local-dev',
    slug: 'local-development',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'CLI',
    subtitle: 'Develop locally, manage migrations, and deploy from the terminal.',
    description: `
The Supabase CLI runs the full Supabase stack on your machine or in CI, captures schema changes as migrations, and pushes them to a hosted project. Run one local project or several at once, in Docker containers or as native processes.

## Key features
1. Local development: Run a local project with Docker, or opt into the experimental setting for several projects at once and the native runtime. See [Local development](/features/local-development).
2. Migrations: Generate, apply, and roll back database migrations, or write declarative schema files and let the CLI diff them.
3. Config as code: Define project settings in \`config.toml\` and apply them to hosted projects.
4. Deployments: Push migrations, deploy Edge Functions, and apply config to a linked project, each with its own command.
5. Type generation: Generate TypeScript types from your database schema.
6. Seed data: Populate local databases with test data on every reset.
7. CI/CD: Run every command headlessly in GitHub Actions or any other runner.

## When to use it
- Teams that want schema changes reviewed in pull requests
- Projects that need reproducible local environments
- Coding agents that set up, test, and deploy a backend without a browser
- Deployments managed from CI
`,
    icon: Terminal,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: 'https://www.youtube-nocookie.com/embed/vyHyYpvjaks',
    docsUrl: 'https://supabase.com/docs/guides/local-development',
    blogUrl: 'https://supabase.com/blog/supabase-cli',
    slug: 'cli',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Parallel local projects',
    subtitle: 'Run a local Supabase project for every app or git worktree.',
    description: `
The Supabase CLI can run more than one local Supabase project on the same machine. Each local project belongs to its project directory and git branch. Every app or git worktree gets its own Postgres database, Auth, Storage, and other services, with separate ports and data.

With the default ports, a second \`supabase start\` on the same machine fails with a port conflict. With the experimental setting on, \`supabase start\` assigns ports automatically and keeps them stable across restarts. One app can also run several named local projects, such as \`dev\` and \`test\`. A destructive test run never touches your development data. See [Local development](/features/local-development) for the overview.

## Key benefits
1. One local project per worktree: Run coding agents in separate git worktrees, each against its own database.
2. Automatic ports: The CLI assigns ports from a shared range and keeps them across restarts. Remove the fixed ports from \`config.toml\` once, or initialize the app with \`SUPABASE_EXPERIMENTAL_STACK_ENABLED=1 supabase init\`.
3. Named environments: Run a dev and a test project side by side in one app.
4. Docker or native runtime: Run in containers, or as processes on your machine without Docker on Linux and on macOS on Apple silicon. Use Docker when you run several local projects on one machine.
5. Services start on demand: Postgres starts right away. Other services start on their first request. Most of them stop when idle, which keeps idle local projects light.

## Parallel local projects are valuable for:
- Developers running coding agents in git worktrees
- Teams that keep separate development and test databases on one machine
- Freelancers and consultants switching between several client apps
- CI jobs and agent sandboxes that run without a Docker daemon

Running several local projects is experimental and needs CLI v2.119.0 or later. Flags and output can change between releases. See the documentation for the full workflow and limitations.
`,
    icon: Terminal,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    hideHero: true,
    docsUrl: 'https://supabase.com/docs/guides/local-development/running-multiple-local-projects',
    blogUrl: 'https://supabase.com/blog/local-supabase-project-per-agent-with-or-without-docker',
    slug: 'parallel-local-projects',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Native runtime for local development',
    subtitle: 'Run a local Supabase project as processes on your machine, without Docker.',
    description: `
The Supabase CLI can run a local Supabase project as native processes instead of containers. Coding agent sandboxes and CI runners often have no Docker daemon. To run there, [turn on the experimental setting](https://supabase.com/docs/guides/local-development/running-multiple-local-projects#turn-on-the-stack-commands) in CLI v2.119.0 or later. Then \`supabase start\` downloads verified service binaries and runs Postgres, Auth, Storage, and the other services directly on the host. See [Local development](/features/local-development) for the overview.

It is the same local project you get from \`supabase start\`, with the same services and most of the same \`config.toml\` settings. The CLI picks Docker when its daemon responds, then Podman, then native. To require one, pass \`--runtime docker\`, \`--runtime podman\`, or \`--runtime native\`.

## Key benefits
1. Works without Docker: Bring up a real local Supabase project in environments that can't run a container engine.
2. Verified binaries: The CLI downloads service archives from Supabase's GitHub releases and checks them before extracting.
3. Same project, same services: Postgres with the full extension set, Auth, PostgREST, Realtime, Storage, Edge Functions, Studio, and more.

## The native runtime is valuable for:
- Coding agents running in sandboxes with no container engine
- CI jobs on runners without a Docker daemon

The native runtime supports Linux on amd64 and arm64 with glibc 2.35 or later, and macOS 14 or later on Apple silicon. Windows and Intel Macs use Docker. For several local projects on one machine, Docker remains the recommended runtime. The native runtime is experimental.
`,
    icon: Terminal,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/features/local-development.png',
    heroImageLight: '/images/features/local-development-light.png',
    docsUrl: 'https://supabase.com/docs/guides/local-development/docker-and-native-runtimes',
    slug: 'native-local-runtime',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Management API',
    subtitle: 'Manage your projects programmatically.',
    description: `
Supabase's Management API provides a powerful interface for programmatically managing your Supabase projects. This feature allows developers and DevOps teams to automate project creation, configuration, and maintenance tasks, enabling more efficient and scalable project management workflows.

## Key benefits
1. Automation: Automate repetitive tasks like project creation and configuration.
2. Scalability: Easily manage multiple Supabase projects across different environments.
3. CI/CD integration: Incorporate Supabase project management into your continuous integration and deployment pipelines.
4. Programmatic control: Manage projects dynamically based on your application's needs.
5. Consistent setup: Ensure uniform configuration across multiple projects or environments.
6. Audit trail: Keep track of project changes and configurations programmatically.
7. Resource optimization: Dynamically allocate and deallocate resources based on demand.

## The Management API is particularly valuable for:
- Large organizations managing multiple Supabase projects
- SaaS platforms offering Supabase-powered backends to their customers
- DevOps teams implementing infrastructure-as-code practices
- Managed service providers offering Supabase as part of their stack
- Applications requiring dynamic project creation and management
- Any scenario where manual project management through the dashboard is impractical

By utilizing the Supabase Management API, you can create more efficient, scalable, and automated workflows for managing your Supabase projects. This feature is especially powerful for organizations dealing with multiple projects or environments, enabling them to maintain consistency, reduce manual errors, and quickly respond to changing project requirements.
`,
    icon: FileCode2,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/features/management-api.png',
    heroImageLight: '/images/features/management-api-light.png',
    docsUrl: 'https://supabase.com/docs/reference/api/introduction',
    blogUrl: 'https://supabase.com/blog/supabase-cli-v1-and-admin-api-beta',
    slug: 'management-api',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Personal Access Tokens',
    subtitle: 'Limit a token to the organizations, projects, and permissions its job needs.',
    description: `
Personal Access Tokens authenticate your CLI, scripts, CI pipelines, and AI coding agents to your Supabase account. You can limit each token to the organizations, projects, and permissions its job needs, instead of handing a tool access to everything you can reach.

Tokens you create in the Dashboard are scoped by default. Access is checked on every request and never exceeds your own role.

## Key benefits
1. Least privilege: Give a CI pipeline or coding agent a token limited to one project and the permissions its job needs.
2. Contained leaks: A leaked token exposes only what it was scoped to, not your whole account.
3. Review before you create: A review screen shows what a token can reach before you create it.
4. Expiry: Set an expiry date so a temporary tool doesn't hold a token forever.
5. Bounded by your role: A token never has more access than you do. If you lose access to a project, the token does too.
6. Works where you work: Use a token with the CLI, the Management API, and the Supabase MCP server.

## Personal Access Tokens are particularly valuable for:
- CI pipelines that deploy a single project
- AI coding agents connected through the Supabase MCP server
- Scripts and tools that do one narrow task
- Developers who belong to several organizations and want a token that reaches only one

## Frequently asked questions

### Can I change a token's scope after I create it?

No. A token's scope is fixed when you create it. To change it, create a replacement token.

### Can I scope the token that Supabase login creates?

Not yet. \`supabase login\` in the browser creates a token with full account access today. Create the token in the Dashboard and pass it with \`supabase login --token\`.

### What happens if I lose access to a project?

The token loses that access too. If your access is restored, the token works again.

Get started with the [Personal Access Tokens documentation](https://supabase.com/docs/guides/platform/personal-access-tokens).
`,
    icon: KeyRound,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/features/personal-access-tokens.png',
    heroImageLight: '/images/features/personal-access-tokens-light.png',
    docsUrl: 'https://supabase.com/docs/guides/platform/personal-access-tokens',
    blogUrl: 'https://supabase.com/blog/scope-your-personal-access-tokens',
    slug: 'personal-access-tokens',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Role-Based Access Control (RBAC)',
    icon: ShieldPlus,
    subtitle: 'Define and manage user roles securely',
    description: `
Supabase's Role-Based Access Control (RBAC) feature provides a powerful and flexible way to manage user permissions within your application. RBAC allows you to define roles with specific sets of permissions and assign these roles to users, enabling fine-grained control over who can access what within your system.

## Key benefits
1. Granular access control: Define precise permissions for different user types or job functions.
2. Simplified management: Easily manage permissions by assigning roles rather than individual permissions.
3. Scalability: Efficiently handle permissions for large numbers of users and resources.
4. Compliance support: Meet regulatory requirements for access control in various industries.
5. Reduced error risk: Minimize the chance of accidental permission assignments.
6. Auditing capabilities: Easily track and review role assignments and permission changes.
7. Flexibility: Quickly adapt to organizational changes by modifying role definitions.

## RBAC is particularly valuable for:
- Enterprise applications with complex organizational structures
- Healthcare systems requiring strict data access controls
- Financial platforms with varying levels of user authority
- Content management systems with different contributor roles
- E-commerce platforms with layered admin permissions
- Any application needing to limit access to sensitive features or data

By leveraging Role-Based Access Control, you can create a secure, scalable, and easily manageable access control system for your application. This feature allows you to implement complex permission structures with ease, ensuring that users only have access to the resources and functionalities appropriate for their role within the system.
`,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: 'https://www.youtube-nocookie.com/embed/168PHFnxkok',
    docsUrl:
      'https://supabase.com/docs/guides/api/custom-claims-and-role-based-access-control-rbac',
    slug: 'role-based-access-control',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  // Analytics
  {
    title: 'Reports & Metrics',
    subtitle: "Monitor your project's health with usage insights.",
    description: `
Supabase Reports provide comprehensive insights into your project's performance, usage patterns, and overall health. This feature offers a detailed view of various metrics, helping you optimize your application, troubleshoot issues, and make data-driven decisions about resource allocation and scaling.

## Key benefits
1. Performance monitoring: Track query performance, API response times, and overall system health.
2. Usage insights: Understand how your database, storage, and other resources are being utilized.
3. Cost optimization: Identify opportunities to optimize resource usage and reduce costs.
4. Trend analysis: Observe usage patterns over time to predict future needs and potential issues.
5. Security overview: Monitor authentication attempts, failed queries, and other security-related metrics.
6. Customizable dashboards: Create tailored views of the metrics most important to your team.
7. Connection sessions: Database Connections, under Observability, shows which sessions hold your connections and what blocks them, so you can find the query holding up the rest. See [Database Connections](/features/database-connections).

## Reports are particularly valuable for:
- Development teams needing to optimize application performance
- DevOps professionals monitoring system health and resource utilization
- Project managers tracking usage growth and planning for scaling
- Financial teams managing cloud spending and optimizing costs
- Security personnel monitoring for unusual activity or potential threats
- Any stakeholder requiring insights into the project's operational status

By leveraging Supabase Reports, you gain a understanding of your project's performance and usage patterns. This feature empowers you to make informed decisions about scaling, optimization, and resource allocation, ensuring that your application runs efficiently and cost-effectively. Whether you're troubleshooting issues, planning for growth, or optimizing costs, Supabase Reports provides the insights you need to manage your project effectively.
`,
    icon: BarChart,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/features/reports-and-metrics.png',
    heroImageLight: '/images/features/reports-and-metrics-light.png',
    docsUrl: 'https://supabase.com/docs/guides/observability/reports',
    blogUrl: 'https://supabase.com/blog/supabase-reports-and-metrics',
    slug: 'reports-and-metrics',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Database Connections',
    subtitle: 'See your running queries and stop the one blocking your app.',
    description: `
When your app slows down or hangs, Database Connections shows which queries are slow or stuck and which one holds up the most others. You can cancel a query or end a session without writing SQL.

## Key benefits
1. Start with the top blocker: Top blocker names the query that blocks the most others, so you know where to look first.
2. Find the root blocker: The Root blockers filter lists sessions that block others but aren't blocked themselves, the ones to stop first.
3. Slow and stuck sessions stand out: Run time turns amber at 30 seconds for an active query and red at 10 seconds for a transaction left open with nothing running.
4. Read each session's details: Every row shows the query text, state, process ID (PID), and run time, so you can tell what each session is doing.
5. Connections by service: Filter by application name to see which service holds the connections.
6. Stop a session from the same page: Open the row's menu and choose Cancel query or Terminate session to clear the block.
7. Get a summary: Click Summarize activity and the AI Assistant lists blocked, stuck, and slow sessions by PID.

## When to use Database Connections
- One query holds a lock and the rest of your app waits (Top blocker)
- A migration hangs because an open transaction holds a lock (the Idle in transaction count and Terminate session)
- Your app's connections keep climbing and you can't tell which service opened them (the application name filter)

## How it works
If a query waits on more than one session, the Blocked by column lists them all, but the chain shows only the first. Cancel query works only on active queries. Neither action works on a session owned by a superuser role.

## Get started
- In the dashboard, open Observability, then Database Connections. It's on by default for every project, including self-hosted.
- Read [Diagnosing stuck and blocked queries](https://supabase.com/docs/guides/database/connection-management#diagnosing-stuck-and-blocked-queries).
`,
    icon: Activity,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: '',
    hideHero: true,
    docsUrl:
      'https://supabase.com/docs/guides/database/connection-management#diagnosing-stuck-and-blocked-queries',
    slug: 'database-connections',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'SOC 2 Compliance',
    subtitle: 'Build with confidence on a SOC 2 compliant platform.',
    description: `
Supabase's SOC 2 Compliance demonstrates its commitment to maintaining the highest standards of security, availability, and confidentiality. This certification assures users that Supabase follows strict information security policies and procedures, encompassing the security, availability, processing, integrity, and confidentiality of customer data.

## Key benefits
1. Trust and credibility: Build on a platform that has been independently audited for security practices.
2. Risk mitigation: Reduce the risk of data breaches and security incidents.
3. Compliance support: Easier compliance with your own regulatory requirements.
4. Standardized processes: Benefit from Supabase's adherence to industry-standard security practices.
5. Continuous improvement: Supabase's commitment to maintaining SOC 2 compliance ensures ongoing security enhancements.
6. Transparency: Access to SOC 2 reports provides insight into Supabase's security controls.
7. Competitive advantage: Use Supabase's compliance as a selling point for your own services.

## SOC 2 Compliance is particularly valuable for:
- Enterprises with strict vendor security requirements
- Startups looking to build credibility with enterprise clients
- Financial technology companies handling sensitive financial data
- Healthcare applications dealing with protected health information
- Government contractors requiring compliant cloud services
- Any organization prioritizing data security and privacy in their applications

Leveraging Supabase's SOC 2 Compliance involves:
1. Reviewing Supabase's SOC 2 report to understand its security practices
2. Aligning your application's security practices with Supabase's standards
3. Utilizing Supabase's compliant features to enhance your own security posture
4. Communicating the benefits of building on a SOC 2 compliant platform to stakeholders

By building on Supabase's SOC 2 compliant platform, you gain a significant advantage in terms of security and trust. This compliance demonstrates to your users, partners, and regulators that you take data protection seriously and have chosen a backend platform that adheres to rigorous security standards. Whether you're a startup looking to win enterprise clients or an established company aiming to enhance your security posture, Supabase's SOC 2 compliance provides a solid foundation for building secure, trustworthy applications.
`,
    icon: ShieldCheck,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/guides/security/soc-2-compliance',
    blogUrl: 'https://supabase.com/blog/supabase-soc2',
    slug: 'soc-2-compliance',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  // Studio
  {
    title: 'Supabase AI Assistant',
    subtitle: 'Your intelligent companion for managing Postgres databases.',
    description: `
Supabase AI Assistant is integrated into the Supabase Dashboard to drastically improve your database management experience. This tool helps streamline your workflow, significantly reducing the time it takes to transition from concept to product.

The AI Assistant can save you hours of work by automating repetitive tasks and providing context-aware support. For instance, when designing a new database schema, it can generate all necessary SQL queries based on your specifications, allowing you to focus on the bigger picture rather than getting bogged down in details. If you encounter an error in your SQL code, the Assistant can quickly analyze the issue and suggest solutions, enabling you to resolve problems efficiently without losing your train of thought. Additionally, while working on a specific table, the Assistant can provide instant feedback and recommendations tailored to that context, ensuring that you always have relevant information at your fingertips.

Key benefits:
1. Schema Design Assistance: Receive guidance on structuring your database and generating SQL queries.
2. Enhanced Query Writing: Get precise suggestions for writing SQL queries based on your schema.
3. Error Debugging: Identify and resolve SQL errors directly within the SQL Editor.
4. Data Insights Discovery: Execute queries using natural language and view results in a clear format.
5. RLS Policies Management: Create and modify Row Level Security (RLS) Policies according to your requirements.
6. Functions and Triggers Support: Easily suggest, create, or update Postgres Functions and Triggers.

With Supabase AI Assistant, you gain a powerful ally in your development process, helping you work more efficiently and effectively while keeping you focused on your goals.
`,
    icon: Brain,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: 'https://www.youtube-nocookie.com/embed/_fdP-aaTHgw',
    blogUrl: '/blog/supabase-ai-assistant-v2',
    slug: 'ai-assistant',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
      selfHostedTooling: {
        label: 'OpenAI API Key',
        link: 'https://platform.openai.com/docs/libraries#create-and-export-an-api-key',
      },
    },
  },
  {
    title: 'Logs & Analytics',
    subtitle: 'Gain insights into your application’s performance and usage.',
    description: `
The Logs & Analytics feature in Supabase provides users with comprehensive logging and analytics capabilities, enabling developers to track and analyze log events from various Supabase services, such as the API gateway, Postgres databases, Storage, Edge Functions, and more. Supabase processes billions of log events daily, ensuring that users have access to critical insights for optimizing their applications.

OpenTelemetry compliant log drains allow you to export logs to any OTel-compatible tool—Datadog, Honeycomb, Grafana, or your preferred monitoring platform. Our [Metrics API](https://supabase.com/docs/guides/observability/metrics) exposes ~200 Prometheus-compatible Postgres metrics, including CPU, IO, WAL, connections, and query statistics.

Trace propagation also works inbound. supabase-js, Swift, Flutter, and Python can propagate W3C Trace Context to Supabase, so a client-side trace and the corresponding Supabase logs share the same trace_id. It is opt-in and works with any W3C-compliant tracer, including OTLP, Sentry, Datadog, Honeycomb, and Grafana. See the [client-side tracing guide](https://supabase.com/docs/guides/observability/client-side-tracing) for the latest on supported SDKs and target platforms.

## Key benefits
1. Real-Time Monitoring: Access live data on application performance and user interactions to make informed decisions.
2. Comprehensive Log Management: Ingest and store logs from multiple sources, allowing for centralized management of application events.
3. Powerful Querying: Utilize SQL to query and analyze logs efficiently, enabling users to extract meaningful metrics.
4. Customizable Reports and Notebooks: Create tailored views within Supabase Studio to visualize log data and track key performance indicators (KPIs).
5. Scalability: Handle large volumes of log data with a robust infrastructure designed for high availability and performance.
6. Metrics API: Stream Postgres performance metrics for CPU, IO, WAL, connections, and query statistics.
7. Client-Side Trace Propagation: correlate a trace from your client app — web, mobile, or server-side — with the matching API Gateway and Edge Function log under one shared 'trace_id'.
8. Agent Log Queries: The \`query_logs\` tool in the Supabase MCP Server lets your coding agent run read-only SQL on up to 24 hours of logs per request, so it can find the failing request for you. See [Query logs with SQL](https://supabase.com/docs/guides/observability/advanced-log-filtering#mcp).

This feature is particularly valuable for teams looking to enhance their application's reliability and performance by gaining deeper insights into usage patterns and potential issues.
`,
    icon: Activity,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/features/logs-analytics.png',
    heroImageLight: '/images/features/logs-analytics-light.png',
    docsUrl: 'https://supabase.com/docs/guides/observability/logs',
    blogUrl: 'https://supabase.com/blog/new-observability-features-in-supabase',
    slug: 'logs-analytics',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Visual Schema Designer',
    subtitle: 'Design your Postgres database schema with an intuitive interface.',
    description: `
The Visual Schema Designer is an integral part of [Supabase Studio](/features?products=studio), offering users a seamless way to create and modify PostgreSQL database schemas without writing SQL code. This visual database design tool simplifies the process of structuring your database by allowing you to:

- Drag and drop tables and fields. Easily add, remove, and arrange tables and fields to build your schema visually.
- Define relationships. Establish connections between tables, such as one-to-one, one-to-many, and many-to-many relationships, to accurately represent your data model.
- Leverage real-time visualization. Instantly see how changes affect your schema, ensuring a clear understanding of your database structure.

This feature is designed to be accessible for users of all technical levels, making database schema design more approachable and efficient.

## Key benefits
1. Intuitive design: The intuitive design allows for quick schema creation and modification without the need for complex SQL queries.
2. Visual relationship mapping: Clearly illustrates how tables are interconnected, aiding in effective database design and ensuring data integrity.
3. Accessible for all users: Whether you’re a seasoned developer or new to database design, the Visual Schema Designer provides a straightforward way to build and manage your database schema.
4. Immediate feedback: Real-time updates ensure that all changes are instantly visible, reducing errors and improving accuracy.
5. Enhanced collaboration: Multiple team members can work on the schema simultaneously, facilitating better teamwork and faster development cycles.


This feature is particularly valuable for teams engaged in agile development processes where rapid iteration and collaboration are essential.

## Use Cases for Visual Schema Designer

The Visual Schema Designer caters to a diverse range of users, each benefiting uniquely from its intuitive interface and robust features:

- Front-end developers. Quickly prototype and iterate on database schemas without delving into SQL, streamlining the development process.
- Backend engineers. Visualize and manage complex relationships between tables, ensuring data integrity and efficient database architecture.
- Product managers & designers. Collaborate seamlessly with technical teams by understanding and contributing to the database structure through an accessible visual interface.
- Educators & students. Leverage the tool as an educational resource to teach and learn database design principles in a more interactive and engaging manner.

The Visual Schema Designer addresses the needs of various stakeholders; fostering collaboration and enhancing productivity across the board.

## Integration capabilities with Supabase’s Schema designer

The Visual Schema Designer seamlessly integrates within the Supabase ecosystem, enhancing your database management experience:

- Supabase Studio integration. Embedded directly into Supabase Studio, the Visual Schema Designer allows for intuitive schema creation and modification alongside other powerful tools like the SQL Editor and Role Management UI. 
- AI-powered SQL Editor. Leverage the AI SQL Editor to generate and modify SQL queries effortlessly, streamlining your development workflow. 
- Role management UI. Manage user roles and access permissions efficiently, ensuring secure and organized database operations. 
- Database migration UI. Track and manage database migrations with ease, maintaining consistency across your development and production environments.
- Wrappers UI. Connect to external data sources like S3, ClickHouse, and BigQuery, expanding the versatility of your database projects. 

These integrations empower you to design, manage, and scale your PostgreSQL databases effectively within a unified platform.

## FAQs about our Visual Schema Designer

Below are answers to common questions about the Visual Schema Designer, covering its functionality, compatibility, and usage to help you get started quickly.

### Do I need to know SQL to use the Schema Designer?

No, the Visual Schema Designer is designed for users of all technical levels. It enables schema design through a visual interface without the need to write SQL code.

### Can I use this with self-hosted Supabase instances?

Yes, our drag-and-drop schema builder is available for both cloud and self-hosted Supabase setups.

### Does the Designer support collaborative editing?

Multiple users can collaborate on schema design in real-time, enhancing teamwork and facilitating agile development processes.
`,
    icon: RectangleEllipsis,
    products: [ADDITIONAL_PRODUCTS.STUDIO],
    heroImage: '/images/features/visual-schema-designer.png',
    heroImageLight: '/images/features/visual-schema-designer-light.png',
    blogUrl: 'https://supabase.com/blog/supabase-studio-3-0#schema-visualizer',
    slug: 'visual-schema-designer',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Policy Templates',
    subtitle: 'Quickly implement common security policies.',
    description: `
Policy Templates provide a library of predefined security policies that can be easily applied to your Supabase projects. This feature streamlines the process of establishing role-based access control and other security measures, ensuring that best practices are followed consistently across applications.

## Key benefits
1. Time Efficient: Reduces the time required to set up security policies by offering ready-made templates.
2. Best Practices: Ensures adherence to industry standards for data security and access control.
3. Customizable: Allows users to modify templates to fit specific project needs while maintaining a strong security foundation.
4. User-Friendly: Simplifies policy application through an intuitive interface within the Supabase Studio.
5. Documentation Support: Each template comes with comprehensive documentation to guide users through implementation.

This feature is essential for organizations looking to maintain robust security protocols without extensive manual configuration efforts.
`,
    icon: ShieldPlus,
    products: [ADDITIONAL_PRODUCTS.STUDIO],
    heroImage: '/images/features/policy-templates.png',
    heroImageLight: '/images/features/policy-templates-light.png',
    slug: 'policy-templates',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'SQL Editor',
    subtitle: 'A powerful interface for writing and executing SQL queries.',
    description: `
The SQL Editor in [Supabase Studio](/features?products=studio) provides users with a robust platform for writing, executing, and managing SQL queries directly within their browser. 

${FEATURE_CTA_MARKER}

## Key benefits
1. User-friendly interface: Intuitive design that simplifies the process of writing SQL queries.
2. Syntax highlighting: Enhances readability by color-coding SQL syntax, helping users quickly identify errors.
3. Auto-completion: Speeds up query writing by suggesting table names, column names, and functions.
4. Execution history: Keeps track of previously executed queries for easy reference and reuse.
5. Error detection: Provides immediate feedback on syntax errors, reducing debugging time.

This feature is particularly valuable for developers looking to streamline their workflow while ensuring accurate and efficient database interactions.

## AI-powered assistance

Integrated directly into the SQL Editor, Supabase AI serves as an intelligent assistant to enhance your database development workflow.

- Natural language to SQL: Transform plain English prompts into accurate SQL queries, making database interactions more accessible.
- Context-aware suggestions: Receive intelligent recommendations based on your current database schema and query context.
- Interactive editing: Engage in a conversational interface to refine queries, with the ability to accept or reject AI-generated modifications.
- Error analysis: Quickly identify and resolve SQL errors with AI-driven explanations and solutions. 

## Seamless integration with Supabase ecosystem

The SQL Editor is deeply integrated within the Supabase platform, offering a cohesive development experience.

- [Schema Visualizer](/features/visual-schema-designer): Visually explore and manage your database schemas, enhancing understanding of table relationships.
- [Role management](/features/role-based-access-control): Define and control access to your data with fine-grained role-based permissions.
- Shared SQL snippets: Collaborate with team members by sharing reusable SQL code snippets across projects.
- Database migration UI: Track and manage schema changes with an intuitive migration interface.
- Wrappers UI: Easily connect and query external data sources like S3, ClickHouse, and BigQuery within your Supabase projects.

## Use cases for the SQL Editor

- Rapid prototyping: Quickly build and test database queries during the development phase.
- Data analysis: Perform ad-hoc queries to extract insights and inform decision-making processes.
- Collaborative development: Work alongside team members to develop and refine database queries and structures.
- Educational purposes: Learn and teach SQL in an interactive environment with real-time feedback.

## FAQs about our SQL Editor

Below are answers to common questions about the Supabase SQL Editor.

### Can I use the SQL Editor with self-hosted Supabase projects?

Yes, the SQL Editor is available for self-hosted Supabase instances. However, certain features like Shared SQL Snippets may not be fully supported in self-hosted environments.

### How does Supabase AI assistance work in the SQL Editor?

Supabase AI is integrated directly into the SQL Editor, providing real-time assistance for writing and optimizing SQL queries. It can transform natural language prompts into SQL code, offer context-aware suggestions, and help debug errors. This feature enhances productivity and lowers the barrier to effective database management.

### Is there a way to share my SQL queries with team members?

Supabase offers a Shared SQL Snippets feature that allows you to share and manage SQL code snippets collaboratively within your team. This facilitates better collaboration and code reuse among team members.

### Does the SQL Editor support syntax highlighting and auto-completion?

Absolutely. The SQL Editor includes syntax highlighting to improve code readability and auto-completion features that suggest table names, column names, and functions as you type, enhancing the overall development experience.

### Is the editor accessible via the Supabase CLI?

Yes, the editor is available locally through [Supabase CLI](/features/cli).
`,
    icon: FileCode2,
    products: [ADDITIONAL_PRODUCTS.STUDIO],
    heroImage: '/images/features/sql-editor.png',
    heroImageLight: '/images/features/sql-editor-light.png',
    blogUrl: 'https://supabase.com/blog/supabase-studio-3-0',
    slug: 'sql-editor',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Security & Performance Advisor',
    subtitle: 'Optimize your database security and performance effortlessly.',
    description: `
The Security & Performance Advisor feature in Supabase offers users actionable insights into their database's security posture and performance metrics. By analyzing configurations and usage patterns, this tool identifies potential vulnerabilities and performance bottlenecks, providing recommendations for improvements.

## Key benefits
1. Proactive security checks: Regular assessments of security settings to identify vulnerabilities.
2. Performance optimization: Analyzes query performance to recommend optimizations that enhance efficiency.
3. User-friendly dashboard: Presents findings in an easily digestible format within Supabase Studio.
4. Actionable recommendations: Provides clear steps for addressing identified issues, empowering users to enhance their database environments.
5. Run on demand: Open the advisors in the dashboard, or run them with \`supabase db advisors\` or the Management API, after you change your schema, so you catch a missing index or an RLS problem early.
6. Health checks: A Health tab beside Security and Performance flags error rates that stay high in the Data API, Auth, Storage, and Edge Functions, so you know which service to check first. See [Health Check Advisors](/features/health-check-advisors).

This feature is essential for organizations aiming to maintain high security standards while ensuring optimal performance across their applications.
`,
    icon: ShieldPlus,
    products: [ADDITIONAL_PRODUCTS.STUDIO],
    heroImage: '/images/features/security-and-performance-advisor.png',
    heroImageLight: '/images/features/security-and-performance-advisor-light.png',
    docsUrl: 'https://supabase.com/docs/guides/observability/advisors',
    blogUrl: 'https://supabase.com/blog/security-performance-advisor',
    slug: 'security-and-performance-advisor',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Health Check Advisors',
    subtitle: 'Find which Supabase service has a high server error rate.',
    description: `
With Health Check Advisors, you know which Supabase service to look at first. Run the checks for Auth, Storage, Edge Functions, and the Data API from the Health tab or the Management API. When you run them, each service whose error rate stays high returns a result.

## Key benefits
1. Know where to look: With one check per service, you see which one has a high error rate before you open a log.
2. Sort by severity: Every result has a severity level, and you can start with the worst one.
3. Go straight to the logs: In the dashboard, View logs on any result opens the API Gateway logs, so you can check the errors yourself.
4. Trust an empty result: No result means every check ran and found no high error rate.
5. Give your agent a starting point: Over the Management API, your agent gets the results you see in the dashboard.
6. Read Health like the other advisors: Health results use the same fields as Security and Performance in the dashboard and the Management API, so all three read the same way.

## When to use Health Check Advisors
- Your app throws server errors and you don't know which service is behind them (one check per service, run on demand)
- After a deploy, you want to see if any service's server errors stay high (run the checks from the Health tab)
- Your agent needs to know which service to debug first (the same checks over the Management API)

## How it works
The checks measure the server error (5xx) rate in recent request logs for each service. The error rate has to stay high over a period, so a result can take a while to clear after a fix. Results are cached, and quick repeat calls return the same snapshot. Over the Management API, a check that could not run says so.

## Get started
- In the dashboard, open Advisors, then Health.
- From the Management API, call \`POST /v2/projects/{ref}/advisors/run\` ([API reference](https://supabase.com/docs/reference/api/v2-run-project-advisors)).
- Read the [Advisors docs](https://supabase.com/docs/guides/observability/advisors).
`,
    icon: Activity,
    products: [ADDITIONAL_PRODUCTS.STUDIO],
    heroImage: '',
    hideHero: true,
    docsUrl: 'https://supabase.com/docs/guides/observability/advisors',
    slug: 'health-check-advisors',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Postgres Roles',
    subtitle: 'Managing access to your Postgres database and configuring permissions.',
    description: `
Postgres Roles are a fundamental aspect of managing access permissions within your Supabase database. Roles can function as individual users or groups of users, allowing for flexible permission management. This feature is essential for setting up secure access to your database while enabling efficient collaboration among team members.

Key benefits:
1. Granular access control: Configure permissions for various database objects, including tables, views, and functions, using the GRANT command.
2. Role hierarchy: Organize roles in a hierarchy to simplify permission management, allowing child roles to inherit permissions from parent roles.
3. Secure user management: Create roles with specific login privileges and strong passwords to ensure secure access to your database.
4. Revocation of permissions: Easily revoke permissions using the REVOKE command, providing control over who has access to what within your database.
5. Predefined Roles: Supabase extends Postgres with a set of predefined roles, simplifying the initial setup for new projects.

This feature is particularly valuable for teams looking to implement robust security measures while maintaining flexibility in how users interact with their database.
`,
    icon: Users,
    products: [PRODUCT_SHORTNAMES.DATABASE, ADDITIONAL_PRODUCTS.STUDIO],
    heroImage: '/images/features/postgres-roles.png',
    heroImageLight: '/images/features/postgres-roles-light.png',
    docsUrl: 'https://supabase.com/docs/guides/database/postgres/roles',
    blogUrl: 'https://supabase.com/blog/postgres-roles-and-privileges',
    slug: 'postgres-roles',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'User Impersonation',
    subtitle: 'Experience your application as any user.',
    description: `
User Impersonation in Supabase allows developers to simulate the experience of any user within their application. This feature is particularly useful for testing and debugging, as it enables you to view and interact with your application exactly as a specific user would.

## Key benefits
1. Realistic testing: Validate user-specific features and permissions by impersonating users directly in Supabase Studio.
2. RLS policy verification: Test Row Level Security (RLS) policies with real data to ensure they function as intended.
3. Enhanced debugging: Quickly identify and resolve user-specific issues by experiencing the application from their perspective.
4. Seamless integration: Use the Table Editor, SQL Editor, and GraphiQL to impersonate users and test queries and mutations.
5. Efficient Development: Accelerate the process of writing and testing RLS policies, reducing development time and effort.

## User Impersonation is particularly valuable for:
- Developers testing user-specific features and permissions
- Teams implementing complex RLS policies
- Applications requiring detailed user experience validation
- Debugging user-reported issues with precision

By leveraging User Impersonation, you can ensure that your application delivers the intended experience for every user, enhancing both functionality and security. This feature empowers developers to create more robust and user-friendly applications by providing a comprehensive toolset for testing and validation.
`,
    icon: Users,
    products: [PRODUCT_SHORTNAMES.AUTHENTICATION, ADDITIONAL_PRODUCTS.STUDIO],
    heroImage: '/images/blog/launch-week-x/day-1/3.png',
    heroImageLight: '/images/blog/launch-week-x/day-1/3.png',
    blogUrl: '/blog/studio-introducing-assistant#user-impersonation',
    slug: 'user-impersonation',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Foreign Key Selector',
    subtitle: 'Easily manage foreign key relationships between tables.',
    description: `
The Foreign Key Selector feature simplifies the process of establishing and managing foreign key relationships within your database schema. By providing a visual interface for selecting foreign keys, this tool enhances usability and reduces the likelihood of errors during schema design.

## Key benefits
1. Visual management: Allows users to easily visualize and select foreign key relationships between tables.
2. Error reduction: Minimizes mistakes associated with manual foreign key configuration.
3. Streamlined workflow: Enhances the efficiency of schema design by simplifying complex relationships.
4. Real-time updates: Automatically reflects changes made in the foreign key relationships throughout the project.
5. Documentation support: Provides contextual information about foreign keys to guide users during setup.

This feature is particularly beneficial for developers working with complex data models who need a straightforward way to manage relational integrity within their databases.
`,
    icon: DatabaseZap,
    products: [ADDITIONAL_PRODUCTS.STUDIO],
    heroImage:
      'https://xguihxuzqibwxjnimxev.supabase.co/storage/v1/object/public/videos/docs/fk-lookup.mp4',
    blogUrl: 'https://supabase.com/blog/supabase-studio-2.0#foreign-key-selector',
    slug: 'foreign-key-selector',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Log Drains',
    subtitle: 'Export logs to Datadog, Grafana, Sentry, S3, and more — now available on Pro.',
    description: `
Log Drains enable developers to export logs generated by Supabase services—Postgres, Auth, Storage, Edge Functions, Realtime, and the API Gateway—directly to their existing observability tools. Previously available on Team and Enterprise plans only, Log Drains are now available as a Pro plan add-on.

## Key benefits
1. Full-stack visibility: Export logs from every layer of your Supabase infrastructure—not just application code—into a single dashboard alongside your other services.
2. Centralized logging: Consolidate logs from multiple Supabase services into your existing observability stack without building custom polling infrastructure.
3. Custom alerting: Ingest logs into Datadog, Grafana, or Sentry to trigger alerts on database errors, auth failures, or traffic anomalies.
4. Extended retention: Route logs to AWS S3 for low-cost long-term archival, meeting compliance and audit requirements.
5. Near-real-time delivery: Logs are batched (up to 250 per batch or flushed every second) and compressed with gzip when the destination supports it.

## Supported destinations
Datadog, Grafana Loki, Sentry, AWS S3, Axiom, and a generic HTTP endpoint for custom routing.

## Pricing
$60 per drain per project, plus $0.20 per million events and $0.09 per GB egress.
`,
    icon: Activity,
    products: [ADDITIONAL_PRODUCTS.STUDIO],
    heroImage: 'https://www.youtube-nocookie.com/embed/A4GFmvgxS-E',
    docsUrl: 'https://supabase.com/docs/guides/observability/log-drains',
    blogUrl: 'https://supabase.com/blog/log-drains',
    slug: 'log-drains',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Client Library - JavaScript',
    subtitle: 'Easily integrate Supabase with your JavaScript applications.',
    description: `
The Supabase JavaScript Client Library provides a straightforward way to interact with your Supabase database and services directly from your JavaScript applications. This library simplifies the process of making API calls, managing authentication, and handling real-time updates, making it an essential tool for developers working with Supabase.

Key benefits:
1. Simplified API interaction: Easily connect to your Supabase backend with minimal setup.
2. Built-in Authentication: Manage user authentication seamlessly within your JavaScript applications.
3. Real-time capabilities: Subscribe to changes in your database and receive updates in real-time.
4. Comprehensive documentation: Access detailed guides and examples to help you get started quickly.
5. Community support: Join a growing community of developers using the JavaScript Client Library for various projects.

This feature is particularly valuable for developers looking to build dynamic web applications that leverage the power of Supabase as a backend service.
`,
    icon: JsIcon,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/reference/javascript/introduction',
    blogUrl: 'https://supabase.com/blog/supabase-js-v2',
    slug: 'client-library-javascript',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Client Library - Flutter',
    subtitle: 'Build Flutter apps with typed Supabase queries and Dart types.',
    description: `
Use \`supabase_flutter\` to query Postgres, sign in users, and listen for database changes from your Flutter app. With \`table()\`, rows come back as generated Dart types, and the compiler rejects a misspelled column before you ship.

## Key benefits
1. Typed queries: \`table()\` returns rows as generated types such as \`BooksRow\`, so \`books.first.title\` is already a \`String\`.
2. Compiler-checked columns: Columns are generated constants such as \`Books.title\`, so a misspelled column or a wrong value type fails at build time.
3. Dart types: Rows from \`table()\` carry timestamps as \`DateTime\`, and \`OAuthResponse.url\` from \`getOAuthSignInUrl()\` is a \`Uri\`, so you skip \`DateTime.parse\` and \`Uri.parse\`.
4. Streams: Realtime listeners such as \`onPostgresChanges\` and \`onBroadcast\` return Dart \`Stream\`s, so you handle changes with \`listen()\` like any other stream.
5. Agent skills: \`dart run skills@ get --all\` installs package skills, so a coding agent writes v3 code from the start.
6. One table at a time: \`from()\` keeps working next to \`table()\`, so you move to typed queries one table at a time.

## When to use the Flutter SDK
- You parse \`Map<String, dynamic>\` rows by hand (\`table()\` returns \`BooksRow\` getters)
- You want the compiler to catch a misspelled column (\`table()\` with \`supabase gen types --lang dart\`)
- You use a coding agent to build or migrate your app (package skills)

## How it works
Run \`flutter pub add dev:supabase_typegen\`, then run \`supabase gen types --lang dart > lib/supabase_schema.g.dart\` with your local stack running (add \`--remote\` for your linked project). It needs Supabase CLI 3.0.0 or newer.

## Get started
Run \`flutter pub add supabase_flutter:^3.0.0-dev.19\`, then generate your table definitions (see How it works). Upgrading from v2? The [Flutter v3 migration guide](https://github.com/supabase/supabase-flutter/blob/main/MIGRATION.md) lists the v3 breaking changes.
`,
    icon: FlutterIcon,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    docsUrl: 'https://github.com/supabase/supabase-flutter/blob/main/MIGRATION.md',
    blogUrl: 'https://supabase.com/blog/official-supabase-sdks',
    slug: 'client-library-flutter',
    status: {
      stage: PRODUCT_STAGES.BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Client Library - Swift',
    subtitle: 'Query Postgres from Swift with compiler-checked columns.',
    description: `
Use \`supabase-swift\` to sign in users, query Postgres, upload files, and listen for database changes from your Swift app. The \`@Table\` macro lets the compiler check column names and value types.

## Key benefits
1. async/await: Auth, Postgres, Storage, and Realtime calls use async/await, so a sign-in, a query, or an upload reads as one line of Swift.
2. Typed queries: Describe a table as a Swift struct with \`@Table\`, or generate the structs with \`supabase gen types --lang swift\`, so the compiler checks column names and value types.
3. Realtime as async streams: Realtime delivers Postgres changes as \`AsyncStream\` values, so you handle each change as it arrives.
4. Storage progress: Storage uploads and downloads report progress, so your UI can show a progress bar.
5. Apple platforms: One package runs on iOS, macOS, Mac Catalyst, tvOS, watchOS, and visionOS, so your Apple apps share one Supabase client.
6. Sessions in the Keychain: Auth stores the session in the Keychain on Apple platforms, so your users stay signed in.

## When to use the Swift SDK
- Your iOS app needs email and OAuth sign-in with the session stored in the Keychain (Auth)
- A misspelled column name reaches production (\`@Table\` typed queries)
- Your upload screen needs a progress bar (progress reporting on uploads and downloads)

## How it works
v3 needs Xcode 26 and Swift 6.2. Typed queries need \`@_spi(Experimental) import Supabase\`. The untyped API, \`from("todos")\`, is supported. Supabase CLI 3.3.0 or newer builds the struct generator from \`supabase-swift\` source, so the first run takes a few minutes.

## Get started
Add the package with \`.package(url: "https://github.com/supabase/supabase-swift.git", from: "3.0.0-alpha.4")\`. Add the \`Supabase\` product to your target. To use \`@Table\`, add the \`PostgrestMacros\` product and \`import PostgrestMacros\` too.

Then read the [Swift v3 reference](https://supabase.com/docs/reference/swift/v3/introduction) and the [Swift v3 migration guide](https://github.com/supabase/supabase-swift/blob/main/V3_MIGRATION.md). The [README quick start](https://github.com/supabase/supabase-swift/tree/v3.0.0-alpha.4#quick-start) shows sign-in, queries, Storage, and Realtime on v3.
`,
    icon: SwiftIcon,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/reference/swift/v3/introduction',
    blogUrl: 'https://supabase.com/blog/official-supabase-sdks',
    slug: 'client-library-swift',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Client Library - Python',
    subtitle: 'Query Postgres and sign in users from sync or async Python.',
    description: `
Use the Supabase Python SDK to query Postgres, sign in users, store files, and, in async code, listen for database changes.

## Key benefits
1. One core: \`Client\` and \`AsyncClient\` share one base, so you learn one set of Database, Auth, and Storage methods and use it in sync and async code.
2. One base error: Errors from Auth, Database, Storage, Edge Functions, and Realtime inherit from \`SupabaseError\`, so one \`except SupabaseError\` catches every service error.
3. Typed queries: A \`Table\` subclass lets your type checker check each query and decode rows into your model, so a misspelled column fails before you run.
4. Your HTTP client: Requests use \`httpx\` by default, and async code can use \`aiohttp\`, so you keep the client your service already runs.
5. Safe writes: \`update()\` and \`delete()\` without a filter raise \`ValueError\` before any request, so a missing filter cannot change every row.
6. Storage uploads: \`resumable_upload\` sends a large file in 6 MiB chunks and continues a failed upload from the last chunk, so a dropped connection does not restart the file.

## When to use the Python SDK
- Your server applies Row Level Security per request (\`with_token()\` on a shared client)
- Your code mixes sync scripts and async services (one core for both)
- You upload large files (streamed and resumable Storage uploads)

## How it works
v3 needs Python 3.12 or newer. Query builders are immutable: each method returns a new builder, so a call whose result you ignore leaves the query unchanged. Add \`.all()\` to an \`update()\` or \`delete()\` when you mean every row.

## Get started
Run \`pip install --pre supabase\`. Without \`--pre\`, \`pip install supabase\` installs v2. Then read the [Python v3 migration guide](https://github.com/supabase/supabase-py/blob/v3.0.0-a2/MIGRATION.md).
`,
    icon: PythonIcon,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    docsUrl: 'https://github.com/supabase/supabase-py/blob/v3.0.0-a2/MIGRATION.md',
    blogUrl: 'https://supabase.com/blog/official-supabase-sdks',
    slug: 'client-library-python',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Client Library - Kotlin',
    subtitle: 'Add Auth, Database, Storage, and Realtime to your Kotlin Multiplatform app.',
    description: `
Use the Supabase Kotlin SDK, \`supabase-kt\`, to sign in users, query Postgres, store files, and listen for database changes from your Kotlin app. \`supabase-kt\` is a Kotlin Multiplatform library, so one shared module calls Supabase on Android, iOS, desktop, and the browser. v4 uses the \`io.supabase\` Maven group and package.

## Key benefits
1. One client across platforms: Write your Auth and database calls once in shared Kotlin code, so you maintain one copy of that logic for Android, iOS, desktop, and browser.
2. Only the modules you use: Auth, Postgrest, Storage, Realtime, and Functions ship as separate modules, so your app includes only the ones it calls.
3. Versions that match: The \`io.supabase:bom\` dependency sets one version for every module, so \`auth-kt\`, \`postgrest-kt\`, and the rest stay on matching releases.
4. Official SDK: \`supabase-kt\` is the official Kotlin SDK, so you file bugs and questions in the \`supabase/supabase-kt\` repo.

## When to use the Kotlin SDK
- You build an Android app and need sign-in, database queries, and file storage (separate modules you add as you need them)
- You share code between Android and iOS with Kotlin Multiplatform (one client in your shared module)
- You build a Windows or Linux desktop app and call Postgres, Storage, Realtime, and Functions (all four modules run on every target)

## Supported targets
Postgrest, Storage, Realtime, and Functions support JVM, Android, JS, Wasm, Apple, Windows, and Linux targets. Auth supports the same targets, with built-in OAuth on JVM, Android, JS, Wasm, iOS, and macOS. On Linux, Auth doesn't keep the session after a restart.

## Get started
Add \`io.supabase:bom:4.0.0-alpha-1\`, the modules your app calls, and a Ktor 3 client engine for each target to your Gradle build. [Installing](https://supabase.com/docs/reference/kotlin/v4/installing) lists the modules, and the [Kotlin reference](https://supabase.com/docs/reference/kotlin/v4/introduction) covers each one. To move an app from 3.x, follow the [migration guide](https://github.com/supabase/supabase-kt/blob/master/MIGRATION.md#migrating-from-version-3x-to-400).
`,
    icon: KotlinIcon,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/reference/kotlin/v4/introduction',
    blogUrl: 'https://supabase.com/blog/official-supabase-sdks',
    slug: 'client-library-kotlin',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Client Library - Go',
    subtitle: "Verify a user's token and query Postgres from your Go API.",
    description: `
Use the Supabase Go SDK in your Go API to verify each request's access token, then query the database as that user. The SDK has an Auth client for the token check and a Database client (the \`postgrest\` module) that sends that user's token with the query. With a secret key, the Auth client also manages users, MFA factors, and custom OAuth and OIDC providers. A process can also sign in and keep its session fresh.

## Key benefits
1. Token checks against cached signing keys: \`GetClaims\` verifies an access token signed with your project's asymmetric signing key against its cached key set, so the request skips a round trip to the Auth server.
2. Queries as the signed-in user: \`WithAccessTokenProvider\` attaches the user's token to a query, so each query returns only the rows that user's Row Level Security policies allow.
3. No third-party dependencies: The SDK's modules require only each other, so your build inherits no third-party code.
4. Credentials stay out of logs: The SDK never logs request bodies, query strings, or header values, so API keys and user tokens stay out of your log files.
5. One module at a time: Import \`postgrest\` or \`auth\` on its own, so a service that only queries the database carries no Auth code.

## When to use the Go SDK
- Your Go API receives a user's access token and has to check it first (token verification with \`GetClaims\`)
- Your API has to return each user's own rows and nobody else's (queries as that user, under Row Level Security)
- Your Go service only queries Postgres and needs no Auth code (the \`postgrest\` module on its own)

## How it works
The SDK covers database queries and Auth, and has no Storage, Edge Functions, or Realtime client. A project that signs with the legacy JWT secret (HS256) gets an Auth server call on every \`GetClaims\`, the same round trip \`GetUser\` makes.

## Get started
Run \`go get github.com/supabase/supabase-go\`, then follow the [RLS walkthrough](https://github.com/supabase/supabase-go/blob/main/docs/RLS%20Walkthrough.md) to build an API that verifies a token and returns that user's rows.

The [Premium Access walkthrough](https://github.com/supabase/supabase-go/blob/main/docs/Premium%20Access%20Walkthrough.md) uses the \`auth\` module on its own.

The package documentation on [pkg.go.dev](https://pkg.go.dev/github.com/supabase/supabase-go) covers the rest of the API.

If you use the community client \`supabase-community/supabase-go\`, try this SDK in a new service.
`,
    icon: Package,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    docsUrl: 'https://pkg.go.dev/github.com/supabase/supabase-go',
    blogUrl: 'https://supabase.com/blog/official-supabase-sdks',
    slug: 'client-library-go',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Client Library - .NET',
    subtitle: 'Add Auth, Database, Storage, and Realtime to your .NET app.',
    description: `
Use the Supabase .NET SDK from C#, F#, or any other .NET language to sign in users, query Postgres, store files, and listen for database changes.

## Key benefits
1. Official support: Supabase maintains the SDK in \`supabase/supabase-csharp\`, so Supabase triages its issues and ships its fixes.
2. One version for every package: All Supabase .NET packages ship under one version number, so you always know which ones go together.
3. ASP.NET Core ready: \`Supabase.Extensions.DependencyInjection\` runs every client on pooled \`HttpClient\`s, so heavy traffic doesn't use up your connections.
4. Retries with backoff: Set \`RetryOptions\` on a client so the request retries after a brief network error instead of failing.
5. Publishable and secret keys: Ship the publishable key in client apps and keep the secret key on your server, so a leaked app key can't bypass RLS.
6. Web, desktop, mobile, and game apps: Every package targets \`netstandard2.1\`, so the same packages run in ASP.NET Core, Blazor, MAUI, and Unity.

## When to use the .NET SDK
- You build a .NET app and want Supabase Auth, Database, Storage, Realtime, or Edge Functions in it
- You build web apps with ASP.NET Core or Blazor, desktop and mobile apps with MAUI, or games with Unity
- Your team only uses SDKs the vendor maintains

## Get started
Follow a quickstart to build an app that reads data from Supabase: [Blazor WebAssembly](https://supabase.com/docs/guides/getting-started/quickstarts/blazor-webassembly), [ASP.NET Core](https://supabase.com/docs/guides/getting-started/quickstarts/aspnet-core), [.NET MAUI](https://supabase.com/docs/guides/getting-started/quickstarts/dotnet-maui), or [Unity](https://supabase.com/docs/guides/getting-started/quickstarts/unity).

To add Supabase to an existing project, run \`dotnet add package Supabase\`. For setup code, click **Connect** in the dashboard, pick **.NET**, and choose **ASP.NET Core & Blazor**, **Console / desktop**, or **Unity**. Then read the [C# reference](https://supabase.com/docs/reference/csharp/introduction).
`,
    icon: CsharpIcon,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    docsUrl: 'https://supabase.com/docs/reference/csharp/introduction',
    slug: 'client-library-dotnet',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Cron',
    subtitle: 'Schedule recurring Jobs in Postgres.',
    description: `
Supabase Cron is a Postgres module designed to schedule recurring Jobs with cron syntax directly within your database. Seamlessly integrated into the Supabase ecosystem, it allows users to automate tasks like executing SQL snippets, calling Database Functions, triggering Supabase Edge Functions, or syncing with external systems via webhooks.

## Key benefits:
1. Just Postgres: Jobs and run details are stored and executed entirely in the database by leveraging the pg_cron database extension.
4. Versatile scheduling options: Supports standard cron syntax, sub-minute intervals, and natural language scheduling.
2. Supabase integration: Integrates seamlessly with the rest of the Supabase platform, including Supabase Edge Functions and Database Webhooks.
3. Zero network latency: Jobs are run directly in your database, eliminating network latency when executing SQL Snippets or calling Database Functions.
6. Enhanced observability: Monitor job history, debug errors, and review logs directly from the Supabase Dashboard.
5. Broad use cases: Automate a wide range of tasks, including database maintenance, analytics, performance optimizations, and syncing with remote systems.
7. Ease of use: Leverage an intuitive UI or SQL for scheduling, managing, and monitoring Jobs.
`,
    icon: Clock,
    products: [PRODUCT_SHORTNAMES.DATABASE, ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: 'https://www.youtube-nocookie.com/embed/miRQPbIJOuQ',
    docsUrl: 'https://supabase.com/docs/guides/cron',
    blogUrl: 'https://supabase.com/blog/supabase-cron',
    slug: 'supabase-cron',
    status: {
      stage: PRODUCT_STAGES.BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'OrioleDB',
    subtitle: "New Postgres storage engine that's better than Heap storage.",
    description: `
OrioleDB is a PostgreSQL storage extension built on its pluggable storage framework. Serving as a direct replacement for PostgreSQL's Heap storage, it addresses scalability challenges while harnessing the full power of modern hardware. Designed to integrate effortlessly with PostgreSQL, OrioleDB enhances performance, efficiency, and scalability, all while maintaining the reliability and robustness PostgreSQL users depend on.

## Key benefits:
1. Fully integrated: A drop-in replacement for PostgreSQL’s Heap storage, enabling easy adoption without major changes to existing workflows.
2. Enhanced scalability: Eliminates buffer mapping bottlenecks and utilizes lock-less page reading, significantly improving vertical scalability and hardware utilization.
3. Superior performance: Proven to outperform PostgreSQL Heap by up to 5.5x in [benchmarks](https://dbarena.com), particularly under high-load and large-scale scenarios.
4. Reduced maintenance overhead: Undo log-based MVCC eliminates storage bloat and removes the need for VACUUM, preventing common performance degradation.
5. Efficient storage management: Built-in compression reduces storage requirements by up to 5x, enabling more cost-effective data handling.
6. Modern write-ahead logging (WAL): Row-level WAL supports parallelism and is designed for future active-active multi-master configurations.
7. Optimized for large datasets: Index-organized tables improve data locality, reducing disk I/O for workloads exceeding memory cache capacity.

## Roadmap Features:
1. Decoupled storage and compute with S3 integration for unlimited scalability.
2. Planned columnar indexes to enable hybrid OLTP and OLAP workloads on the same system.
3. Multi-master replication for better availability and fault tolerance.
`,
    icon: Database,
    products: [PRODUCT_SHORTNAMES.DATABASE, ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/features/orioledb.png',
    heroImageLight: '/images/features/orioledb-light.png',
    docsUrl: 'https://supabase.com/docs/guides/database/orioledb',
    blogUrl: 'https://supabase.com/blog/orioledb-launch',
    slug: 'orioledb',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_BETA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Queues',
    subtitle: 'Durable messages with guaranteed delivery.',
    description: `
Supabase Queues is a native Postgres-based message queue system built on the PGMQ extension, offering developers a seamless way to persist and guarantee delivery of messages, which improves the scalability and resiliency of horizontally deployed services.

Supabase Queues provides the reliability of Postgres with the simplicity of Supabase's developer experience, enabling teams to manage queues without maintaining additional infrastructure.

## Features:
1. Battle-tested infrastructure: Built on PGMQ with proven production deployments and active maintenance.
2. Native PostgreSQL integration: Zero additional infrastructure, transactional consistency, and high performance.
3. Row level security integration: Native PostgreSQL RLS support for granular access control.
4. Visual queue management: Built-in dashboard for queue monitoring and management.
5. Message archival: Built-in support for archiving processed messages for audit trails.
`,
    icon: Database,
    products: [PRODUCT_SHORTNAMES.DATABASE, ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: 'https://www.youtube-nocookie.com/embed/UEwfaElBnZk',
    docsUrl: 'https://supabase.com/docs/guides/queues',
    blogUrl: 'https://supabase.com/blog/supabase-queues',
    slug: 'queues',
    status: {
      stage: PRODUCT_STAGES.PUBLIC_ALPHA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Agent Skills',
    subtitle: 'Teach your coding agent to build and debug on Supabase.',
    description: `
With Supabase Agent Skills, your coding agent checks the current Supabase docs and changelog before it writes code, so it knows what changed after its training data. The skills are open-source instructions your agent loads when a task involves Supabase. They work in Claude Code, Codex, Cursor, GitHub Copilot, and other agents that support Agent Skills.

## Key benefits
1. Avoid common security mistakes: The skill tells your agent that views skip RLS by default and how to make a view follow your policies.
2. Debug quiet failures: When a query returns no rows or RLS blocks it, your agent reads the Observability docs before it suggests a fix.
3. Search logs with SQL: The \`query_logs\` tool in the Supabase MCP server runs read-only SQL on up to 24 hours of logs per request, so your agent can find what failed.
4. Check your project on a schedule: Agent prompts tell your agent to check Health, Security, Performance, or Resources and report what it finds.

## When to use Agent Skills
- Your agent writes Supabase code from old training data (the skill checks the changelog and current docs first)
- Your agent hits a Supabase error and suggests a fix from memory (the skill sends your agent to the Observability docs)
- You want your agent to report on your project regularly (Agent prompts, with the MCP server set to \`read_only=true\`)

## Get started
- Run \`npx skills add supabase/agent-skills --all\` to install the skills for every detected agent.
- Install the skills and the MCP server together with the [Supabase plugin](https://supabase.com/docs/guides/ai-tools/plugins).
- Read the [Agent Skills docs](https://supabase.com/docs/guides/ai-tools/ai-skills), the [Agent prompts guide](https://supabase.com/docs/guides/observability/automate-with-agents), and the [Agent Skills blog post](https://supabase.com/blog/supabase-agent-skills).
`,
    icon: Brain,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '',
    hideHero: true,
    docsUrl: 'https://supabase.com/docs/guides/ai-tools/ai-skills',
    blogUrl: 'https://supabase.com/blog/supabase-agent-skills',
    slug: 'agent-skills',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'MCP Server',
    subtitle:
      'Connect your AI tools using the official Supabase Model Context Protocol (MCP) server.',
    description: `
The MCP Server bridges the gap between AI tools and your Supabase projects, enabling natural language commands and agent-like experiences for database management. It standardizes how Large Language Models (LLMs) communicate with platforms like Supabase, allowing AI tools such as Cursor, Claude, and Windsurf to spin up projects, design tables, query data, and manage configurations—all through a unified protocol.

With the MCP Server, you can:

- Create and manage Supabase projects directly from your AI tool.
- Design tables, generate migrations, and manage schema.
- Query data and run reports using SQL.
- Manage branches, configurations, and TypeScript types.
- Debug from the client: \`query_logs\` runs read-only SQL on up to 24 hours of logs per request, and \`get_advisors\` returns Security and Performance findings, so you find the failing request without opening the dashboard.
- Automate repetitive tasks and streamline AI-assisted development workflows.

The MCP Server simplifies the integration of AI tools with Supabase, enabling a seamless development experience without the need for custom APIs or wrappers.

## Key benefits
1. AI-native development: Let AI tools like Cursor or Claude manage your Supabase projects with natural language commands.
2. Standardized tool ecosystem: MCP standardizes how tools interact with Supabase, enabling a plug-and-play experience for AI-powered workflows.
3. Streamlined workflows: Build faster by offloading repetitive tasks like schema design and configuration management to your AI assistant.
4. Extensive toolset: Access over 20 tools for database design, data querying, and project management.
5. Evolving capabilities: MCP continues to evolve, with support for native OAuth authentication, Edge Function deployment, and advanced schema discovery.

The MCP Server empowers developers to build AI-native applications, accelerating productivity and reducing the complexity of working across multiple tools.

## Use Cases for MCP Server

The MCP Server unlocks new possibilities for AI-assisted development across various teams:

- Frontend developers. Use tools like Cursor to scaffold Next.js apps backed by Supabase, configure environment files, and manage schema without leaving the IDE.
- Backend engineers. Automate tasks like table creation, migrations, and TypeScript generation directly from AI tools.
- AI engineers. Build custom AI agents that interact with Supabase databases, enabling dynamic and responsive AI-powered applications.
- Educators & learners. Explore modern AI development practices by combining LLMs and databases in real-world projects.

## Integration capabilities with Supabase MCP Server

The MCP Server integrates seamlessly with popular AI tools and the broader Supabase ecosystem:

- Cursor. Connect your IDE directly to Supabase for AI-driven development workflows.
- Claude. Use Claude desktop and code tools to interact with Supabase resources and services.
- Windsurf (Codium). Configure the MCP Server to manage Supabase projects directly within Codium's AI assistant.
- Visual Studio Code (Copilot). Leverage AI capabilities to query data, generate types, and manage projects within VS Code.
- Cline (VS Code extension). Connect Cline to Supabase through the MCP Server for AI-assisted database operations.

These integrations empower developers to streamline workflows, reduce manual effort, and enhance productivity in AI-driven environments.

## FAQs about the MCP Server

Below are answers to common questions about the MCP Server, covering its functionality, compatibility, and setup requirements.

### What is the Model Context Protocol (MCP)?

MCP is a standard that defines how AI tools and platforms communicate. It enables AI tools to interact with Supabase by calling functions, retrieving data, and executing tasks through a common protocol.

### Do I need a personal access token (PAT) to use the MCP Server?

No, a PAT is no longer required. The MCP Server now uses OAuth by default via dynamic client registration, so your AI tool authenticates through a browser-based flow. A PAT is only needed for CI/CD or non-interactive scenarios.

### Can I use the MCP Server with self-hosted Supabase instances?

Yes, self-hosted Supabase instances are supported. Follow the [self-hosted MCP guide](/docs/guides/self-hosting/enable-mcp) to configure secure access via SSH tunnel or VPN.

### Which AI tools are compatible with the MCP Server?

The MCP Server works with popular AI tools like Cursor, Claude, Windsurf, Visual Studio Code (CoPilot), and Cline. More tools will be supported as they adopt the MCP standard.

### Can the MCP Server modify my database schema or data?

Yes, the MCP Server can perform actions like creating tables, running queries, and managing branches. Use best practices like branching and access controls to protect production data.
`,
    icon: CloudCog,
    products: [PRODUCT_SHORTNAMES.DATABASE, ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: 'https://www.youtube-nocookie.com/embed/1SMldLoOhbg',
    docsUrl: 'https://supabase.com/docs/guides/ai-tools/mcp',
    blogUrl: 'https://supabase.com/blog/mcp-server',
    slug: 'mcp-server',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'Enterprise-Managed Authorization for MCP',
    subtitle: "Govern how your company's AI tools access Supabase through MCP.",
    description: `
Enterprise-Managed Authorization for MCP puts your company in charge of which AI tools can connect to Supabase instead of each employee. After the Supabase organization's owner or admin approves Claude, your identity provider or Claude confirms the identity of each employee who uses it. From then on, an employee who signs in to Claude sees Supabase already connected with the role they already have. There is no consent screen to click through and no token to create or share.

## Key benefits
1. Approve once: One approval by an owner or admin covers the whole organization. Members never see a consent screen.
2. Same permissions as the Supabase Dashboard: Access is scoped to the signed-in member. A developer gets developer access and a read-only member gets read-only access.
3. No tokens to manage: Access follows the member's sign-in and short-lived tokens expire on their own.
4. Revoke in one place: Revoke Claude for the whole organization under Authorized apps in the Supabase Dashboard. To offboard one member, remove them from your Supabase organization and from your identity provider or Claude organization, whichever one issues their access.
5. No IdP support required: Claude can issue the identity assertion when your IdP cannot.
6. Standards-based: Supabase implements the MCP Enterprise-Managed Authorization extension on top of OAuth. Your security team reviews one open specification and the same setup works across any identity provider or AI tool that adopts it.

## When to use it
- Developers share personal access tokens because every Claude connection needs an owner or admin to approve it
- Your security team needs one place to control which AI tools can reach Supabase and which employees can use them

## How it works
There are two ways to issue the identity assertion that Claude presents to Supabase:
- Identity provider: Your IdP signs an identity assertion for each member and applies its own policy before issuing one. Okta supports this today and the [launch blog post](/blog/enterprise-managed-auth-for-the-supabase-mcp-server) walks through that setup.
- Claude-issued (Claude auto-connect, in beta): Claude signs the assertion for any current member of your Claude organization. Use this when your IdP does not support the extension yet. Nothing changes in your IdP.

A member signs in to Claude and Claude obtains the assertion from the issuer you registered. Supabase verifies the assertion against that issuer, confirms the member belongs to your organization with a matching SSO identity, and issues a short-lived access token bound to that member. When a token expires, Claude repeats the exchange rather than refreshing the token and the member never reconnects by hand.

## Get started
Requires a Supabase Team or Enterprise plan with SSO configured and a Claude Team or Enterprise plan. Setup takes about ten minutes once SSO is configured. Your identity provider must issue these identity assertions or Claude issues them for you. Each member must have signed in to Supabase through SSO at least once with the email they use in Claude.

1. Authorize Claude: An owner or admin connects Claude to Supabase and approves it for the organization.
2. Turn on managed authorization in Claude: An admin opens the Supabase connector, turns on managed authorization, and picks the identity source.
3. Register the issuer in Supabase: The same owner or admin opens the SSO page in organization settings, expands Advanced settings, and enters the issuer URL for the identity source picked in step 2.

From then on, every member with a matching Supabase account is connected the next time they use Claude.
`,
    icon: ShieldCheck,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/blog/2026-11-03-claude-issued-enterprise-managed-auth-for-mcp/og.png',
    docsUrl: 'https://supabase.com/docs/guides/platform/sso/enterprise-mcp-authorization',
    blogUrl: '/blog/claude-issued-enterprise-managed-auth-for-mcp',
    slug: 'enterprise-managed-auth-for-mcp',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: false,
    },
  },
  {
    title: 'Declarative Schemas',
    subtitle: 'Keep your schema in SQL files and let the CLI write the migrations.',
    description: `
Declarative schemas define your desired database structure in SQL files alongside your application code. Edit the files, generate a migration, review it, and apply it.

Declarative Schemas 2.0 runs on Supabase's open source diff engine, \`pg-delta\`. It covers gaps in the legacy \`migra\` engine, including column privileges, \`security_invoker\` on views, and publication membership.

The CLI loads your schema files into one temporary Postgres database and replays your migration history into another. \`pg-delta\` compares their system catalogs to generate a migration. This comparison never reads your live database.

\`pg-delta\` is still in alpha. New CLI projects get it from \`supabase init\`. Existing projects turn it on with \`[experimental.pgdelta]\` and \`enabled = true\` in \`config.toml\`.

## Key benefits

1. Version-controlled schema: Keep your schema in \`supabase/schemas/\` and review changes alongside your application code.
2. Smaller schema diffs: A one-line change to a view appears as one changed line in the schema file. Review the generated migration too before applying it.
3. Fewer merge conflicts: Separate files for tables, views, and functions help developers work on different objects independently.
4. Broader coverage: Generate changes for RLS policies, grants, views, partitions, publications, domains, and comments. If your schema includes something the engine cannot track, such as a custom operator or text search configuration, it reports a warning.
5. Automatic dependency ordering: The engine orders statements for you. You no longer hand-order files in \`schema_paths\`.
6. Supabase-aware diffs: Supabase-managed objects stay out. Your customizations, including profile triggers on \`auth.users\`, stay in.

## Use cases

Declarative schemas help teams maintain databases with many views, functions, and policies. Developers can edit definitions in place and generate migrations in CI. Existing projects can export their database into schema files to adopt the same workflow.

## Supabase CLI workflow

Declarative schemas are part of the Supabase CLI:

- Define your schema in SQL files under \`supabase/schemas/\`. One file per table works well but the layout is up to you.
- Run \`supabase db schema declarative sync --no-apply\` to generate a migration for review.
- Review the generated SQL, including any statements the CLI flags as destructive.
- Apply the migration locally with \`supabase migration up\` and push it with \`supabase db push\`.
- Schema files are plain SQL. Editor tooling such as the Postgres Language Server works on them.

## Frequently asked questions

### How do declarative schemas differ from migrations?

Migrations record incremental changes. Declarative schemas describe the state you want. The CLI compares your schema files with your migration history and writes plain SQL migrations in \`supabase/migrations/\`. Hand-written migrations keep working alongside them.

### Do I need to write my own migration files?

The CLI generates schema migrations, but some changes need manual edits. A renamed column, for example, comes out as a drop followed by an add. Review and adjust the migration to preserve your data. Data changes still need seed files or hand-written migrations.

### Can I use declarative schemas with my existing projects?

Yes. Turn on \`pg-delta\` first. If the project has no migration history, run \`supabase db pull\` to create a baseline. Run \`supabase db schema declarative generate --linked\` to export your database into SQL files under \`supabase/schemas/\`. Then edit, generate, review, and apply as usual. See the docs for [adopting declarative schemas on the legacy engine](https://supabase.com/docs/guides/local-development/declarative-database-schemas#starting-from-an-existing-database-on-the-legacy-engine).

### What changes if I already use declarative schemas on migra?

Turn on \`pg-delta\` in \`config.toml\` and remove \`schema_paths\`. Run \`supabase db pull\` to capture any objects missing from your migration history. Then switch your scripts from \`supabase db diff\` to \`supabase db schema declarative sync\`. Follow the [diff engines guide](https://supabase.com/docs/guides/local-development/diff-engines#switch-an-existing-project-to-pg-delta) for the full procedure. Projects that don't opt in keep using \`migra\`.

### Are there any limitations to declarative schemas?

\`pg-delta\` does not diff application data or Storage buckets. Buckets are rows in \`storage.buckets\`. RLS policies on \`storage.objects\` are schema objects and are included in diffs.

The engine does not orchestrate zero-downtime rollouts. See [known caveats](https://supabase.com/docs/guides/local-development/declarative-database-schemas#known-caveats) for unsupported objects and extension-specific behavior.

### Does pg-delta work outside Supabase?

Yes. \`pg-delta\` is open source under the PostgreSQL License and ships on npm as \`@supabase/pg-delta\`. Point it at any two Postgres databases from version 14 through 18. It writes the migration between them. The engine is at [supabase/pg-delta](https://github.com/supabase/pg-toolbelt/tree/main/packages/pg-delta).

Get started with the [Declarative Schemas documentation](https://supabase.com/docs/guides/local-development/declarative-database-schemas).
`,
    icon: Database,
    products: [PRODUCT_SHORTNAMES.DATABASE],
    heroImage: 'https://www.youtube-nocookie.com/embed/EALkUlOKvAs',
    docsUrl: 'https://supabase.com/docs/guides/local-development/declarative-database-schemas',
    blogUrl: 'https://supabase.com/blog/declarative-schemas',
    slug: 'declarative-schemas',
    status: {
      stage: PRODUCT_STAGES.GA,
      availableOnSelfHosted: true,
    },
  },
  {
    title: 'PrivateLink',
    subtitle: 'Secure private network connectivity to your Supabase database.',
    description: `
Supabase PrivateLink provides enterprise-grade private network connectivity between your AWS VPC and your Supabase database using AWS VPC Lattice. This eliminates exposure to the public internet by creating a secure, private connection that keeps your database traffic within the AWS network backbone.

When enabled, your database connections stay entirely within the AWS network. No public internet exposure. No additional attack surface. From a network perspective, your Supabase database behaves like it's inside your own VPC.

## Key benefits
1. Enhanced security posture: Database traffic flows through private AWS infrastructure only, minimizing attack vectors by eliminating public exposure.
2. Compliance ready: Meet strict regulatory requirements for private network connectivity in healthcare, finance, and other industries with high compliance requirements.
3. Reduced latency: Connection latency is typically lower than public connections because traffic takes a more direct path through AWS networks.
4. Network isolation: Keep sensitive database connections completely separate from public internet traffic.
5. Simplified architecture: No need to manage complex VPN configurations or additional networking infrastructure.
6. Flexible deployment: Connect through a dedicated PrivateLink endpoint or integrate with existing VPC Lattice Service Networks.

## How PrivateLink works

Supabase PrivateLink uses AWS VPC Lattice under the hood. When you enable PrivateLink, Supabase shares a VPC Lattice Resource Configuration with your AWS account. You accept the share and create an endpoint in your VPC.

Your applications connect to the endpoint using a private DNS name. Traffic flows through AWS infrastructure to your Supabase database. The connection supports both direct Postgres connections and PgBouncer for connection pooling.

## When to use PrivateLink

PrivateLink is particularly valuable for:

- **Highly regulated industries**: Healthcare, finance, and other organizations with high compliance requirements often require private network connectivity to meet these standards.
- **Security-conscious teams**: Minimize your attack surface by disabling public database access entirely once PrivateLink is configured.
- **AWS-native workloads**: If your applications already run on AWS, setting up PrivateLink is straightforward and keeps all traffic within the same cloud provider.
- **Enterprise deployments**: Organizations handling sensitive data that need additional layers of network security.

## Current considerations

PrivateLink is currently in Beta with some constraints:

- **AWS environments required**: This initial release supports connections to AWS VPCs via PrivateLink. Your workloads needs to run in AWS to use PrivateLink.
- **Database connections only**: PrivateLink works for Postgres and PgBouncer connections. It does not cover the Supabase API, Storage, Auth, or Realtime services, which still use public endpoints.
- **Same region required**: Your AWS VPC must be in the same region as your Supabase project.
- **Team or Enterprise plan required**: PrivateLink is available on Team and Enterprise plans.

By leveraging PrivateLink, you can satisfy stringent compliance requirements, reduce your security attack surface, and ensure your most sensitive database connections never traverse the public internet.
`,
    icon: Shield,
    products: [ADDITIONAL_PRODUCTS.PLATFORM],
    heroImage: '/images/blog/2026/security-retro/privatelink.png',
    docsUrl: 'https://supabase.com/docs/guides/platform/privatelink',
    blogUrl: 'https://supabase.com/blog/supabase-privatelink-available',
    slug: 'privatelink',
    status: {
      stage: PRODUCT_STAGES.BETA,
      availableOnSelfHosted: false,
    },
  },
]
