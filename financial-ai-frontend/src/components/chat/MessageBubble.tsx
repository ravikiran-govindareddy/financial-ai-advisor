'use client'

import styled from 'styled-components'
import { motion } from 'framer-motion'
import { Bot } from 'lucide-react'
import { ChatMessage } from '@/types'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'

const Container = styled.div<{ $isUser: boolean }>`
  display: flex;
  align-items: flex-end;
  gap: 10px;
  flex-direction: ${p => p.$isUser ? 'row-reverse' : 'row'};
`

const AvatarCircle = styled.div<{ $isUser: boolean }>`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${p => p.$isUser
    ? 'linear-gradient(135deg, #10B981, #3B82F6)'
    : 'linear-gradient(135deg, #3B82F6, #8B5CF6)'};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 700;
  color: white;
`

const BubbleWrapper = styled.div<{ $isUser: boolean }>`
  max-width: 72%;
  display: flex;
  flex-direction: column;
  align-items: ${p => p.$isUser ? 'flex-end' : 'flex-start'};
  gap: 4px;
`

const Bubble = styled.div<{ $isUser: boolean }>`
  padding: 12px 18px;
  border-radius: ${p => p.$isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px'};
  background: ${p => p.$isUser
    ? 'linear-gradient(135deg, #3B82F6, #6D28D9)'
    : 'rgba(255, 255, 255, 0.05)'};
  border: ${p => p.$isUser ? 'none' : '1px solid rgba(255, 255, 255, 0.08)'};
  color: rgba(255, 255, 255, ${p => p.$isUser ? '0.95' : '0.88'});
  font-size: 14.5px;
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-word;
`

const Timestamp = styled.span`
  font-size: 11px;
  color: rgba(255, 255, 255, 0.22);
`

interface Props {
  message: ChatMessage
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user'
  const name = useSelector((state: RootState) => state.auth.name)
  const initials = name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?'

  const timeStr = new Date(message.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <motion.div
      initial={{ opacity: 0, x: isUser ? 20 : -20, y: 6 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
    >
      <Container $isUser={isUser}>
        <AvatarCircle $isUser={isUser}>
          {isUser ? initials : <Bot size={16} color="white" />}
        </AvatarCircle>
        <BubbleWrapper $isUser={isUser}>
          <Bubble $isUser={isUser}>{message.content}</Bubble>
          <Timestamp>{timeStr}</Timestamp>
        </BubbleWrapper>
      </Container>
    </motion.div>
  )
}
