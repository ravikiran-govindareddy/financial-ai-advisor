export interface AuthResponse {
  token: string
  userId: string
  email: string
  name: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'ai'
  content: string
  timestamp: number
}

export interface AdvisoryResponse {
  answer: string
}

export interface ChatHistoryItem {
  id: string
  role: 'USER' | 'AI'
  content: string
  timestamp: string   // ISO LocalDateTime from backend
}

export interface UploadRecord {
  id: string
  fileName: string
  uploadedAt: string  // ISO LocalDateTime from backend
  transactionCount: number
  status: 'SUCCESS' | 'FAILED'
}
