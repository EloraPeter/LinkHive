import { prisma } from '@/lib/prisma'
import { headers } from 'next/headers'
import { redirect, notFound } from 'next/navigation'  // Add this import

interface PageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: PageProps) {
  const link = await prisma.link.findUnique({
    where: { slug: params.slug }
  })

  return {
    title: link ? `Redirecting...` : 'Link Not Found',
  }
}

export default async function RedirectPage({ params }: PageProps) {
  const { slug } = params

  // Get link with user data for alerts
  const link = await prisma.link.findUnique({
    where: { slug },
    include: { user: true }
  })

  if (!link) {
    notFound()
  }

  // Track analytics
  const headersList = headers()
  const userAgent = headersList.get('user-agent') || ''
  const referrer = headersList.get('referer') || ''

  // Device detection
  let device = 'desktop'
  if (/(mobile|android|iphone|ipad)/i.test(userAgent)) {
    device = 'mobile'
  } else if (/(tablet|ipad)/i.test(userAgent)) {
    device = 'tablet'
  }

  const location = 'Unknown'

  // Store the previous clicks count before updating
  const previousClicks = link.clicks

  // Update click count and create analytics record
  const updatedLink = await prisma.link.update({
    where: { id: link.id },
    data: {
      clicks: { increment: 1 },
      analytics: {
        create: {
          userAgent,
          device,
          location,
          referrer: referrer || null,
        }
      }
    },
    include: { user: true }
  })

  // ✅ Check if we should send click alert (only if alertThreshold exists and user has email)
  if (link.alertThreshold && link.user?.email) {
    const currentClicks = updatedLink.clicks

    // Check if we just crossed the threshold
    const crossedThreshold = previousClicks < link.alertThreshold && currentClicks >= link.alertThreshold

    // Also check for multiple thresholds (every time we cross a multiple)
    const isMultipleThreshold = link.alertThreshold > 0 &&
      Math.floor(previousClicks / link.alertThreshold) < Math.floor(currentClicks / link.alertThreshold)

    const shouldSendAlert = crossedThreshold || isMultipleThreshold

    if (shouldSendAlert) {
      try {
        // Dynamic import to avoid circular dependencies
        const { sendClickAlert } = await import('@/lib/email')
        await sendClickAlert(
          link.user.email,
          slug,
          currentClicks,
          link.alertThreshold,
          link.originalUrl
        )

        // Update last alert sent time
        await prisma.link.update({
          where: { id: link.id },
          data: { lastAlertSent: new Date() }
        })

        console.log(`✅ Alert sent for link ${slug} at ${currentClicks} clicks`)
      } catch (error) {
        console.error('❌ Failed to send click alert:', error)
        // Don't block redirect if email fails
      }
    }
  }

  // After the alert check, add:
  console.log('🔔 Alert Check:', {
    hasThreshold: !!link.alertThreshold,
    threshold: link.alertThreshold,
    previousClicks,
    currentClicks: updatedLink.clicks,
    userEmail: link.user?.email,
    crossedThreshold: previousClicks < (link.alertThreshold || 0) && updatedLink.clicks >= (link.alertThreshold || 0)
  })

  redirect(link.originalUrl)
}