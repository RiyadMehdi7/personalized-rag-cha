import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Conversation, Document, DocumentChunk, ModelConfig, Message } from '@/lib/types'
import { parseTextFile, parsePDFFile, simpleSearch, generateConversationTitle, callCustomAPI } from '@/lib/rag-utils'
import { ChatMessages } from '@/components/ChatMessages'
import { ChatInput } from '@/components/ChatInput'
import { ConversationList } from '@/components/ConversationList'
import { DocumentList } from '@/components/DocumentList'
import { LocalDocumentList } from '@/components/LocalDocumentList'
import { SettingsDialog } from '@/components/SettingsDialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Separator } from '@/components/ui/separator'
import { List, Gear, ChatCircle, FileText } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { Toaster } from '@/components/ui/sonner'
import { motion, AnimatePresence } from 'framer-motion'

function App() {
  const [conversations, setConversations] = useKV<Conversation[]>('conversations', [])
  const [documents, setDocuments] = useKV<Document[]>('documents', [])
  const [chunks, setChunks] = useKV<DocumentChunk[]>('chunks', [])
  const [modelConfig, setModelConfig] = useKV<ModelConfig>('model-config', { mode: 'default' })
  
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  const currentConversation = conversations?.find(c => c.id === currentConversationId)
  const localDocuments = (documents || []).filter(d => 
    d.isLocal && d.conversationId === currentConversationId
  )
  
  const handleNewConversation = () => {
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      title: 'New Conversation',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
    setConversations(prev => [newConv, ...(prev || [])])
    setCurrentConversationId(newConv.id)
    setMobileMenuOpen(false)
  }
  
  const handleDeleteConversation = (id: string) => {
    setConversations(prev => (prev || []).filter(c => c.id !== id))
    if (currentConversationId === id) {
      setCurrentConversationId(null)
    }
  }
  
  const handleUploadFiles = async (files: FileList, isLocal: boolean = false) => {
    const newDocs: Document[] = []
    const newChunks: DocumentChunk[] = []
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      if (!file.name.match(/\.(txt|md|json|pdf)$/i)) {
        toast.error(`Unsupported file type: ${file.name}`)
        continue
      }
      
      try {
        const docId = `doc-${Date.now()}-${i}`
        let docChunks: DocumentChunk[]
        
        if (file.name.toLowerCase().endsWith('.pdf')) {
          docChunks = await parsePDFFile(file, file.name, docId, isLocal, currentConversationId || undefined)
        } else {
          const content = await file.text()
          docChunks = parseTextFile(content, file.name, docId, isLocal, currentConversationId || undefined)
        }
        
        const doc: Document = {
          id: docId,
          name: file.name,
          type: file.name.split('.').pop()?.toUpperCase() || 'TXT',
          size: file.size,
          uploadedAt: Date.now(),
          chunkCount: docChunks.length,
          isLocal,
          conversationId: isLocal ? currentConversationId || undefined : undefined
        }
        
        newDocs.push(doc)
        newChunks.push(...docChunks)
      } catch (error) {
        toast.error(`Failed to process ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`)
        console.error(error)
      }
    }
    
    if (newDocs.length > 0) {
      setDocuments(prev => [...(prev || []), ...newDocs])
      setChunks(prev => [...(prev || []), ...newChunks])
      
      if (isLocal && currentConversationId) {
        setConversations(prev =>
          (prev || []).map(c =>
            c.id === currentConversationId
              ? {
                  ...c,
                  localDocuments: [...(c.localDocuments || []), ...newDocs.map(d => d.id)]
                }
              : c
          )
        )
      }
      
      toast.success(`${isLocal ? 'Attached' : 'Uploaded'} ${newDocs.length} document(s)`)
    }
  }
  
  const handleDeleteDocument = (id: string) => {
    const doc = documents?.find(d => d.id === id)
    
    setDocuments(prev => (prev || []).filter(d => d.id !== id))
    setChunks(prev => (prev || []).filter(c => c.documentId !== id))
    
    if (doc?.isLocal && doc?.conversationId) {
      setConversations(prev =>
        (prev || []).map(c =>
          c.id === doc.conversationId
            ? {
                ...c,
                localDocuments: (c.localDocuments || []).filter(docId => docId !== id)
              }
            : c
        )
      )
    }
    
    toast.success('Document deleted')
  }
  
  const handleSendMessage = async (content: string) => {
    if (!currentConversationId) {
      handleNewConversation()
      setTimeout(() => handleSendMessage(content), 100)
      return
    }
    
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content,
      timestamp: Date.now()
    }
    
    setConversations(prev =>
      (prev || []).map(c =>
        c.id === currentConversationId
          ? {
              ...c,
              messages: [...c.messages, userMessage],
              title: c.messages.length === 0 ? generateConversationTitle(content) : c.title,
              updatedAt: Date.now()
            }
          : c
      )
    )
    
    setIsLoading(true)
    
    try {
      const currentConv = conversations?.find(c => c.id === currentConversationId)
      const localDocIds = currentConv?.localDocuments || []
      
      const localChunks = (chunks || []).filter(c => 
        c.isLocal && c.conversationId === currentConversationId
      )
      const globalChunks = (chunks || []).filter(c => !c.isLocal)
      
      const localRelevant = simpleSearch(content, localChunks, 2)
      const globalRelevant = simpleSearch(content, globalChunks, 2)
      
      const relevantChunks = [...localRelevant, ...globalRelevant].slice(0, 4)
      
      let contextText = ''
      const citations: string[] = []
      
      if (relevantChunks.length > 0) {
        const localContext: string[] = []
        const globalContext: string[] = []
        
        relevantChunks.forEach((chunk, idx) => {
          const contextItem = `[${idx + 1}] From "${chunk.documentName}":\n${chunk.content}`
          
          if (chunk.isLocal) {
            localContext.push(contextItem)
          } else {
            globalContext.push(contextItem)
          }
          
          if (!citations.includes(chunk.documentName)) {
            citations.push(chunk.documentName)
          }
        })
        
        if (localContext.length > 0) {
          contextText += '\n\nRelevant information from chat documents:\n\n' + localContext.join('\n\n')
        }
        
        if (globalContext.length > 0) {
          contextText += '\n\nRelevant information from global knowledge base:\n\n' + globalContext.join('\n\n')
        }
      }
      
      const systemPrompt = `You are a helpful AI assistant. When relevant information from documents is provided, use it to give more accurate and informed answers. Acknowledge when you're using information from the provided documents. Prioritize information from chat-specific documents over global documents when both are available.${contextText}`
      
      let assistantContent: string
      
      if (modelConfig?.mode === 'custom' && modelConfig?.customEndpoint && modelConfig?.customApiKey) {
        assistantContent = await callCustomAPI(
          modelConfig.customEndpoint,
          modelConfig.customApiKey,
          [
            { role: 'system', content: systemPrompt },
            { role: 'user', content }
          ]
        )
      } else {
        const promptText = `${systemPrompt}\n\nUser: ${content}\n\nAssistant:`
        assistantContent = await window.spark.llm(promptText, 'gpt-4o')
      }
      
      const assistantMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: assistantContent,
        timestamp: Date.now(),
        citations: citations.length > 0 ? citations : undefined
      }
      
      setConversations(prev =>
        (prev || []).map(c =>
          c.id === currentConversationId
            ? {
                ...c,
                messages: [...c.messages, assistantMessage],
                updatedAt: Date.now()
              }
            : c
        )
      )
    } catch (error) {
      console.error(error)
      toast.error('Failed to get response. Please check your settings.')
    } finally {
      setIsLoading(false)
    }
  }
  
  return (
    <div className="flex h-screen bg-background">
      <Toaster position="top-right" richColors closeButton />
      
      <motion.aside 
        className="hidden md:flex w-80 border-r border-border flex-col bg-card"
        initial={{ x: -320, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <motion.h1 
              className="text-xl font-semibold tracking-tight"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              ChatRAG
            </motion.h1>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.2 }}
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)}>
                <Gear size={20} />
              </Button>
            </motion.div>
          </div>
        </div>
        
        <Tabs defaultValue="chats" className="flex-1 flex flex-col min-h-0">
          <TabsList className="w-full rounded-none border-b">
            <TabsTrigger value="chats" className="flex-1">
              <ChatCircle size={16} />
              Chats
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex-1">
              <FileText size={16} />
              Documents
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="chats" className="flex-1 m-0 min-h-0">
            <ConversationList
              conversations={conversations || []}
              currentConversationId={currentConversationId}
              onSelectConversation={setCurrentConversationId}
              onNewConversation={handleNewConversation}
              onDeleteConversation={handleDeleteConversation}
            />
          </TabsContent>
          
          <TabsContent value="documents" className="flex-1 m-0 min-h-0">
            <DocumentList
              documents={(documents || []).filter(d => !d.isLocal)}
              onUpload={(files) => handleUploadFiles(files, false)}
              onDelete={handleDeleteDocument}
            />
          </TabsContent>
        </Tabs>
      </motion.aside>
      
      <motion.main 
        className="flex-1 flex flex-col min-w-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <header className="md:hidden border-b border-border bg-card p-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold">ChatRAG</h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)}>
              <Gear size={20} />
            </Button>
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <List size={20} />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <Tabs defaultValue="chats" className="flex flex-col h-full">
                  <div className="p-4 border-b">
                    <TabsList className="w-full">
                      <TabsTrigger value="chats" className="flex-1">
                        <ChatCircle size={16} />
                        Chats
                      </TabsTrigger>
                      <TabsTrigger value="documents" className="flex-1">
                        <FileText size={16} />
                        Docs
                      </TabsTrigger>
                    </TabsList>
                  </div>
                  
                  <TabsContent value="chats" className="flex-1 m-0 min-h-0">
                    <ConversationList
                      conversations={conversations || []}
                      currentConversationId={currentConversationId}
                      onSelectConversation={(id) => {
                        setCurrentConversationId(id)
                        setMobileMenuOpen(false)
                      }}
                      onNewConversation={handleNewConversation}
                      onDeleteConversation={handleDeleteConversation}
                    />
                  </TabsContent>
                  
                  <TabsContent value="documents" className="flex-1 m-0 min-h-0">
                    <DocumentList
                      documents={(documents || []).filter(d => !d.isLocal)}
                      onUpload={(files) => handleUploadFiles(files, false)}
                      onDelete={handleDeleteDocument}
                    />
                  </TabsContent>
                </Tabs>
              </SheetContent>
            </Sheet>
          </div>
        </header>
        
        <ChatMessages messages={currentConversation?.messages || []} isLoading={isLoading} />
        
        {currentConversationId && (
          <LocalDocumentList
            documents={localDocuments}
            onUpload={(files) => handleUploadFiles(files, true)}
            onDelete={handleDeleteDocument}
          />
        )}
        
        <ChatInput onSend={handleSendMessage} disabled={isLoading} />
      </motion.main>
      
      <SettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        config={modelConfig || { mode: 'default' }}
        onSave={setModelConfig}
      />
    </div>
  )
}

export default App