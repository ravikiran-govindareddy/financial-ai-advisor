import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '@/lib/axiosInstance'

export interface ProfileDetails {
  age: string
  occupation: string
  monthlyIncome: string
  currency: string
  financialGoals: string
  riskAppetite: 'Low' | 'Medium' | 'High' | ''
  updatedAt?: string
}

interface ProfileState {
  details: ProfileDetails
  saved: boolean
  loading: boolean
  saving: boolean
  error: string | null
}

export const defaultDetails: ProfileDetails = {
  age: '',
  occupation: '',
  monthlyIncome: '',
  currency: 'INR',
  financialGoals: '',
  riskAppetite: '',
}

const initialState: ProfileState = {
  details: defaultDetails,
  saved: false,
  loading: false,
  saving: false,
  error: null,
}

export const fetchProfile = createAsyncThunk(
  'profile/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get<ProfileDetails>('/profile')
      return res.data
    } catch (err: unknown) {
      if ((err as { response?: { status: number } }).response?.status === 204) return null
      return rejectWithValue('Failed to load profile')
    }
  }
)

export const saveProfileToApi = createAsyncThunk(
  'profile/save',
  async (details: ProfileDetails, { rejectWithValue }) => {
    try {
      const res = await api.post<ProfileDetails>('/profile', details)
      return res.data
    } catch {
      return rejectWithValue('Failed to save profile')
    }
  }
)

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {
    clearProfile: (state) => {
      state.details = defaultDetails
      state.saved = false
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // fetch
      .addCase(fetchProfile.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload) {
          state.details = action.payload
          state.saved = true
        }
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

      // save
      .addCase(saveProfileToApi.pending, (state) => {
        state.saving = true
        state.error = null
      })
      .addCase(saveProfileToApi.fulfilled, (state, action) => {
        state.saving = false
        state.details = action.payload
        state.saved = true
      })
      .addCase(saveProfileToApi.rejected, (state, action) => {
        state.saving = false
        state.error = action.payload as string
      })
  },
})

export const { clearProfile } = profileSlice.actions
export default profileSlice.reducer
