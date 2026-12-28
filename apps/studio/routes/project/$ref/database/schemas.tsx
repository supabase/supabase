import { createFileRoute } from '@tanstack/react-router'
import { ReactFlowProvider } from '@xyflow/react'
import { z } from 'zod'

import { SchemaGraph } from '@/components/interfaces/Database/Schemas/SchemaGraph'
import { searchBoolean } from '@/lib/search-params'

export const Route = createFileRoute('/project/$ref/database/schemas')({
  validateSearch: z.object({ new: searchBoolean() }),
  component: SchemasPage,
  staticData: {
    databaseLayoutTitle: 'Schema Visualizer',
  },
})

function SchemasPage() {
  return (
    <div className="flex w-full h-full flex-col">
      <ReactFlowProvider>
        <SchemaGraph />
      </ReactFlowProvider>
    </div>
  )
}
