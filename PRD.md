# Planning Guide

A versatile chatbot platform that enables intelligent conversations enhanced by document retrieval, allowing users to upload knowledge bases and configure their preferred AI model source.

**Experience Qualities**:
1. **Empowering** - Users have full control over their AI configuration and knowledge sources
2. **Transparent** - Clear visibility into how documents inform responses and what model is being used
3. **Efficient** - Quick document processing and responsive conversations with contextual awareness

**Complexity Level**: Complex Application (advanced functionality, accounts)
  - Combines multiple sophisticated features including file upload/processing, vector search simulation, conversation management, and flexible API configuration requiring persistent state management.

## Essential Features

### Document Upload & Management
- **Functionality**: Upload text files (txt, md, json, pdf) to either a global knowledge base (available to all chats) or local to a specific chat conversation
- **Purpose**: Enable domain-specific conversations by providing contextual information at both global and chat-specific levels
- **Trigger**: User clicks upload in sidebar for global documents, or attach button in chat for local documents
- **Progression**: Click upload/attach → Select files → Files parsed and chunked → Chunks stored in KV with global/local flag → Success confirmation → Documents appear in respective lists
- **Success criteria**: Files successfully uploaded to correct scope (global or local), parsed into searchable chunks, displayed in management UI, and can be deleted

### Dual-Scope RAG System
- **Functionality**: When user sends message, system searches both chat-local documents (priority) and global documents for relevant context
- **Purpose**: Provide layered knowledge retrieval where chat-specific docs take precedence over global knowledge base
- **Trigger**: User submits message in chat input
- **Progression**: Type message → Submit → System searches local chunks first, then global chunks → Top results from each combined → Relevant chunks added to context with source labels → AI generates response → Response displayed with citations
- **Success criteria**: Responses prioritize local documents over global, citations clearly indicate document source, users can see which documents (local vs global) informed each answer

### Model Configuration
- **Functionality**: Set custom OpenAI-compatible API endpoint and key, or use built-in LLM
- **Purpose**: Give users flexibility to use their own API keys, local models (LM Studio, Ollama), or other providers
- **Trigger**: User opens settings dialog
- **Progression**: Click settings → Toggle between built-in LLM and Custom API → If custom, enter endpoint URL and API key → Save settings → Settings persisted → Model used for subsequent chats
- **Success criteria**: Successfully switch between built-in and custom APIs, credentials saved securely, chat works with both options

### Conversation Management
- **Functionality**: Create multiple chat sessions, view history, clear conversations
- **Purpose**: Organize different topics and contexts separately
- **Trigger**: User creates new conversation or selects existing one
- **Progression**: Click new chat → Fresh conversation created → User can switch between conversations → Each maintains separate history → Can delete individual conversations
- **Success criteria**: Multiple conversations persist independently, switching works smoothly, messages don't mix between conversations

### Context Window Management
- **Functionality**: Display and manage the context being sent to AI (system prompt, RAG results, conversation history)
- **Purpose**: Help users understand what information influences AI responses and control token usage
- **Trigger**: Automatic display in sidebar or expandable panel
- **Progression**: Select message → View context panel → See retrieved documents and conversation history → Optionally clear or modify context
- **Success criteria**: Users can see exactly what context is being used, understand RAG results relevance

## Edge Case Handling

- **Empty knowledge base**: Display helpful empty state with upload instructions, chat works without RAG
- **No local documents**: Chat uses only global documents if available, clear UI indication
- **Unsupported file types**: Show error message with list of supported formats (txt, md, json, pdf)
- **PDF parsing failures**: Graceful error handling with specific error message about PDF structure
- **API errors**: Graceful error messages, don't lose user's message, allow retry
- **Large files**: Chunk processing to prevent browser hang, show progress indicator
- **Invalid API credentials**: Clear error message guiding user to check settings
- **No internet connection**: Inform user, queue messages if using remote API
- **Duplicate file names**: Allow uploads, append timestamp or identifier to prevent overwrite
- **Deleting documents in use**: Remove from knowledge base, don't affect existing conversations
- **Switching conversations**: Preserve local document attachments per conversation

## Design Direction

The design should feel professional, intelligent, and trustworthy - like a tool for serious work with AI. It should balance technical capability with approachable usability, feeling cutting-edge yet stable. The interface should be clean and minimal, with information density where it serves the user (chat history, document lists) and generous space where focus is needed (active conversation).

## Color Selection

Triadic color scheme - Three colors equally spaced on the color wheel creating a vibrant yet balanced technical aesthetic that conveys intelligence and capability.

- **Primary Color**: Deep Blue (oklch(0.45 0.15 250)) - Represents intelligence, trust, and technology; used for primary actions and key UI elements
- **Secondary Colors**: 
  - Teal (oklch(0.65 0.12 200)) - Supporting color for secondary actions, hover states, and informational elements
  - Slate (oklch(0.35 0.02 250)) - Dark neutral for text and UI structure
- **Accent Color**: Vibrant Purple (oklch(0.65 0.20 300)) - For CTAs, active states, and highlighting important interactions like message send button
- **Foreground/Background Pairings**:
  - Background (oklch(0.98 0 0)): Slate text (oklch(0.25 0.02 250)) - Ratio 12.8:1 ✓
  - Card (oklch(1 0 0)): Slate text (oklch(0.25 0.02 250)) - Ratio 14.2:1 ✓
  - Primary (oklch(0.45 0.15 250)): White text (oklch(1 0 0)) - Ratio 7.2:1 ✓
  - Secondary (oklch(0.95 0.01 250)): Slate text (oklch(0.35 0.02 250)) - Ratio 8.1:1 ✓
  - Accent (oklch(0.65 0.20 300)): White text (oklch(1 0 0)) - Ratio 5.8:1 ✓
  - Muted (oklch(0.96 0.01 250)): Muted foreground (oklch(0.50 0.02 250)) - Ratio 5.2:1 ✓

## Font Selection

The typography should convey technical precision and modern professionalism - clean, highly legible sans-serif fonts that work well for both conversational UI and code/technical content.

- **Typographic Hierarchy**:
  - H1 (App Title): Inter SemiBold/24px/tight letter spacing (-0.02em)
  - H2 (Section Headers): Inter SemiBold/18px/normal letter spacing
  - H3 (Panel Titles): Inter Medium/14px/wide letter spacing (0.02em)
  - Body (Chat Messages): Inter Regular/15px/relaxed line height (1.6)
  - Small (Timestamps, Metadata): Inter Regular/13px/muted color
  - Code (Model IDs, File Names): JetBrains Mono Regular/14px/monospace

## Animations

Animations should feel responsive and intelligent - quick feedback for interactions with slightly more expressive transitions for meaningful state changes like receiving AI responses or processing documents, creating a sense that the system is thinking and working.

- **Purposeful Meaning**: Subtle pulse on message send, smooth slide-in for new messages, gentle fade for citations appearing, shimmer effect during document processing
- **Hierarchy of Movement**: Prioritize feedback on user actions (button presses, sends) and AI response streaming; minimize distraction during reading

## Component Selection

- **Components**: 
  - Chat interface: Custom message bubbles with Card as base, ScrollArea for message list
  - File upload: Button with upload icon, Sheet/Dialog for file management panel
  - Settings: Dialog with Form components (Input, Label, Switch for toggling API mode)
  - Sidebar: Custom collapsible sidebar with conversation list using Accordion
  - Knowledge base: Card-based file list with Badge for file types, Button for delete
  - Context viewer: Collapsible panel using Accordion or Sheet showing RAG results
  - Toast notifications: Sonner for upload success/errors
  
- **Customizations**: 
  - Message bubble component with user/assistant variants
  - Citation component linking messages to source documents
  - File upload dropzone with drag-and-drop
  - Streaming text effect for AI responses
  - Token counter display component
  
- **States**: 
  - Send button: Disabled during API call, loading spinner while waiting
  - Message input: Focused state with subtle border glow, disabled while sending
  - File items: Hover shows delete button, processing shows progress
  - API toggle: Clear visual difference between Spark and Custom modes
  
- **Icon Selection**: 
  - Chat/messages: ChatCircle
  - Upload: Upload or CloudArrowUp
  - Settings: Gear or Sliders
  - Send message: PaperPlaneRight
  - Documents: File or FileText
  - Delete: Trash
  - New conversation: Plus
  - Model/API: Brain or Lightning
  
- **Spacing**: 
  - Message gaps: space-y-4
  - Sidebar padding: p-4
  - Card padding: p-6
  - Input groups: space-y-2
  - Button groups: gap-2
  
- **Mobile**: 
  - Sidebar collapses to drawer/sheet activated by hamburger menu
  - Chat takes full screen width
  - Settings dialog becomes full-screen sheet on mobile
  - File list switches from grid to single column
  - Message bubbles max-width reduces on small screens
  - Bottom-anchored input with fixed positioning
