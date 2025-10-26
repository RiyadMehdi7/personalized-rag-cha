import { Message as MessageType } from '@/lib/types'
import { cn } from '@/lib/utils'
import { File } from '@phosphor-icons/react'
import { motion } from 'framer-motion'

interface MessageProps {
  message: MessageType
}

export function Message({ message }: MessageProps) {
  const isUser = message.role === 'user'
  
  return (
    <motion.div 
      className={cn('flex gap-3', isUser ? 'justify-end' : 'justify-start')}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.3,
        ease: [0.4, 0, 0.2, 1]
      }}
    >
      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-3',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-card border border-border text-card-foreground'
        )}
      >
        <div className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">
          {message.content}
        </div>
        
        {message.citations && message.citations.length > 0 && (
          <motion.div 
            className="mt-3 pt-3 border-t border-border/50 space-y-1"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            <div className="text-xs font-medium text-muted-foreground mb-1.5">Sources:</div>
            {message.citations.map((citation, idx) => (
              <motion.div
                key={idx}
                className="flex items-center gap-1.5 text-xs text-muted-foreground"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + idx * 0.05, duration: 0.2 }}
              >
                <File size={12} weight="fill" />
                <span className="font-mono">{citation}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
        
        <div className="text-xs text-muted-foreground/70 mt-2">
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </div>
      </div>
    </motion.div>
  )
}
