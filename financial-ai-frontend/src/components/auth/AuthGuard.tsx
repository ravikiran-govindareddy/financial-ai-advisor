'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'
import styled, { keyframes } from 'styled-components'

const spin = keyframes`
  to { transform: rotate(360deg); }
`

const LoadingScreen = styled.div`
  min-height: 100vh;
  background: #030712;
  display: flex;
  align-items: center;
  justify-content: center;
`

const Spinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid rgba(59, 130, 246, 0.2);
  border-top-color: #3B82F6;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.replace('/')
    }
  }, [mounted, isAuthenticated, router])

  // Show spinner until client has mounted and hydrated auth state
  if (!mounted || !isAuthenticated) {
    return (
      <LoadingScreen>
        <Spinner />
      </LoadingScreen>
    )
  }

  return <>{children}</>
}
