import { IS_PLATFORM } from 'common'

import { DOCS_URL } from '@/lib/constants'

export const getServiceVersionsPath = (projectRef?: string) =>
  IS_PLATFORM
    ? `/project/${projectRef ?? '_'}/settings/service-versions`
    : `${DOCS_URL}/guides/self-hosting/updating`
