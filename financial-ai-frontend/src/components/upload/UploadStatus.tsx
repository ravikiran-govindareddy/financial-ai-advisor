'use client'

import styled, { keyframes } from 'styled-components'
import { motion } from 'framer-motion'
import { CheckCircle, XCircle, RefreshCw, ArrowRight, FileText } from 'lucide-react'
import { useRouter } from 'next/navigation'

const spin = keyframes`
  to { transform: rotate(360deg); }
`

const Card = styled(motion.div)<{ $variant: 'uploading' | 'success' | 'error' }>`
  border-radius: 16px;
  padding: 24px;
  border: 1px solid ${p =>
    p.$variant === 'success' ? 'rgba(52,211,153,0.2)' :
    p.$variant === 'error' ? 'rgba(248,113,113,0.2)' :
    'rgba(59,130,246,0.2)'};
  background: ${p =>
    p.$variant === 'success' ? 'rgba(52,211,153,0.06)' :
    p.$variant === 'error' ? 'rgba(248,113,113,0.06)' :
    'rgba(59,130,246,0.06)'};
  display: flex;
  align-items: center;
  gap: 16px;
`

const Spinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid rgba(59,130,246,0.2);
  border-top-color: #3B82F6;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
  flex-shrink: 0;
`

const Content = styled.div`
  flex: 1;
  min-width: 0;
`

const StatusTitle = styled.div<{ $color: string }>`
  font-size: 15px;
  font-weight: 600;
  color: ${p => p.$color};
  margin-bottom: 4px;
`

const StatusSub = styled.div`
  font-size: 13px;
  color: rgba(255,255,255,0.4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const ActionRow = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 20px;
`

const Btn = styled(motion.button)<{ $variant?: 'primary' | 'ghost' }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid transparent;
  ${p => p.$variant === 'primary'
    ? `background: linear-gradient(135deg, #3B82F6, #8B5CF6); color: white; border-color: transparent;`
    : `background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.6); border-color: rgba(255,255,255,0.1);`
  }
`

interface Props {
  status: 'uploading' | 'success' | 'error'
  fileName: string | null
  error: string | null
  onRetry: () => void
}

export default function UploadStatus({ status, fileName, error, onRetry }: Props) {
  const router = useRouter()

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      <Card $variant={status}>
        {status === 'uploading' && <Spinner />}
        {status === 'success' && <CheckCircle size={40} color="#34D399" />}
        {status === 'error' && <XCircle size={40} color="#F87171" />}

        <Content>
          {status === 'uploading' && (
            <>
              <StatusTitle $color="#60A5FA">Processing your statement...</StatusTitle>
              <StatusSub>
                <FileText size={12} style={{ display: 'inline', marginRight: 4 }} />
                {fileName}
              </StatusSub>
            </>
          )}
          {status === 'success' && (
            <>
              <StatusTitle $color="#34D399">Statement uploaded successfully!</StatusTitle>
              <StatusSub>{fileName}</StatusSub>
            </>
          )}
          {status === 'error' && (
            <>
              <StatusTitle $color="#F87171">Upload failed</StatusTitle>
              <StatusSub>{error || 'Something went wrong. Please try again.'}</StatusSub>
            </>
          )}
        </Content>
      </Card>

      {status === 'success' && (
        <ActionRow>
          <Btn
            $variant="primary"
            onClick={() => router.push('/chat')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Ask AI about my finances <ArrowRight size={15} />
          </Btn>
          <Btn
            $variant="ghost"
            onClick={onRetry}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Upload another
          </Btn>
        </ActionRow>
      )}

      {status === 'error' && (
        <ActionRow>
          <Btn
            $variant="ghost"
            onClick={onRetry}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <RefreshCw size={14} /> Try again
          </Btn>
        </ActionRow>
      )}
    </motion.div>
  )
}
