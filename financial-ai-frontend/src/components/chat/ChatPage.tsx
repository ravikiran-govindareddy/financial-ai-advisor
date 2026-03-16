'use client'

import styled from 'styled-components'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Trash2, Sparkles } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useEffect, useRef } from 'react'
import { RootState } from '@/store'
import { addMessage, setMessages, updateLastAiMessage, setLoading, clearChat } from '@/store/slices/chatSlice'
import { ChatMessage, ChatHistoryItem } from '@/types'
import api from '@/lib/axiosInstance'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'
import ChatInput from './ChatInput'

// generateId() requires a secure context (HTTPS). This fallback
// works on plain HTTP (dev over nip.io) and in all browsers.
function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: #030712;
`

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  height: 64px;
  background: rgba(10, 15, 30, 0.8);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
  position: sticky;
  top: 0;
  z-index: 10;
`

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`

const HeaderIcon = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  display: flex;
  align-items: center;
  justify-content: center;
`

const HeaderTitle = styled.div`
  font-size: 16px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
`

const HeaderSub = styled.div`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  gap: 5px;
`

const OnlineDot = styled.div`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34D399;
`

const ClearBtn = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 8px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: rgba(239, 68, 68, 0.08);
    border-color: rgba(239, 68, 68, 0.2);
    color: #FCA5A5;
  }
`

const MessagesArea = styled.div`
  flex: 1;
  overflow-y: scroll;
  min-height: 0;
  padding: 28px 28px 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
`

const WelcomeCard = styled(motion.div)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  text-align: center;
  gap: 16px;
  flex: 1;
`

const WelcomeIcon = styled.div`
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2));
  border: 1px solid rgba(59,130,246,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
`

const WelcomeTitle = styled.div`
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #60A5FA, #A78BFA);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`

const WelcomeSub = styled.div`
  font-size: 15px;
  color: rgba(255, 255, 255, 0.35);
  max-width: 380px;
  line-height: 1.6;
`

const BottomSpacer = styled.div`
  height: 24px;
  flex-shrink: 0;
`

export default function ChatPage() {
  const dispatch = useDispatch()
  const { messages, isLoading, historyLoaded } = useSelector((state: RootState) => state.chat)
  const { name, userId } = useSelector((state: RootState) => state.auth)
  const bottomRef = useRef<HTMLDivElement>(null)
  const firstName = name?.split(' ')[0] || 'there'

  useEffect(() => {
    if (!userId || historyLoaded) return
    api.get<ChatHistoryItem[]>('/advisory/history')
      .then(res => {
        const loaded: ChatMessage[] = res.data.map(h => ({
          id: h.id,
          role: h.role === 'USER' ? 'user' : 'ai',
          content: h.content,
          timestamp: new Date(h.timestamp).getTime(),
        }))
        dispatch(setMessages(loaded))
      })
      .catch(() => { /* history load failure is non-fatal */ })
  }, [dispatch, userId, historyLoaded])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const handleSend = async (question: string) => {
    dispatch(addMessage({
      id: generateId(),
      role: 'user',
      content: question,
      timestamp: Date.now(),
    }))
    dispatch(setLoading(true))

    // Add empty AI placeholder — chunks will stream into it
    dispatch(addMessage({
      id: generateId(),
      role: 'ai',
      content: '',
      timestamp: Date.now(),
    }))
    dispatch(setLoading(false))

    try {
      const token = localStorage.getItem('fin_token')
      const baseURL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/financialai').replace(/\/$/, '')
      const response = await fetch(`${baseURL}/advisory/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ question }),
      })

      if (!response.ok || !response.body) {
        dispatch(updateLastAiMessage('Sorry, I encountered an error. Please try again in a moment.'))
        return
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() ?? ''

        for (const line of lines) {
          if (line.startsWith('data:')) {
            const chunk = line.slice(5)   // preserve spaces — don't trim
            dispatch(updateLastAiMessage(chunk))
          }
        }
      }
    } catch {
      dispatch(updateLastAiMessage('Sorry, I encountered an error. Please try again in a moment.'))
    }
  }

  const handleClearChat = async () => {
    try {
      await api.delete('/advisory/history')
    } catch {
      // ignore — clear UI regardless
    }
    dispatch(clearChat())
  }

  return (
    <Container>
      <Header>
        <HeaderLeft>
          <HeaderIcon>
            <Bot size={20} color="white" />
          </HeaderIcon>
          <div>
            <HeaderTitle>AI Financial Advisor</HeaderTitle>
            <HeaderSub>
              <OnlineDot /> Online · Ready to analyze your finances
            </HeaderSub>
          </div>
        </HeaderLeft>

        <ClearBtn
          onClick={handleClearChat}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <Trash2 size={13} /> Clear chat
        </ClearBtn>
      </Header>

      <MessagesArea>
        <AnimatePresence mode="popLayout">
          {messages.length === 0 ? (
            <WelcomeCard
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <WelcomeIcon>
                <Sparkles size={32} color="#60A5FA" />
              </WelcomeIcon>
              <WelcomeTitle>Hello, {firstName}! 👋</WelcomeTitle>
              <WelcomeSub>
                I&apos;m your AI financial advisor. Upload your bank statements and ask me anything —
                spending patterns, anomalies, savings tips, and more.
              </WelcomeSub>
            </WelcomeCard>
          ) : (
            messages.map(msg => (
              <MessageBubble key={msg.id} message={msg} />
            ))
          )}

          {isLoading && (
            <TypingIndicator key="typing" />
          )}
        </AnimatePresence>

        <BottomSpacer ref={bottomRef} />
      </MessagesArea>

      <ChatInput onSend={handleSend} disabled={isLoading} />
    </Container>
  )
}
