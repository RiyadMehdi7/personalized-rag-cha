import { Document } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Paperclip, FileText, Trash } from '@phosphor-icons/react'
import { motion, AnimatePresence } from 'framer-motion'

interface LocalDocumentListProps {
  documents: Document[]
  onUpload: (files: FileList) => void
  onDelete: (id: string) => void
}

export function LocalDocumentList({ documents, onUpload, onDelete }: LocalDocumentListProps) {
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
    <div className="border-t border-border p-3 bg-muted/30">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Paperclip size={16} className="text-muted-foreground" />
          <span className="text-xs font-medium text-muted-foreground">Chat Documents</span>
        </div>
        <label htmlFor="local-file-upload">
          <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
            <span>
              <Paperclip size={14} />
              Attach
            </span>
          </Button>
        </label>
        <input
          id="local-file-upload"
          type="file"
          multiple
          accept=".txt,.md,.json,.pdf"
          onChange={handleFileInput}
          className="hidden"
        />
      </div>
      
      {documents.length > 0 && (
        <div className="space-y-1.5 max-h-32 overflow-y-auto">
          <AnimatePresence mode="popLayout">
            {documents.map((doc) => (
              <motion.div
                key={doc.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ duration: 0.2 }}
                className="group flex items-center gap-2 p-2 rounded-md bg-card border border-border text-xs hover:bg-muted/50 transition-colors"
              >
                <FileText size={14} className="shrink-0 text-accent" weight="fill" />
                <div className="flex-1 min-w-0 truncate font-mono">
                  {doc.name}
                </div>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                  {doc.type}
                </Badge>
                <span className="text-[10px] text-muted-foreground">
                  {formatFileSize(doc.size)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => onDelete(doc.id)}
                >
                  <Trash size={12} />
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
      
      {documents.length === 0 && (
        <p className="text-xs text-muted-foreground text-center py-2">
          No documents attached to this chat
        </p>
      )}
    </div>
  )
}
