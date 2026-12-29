import { GET as getMarkdown } from '@/app/api-v2/md/[...slug]/route'

export const GET = (request: Request) =>
  getMarkdown(request, { params: Promise.resolve({ slug: ['blog'] }) })
