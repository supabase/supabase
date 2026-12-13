import Layout from '~/layouts/guides'

export default async function IacLayout({ children }: { children: React.ReactNode }) {
  return <Layout>{children}</Layout>
}
