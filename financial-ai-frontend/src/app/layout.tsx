/**
 * @author Ravikiran Govindareddy
 */
import type { Metadata } from "next";
import "./globals.css";
import StyledComponentsRegistry from "@/lib/registry";
import StoreProvider from "@/store/StoreProvider";
import ErrorBoundary from "@/components/common/ErrorBoundary";

export const metadata: Metadata = {
  title: "FinancialAI – Your Intelligent Financial Advisor",
  description:
    "AI-powered financial advisor that analyzes your bank statements and gives personalized insights.",
  authors: [{ name: "Ravikiran Govindareddy" }],
  creator: "Ravikiran Govindareddy",
  keywords: [
    "financial advisor",
    "AI finance",
    "bank statement analysis",
    "personal finance",
    "spending insights",
    "budget tracker",
    "Spring AI",
    "Next.js",
  ],
  openGraph: {
    title: "FinancialAI – Your Intelligent Financial Advisor",
    description:
      "AI-powered financial advisor that analyzes your bank statements and gives personalized insights.",
    type: "website",
    siteName: "FinancialAI",
    locale: "en_IN",
  },
  metadataBase: new URL("http://localhost:3000"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <StyledComponentsRegistry>
          <StoreProvider>
            <ErrorBoundary>{children}</ErrorBoundary>
          </StoreProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
