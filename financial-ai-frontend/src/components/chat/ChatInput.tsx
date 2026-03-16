'use client'

import styled from 'styled-components'
import { motion } from 'framer-motion'
import { SendHorizonal } from 'lucide-react'
import { useState, useRef } from 'react'

const Wrapper = styled.div`
  padding: 16px 24px 20px;
  background: rgba(10, 15, 30, 0.9);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(255, 255, 255, 0.06);
`

const SuggestionRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  flex-wrap: wrap;
`

const Chip = styled(motion.button)`
  padding: 7px 16px;
  border-radius: 20px;
  background: rgba(59, 130, 246, 0.15);
  border: 1px solid rgba(59, 130, 246, 0.4);
  color: #93C5FD;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s;

  &:hover {
    background: rgba(59, 130, 246, 0.28);
    color: #BFDBFE;
    border-color: rgba(59, 130, 246, 0.6);
  }
`

const InputRow = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 10px;
  background: rgba(255, 255, 255, 0.08);
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  border-radius: 16px;
  padding: 12px 16px;
  transition: border-color 0.2s, background 0.2s;

  &:focus-within {
    border-color: rgba(59, 130, 246, 0.7);
    background: rgba(59, 130, 246, 0.06);
  }
`

const TextArea = styled.textarea`
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #F1F5F9;
  font-size: 15px;
  line-height: 1.6;
  resize: none;
  max-height: 160px;
  overflow-y: auto;
  font-family: inherit;

  &::placeholder {
    color: rgba(255, 255, 255, 0.45);
  }
`

const SendButton = styled(motion.button)<{ $disabled: boolean }>`
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ${p => p.$disabled ? 'not-allowed' : 'pointer'};
  opacity: ${p => p.$disabled ? 0.35 : 1};
  flex-shrink: 0;
  transition: opacity 0.2s;
`

const SUGGESTIONS = [
  'What are my biggest expenses?',
  'Any unusual transactions?',
  'How much did I spend this month?',
  'Which category saw the biggest increase?',
  'What was my average daily spending?',
]

interface Props {
  onSend: (message: string) => void
  disabled: boolean
}

export default function ChatInput({ onSend, disabled }: Props) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const MAX_LENGTH = 2000

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    if (trimmed.length > MAX_LENGTH) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (e.target.value.length > MAX_LENGTH) return
    setValue(e.target.value)
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }
  }

  const handleChip = (text: string) => {
    if (!disabled) onSend(text)
  }

  return (
    <Wrapper>
      <SuggestionRow>
        {SUGGESTIONS.map(s => (
          <Chip
            key={s}
            onClick={() => handleChip(s)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            {s}
          </Chip>
        ))}
      </SuggestionRow>

      <InputRow>
        <TextArea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask about your finances… (Enter to send, Shift+Enter for newline)"
        />
        <SendButton
          $disabled={!value.trim() || disabled}
          onClick={handleSend}
          whileTap={!value.trim() || disabled ? {} : { scale: 0.88 }}
        >
          <SendHorizonal size={17} color="white" />
        </SendButton>
      </InputRow>
    </Wrapper>
  )
}
