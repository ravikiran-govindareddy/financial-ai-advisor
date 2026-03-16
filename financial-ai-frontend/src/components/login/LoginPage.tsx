"use client";

import styled, { keyframes } from "styled-components";
import { motion } from "framer-motion";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";
import { BrainCircuit, Zap, ShieldCheck, BarChart3 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { useState } from "react";
import api from "@/lib/axiosInstance";
import { setCredentials } from "@/store/slices/authSlice";
import { AuthResponse } from "@/types";

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px) scale(1); }
  50% { transform: translateY(-40px) scale(1.08); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 0.12; }
  50% { opacity: 0.2; }
`;

const Page = styled.div`
  min-height: 100vh;
  background: #030712;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 24px;
`;

const Orb = styled.div<{
  size: number;
  color: string;
  top?: string;
  left?: string;
  right?: string;
  bottom?: string;
  delay?: number;
  duration?: number;
}>`
  position: absolute;
  width: ${(p) => p.size}px;
  height: ${(p) => p.size}px;
  border-radius: 50%;
  background: radial-gradient(circle, ${(p) => p.color}, transparent 70%);
  filter: blur(60px);
  top: ${(p) => p.top || "auto"};
  left: ${(p) => p.left || "auto"};
  right: ${(p) => p.right || "auto"};
  bottom: ${(p) => p.bottom || "auto"};
  animation:
    ${float} ${(p) => p.duration || 10}s ease-in-out ${(p) => p.delay || 0}s
      infinite,
    ${pulse} ${(p) => (p.duration || 10) * 1.2}s ease-in-out
      ${(p) => p.delay || 0}s infinite;
  pointer-events: none;
  z-index: 0;
`;

const Card = styled(motion.div)`
  position: relative;
  z-index: 10;
  width: 100%;
  max-width: 440px;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 28px;
  padding: 48px 44px;
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.04),
    0 32px 64px rgba(0, 0, 0, 0.6);
`;

const LogoContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 32px;
`;

const IconWrapper = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 18px;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  box-shadow: 0 8px 32px rgba(59, 130, 246, 0.4);
`;

const AppName = styled.h1`
  font-size: 32px;
  font-weight: 700;
  background: linear-gradient(135deg, #60a5fa, #a78bfa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.5px;
  margin-bottom: 8px;
`;

const Tagline = styled.p`
  color: rgba(255, 255, 255, 0.45);
  font-size: 15px;
  text-align: center;
  line-height: 1.5;
`;

const FeatureRow = styled.div`
  display: flex;
  gap: 10px;
  justify-content: center;
  margin: 28px 0;
  flex-wrap: wrap;
`;

const FeaturePill = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);
  white-space: nowrap;
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;

  &::before,
  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: rgba(255, 255, 255, 0.08);
  }

  span {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.3);
    white-space: nowrap;
  }
`;

const GoogleWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 24px;

  > div {
    width: 100% !important;
  }

  iframe {
    width: 100% !important;
  }
`;

const SecurityNote = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: rgba(255, 255, 255, 0.25);
  font-size: 12px;
`;

const ErrorMsg = styled.div`
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #fca5a5;
  font-size: 13px;
  text-align: center;
  margin-bottom: 16px;
`;

const LoadingOverlay = styled(motion.div)`
  position: absolute;
  inset: 0;
  border-radius: 28px;
  background: rgba(3, 7, 18, 0.75);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  z-index: 20;
`;

const Spinner = styled.div`
  width: 44px;
  height: 44px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: #60a5fa;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`;

const LoadingText = styled.p`
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  letter-spacing: 0.3px;
`;

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSuccess = async (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) return;
    setError(null);
    setLoading(true);
    try {
      const res = await api.post<AuthResponse>("/auth/google", {
        idToken: credentialResponse.credential,
      });
      dispatch(setCredentials(res.data));
      router.push("/chat");
    } catch {
      setError("Authentication failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <Page>
      {/* Animated background orbs */}
      <Orb
        size={500}
        color="rgba(59,130,246,0.6)"
        top="-10%"
        left="-10%"
        delay={0}
        duration={10}
      />
      <Orb
        size={600}
        color="rgba(139,92,246,0.5)"
        bottom="-15%"
        right="-10%"
        delay={2}
        duration={12}
      />
      <Orb
        size={350}
        color="rgba(16,185,129,0.4)"
        top="20%"
        right="5%"
        delay={4}
        duration={9}
      />
      <Orb
        size={400}
        color="rgba(59,130,246,0.3)"
        bottom="20%"
        left="5%"
        delay={1}
        duration={14}
      />

      <Card
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{ position: "relative" }}
      >
        {loading && (
          <LoadingOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <Spinner />
            <LoadingText>Signing you in…</LoadingText>
          </LoadingOverlay>
        )}

        <LogoContainer>
          <IconWrapper>
            <BrainCircuit size={32} color="white" />
          </IconWrapper>
          <AppName>FinancialAI</AppName>
          <Tagline>
            Your intelligent financial companion.
            <br />
            Powered by AI, secured by Google.
          </Tagline>
        </LogoContainer>

        <FeatureRow>
          <FeaturePill>
            <Zap size={13} color="#60A5FA" /> AI-Powered
          </FeaturePill>
          <FeaturePill>
            <ShieldCheck size={13} color="#34D399" /> Bank-Safe
          </FeaturePill>
          <FeaturePill>
            <BarChart3 size={13} color="#A78BFA" /> Smart Insights
          </FeaturePill>
        </FeatureRow>

        <Divider>
          <span>Sign in to continue</span>
        </Divider>

        {error && <ErrorMsg>{error}</ErrorMsg>}

        <GoogleWrapper>
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => setError("Google sign-in failed. Please try again.")}
            text="continue_with"
            shape="rectangular"
            theme="filled_black"
            size="large"
            width="360"
          />
        </GoogleWrapper>

        <SecurityNote>
          <ShieldCheck size={12} />
          Secured by Google OAuth 2.0. We never store your password.
        </SecurityNote>
      </Card>
    </Page>
  );
}
