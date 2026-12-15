import { isFeatureEnabled } from 'common/enabled-features'

const {
  sdkCsharp: sdkCsharpEnabled,
  sdkDart: sdkDartEnabled,
  sdkKotlin: sdkKotlinEnabled,
  sdkSwift: sdkSwiftEnabled,
} = isFeatureEnabled(['sdk:csharp', 'sdk:dart', 'sdk:kotlin', 'sdk:swift'])

export const frameworks = [
  {
    name: 'React',
    icon: '/docs/img/icons/react-icon',
    href: '/guides/getting-started/quickstarts/reactjs',
  },
  {
    name: 'Next.js',
    icon: '/docs/img/icons/nextjs-icon',
    href: '/guides/getting-started/quickstarts/nextjs',
    hasLightIcon: true,
  },
  {
    name: 'TanStack Start',
    icon: '/docs/img/icons/tanstack-icon',
    href: '/guides/getting-started/quickstarts/tanstack',
    hasLightIcon: true,
  },
  {
    name: 'Astro',
    icon: '/docs/img/icons/astro-icon',
    href: '/guides/getting-started/quickstarts/astrojs',
    hasLightIcon: true,
  },
  {
    name: 'Vue',
    icon: '/docs/img/icons/vuejs-icon',
    href: '/guides/getting-started/quickstarts/vue',
  },
  {
    name: 'Nuxt',
    icon: '/docs/img/icons/nuxt-icon',
    href: '/guides/getting-started/quickstarts/nuxtjs',
  },
  {
    name: 'SvelteKit',
    icon: '/docs/img/icons/svelte-icon',
    href: '/guides/getting-started/quickstarts/sveltekit',
  },
  {
    name: 'SolidJS',
    icon: '/docs/img/icons/solidjs-icon',
    href: '/guides/getting-started/quickstarts/solidjs',
  },
  {
    name: 'RedwoodJS',
    icon: '/docs/img/icons/redwood-icon',
    href: '/guides/getting-started/quickstarts/redwoodjs',
  },
  {
    name: 'Refine',
    icon: '/docs/img/icons/refine-icon',
    href: '/guides/getting-started/quickstarts/refine',
  },
  {
    name: 'Hono',
    icon: '/docs/img/icons/hono-icon',
    href: '/guides/getting-started/quickstarts/hono',
  },
  {
    name: 'iOS Swift',
    icon: '/docs/img/icons/swift-icon-orange',
    href: '/guides/getting-started/quickstarts/ios-swiftui',
    enabled: sdkSwiftEnabled,
  },
  {
    name: 'Android Kotlin',
    icon: '/docs/img/icons/kotlin-icon',
    href: '/guides/getting-started/quickstarts/kotlin',
    enabled: sdkKotlinEnabled,
  },
  {
    name: 'Expo React Native',
    icon: '/docs/img/icons/expo-icon',
    href: '/guides/getting-started/quickstarts/expo-react-native',
    hasLightIcon: true,
  },
  {
    name: 'Flutter',
    icon: '/docs/img/icons/flutter-icon',
    href: '/guides/getting-started/quickstarts/flutter',
    enabled: sdkDartEnabled,
  },
  {
    name: 'ASP.NET Core',
    icon: '/docs/img/icons/dotnet-icon',
    href: '/guides/getting-started/quickstarts/aspnet-core',
    enabled: sdkCsharpEnabled,
  },
  {
    name: 'Unity',
    icon: '/docs/img/icons/unity-icon',
    href: '/guides/getting-started/quickstarts/unity',
    hasLightIcon: true,
    enabled: sdkCsharpEnabled,
  },
  {
    name: 'Blazor WebAssembly',
    icon: '/docs/img/icons/dotnet-blazor-icon',
    href: '/guides/getting-started/quickstarts/blazor-webassembly',
    hasLightIcon: true,
    enabled: sdkCsharpEnabled,
  },
  {
    name: '.NET MAUI',
    icon: '/docs/img/icons/dotnet-maui-icon.png',
    href: '/guides/getting-started/quickstarts/dotnet-maui',
    enabled: sdkCsharpEnabled,
  },
  {
    name: 'Python',
    icon: '/docs/img/icons/python-icon',
    href: '/guides/getting-started/quickstarts/flask',
  },
  {
    name: 'Reflex',
    icon: '/docs/img/icons/reflex-icon',
    href: '/guides/getting-started/quickstarts/reflex',
    hasLightIcon: true,
  },
  {
    name: 'Laravel',
    icon: '/docs/img/icons/laravel-icon',
    href: '/guides/getting-started/quickstarts/laravel',
  },
  {
    name: 'Ruby on Rails',
    icon: '/docs/img/icons/rails-icon',
    href: '/guides/getting-started/quickstarts/ruby-on-rails',
  },
  {
    name: 'Spring Boot',
    icon: '/docs/img/icons/spring-boot-icon',
    href: '/guides/getting-started/quickstarts/spring-boot',
  },
]
