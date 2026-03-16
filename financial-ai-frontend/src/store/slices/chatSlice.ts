import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { ChatMessage } from '@/types'

interface ChatState {
  messages: ChatMessage[]
  isLoading: boolean
  historyLoaded: boolean
  error: string | null
}

const initialState: ChatState = {
  messages: [],
  isLoading: false,
  historyLoaded: false,
  error: null,
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.messages.push(action.payload)
    },
    setMessages: (state, action: PayloadAction<ChatMessage[]>) => {
      state.messages = action.payload
      state.historyLoaded = true
    },
    updateLastAiMessage: (state, action: PayloadAction<string>) => {
      const last = state.messages[state.messages.length - 1]
      if (last && last.role === 'ai') {
        last.content += action.payload
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    clearChat: (state) => {
      state.messages = []
      state.error = null
      state.historyLoaded = true   // keep true so useEffect doesn't re-fetch
    },
    resetChatState: (state) => {
      state.messages = []
      state.error = null
      state.historyLoaded = false  // allow next user to load their own history
    },
  },
})

export const { addMessage, setMessages, updateLastAiMessage, setLoading, setError, clearChat, resetChatState } = chatSlice.actions
export default chatSlice.reducer
