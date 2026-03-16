'use client'

import styled from 'styled-components'
import Sidebar from './Sidebar'
import AuthGuard from '../auth/AuthGuard'

const Shell = styled.div`
  display: flex;
  min-height: 100vh;
  background: #030712;
`

const Main = styled.main`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  background: #030712;
`

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <Shell>
        <Sidebar />
        <Main>{children}</Main>
      </Shell>
    </AuthGuard>
  )
}
