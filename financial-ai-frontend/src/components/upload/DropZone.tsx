'use client'

import styled, { keyframes, css } from 'styled-components'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, FileSpreadsheet } from 'lucide-react'
import { useRef, useState } from 'react'

const borderAnim = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`

const ZoneWrapper = styled(motion.div)<{ $active: boolean }>`
  position: relative;
  border-radius: 20px;
  padding: 3px;
  background: ${p => p.$active
    ? 'linear-gradient(90deg, #3B82F6, #8B5CF6, #10B981, #3B82F6)'
    : 'rgba(255,255,255,0.06)'};
  background-size: 300% 300%;
  animation: ${p => p.$active ? css`${borderAnim} 2s ease infinite` : 'none'};
  cursor: pointer;
  transition: background 0.3s ease;
`

const ZoneInner = styled.div<{ $active: boolean }>`
  border-radius: 18px;
  background: ${p => p.$active ? 'rgba(59, 130, 246, 0.06)' : 'rgba(255, 255, 255, 0.02)'};
  min-height: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  transition: background 0.3s ease;
  padding: 40px;
`

const IconCircle = styled(motion.div)`
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: rgba(59, 130, 246, 0.12);
  border: 1px solid rgba(59, 130, 246, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
`

const ZoneTitle = styled.div`
  font-size: 18px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
  text-align: center;
`

const ZoneSub = styled.div`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.35);
  text-align: center;
`

const FormatBadges = styled.div`
  display: flex;
  gap: 8px;
`

const Badge = styled.div<{ color: string }>`
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 8px;
  background: ${p => p.color}14;
  border: 1px solid ${p => p.color}30;
  color: ${p => p.color};
  font-size: 12px;
  font-weight: 600;
`

const BrowseBtn = styled(motion.button)`
  padding: 10px 24px;
  border-radius: 10px;
  background: rgba(59, 130, 246, 0.15);
  border: 1px solid rgba(59, 130, 246, 0.3);
  color: #60A5FA;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(59, 130, 246, 0.25);
  }
`

const HiddenInput = styled.input`
  display: none;
`

interface DropZoneProps {
  onFile: (file: File) => void
}

export default function DropZone({ onFile }: DropZoneProps) {
  const [isDragActive, setIsDragActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(true)
  }

  const handleDragLeave = () => setIsDragActive(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragActive(false)
    const file = e.dataTransfer.files[0]
    if (file) validateAndSubmit(file)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) validateAndSubmit(file)
  }

  const validateAndSubmit = (file: File) => {
    const MAX_SIZE_MB = 10
    const ALLOWED_EXTENSIONS = ['pdf', 'csv']
    const ALLOWED_MIME_TYPES = ['application/pdf', 'text/csv', 'application/vnd.ms-excel', 'text/plain']

    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
      alert('Only PDF and CSV files are supported.')
      return
    }
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      alert('Invalid file type. Please upload a genuine PDF or CSV file.')
      return
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(`File size exceeds the ${MAX_SIZE_MB} MB limit.`)
      return
    }
    onFile(file)
  }

  return (
    <ZoneWrapper
      $active={isDragActive}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      <ZoneInner $active={isDragActive}>
        <AnimatePresence mode="wait">
          <IconCircle
            key={isDragActive ? 'active' : 'idle'}
            animate={{ scale: isDragActive ? 1.1 : 1, rotate: isDragActive ? 10 : 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Upload size={28} color={isDragActive ? '#60A5FA' : 'rgba(255,255,255,0.5)'} />
          </IconCircle>
        </AnimatePresence>

        <ZoneTitle>
          {isDragActive ? 'Drop it here!' : 'Drop your file here'}
        </ZoneTitle>
        <ZoneSub>Drag & drop or click to browse your files</ZoneSub>

        <FormatBadges>
          <Badge color="#F87171">
            <FileText size={12} /> PDF
          </Badge>
          <Badge color="#34D399">
            <FileSpreadsheet size={12} /> CSV
          </Badge>
        </FormatBadges>

        <BrowseBtn
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={e => { e.stopPropagation(); inputRef.current?.click() }}
        >
          Browse Files
        </BrowseBtn>

        <HiddenInput ref={inputRef} type="file" accept=".pdf,.csv" onChange={handleInputChange} />
      </ZoneInner>
    </ZoneWrapper>
  )
}
