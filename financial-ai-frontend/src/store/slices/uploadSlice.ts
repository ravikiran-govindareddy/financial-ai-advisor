import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { UploadRecord } from '@/types'

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error'

interface UploadState {
  status: UploadStatus
  fileName: string | null
  error: string | null
  uploadHistory: UploadRecord[]
}

const initialState: UploadState = {
  status: 'idle',
  fileName: null,
  error: null,
  uploadHistory: [],
}

const uploadSlice = createSlice({
  name: 'upload',
  initialState,
  reducers: {
    setUploadStatus: (state, action: PayloadAction<UploadStatus>) => {
      state.status = action.payload
    },
    setFileName: (state, action: PayloadAction<string>) => {
      state.fileName = action.payload
    },
    setUploadError: (state, action: PayloadAction<string>) => {
      state.error = action.payload
      state.status = 'error'
    },
    setUploadHistory: (state, action: PayloadAction<UploadRecord[]>) => {
      state.uploadHistory = action.payload
    },
    prependUploadRecord: (state, action: PayloadAction<UploadRecord>) => {
      state.uploadHistory.unshift(action.payload)
    },
    resetUpload: (state) => {
      state.status = 'idle'
      state.fileName = null
      state.error = null
    },
  },
})

export const {
  setUploadStatus,
  setFileName,
  setUploadError,
  setUploadHistory,
  prependUploadRecord,
  resetUpload,
} = uploadSlice.actions
export default uploadSlice.reducer
