import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'JobHunter Pro — AI-Powered Job Assistant',
  description: 'Smart job hunting assistant for Naman Rawal',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body style={{ fontFamily: "'Space Grotesk', sans-serif", background: '#0a0a0f', margin: 0 }}>
        {children}
      </body>
    </html>
  )
}
