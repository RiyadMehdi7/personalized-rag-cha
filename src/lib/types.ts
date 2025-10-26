export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  citations?: string[]
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: number
  updatedAt: number
  localDocuments?: string[]
}

export interface DocumentChunk {
  id: string
  documentId: string
  documentName: string
  content: string
  chunkIndex: number
  isLocal?: boolean
  conversationId?: string
}

export interface Document {
  id: string
  name: string
  type: string
  size: number
  uploadedAt: number
  chunkCount: number
  isLocal?: boolean
  conversationId?: string
}

export interface ModelConfig {
  mode: 'default' | 'custom'
  customEndpoint?: string
  customApiKey?: string
}

export interface RAGResult {
  chunk: DocumentChunk
  score: number
}
