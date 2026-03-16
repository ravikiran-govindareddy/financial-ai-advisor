import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { AuthResponse } from '@/types'

interface AuthState {
  token: string | null
  userId: string | null
  email: string | null
  name: string | null
  isAuthenticated: boolean
}

const initialState: AuthState = {
  token: null,
  userId: null,
  email: null,
  name: null,
  isAuthenticated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<AuthResponse>) => {
      state.token = action.payload.token
      state.userId = action.payload.userId
      state.email = action.payload.email
      state.name = action.payload.name
      state.isAuthenticated = true
      if (typeof window !== 'undefined') {
        localStorage.setItem('fin_token', action.payload.token)
        localStorage.setItem('fin_userId', action.payload.userId)
        localStorage.setItem('fin_email', action.payload.email)
        localStorage.setItem('fin_name', action.payload.name)
      }
    },
    logout: (state) => {
      state.token = null
      state.userId = null
      state.email = null
      state.name = null
      state.isAuthenticated = false
      if (typeof window !== 'undefined') {
        localStorage.removeItem('fin_token')
        localStorage.removeItem('fin_userId')
        localStorage.removeItem('fin_email')
        localStorage.removeItem('fin_name')
        localStorage.removeItem('hdfc_notice_dismissed')
      }
    },
  },
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer
