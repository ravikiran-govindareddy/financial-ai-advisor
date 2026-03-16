'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import styled from 'styled-components'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

const Wrapper = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #030712;
  padding: 24px;
`

const Card = styled.div`
  max-width: 460px;
  width: 100%;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(239, 68, 68, 0.25);
  border-radius: 16px;
  padding: 36px 32px;
  text-align: center;
`

const Icon = styled.div`
  font-size: 40px;
  margin-bottom: 16px;
`

const Title = styled.h2`
  font-size: 20px;
  font-weight: 700;
  color: #FCA5A5;
  margin-bottom: 10px;
`

const Message = styled.p`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.45);
  line-height: 1.6;
  margin-bottom: 28px;
`

const ReloadBtn = styled.button`
  padding: 10px 28px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  color: white;
  font-size: 14px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.85;
  }
`

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack)
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <Wrapper>
          <Card>
            <Icon>⚠️</Icon>
            <Title>Something went wrong</Title>
            <Message>
              {this.state.message || 'An unexpected error occurred. Please reload the page.'}
            </Message>
            <ReloadBtn onClick={this.handleReload}>Reload Page</ReloadBtn>
          </Card>
        </Wrapper>
      )
    }

    return this.props.children
  }
}
