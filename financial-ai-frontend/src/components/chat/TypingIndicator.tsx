'use client'

import styled, { keyframes } from 'styled-components'
import { motion } from 'framer-motion'
import { Bot } from 'lucide-react'

const bounce = keyframes`
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-6px); }
`

const Row = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 10px;
`

const AvatarCircle = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`

const Bubble = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px 18px 18px 4px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 5px;
`

const Dot = styled.span<{ delay: number }>`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.4);
  display: inline-block;
  animation: ${bounce} 1.2s ease-in-out ${p => p.delay}s infinite;
`

export default function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
    >
      <Row>
        <AvatarCircle>
          <Bot size={16} color="white" />
        </AvatarCircle>
        <Bubble>
          <Dot delay={0} />
          <Dot delay={0.15} />
          <Dot delay={0.3} />
        </Bubble>
      </Row>
    </motion.div>
  )
}
