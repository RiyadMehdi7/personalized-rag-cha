import { Message } from './Message'
import { Message as MessageType } from '@/lib/types'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FileText } from '@phosphor-icons/react'

interface ChatMessagesProps {
  messages: MessageType[]
}

export function ChatMessages({ messages }: ChatMessagesProps) {
  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md space-y-4">
          <div className="w-16 h-16 rounded-full bg-muted mx-auto flex items-center justify-center">
            <FileText size={32} className="text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Start a conversation
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Ask questions and I'll search through your uploaded documents to provide informed answers.
              Upload files to enhance responses with your own knowledge base.
            </p>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <ScrollArea className="flex-1">
      <div className="space-y-4 p-4">
        {messages.map((message) => (
          <Message key={message.id} message={message} />
        ))}
      </div>
    </ScrollArea>
  )
}
