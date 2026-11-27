CREATE SCHEMA IF NOT EXISTS extensions AUTHORIZATION postgres;
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_graphql;
CREATE SCHEMA IF NOT EXISTS graphql_public;
GRANT USAGE ON SCHEMA public, graphql_public TO anon, authenticated, service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA graphql_public TO anon, authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.tenant_probe (
  project_id text PRIMARY KEY,
  marker text NOT NULL
);
ALTER TABLE public.tenant_probe ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_probe_read_a ON public.tenant_probe;
CREATE POLICY tenant_probe_read_a
  ON public.tenant_probe FOR SELECT TO anon, authenticated
  USING (project_id = 'poc-a');
INSERT INTO public.tenant_probe (project_id, marker)
VALUES ('poc-a', 'PROJECT_A_ONLY')
ON CONFLICT (project_id) DO UPDATE SET marker = EXCLUDED.marker;
GRANT SELECT ON public.tenant_probe TO anon, authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.vector_probe (
  id integer PRIMARY KEY,
  project_id text NOT NULL,
  embedding extensions.vector(3) NOT NULL
);
ALTER TABLE public.vector_probe ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS vector_probe_read_a ON public.vector_probe;
CREATE POLICY vector_probe_read_a
  ON public.vector_probe FOR SELECT TO anon, authenticated
  USING (project_id = 'poc-a');
INSERT INTO public.vector_probe (id, project_id, embedding)
VALUES (1, 'poc-a', '[1,0,0]')
ON CONFLICT (id) DO UPDATE SET project_id = EXCLUDED.project_id, embedding = EXCLUDED.embedding;
GRANT SELECT ON public.vector_probe TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.nearest_vector_probe(query_embedding text)
RETURNS TABLE (project_id text, id integer, distance double precision)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, extensions
AS $$
  SELECT v.project_id, v.id, v.embedding <-> query_embedding::extensions.vector
  FROM public.vector_probe AS v
  ORDER BY v.embedding <-> query_embedding::extensions.vector
  LIMIT 1
$$;
GRANT EXECUTE ON FUNCTION public.nearest_vector_probe(text) TO anon, authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.tenant_owned_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  project_id text NOT NULL,
  payload text NOT NULL
);
ALTER TABLE public.tenant_owned_records ENABLE ROW LEVEL SECURITY;
