import { prisma } from './prisma'
import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY 
  ? new Resend(process.env.RESEND_API_KEY)
  : null

const FROM_EMAIL = process.env.RESEND_FROM || 'onboarding@resend.dev'

export async function sendWeeklyDigest() {
  // Skip in development
  if (process.env.NODE_ENV !== 'production') {
    console.log('📧 Weekly digest skipped (development mode)')
    return
  }

  if (!resend) {
    console.log('⚠️ Resend not configured, skipping weekly digest')
    return
  }

  try {
    const users = await prisma.user.findMany({
      where: {
        links: { some: {} }
      },
      include: {
        links: {
          include: {
            analytics: {
              where: {
                timestamp: {
                  gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                }
              }
            }
          }
        }
      }
    })

    for (const user of users) {
      const totalClicks = user.links.reduce((sum, link) => sum + link.analytics.length, 0)
      if (totalClicks === 0) continue

      await resend.emails.send({
        from: FROM_EMAIL,
        to: user.email,
        subject: '📊 Your Weekly LinkHive Analytics Digest',
        html: `
          <h2>Weekly Analytics Summary</h2>
          <p>Total clicks this week: ${totalClicks}</p>
          <p>Active links: ${user.links.length}</p>
          <a href="${process.env.NEXT_PUBLIC_BASE_URL}/dashboard">View Dashboard →</a>
        `,
      })
      console.log(`✅ Digest sent to ${user.email}`)
    }
  } catch (error) {
    console.error('Weekly digest error:', error)
  }
}