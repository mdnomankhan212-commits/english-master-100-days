import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'English Master – 100 Days',
  description: 'Saifurs Vocabulary आधारित ১০০ দিনের ভোকেবুলারি লার্নিং অ্যাপ',
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  )
}