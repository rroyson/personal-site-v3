import type { Metadata, Viewport } from 'next'
import { Mona_Sans } from 'next/font/google'
import './globals.css'

const monaSans = Mona_Sans({ variable: '--font-mona-sans', subsets: ['latin'], axes: ['wdth'] })

const TITLE = 'Rob Royson, Software Developer'
const DESCRIPTION =
  'Software developer in Charleston, SC. Ten years across startups and enterprise: agentic AI systems, web and iOS apps, backend services, and CI/CD.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: TITLE }],
  },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: '#0b0f2b',
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='en' className={monaSans.variable}>
      <body className='font-sans text-[17px] leading-relaxed antialiased'>
        <a href='#main' className='skip'>
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}
