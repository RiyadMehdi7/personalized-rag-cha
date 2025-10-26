import { DocumentChunk } from './types'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`

export async function parsePDFFile(
  file: File, 
  fileName: string, 
  fileId: string, 
  isLocal: boolean = false, 
  conversationId?: string
): Promise<DocumentChunk[]> {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    
    let fullText = ''
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ')
      fullText += pageText + '\n\n'
    }
    
    return parseTextFile(fullText, fileName, fileId, isLocal, conversationId)
  } catch (error) {
    console.error('PDF parsing error:', error)
    throw new Error(`Failed to parse PDF: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export function parseTextFile(
  content: string, 
  fileName: string, 
  fileId: string,
  isLocal: boolean = false,
  conversationId?: string
): DocumentChunk[] {
  const chunkSize = 500
  const overlap = 50
  const chunks: DocumentChunk[] = []
  
  const paragraphs = content.split(/\n\n+/).filter(p => p.trim().length > 0)
  
  let currentChunk = ''
  let chunkIndex = 0
  
  for (const paragraph of paragraphs) {
    if (currentChunk.length + paragraph.length > chunkSize && currentChunk.length > 0) {
      chunks.push({
        id: `${fileId}-chunk-${chunkIndex}`,
        documentId: fileId,
        documentName: fileName,
        content: currentChunk.trim(),
        chunkIndex,
        isLocal,
        conversationId
      })
      
      const words = currentChunk.split(' ')
      const overlapWords = words.slice(-Math.min(10, words.length))
      currentChunk = overlapWords.join(' ') + ' ' + paragraph
      chunkIndex++
    } else {
      currentChunk += (currentChunk ? '\n\n' : '') + paragraph
    }
  }
  
  if (currentChunk.trim().length > 0) {
    chunks.push({
      id: `${fileId}-chunk-${chunkIndex}`,
      documentId: fileId,
      documentName: fileName,
      content: currentChunk.trim(),
      chunkIndex,
      isLocal,
      conversationId
    })
  }
  
  return chunks
}

export function simpleSearch(query: string, chunks: DocumentChunk[], topK: number = 3): DocumentChunk[] {
  const queryLower = query.toLowerCase()
  const queryTerms = queryLower.split(/\s+/).filter(t => t.length > 2)
  
  if (queryTerms.length === 0) return []
  
  const scored = chunks.map(chunk => {
    const contentLower = chunk.content.toLowerCase()
    let score = 0
    
    for (const term of queryTerms) {
      const count = (contentLower.match(new RegExp(term, 'g')) || []).length
      score += count * term.length
      
      if (contentLower.includes(term)) {
        score += 10
      }
    }
    
    return { chunk, score }
  })
  
  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(s => s.chunk)
}

export function generateConversationTitle(firstMessage: string): string {
  const words = firstMessage.split(' ').slice(0, 6)
  let title = words.join(' ')
  if (firstMessage.split(' ').length > 6) {
    title += '...'
  }
  return title || 'New Conversation'
}

export async function callCustomAPI(
  endpoint: string,
  apiKey: string,
  messages: Array<{ role: string; content: string }>
): Promise<string> {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      messages,
      temperature: 0.7,
      max_tokens: 2000
    })
  })
  
  if (!response.ok) {
    const error = await response.text()
    throw new Error(`API Error: ${response.status} - ${error}`)
  }
  
  const data = await response.json()
  return data.choices?.[0]?.message?.content || data.response || 'No response from API'
}
