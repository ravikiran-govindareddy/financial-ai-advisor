'use client'

import styled from 'styled-components'
import { motion, AnimatePresence } from 'framer-motion'
import { CloudUpload, History, AlertTriangle, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useState, useEffect } from 'react'
import { RootState } from '@/store'
import { setUploadStatus, setFileName, setUploadError, setUploadHistory, resetUpload } from '@/store/slices/uploadSlice'
import { UploadRecord } from '@/types'
import api from '@/lib/axiosInstance'
import DropZone from './DropZone'
import UploadStatus from './UploadStatus'

const Page = styled.div`
  padding: 40px 48px;
  max-width: 720px;
  height: 100%;
  overflow-y: auto;
`

const PageHeader = styled.div`
  margin-bottom: 36px;
`

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 8px;
`

const IconBox = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  display: flex;
  align-items: center;
  justify-content: center;
`

const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, #F1F5F9, #94A3B8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`

const PageSubtitle = styled.p`
  font-size: 15px;
  color: rgba(255, 255, 255, 0.7);
  padding-left: 58px;
`

const NoticeBanner = styled(motion.div)`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 18px;
  border-radius: 14px;
  background: rgba(251, 191, 36, 0.08);
  border: 1px solid rgba(251, 191, 36, 0.3);
  margin-bottom: 24px;
`

const NoticeIcon = styled.div`
  flex-shrink: 0;
  margin-top: 1px;
`

const NoticeContent = styled.div`flex: 1;`

const NoticeTitle = styled.div`
  font-size: 13.5px;
  font-weight: 700;
  color: #FCD34D;
  margin-bottom: 3px;
`

const NoticeText = styled.div`
  font-size: 13px;
  color: rgba(253, 224, 71, 0.75);
  line-height: 1.5;
`

const CloseBtn = styled.button`
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: none;
  background: rgba(251, 191, 36, 0.12);
  color: rgba(253, 224, 71, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  margin-top: 1px;

  &:hover {
    background: rgba(251, 191, 36, 0.25);
    color: #FCD34D;
  }
`

const Section = styled.div`
  margin-bottom: 32px;
`

const SectionTitle = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.65);
  text-transform: uppercase;
  letter-spacing: 0.8px;
  margin-bottom: 16px;
`

const HistoryList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const HistoryItem = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
`

const StatusDot = styled.div<{ $failed?: boolean }>`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${p => p.$failed ? '#F87171' : '#34D399'};
  flex-shrink: 0;
`

const HistoryMeta = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
`

const HistoryFileName = styled.div`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const HistoryDetail = styled.div`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);
  margin-top: 2px;
`

const HistoryBadge = styled.span<{ $failed?: boolean }>`
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
  flex-shrink: 0;
  background: ${p => p.$failed ? 'rgba(248,113,113,0.1)' : 'rgba(52,211,153,0.1)'};
  color: ${p => p.$failed ? '#F87171' : '#34D399'};
  border: 1px solid ${p => p.$failed ? 'rgba(248,113,113,0.2)' : 'rgba(52,211,153,0.2)'};
`

const EmptyHistory = styled.div`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.2);
  font-style: italic;
  padding: 8px 0;
`

const NOTICE_KEY = 'hdfc_notice_dismissed'

export default function UploadPage() {
  const dispatch = useDispatch()
  const { status, fileName, error, uploadHistory } = useSelector((state: RootState) => state.upload)
  const [showNotice, setShowNotice] = useState(false)

  useEffect(() => {
    const dismissed = localStorage.getItem(NOTICE_KEY)
    if (!dismissed) setShowNotice(true)
  }, [])

  useEffect(() => {
    api.get<UploadRecord[]>('/statement/history')
      .then(res => dispatch(setUploadHistory(res.data)))
      .catch(() => { /* non-fatal */ })
  }, [dispatch])

  const handleDismiss = () => {
    setShowNotice(false)
    localStorage.setItem(NOTICE_KEY, 'true')
  }

  const handleFile = async (file: File) => {
    dispatch(setFileName(file.name))
    dispatch(setUploadStatus('uploading'))

    const formData = new FormData()
    formData.append('file', file)

    try {
      await api.post('/statement/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      dispatch(setUploadStatus('success'))
      // Refresh history from backend after a successful upload
      api.get<UploadRecord[]>('/statement/history')
        .then(res => dispatch(setUploadHistory(res.data)))
        .catch(() => {})
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upload failed'
      dispatch(setUploadError(message))
    }
  }

  const handleRetry = () => dispatch(resetUpload())

  return (
    <Page>
      <PageHeader>
        <TitleRow>
          <IconBox>
            <CloudUpload size={22} color="white" />
          </IconBox>
          <PageTitle>Upload Statement</PageTitle>
        </TitleRow>
        <PageSubtitle>
          Import your bank statements for AI-powered financial analysis
        </PageSubtitle>
      </PageHeader>

      <AnimatePresence>
        {showNotice && (
          <NoticeBanner
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.3 }}
          >
            <NoticeIcon>
              <AlertTriangle size={18} color="#FCD34D" />
            </NoticeIcon>
            <NoticeContent>
              <NoticeTitle>HDFC Savings Account Statements Only</NoticeTitle>
              <NoticeText>
                This upload service currently supports <strong>HDFC Bank Savings Account</strong> statements only.
                Please upload your statement in <strong>PDF</strong> or <strong>CSV</strong> format downloaded directly from HDFC NetBanking.
                Statements from other banks or account types may not be parsed correctly.
              </NoticeText>
              <NoticeText style={{ marginTop: '6px' }}>
                💡 For better AI insights, upload a <strong>minimum of 2 months</strong> of bank statements.
              </NoticeText>
            </NoticeContent>
            <CloseBtn onClick={handleDismiss} title="Dismiss and don't show again">
              <X size={13} />
            </CloseBtn>
          </NoticeBanner>
        )}
      </AnimatePresence>

      <Section>
        <AnimatePresence mode="wait">
          {status === 'idle' ? (
            <motion.div
              key="dropzone"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <DropZone onFile={handleFile} />
            </motion.div>
          ) : (
            <UploadStatus
              key="status"
              status={status}
              fileName={fileName}
              error={error}
              onRetry={handleRetry}
            />
          )}
        </AnimatePresence>
      </Section>

      {uploadHistory.length > 0 && (
        <Section>
          <SectionTitle>
            <History size={13} /> Recent Uploads
          </SectionTitle>
          <HistoryList>
            {uploadHistory.map((record, i) => {
              const failed = record.status === 'FAILED'
              const date = new Date(record.uploadedAt).toLocaleString()
              return (
                <HistoryItem
                  key={record.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <StatusDot $failed={failed} />
                  <HistoryMeta>
                    <HistoryFileName>{record.fileName}</HistoryFileName>
                    <HistoryDetail>
                      {date} · {record.transactionCount} transactions
                    </HistoryDetail>
                  </HistoryMeta>
                  <HistoryBadge $failed={failed}>
                    {failed ? 'Failed' : 'Success'}
                  </HistoryBadge>
                </HistoryItem>
              )
            })}
          </HistoryList>
        </Section>
      )}

      {uploadHistory.length === 0 && status === 'idle' && (
        <Section>
          <SectionTitle>
            <History size={13} /> Recent Uploads
          </SectionTitle>
          <EmptyHistory>No uploads yet</EmptyHistory>
        </Section>
      )}
    </Page>
  )
}
