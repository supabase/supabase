const projectId = Deno.env.get('PROJECT_ID')
const restUrl = Deno.env.get('SUPABASE_URL')
const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

if (!projectId || !restUrl || !serviceKey) {
  throw new Error('The project-specific function configuration is incomplete')
}

Deno.serve(async () => {
  const response = await fetch(`${restUrl}/tenant_probe?select=project_id,marker`, {
    headers: {
      apikey: serviceKey,
      authorization: `Bearer ${serviceKey}`,
    },
  })

  if (!response.ok) {
    return Response.json({ error: 'The project database query failed' }, { status: 502 })
  }

  const rows = await response.json()
  const row = rows.find((candidate: { project_id: string }) => candidate.project_id === projectId)
  if (!row) {
    return Response.json({ error: 'The project marker was not found' }, { status: 404 })
  }

  return Response.json(row)
})
