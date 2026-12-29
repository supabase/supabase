import { getRouteApi } from '@tanstack/react-router'

import { Pagination } from './pagination/Pagination'
import { GridFooter } from '@/components/ui/GridFooter'
import { TwoOptionToggle } from '@/components/ui/TwoOptionToggle'
import { useTableEditorQuery } from '@/data/table-editor/table-editor-query'
import { isTableLike, isViewLike } from '@/data/table-editor/table-editor-types'
import { createQueryHooks } from '@/hooks/misc/createQueryHooks'
import { useSelectedProjectQuery } from '@/hooks/misc/useSelectedProject'

const editorEntityRoute = getRouteApi('/project/$ref/editor/$id')
const { useQueryState } = createQueryHooks(editorEntityRoute.id)

type FooterProps = {
  enableForeignRowsQuery?: boolean
}

export const Footer: React.FC<FooterProps> = ({ enableForeignRowsQuery = true }: FooterProps) => {
  const _id = editorEntityRoute.useParams({ select: (p) => p.id })
  const id = _id ? Number(_id) : undefined
  const { data: project } = useSelectedProjectQuery()
  const [selectedView = 'data', setView] = useQueryState('view')

  const { data: entity } = useTableEditorQuery({
    projectRef: project?.ref,
    connectionString: project?.connectionString,
    id,
  })
  const isViewSelected = isViewLike(entity)
  const isTableSelected = isTableLike(entity)

  return (
    <GridFooter>
      {selectedView === 'data' && <Pagination enableForeignRowsQuery={enableForeignRowsQuery} />}

      <div className="ml-auto flex items-center gap-x-2">
        {(isViewSelected || isTableSelected) && (
          <TwoOptionToggle
            width={75}
            options={['definition', 'data']}
            activeOption={selectedView}
            borderOverride="border"
            onClickOption={(option) => {
              void setView(option === 'definition' ? 'definition' : undefined)
            }}
          />
        )}
      </div>
    </GridFooter>
  )
}
