'use client'

import styled, { keyframes } from 'styled-components'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { useState, useEffect } from 'react'
import {
  User, Mail, Briefcase, DollarSign, Target, TrendingUp,
  CheckCircle, Edit3, Save, Shield, AlertCircle, Loader2, Clock
} from 'lucide-react'
import { RootState, AppDispatch } from '@/store'
import { fetchProfile, saveProfileToApi, ProfileDetails, defaultDetails } from '@/store/slices/profileSlice'

/* ─── Animations ─── */
const spin = keyframes`to { transform: rotate(360deg); }`
const shimmer = keyframes`
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`

/* ─── Layout ─── */
const Page = styled.div`
  padding: 40px 48px;
  max-width: 780px;
  height: 100%;
  overflow-y: auto;
`

const PageHeader = styled.div`margin-bottom: 36px;`

const TitleRow = styled.div`
  display: flex; align-items: center; gap: 14px; margin-bottom: 8px;
`

const IconBox = styled.div`
  width: 44px; height: 44px; border-radius: 12px;
  background: linear-gradient(135deg, #10B981, #3B82F6);
  display: flex; align-items: center; justify-content: center;
`

const PageTitle = styled.h1`
  font-size: 28px; font-weight: 700;
  background: linear-gradient(135deg, #F1F5F9, #94A3B8);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
`

const PageSubtitle = styled.p`
  font-size: 15px; color: rgba(255,255,255,0.55); padding-left: 58px;
`

/* ─── Google Card ─── */
const GoogleCard = styled(motion.div)`
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 20px; padding: 24px 28px;
  display: flex; align-items: center; gap: 20px; margin-bottom: 28px;
`

const BigAvatar = styled.div`
  width: 64px; height: 64px; border-radius: 50%;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  display: flex; align-items: center; justify-content: center;
  font-size: 24px; font-weight: 700; color: white; flex-shrink: 0;
  box-shadow: 0 0 0 3px rgba(59,130,246,0.25);
`

const GoogleInfo = styled.div`flex: 1;`

const GoogleName = styled.div`
  font-size: 20px; font-weight: 700; color: rgba(255,255,255,0.92); margin-bottom: 4px;
`

const GoogleEmail = styled.div`
  display: flex; align-items: center; gap: 6px;
  font-size: 14px; color: rgba(255,255,255,0.65);
`

const GoogleBadge = styled.div`
  display: flex; align-items: center; gap: 6px;
  padding: 5px 12px; border-radius: 20px;
  background: rgba(59,130,246,0.1); border: 1px solid rgba(59,130,246,0.2);
  font-size: 12px; color: #60A5FA; font-weight: 500; white-space: nowrap;
`

/* ─── Form Card ─── */
const FormCard = styled(motion.div)`
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 20px; padding: 28px;
`

const FormHeader = styled.div`
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px;
`

const FormTitleBlock = styled.div``
const FormTitle = styled.div`font-size: 16px; font-weight: 600; color: #F1F5F9;`
const FormSubtitle = styled.div`font-size: 13px; color: rgba(255,255,255,0.55); margin-top: 2px;`

const EditBtn = styled(motion.button)`
  display: flex; align-items: center; gap: 6px;
  padding: 7px 16px; border-radius: 8px;
  background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
  color: rgba(255,255,255,0.5); font-size: 13px; cursor: pointer; transition: all 0.2s;
  &:hover { background: rgba(59,130,246,0.1); border-color: rgba(59,130,246,0.25); color: #60A5FA; }
`

const Grid = styled.div`
  display: grid; grid-template-columns: 1fr 1fr; gap: 18px;
  @media (max-width: 600px) { grid-template-columns: 1fr; }
`

const FullWidth = styled.div`grid-column: 1 / -1;`

/* ─── Fields ─── */
const FieldWrapper = styled.div``

const Label = styled.label`
  display: flex; align-items: center; gap: 7px;
  font-size: 12.5px; font-weight: 700; color: rgba(255,255,255,0.75);
  text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 8px;
`

const Input = styled.input<{ $disabled?: boolean }>`
  width: 100%; padding: 13px 16px; border-radius: 12px;
  background: ${p => p.$disabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)'};
  border: 1.5px solid ${p => p.$disabled ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.25)'};
  color: ${p => p.$disabled ? 'rgba(255,255,255,0.6)' : '#F1F5F9'};
  font-size: 15px; outline: none; transition: all 0.2s; font-family: inherit;
  cursor: ${p => p.$disabled ? 'not-allowed' : 'text'};
  &:focus { border-color: rgba(59,130,246,0.8); background: rgba(59,130,246,0.1); box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
  &::placeholder { color: rgba(255,255,255,0.4); }
`

const TextArea = styled.textarea<{ $disabled?: boolean }>`
  width: 100%; padding: 13px 16px; border-radius: 12px;
  background: ${p => p.$disabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)'};
  border: 1.5px solid ${p => p.$disabled ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.25)'};
  color: ${p => p.$disabled ? 'rgba(255,255,255,0.6)' : '#F1F5F9'};
  font-size: 15px; outline: none; resize: vertical; min-height: 96px;
  font-family: inherit; transition: all 0.2s; cursor: ${p => p.$disabled ? 'not-allowed' : 'text'};
  &:focus { border-color: rgba(59,130,246,0.8); background: rgba(59,130,246,0.1); box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
  &::placeholder { color: rgba(255,255,255,0.4); }
`

const Select = styled.select<{ $disabled?: boolean }>`
  width: 100%; padding: 13px 16px; border-radius: 12px;
  background: ${p => p.$disabled ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)'};
  border: 1.5px solid ${p => p.$disabled ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.25)'};
  color: ${p => p.$disabled ? 'rgba(255,255,255,0.6)' : '#F1F5F9'};
  font-size: 15px; outline: none; appearance: none;
  cursor: ${p => p.$disabled ? 'not-allowed' : 'pointer'}; font-family: inherit; transition: all 0.2s;
  option { background: #0F172A; color: #F1F5F9; }
  &:focus { border-color: rgba(59,130,246,0.8); background: rgba(59,130,246,0.1); box-shadow: 0 0 0 3px rgba(59,130,246,0.15); }
`

/* ─── Risk Appetite ─── */
const RiskRow = styled.div`display: flex; gap: 10px;`

const RiskBtn = styled(motion.button)<{ $active: boolean; $color: string; $disabled?: boolean }>`
  flex: 1; padding: 10px; border-radius: 10px;
  border: 1px solid ${p => p.$active ? p.$color + '50' : 'rgba(255,255,255,0.08)'};
  background: ${p => p.$active ? p.$color + '18' : 'rgba(255,255,255,0.03)'};
  color: ${p => p.$active ? p.$color : 'rgba(255,255,255,0.3)'};
  font-size: 13px; font-weight: ${p => p.$active ? '600' : '400'};
  cursor: ${p => p.$disabled ? 'not-allowed' : 'pointer'}; transition: all 0.2s;
`

/* ─── Save row ─── */
const SaveRow = styled.div`
  display: flex; align-items: center; justify-content: flex-end; gap: 12px;
  margin-top: 24px; padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.06);
`

const SaveBtn = styled(motion.button)<{ $loading?: boolean }>`
  display: flex; align-items: center; gap: 8px;
  padding: 11px 28px; border-radius: 12px;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  border: none; color: white; font-size: 14px; font-weight: 600;
  cursor: ${p => p.$loading ? 'not-allowed' : 'pointer'};
  opacity: ${p => p.$loading ? 0.7 : 1};
  box-shadow: 0 4px 20px rgba(59,130,246,0.35);
`

const SpinIcon = styled(Loader2)`animation: ${spin} 0.8s linear infinite;`

const SuccessBadge = styled(motion.div)`
  display: flex; align-items: center; gap: 7px;
  padding: 8px 16px; border-radius: 10px;
  background: rgba(52,211,153,0.1); border: 1px solid rgba(52,211,153,0.25);
  color: #34D399; font-size: 13px; font-weight: 500;
`

const ErrorBanner = styled(motion.div)`
  display: flex; align-items: center; gap: 8px;
  padding: 12px 16px; border-radius: 12px; margin-bottom: 20px;
  background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.2);
  color: #FCA5A5; font-size: 13px;
`

/* ─── Skeleton ─── */
const SkeletonBar = styled.div<{ w?: string; h?: string }>`
  width: ${p => p.w || '100%'}; height: ${p => p.h || '44px'};
  border-radius: 12px;
  background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
  background-size: 400px 100%;
  animation: ${shimmer} 1.4s ease-in-out infinite;
`

/* ─── Updated At ─── */
const UpdatedAt = styled.div`
  display: flex; align-items: center; gap: 6px;
  font-size: 12px; color: rgba(255,255,255,0.25); margin-right: auto;
`

const RISK_OPTIONS = [
  { label: '🛡️ Low', value: 'Low' as const, color: '#34D399' },
  { label: '⚖️ Medium', value: 'Medium' as const, color: '#FBBF24' },
  { label: '🚀 High', value: 'High' as const, color: '#F87171' },
]

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD']

export default function ProfilePage() {
  const dispatch = useDispatch<AppDispatch>()
  const { name, email } = useSelector((state: RootState) => state.auth)
  const { details, saved, loading, saving, error } = useSelector((state: RootState) => state.profile)

  const [editing, setEditing] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [form, setForm] = useState<ProfileDetails>(defaultDetails)

  const initials = name
    ? name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  // Load profile from backend on mount
  useEffect(() => {
    dispatch(fetchProfile())
  }, [dispatch])

  // Sync form when profile loads
  useEffect(() => {
    if (saved) {
      setForm(details)
      setEditing(false)
    } else if (!loading) {
      setEditing(true)
    }
  }, [saved, loading, details])

  const set = (field: keyof ProfileDetails) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handleSave = async () => {
    const result = await dispatch(saveProfileToApi(form))
    if (saveProfileToApi.fulfilled.match(result)) {
      setEditing(false)
      setShowSuccess(true)
      setTimeout(() => setShowSuccess(false), 3000)
    }
  }

  return (
    <Page>
      <PageHeader>
        <TitleRow>
          <IconBox><User size={22} color="white" /></IconBox>
          <PageTitle>My Profile</PageTitle>
        </TitleRow>
        <PageSubtitle>Your personal details help the AI give you better financial advice</PageSubtitle>
      </PageHeader>

      {/* Google account card */}
      <GoogleCard initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <BigAvatar>{initials}</BigAvatar>
        <GoogleInfo>
          <GoogleName>{name || 'User'}</GoogleName>
          <GoogleEmail><Mail size={13} />{email}</GoogleEmail>
        </GoogleInfo>
        <GoogleBadge><Shield size={12} /> Google Account</GoogleBadge>
      </GoogleCard>

      {/* Profile form */}
      <FormCard initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
        <FormHeader>
          <FormTitleBlock>
            <FormTitle>Financial Profile</FormTitle>
            <FormSubtitle>Stored securely in our database</FormSubtitle>
          </FormTitleBlock>
          {saved && !editing && (
            <EditBtn onClick={() => setEditing(true)} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Edit3 size={13} /> Edit
            </EditBtn>
          )}
        </FormHeader>

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <ErrorBanner initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <AlertCircle size={15} /> {error}
            </ErrorBanner>
          )}
        </AnimatePresence>

        {/* Skeleton while loading */}
        {loading ? (
          <Grid>
            <FieldWrapper><SkeletonBar h="18px" w="60px" /><div style={{ height: 8 }} /><SkeletonBar /></FieldWrapper>
            <FieldWrapper><SkeletonBar h="18px" w="80px" /><div style={{ height: 8 }} /><SkeletonBar /></FieldWrapper>
            <FieldWrapper><SkeletonBar h="18px" w="100px" /><div style={{ height: 8 }} /><SkeletonBar /></FieldWrapper>
            <FieldWrapper><SkeletonBar h="18px" w="60px" /><div style={{ height: 8 }} /><SkeletonBar /></FieldWrapper>
            <FullWidth><SkeletonBar h="18px" w="100px" /><div style={{ height: 8 }} /><SkeletonBar h="90px" /></FullWidth>
            <FullWidth><SkeletonBar h="18px" w="90px" /><div style={{ height: 8 }} /><SkeletonBar h="44px" /></FullWidth>
          </Grid>
        ) : (
          <Grid>
            <FieldWrapper>
              <Label><User size={12} /> Age</Label>
              <Input type="number" placeholder="e.g. 28" value={form.age} onChange={set('age')}
                disabled={!editing} $disabled={!editing} min={16} max={100} />
            </FieldWrapper>

            <FieldWrapper>
              <Label><Briefcase size={12} /> Occupation</Label>
              <Input type="text" placeholder="e.g. Software Engineer" value={form.occupation}
                onChange={set('occupation')} disabled={!editing} $disabled={!editing} />
            </FieldWrapper>

            <FieldWrapper>
              <Label><DollarSign size={12} /> Monthly Income</Label>
              <Input type="number" placeholder="e.g. 80000" value={form.monthlyIncome}
                onChange={set('monthlyIncome')} disabled={!editing} $disabled={!editing} min={0} />
            </FieldWrapper>

            <FieldWrapper>
              <Label><TrendingUp size={12} /> Currency</Label>
              <Select value={form.currency} onChange={set('currency')} disabled={!editing} $disabled={!editing}>
                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
            </FieldWrapper>

            <FullWidth>
              <FieldWrapper>
                <Label><Target size={12} /> Financial Goals</Label>
                <TextArea
                  placeholder="e.g. Save for a house, build an emergency fund, invest in mutual funds..."
                  value={form.financialGoals} onChange={set('financialGoals')}
                  disabled={!editing} $disabled={!editing} />
              </FieldWrapper>
            </FullWidth>

            <FullWidth>
              <FieldWrapper>
                <Label><TrendingUp size={12} /> Risk Appetite</Label>
                <RiskRow>
                  {RISK_OPTIONS.map(opt => (
                    <RiskBtn key={opt.value} $active={form.riskAppetite === opt.value}
                      $color={opt.color} $disabled={!editing}
                      onClick={() => editing && setForm(prev => ({ ...prev, riskAppetite: opt.value }))}
                      whileHover={editing ? { scale: 1.03 } : {}} whileTap={editing ? { scale: 0.97 } : {}}>
                      {opt.label}
                    </RiskBtn>
                  ))}
                </RiskRow>
              </FieldWrapper>
            </FullWidth>
          </Grid>
        )}

        {editing && !loading && (
          <SaveRow>
            <AnimatePresence>
              {showSuccess && (
                <SuccessBadge initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                  <CheckCircle size={14} /> Saved to database!
                </SuccessBadge>
              )}
            </AnimatePresence>

            {details.updatedAt && (
              <UpdatedAt>
                <Clock size={12} />
                Last updated: {new Date(details.updatedAt).toLocaleDateString()}
              </UpdatedAt>
            )}

            <SaveBtn onClick={handleSave} $loading={saving}
              whileHover={saving ? {} : { scale: 1.03 }} whileTap={saving ? {} : { scale: 0.97 }}>
              {saving ? <><SpinIcon size={15} /> Saving...</> : <><Save size={15} /> Save Profile</>}
            </SaveBtn>
          </SaveRow>
        )}
      </FormCard>
    </Page>
  )
}
