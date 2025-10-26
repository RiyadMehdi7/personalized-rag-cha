import { Document } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Upload, FileText, Trash } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface DocumentListProps {
  documents: Document[]
  onUpload: (files: FileList) => void
  onDelete: (id: string) => void
}

export function DocumentList({ documents, onUpload, onDelete }: DocumentListProps) {
  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(e.target.files)
      e.target.value = ''
    }
  }
  
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }
  
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <label htmlFor="file-upload">
          <Button className="w-full" size="sm" asChild>
            <span>
              <Upload size={16} weight="bold" />
              Upload Files
            </span>
          </Button>
        </label>
        <input
          id="file-upload"
          type="file"
          multiple
          accept=".txt,.md,.json,.pdf"
          onChange={handleFileInput}
          className="hidden"
        />
        <p className="text-xs text-muted-foreground mt-2">
          Supports .txt, .md, .json, .pdf
        </p>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          {documents.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No documents uploaded
            </div>
          ) : (
            documents.map((doc) => (
              <div
                key={doc.id}
                className="group p-3 rounded-md border border-border bg-card hover:bg-muted transition-colors"
              >
                <div className="flex items-start gap-2">
                  <FileText size={16} className="shrink-0 mt-0.5 text-primary" weight="fill" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate font-mono">
                      {doc.name}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {doc.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatFileSize(doc.size)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {doc.chunkCount} chunks
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    onClick={() => onDelete(doc.id)}
                  >
                    <Trash size={14} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
