import { Card, CardContent, CardDescription, CardHeader, CardTitle } from 'ui'

export default function CardDemo() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Database backups</CardTitle>
        <CardDescription>Last successful backup</CardDescription>
      </CardHeader>
      <CardContent>
        <time dateTime="2026-03-16T08:30:00Z">16 Mar 2026, 08:30 UTC</time>
      </CardContent>
    </Card>
  )
}
