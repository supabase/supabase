import { FileTextIcon, LoaderIcon } from 'lucide-react'
import { DragEvent, useCallback, useRef, useState, type ChangeEvent, type Ref } from 'react'
import { Button, cn } from 'ui'

import { SparkBar } from '@/components/ui/SparkBar'

interface SpreadSheetFileUploadProps {
  parseProgress: number
  uploadedFile: File | undefined
  onFileUpload: (event: DragEvent<HTMLDivElement> | ChangeEvent<HTMLInputElement>) => void
  removeUploadedFile: () => void
}

export const SpreadSheetFileUpload = ({
  uploadedFile,
  onFileUpload,
  parseProgress,
  removeUploadedFile,
}: SpreadSheetFileUploadProps) => {
  const uploadButtonRef = useRef<HTMLInputElement>(null)

  const focusFileName = useCallback((element: HTMLParagraphElement | null) => {
    if (uploadButtonRef.current?.files?.length) {
      element?.focus()
    }
  }, [])

  const handleRemoveFile = useCallback(
    function handleRemoveFile() {
      removeUploadedFile()
      if (uploadButtonRef.current) {
        uploadButtonRef.current.value = ''
      }
    },
    [removeUploadedFile]
  )

  return (
    <div className="space-y-4">
      <UploadInstructions />
      <span role="status" className="sr-only">
        {uploadedFile &&
          (parseProgress === 100
            ? `Finished checking ${uploadedFile.name}.`
            : `Checking ${uploadedFile.name}...`)}
      </span>
      {!uploadedFile ? (
        <DropZone onDrop={onFileUpload} onClickUpload={() => uploadButtonRef.current?.click()} />
      ) : (
        <FileDetails
          file={uploadedFile}
          fileNameRef={focusFileName}
          parseProgress={parseProgress}
          removeFile={handleRemoveFile}
        />
      )}
      <input ref={uploadButtonRef} className="hidden" type="file" onChange={onFileUpload} />
    </div>
  )
}

function UploadInstructions() {
  return (
    <div>
      <p className="mb-2 text-sm text-foreground-light">
        Upload a CSV or TSV file. The first row should be the headers of the table, and your headers
        should not include any special characters other than hyphens (
        <span className="text-code">-</span>) or underscores (<span className="text-code">_</span>
        ).
      </p>
      <p className="text-sm text-foreground-light">
        Tip: Datetime columns should be formatted as YYYY-MM-DD HH:mm:ss
      </p>
    </div>
  )
}

interface DropZoneProps {
  onDrop?: (event: DragEvent<HTMLDivElement>) => void
  onClickUpload: () => void
}

function DropZone({ onDrop: onDropFromParent, onClickUpload }: DropZoneProps) {
  const [isDraggedOver, setIsDraggedOver] = useState(false)
  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (event.type === 'dragover' && !isDraggedOver) {
      setIsDraggedOver(true)
    } else if (event.type === 'dragleave' || event.type === 'drop') {
      setIsDraggedOver(false)
    }
    event.stopPropagation()
    event.preventDefault()
  }
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    onDragOver(event)
    onDropFromParent?.(event)
  }

  return (
    <div
      className={cn(
        'flex h-48 items-center justify-center',
        'rounded-md border border-dashed border-strong',
        isDraggedOver && 'bg-gray-500'
      )}
      onDragOver={onDragOver}
      onDragLeave={onDragOver}
      onDrop={onDrop}
    >
      <Button
        block
        variant="text"
        size="medium"
        className="h-full font-normal hover:bg-transparent [&>span]:whitespace-normal"
        onClick={onClickUpload}
      >
        Drag and drop, or <span className="text-primary">browse</span> your files
      </Button>
    </div>
  )
}

interface FileDetailsProps {
  file: File
  fileNameRef: Ref<HTMLParagraphElement>
  parseProgress: number
  removeFile: () => void
}

function FileDetails({ file, fileNameRef, parseProgress, removeFile }: FileDetailsProps) {
  return (
    <div
      className={cn(
        'flex h-28 flex-col items-center justify-center space-y-2',
        'rounded-md border border-dashed border-strong'
      )}
    >
      <div className="flex max-w-full items-center space-x-2 px-2">
        <FileTextIcon size={14} strokeWidth={1.5} />
        <p
          ref={fileNameRef}
          tabIndex={-1}
          className="text-sm text-foreground [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {file.name}
        </p>
      </div>
      {parseProgress === 100 ? (
        <Button variant="outline" onClick={removeFile}>
          Remove File
        </Button>
      ) : (
        <div className="flex w-3/5 items-center space-x-2">
          <LoaderIcon className="h-4 w-4 animate-spin" />
          <SparkBar
            value={parseProgress}
            max={100}
            type="horizontal"
            barClass="bg-green-900"
            labelBottom="Checking file..."
            labelTop={`${parseProgress}%`}
          />
        </div>
      )}
    </div>
  )
}
