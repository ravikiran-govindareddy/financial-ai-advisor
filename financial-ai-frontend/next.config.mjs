/** @type {import('next').NextConfig} */

// Derive the API origin from the build-time env var so the CSP
// connect-src allows axios/fetch calls to the backend in every environment.
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/financialai'
const apiOrigin = (() => {
  try { return new URL(apiUrl).origin } catch { return apiUrl }
})()

const nextConfig = {
  basePath: '/financialai',
  output: 'standalone',
  compiler: {
    styledComponents: true,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',           value: 'DENY' },
          { key: 'X-Content-Type-Options',     value: 'nosniff' },
          { key: 'X-XSS-Protection',           value: '1; mode=block' },
          { key: 'Referrer-Policy',            value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',         value: 'camera=(), microphone=(), geolocation=()' },
          // Allow Google OAuth popup to postMessage back to the opener
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' https://accounts.google.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              // apiOrigin is injected at build time so API calls are allowed by CSP
              `connect-src 'self' ${apiOrigin} http://localhost:8080 https://accounts.google.com https://oauth2.googleapis.com`,
              "frame-src https://accounts.google.com",
              "font-src 'self'",
            ].join('; '),
          },
        ],
      },
    ]
  },
}

export default nextConfig
