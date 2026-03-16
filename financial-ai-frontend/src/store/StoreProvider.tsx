'use client'

import { useEffect } from 'react'
import { Provider } from 'react-redux'
import { store } from './index'
import { setCredentials } from './slices/authSlice'
import { GoogleOAuthProvider } from '@react-oauth/google'

function AuthHydrator() {
  useEffect(() => {
    const token = localStorage.getItem('fin_token')
    if (token) {
      store.dispatch(setCredentials({
        token,
        userId: localStorage.getItem('fin_userId') ?? '',
        email:  localStorage.getItem('fin_email')  ?? '',
        name:   localStorage.getItem('fin_name')   ?? '',
      }))
    }
  }, [])

  return null
}

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
        <AuthHydrator />
        {children}
      </GoogleOAuthProvider>
    </Provider>
  )
}
