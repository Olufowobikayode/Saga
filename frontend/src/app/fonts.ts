import { Inter, Cormorant_Garamond } from 'next/font/google'
import type { NextFont } from 'next/font'

export const inter: NextFont = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const cormorant: NextFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  display: 'swap',
  variable: '--font-cormorant',
})