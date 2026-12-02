'use client'

import { GoogleAnalytics as NextGoogleAnalytics } from '@next/third-parties/google'

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ''

export default function GoogleAnalytics() {
  // Only render in production and if we have a valid measurement ID
  if (
    process.env.NODE_ENV !== 'production' ||
    !GA_MEASUREMENT_ID ||
    GA_MEASUREMENT_ID === 'G-XXXXXXXXXX'
  ) {
    return null
  }

  return <NextGoogleAnalytics gaId={GA_MEASUREMENT_ID} />
}
