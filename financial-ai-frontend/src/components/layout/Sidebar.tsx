'use client'

import styled from 'styled-components'
import { motion } from 'framer-motion'
import { usePathname, useRouter } from 'next/navigation'
import { useDispatch, useSelector } from 'react-redux'
import { BrainCircuit, MessageSquare, Upload, LogOut, UserCircle, Info } from 'lucide-react'
import { logout } from '@/store/slices/authSlice'
import { resetChatState } from '@/store/slices/chatSlice'
import { RootState } from '@/store'

const SidebarWrapper = styled.aside`
  width: 260px;
  min-height: 100vh;
  background: rgba(10, 15, 30, 0.95);
  backdrop-filter: blur(10px);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  display: flex;
  flex-direction: column;
  padding: 24px 16px;
  position: sticky;
  top: 0;
  flex-shrink: 0;
`

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px;
  margin-bottom: 32px;
`

const BrandIcon = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`

const BrandName = styled.span`
  font-size: 18px;
  font-weight: 700;
  background: linear-gradient(135deg, #60A5FA, #A78BFA);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`

const UserCard = styled.div`
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 14px;
  padding: 14px;
  margin-bottom: 28px;
  display: flex;
  align-items: center;
  gap: 12px;
`

const Avatar = styled.div`
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3B82F6, #8B5CF6);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 600;
  color: white;
  flex-shrink: 0;
`

const UserInfo = styled.div`
  min-width: 0;
`

const UserName = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const UserEmail = styled.div`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.55);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`

const NavSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
`

const NavItem = styled(motion.button)<{ $active?: boolean; $disabled?: boolean }>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: ${p => p.$active ? 'rgba(59, 130, 246, 0.12)' : 'transparent'};
  border-color: ${p => p.$active ? 'rgba(59, 130, 246, 0.2)' : 'transparent'};
  color: ${p => p.$active ? '#60A5FA' : p.$disabled ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.55)'};
  font-size: 14px;
  font-weight: ${p => p.$active ? '600' : '500'};
  cursor: ${p => p.$disabled ? 'not-allowed' : 'pointer'};
  text-align: left;
  transition: all 0.2s ease;

  &:hover {
    background: ${p => p.$active ? 'rgba(59, 130, 246, 0.12)' : p.$disabled ? 'transparent' : 'rgba(255,255,255,0.05)'};
    color: ${p => p.$disabled ? 'rgba(255,255,255,0.2)' : p.$active ? '#60A5FA' : 'rgba(255,255,255,0.8)'};
  }
`

const NavLabel = styled.span`
  flex: 1;
`

const ComingSoon = styled.span`
  font-size: 10px;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.25);
`

const Divider = styled.div`
  height: 1px;
  background: rgba(255, 255, 255, 0.06);
  margin: 12px 0;
`

const LogoutButton = styled(motion.button)`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: transparent;
  color: rgba(239, 68, 68, 0.9);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(239, 68, 68, 0.08);
    color: #FCA5A5;
    border-color: rgba(239, 68, 68, 0.15);
  }
`

const navItems: { href: string; label: string; icon: typeof MessageSquare; disabled?: boolean }[] = [
  { href: '/chat', label: 'AI Advisor', icon: MessageSquare },
  { href: '/upload', label: 'Upload Statement', icon: Upload },
  { href: '/profile', label: 'My Profile', icon: UserCircle },

  { href: '/about', label: 'About', icon: Info },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const dispatch = useDispatch()
  const { name, email } = useSelector((state: RootState) => state.auth)

  const initials = name
    ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const handleLogout = () => {
    dispatch(resetChatState())
    dispatch(logout())
    router.replace('/')
  }

  return (
    <SidebarWrapper>
      <Brand>
        <BrandIcon>
          <BrainCircuit size={20} color="white" />
        </BrandIcon>
        <BrandName>FinancialAI</BrandName>
      </Brand>

      <UserCard>
        <Avatar>{initials}</Avatar>
        <UserInfo>
          <UserName>{name || 'User'}</UserName>
          <UserEmail>{email || ''}</UserEmail>
        </UserInfo>
      </UserCard>

      <NavSection>
        {navItems.map(({ href, label, icon: Icon, disabled }) => (
          <NavItem
            key={href}
            $active={pathname === href}
            $disabled={disabled}
            onClick={() => !disabled && router.push(href)}
            whileHover={!disabled ? { x: 3 } : {}}
            whileTap={!disabled ? { scale: 0.98 } : {}}
          >
            <Icon size={17} />
            <NavLabel>{label}</NavLabel>
            {disabled && <ComingSoon>Soon</ComingSoon>}
          </NavItem>
        ))}
      </NavSection>

      <Divider />

      <LogoutButton onClick={handleLogout} whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
        <LogOut size={17} />
        Sign Out
      </LogoutButton>
    </SidebarWrapper>
  )
}
