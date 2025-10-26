import { Message as MessageType } from '@/lib/types'
import { cn } from '@/lib/utils'
import { File } from '@phosphor-icons/react'

interface MessageProps {
  message: MessageType
}

export function Message({ message }: MessageProps) {
  const isUser = message.role === 'user'
  
  return (
    <div className={cn('flex gap-3', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-3 animate-fade-in-up',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-card border border-border text-card-foreground'
        )}
      >
        <div className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">
          {message.content}
        </div>
        
        {message.citations && message.citations.length > 0 && (
          <div className="mt-3 pt-3 border-t border-border/50 space-y-1">
            <div className="text-xs font-medium text-muted-foreground mb-1.5">Sources:</div>
            {message.citations.map((citation, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1.5 text-xs text-muted-foreground"
              >
                <File size={12} weight="fill" />
                <span className="font-mono">{citation}</span>
              </div>
            ))}
          </div>
        )}
        
        <div className="text-xs text-muted-foreground/70 mt-2">
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </div>
    </div>
  )
}
