"use client";

import styled from "styled-components";
import { motion } from "framer-motion";
import { User, Code2, Layers, Users, Zap } from "lucide-react";

const Page = styled.div`
  padding: 40px 48px;
  max-width: 780px;
  height: 100%;
  overflow-y: auto;
`;

const PageHeader = styled.div`
  margin-bottom: 36px;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 8px;
`;

const IconBox = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, #f1f5f9, #94a3b8);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const PageSubtitle = styled.p`
  font-size: 15px;
  color: rgba(255, 255, 255, 0.5);
  padding-left: 58px;
`;

const ProfileCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  padding: 32px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  gap: 28px;
`;

const AvatarCircle = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
`;

const ProfileInfo = styled.div`
  min-width: 0;
`;

const AuthorName = styled.h2`
  font-size: 22px;
  font-weight: 700;
  background: linear-gradient(135deg, #60a5fa, #a78bfa);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 6px;
`;

const AuthorRole = styled.div`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.55);
  margin-bottom: 14px;
`;

const BadgeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Badge = styled.span`
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 20px;
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.2);
  color: #93c5fd;
`;

const SectionGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const SectionCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 16px;
  padding: 24px;
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
`;

const SectionIconBox = styled.div`
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(139, 92, 246, 0.15);
  border: 1px solid rgba(139, 92, 246, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

const SectionTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
`;

const SectionText = styled.p`
  font-size: 13.5px;
  color: rgba(255, 255, 255, 0.5);
  line-height: 1.7;
`;

const SummaryCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 24px;
`;

const SummaryText = styled.p`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.55);
  line-height: 1.8;
`;

const MotivationCard = styled(motion.div)`
  background: linear-gradient(
    135deg,
    rgba(59, 130, 246, 0.06),
    rgba(139, 92, 246, 0.06)
  );
  border: 1px solid rgba(139, 92, 246, 0.2);
  border-radius: 16px;
  padding: 24px;
`;

const MotivationHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
`;

const MotivationTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #a78bfa;
`;

const MotivationText = styled.p`
  font-size: 14px;
  color: rgba(167, 139, 250, 0.7);
  line-height: 1.75;
`;

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4 },
  }),
};

export default function AboutPage() {
  return (
    <Page>
      <PageHeader>
        <TitleRow>
          <IconBox>
            <User size={22} color="white" />
          </IconBox>
          <PageTitle>About the Author</PageTitle>
        </TitleRow>
        <PageSubtitle>Meet the engineer behind FinancialAI</PageSubtitle>
      </PageHeader>

      {/* Profile card */}
      <ProfileCard
        custom={0}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <AvatarCircle>RG</AvatarCircle>
        <ProfileInfo>
          <AuthorName>Ravikiran Govindareddy</AuthorName>
          <AuthorRole>
            Tech Lead · Staff-Level Full-Stack Software Engineer
          </AuthorRole>
          <BadgeRow>
            <Badge>Java</Badge>
            <Badge>Spring Boot</Badge>
            <Badge>React</Badge>
            <Badge>Microservices</Badge>
            <Badge>Cloud-Native</Badge>
            <Badge>AI</Badge>
          </BadgeRow>
        </ProfileInfo>
      </ProfileCard>

      {/* Summary */}
      <SummaryCard
        custom={1}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <SummaryText>
          Ravikiran is a Tech Lead / Staff-level Full-Stack Software Engineer
          with 13+ years of experience building scalable, cloud-native
          applications for product-driven organizations. He specializes in
          designing and delivering distributed systems that power high-traffic,
          business-critical platforms, with end-to-end ownership of features and
          systems — from frontend user experiences to backend services, APIs,
          data stores, and cloud infrastructure — with a strong focus on
          performance, reliability, and long-term scalability.
        </SummaryText>
      </SummaryCard>

      {/* Backend / Frontend cards */}
      <SectionGrid>
        <SectionCard
          custom={2}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <SectionHeader>
            <SectionIconBox>
              <Layers size={17} color="#A78BFA" />
            </SectionIconBox>
            <SectionTitle>Backend Expertise</SectionTitle>
          </SectionHeader>
          <SectionText>
            Deep experience with Java, microservices, RESTful APIs, asynchronous
            and event-driven architectures, and core system design principles
            including high availability, fault tolerance, and eventual
            consistency.
          </SectionText>
        </SectionCard>

        <SectionCard
          custom={3}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <SectionHeader>
            <SectionIconBox>
              <Code2 size={17} color="#A78BFA" />
            </SectionIconBox>
            <SectionTitle>Frontend Expertise</SectionTitle>
          </SectionHeader>
          <SectionText>
            Builds modern, maintainable React-based interfaces, working closely
            with backend systems to ensure efficient data flow, performance, and
            a high-quality user experience.
          </SectionText>
        </SectionCard>

        <SectionCard
          custom={4}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <SectionHeader>
            <SectionIconBox>
              <Users size={17} color="#A78BFA" />
            </SectionIconBox>
            <SectionTitle>Leadership</SectionTitle>
          </SectionHeader>
          <SectionText>
            Leads technical design discussions, influences architecture across
            teams, and serves as a technical owner for complex systems. Mentors
            engineers, conducts design and code reviews, and partners with
            product and business stakeholders to turn complex requirements into
            simple, scalable solutions.
          </SectionText>
        </SectionCard>

        <SectionCard
          custom={5}
          variants={cardVariants}
          initial="hidden"
          animate="visible"
        >
          <SectionHeader>
            <SectionIconBox>
              <Zap size={17} color="#A78BFA" />
            </SectionIconBox>
            <SectionTitle>What Drives Him</SectionTitle>
          </SectionHeader>
          <SectionText>
            Motivated by hard engineering problems, strong collaboration, and
            building products that scale reliably as usage and complexity grow.
          </SectionText>
        </SectionCard>
      </SectionGrid>

      {/* Motivation banner */}
      <MotivationCard
        custom={6}
        variants={cardVariants}
        initial="hidden"
        animate="visible"
      >
        <MotivationHeader>
          <Zap size={16} color="#A78BFA" />
          <MotivationTitle>Engineering Philosophy</MotivationTitle>
        </MotivationHeader>
        <MotivationText>
          &ldquo;Motivated by hard engineering problems, strong collaboration,
          and building products that scale reliably as usage and complexity
          grow.&rdquo;
        </MotivationText>
      </MotivationCard>
    </Page>
  );
}
