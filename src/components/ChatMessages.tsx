import { useEffect, useRef } from 'react'
import { Message } from './Message'
import { LoadingIndicator } from './LoadingIndicator'
import { Message as MessageType } from '@/lib/types'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FileText } from '@phosphor-icons/react'
import { motion } from 'framer-motion'

interface ChatMessagesProps {
  messages: MessageType[]
  isLoading?: boolean
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])
  
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div 
          className="text-center max-w-md space-y-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        >
          <motion.div 
            className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
          >
            <FileText size={32} className="text-muted-foreground" />
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Start a conversation
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Ask questions and I'll search through your uploaded documents to provide informed answers.
              Upload files to enhance responses with your own knowledge base.
            </p>
          </motion.div>
        </motion.div>
      </div>
    )
  }
  
  return (
    <ScrollArea className="flex-1">
      <div className="space-y-4 p-4" ref={scrollRef}>
        {messages.map((message) => (
          <Message key={message.id} message={message} />
        ))}
        {isLoading && <LoadingIndicator />}
      </div>
    </ScrollArea>
  )
}
