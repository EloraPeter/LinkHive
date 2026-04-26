import { Resend } from 'resend'

// Initialize Resend only if API key exists
const resend = process.env.RESEND_API_KEY 
  ? new Resend(process.env.RESEND_API_KEY)
  : null

const FROM_EMAIL = process.env.RESEND_FROM || 'onboarding@resend.dev'

// Helper to check if email is enabled
const isEmailEnabled = () => {
  return !!(process.env.RESEND_API_KEY && process.env.NODE_ENV === 'production')
}

export async function sendWelcomeEmail(email: string, name: string) {
  // Development mode - just log
  if (process.env.NODE_ENV === 'development') {
    console.log(`📧 [DEV] Welcome email would be sent to: ${email}`)
    console.log(`   Name: ${name}`)
    console.log(`   To enable real emails, add RESEND_API_KEY to .env.local`)
    return { success: true, dev: true }
  }

  // Production but no API key
  if (!resend) {
    console.error('❌ Resend not configured. Set RESEND_API_KEY')
    return { success: false, error: 'Resend not configured' }
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: 'Welcome to LinkHive! 🚀',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 20px 0; }
            .logo { font-size: 24px; font-weight: bold; background: linear-gradient(135deg, #8B5CF6, #EC4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
            .content { background: #f9fafb; border-radius: 12px; padding: 30px; }
            .button { display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #8B5CF6, #EC4899); color: white; text-decoration: none; border-radius: 8px; margin: 20px 0; }
            .feature { margin: 15px 0; padding: 10px; background: white; border-radius: 8px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">✨ LinkHive</div>
            </div>
            <div class="content">
              <h2>Welcome to LinkHive, ${name || 'Creator'}! 🎉</h2>
              <p>We're excited to have you on board. You've just joined thousands of creators, students, and businesses who are making their links smarter and more beautiful.</p>
              
              <div style="text-align: center;">
                <a href="${process.env.NEXT_PUBLIC_BASE_URL}/dashboard" class="button">Go to Dashboard →</a>
              </div>
              
              <h3>Here's what you can do with LinkHive:</h3>
              
              <div class="feature">
                <strong>🔗 Create Short Links</strong>
                <p style="margin: 5px 0 0; font-size: 14px;">Make long URLs short, memorable, and trackable.</p>
              </div>
              
              <div class="feature">
                <strong>📊 Track Analytics</strong>
                <p style="margin: 5px 0 0; font-size: 14px;">See who clicks your links, from where, and on what devices.</p>
              </div>
              
              <div class="feature">
                <strong>🎨 Bio Pages</strong>
                <p style="margin: 5px 0 0; font-size: 14px;">Create beautiful pages to showcase all your important links.</p>
              </div>
              
              <div class="feature">
                <strong>📱 QR Codes</strong>
                <p style="margin: 5px 0 0; font-size: 14px;">Generate QR codes for your links instantly.</p>
              </div>
              
              <p style="margin-top: 20px;">
                <strong>Quick Tips:</strong><br>
                • Use custom slugs to make links memorable<br>
                • Check your analytics to see what's working<br>
                • Create a bio page to share all your links in one place
              </p>
              
              <p>Have questions? Reply to this email - we'd love to help!</p>
              
              <p>Happy linking!<br>
              <strong>The LinkHive Team</strong></p>
            </div>
          </div>
        </body>
        </html>
      `,
    })

    if (error) {
      console.error('Resend error:', error)
      return { success: false, error }
    }

    console.log(`✅ Welcome email sent to ${email}`)
    return { success: true, data }
  } catch (error) {
    console.error('Email send error:', error)
    return { success: false, error }
  }
}

export async function sendClickAlert(email: string, slug: string, clicks: number, threshold: number, originalUrl: string) {
  // Development mode - just log
  if (process.env.NODE_ENV === 'development') {
    console.log(`📧 [DEV] Click alert would be sent to: ${email}`)
    console.log(`   Link: /l/${slug} reached ${clicks} clicks!`)
    console.log(`   Threshold: ${threshold}`)
    return { success: true, dev: true }
  }

  // Production but no API key
  if (!resend) {
    console.error('❌ Resend not configured. Set RESEND_API_KEY')
    return { success: false, error: 'Resend not configured' }
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: `🎉 Your link reached ${clicks} clicks! - LinkHive Alert`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Arial', sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .stats { background: linear-gradient(135deg, #8B5CF6, #EC4899); color: white; padding: 20px; border-radius: 12px; text-align: center; margin: 20px 0; }
            .stat-number { font-size: 48px; font-weight: bold; margin: 10px 0; }
            .button { display: inline-block; padding: 12px 24px; background: linear-gradient(135deg, #8B5CF6, #EC4899); color: white; text-decoration: none; border-radius: 8px; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>🎯 Click Milestone Reached!</h2>
            <p>Your link is getting attention! 🚀</p>
            
            <div class="stats">
              <div>Your link has reached</div>
              <div class="stat-number">${clicks.toLocaleString()}</div>
              <div>clicks!</div>
            </div>
            
            <div style="margin: 20px 0;">
              <p><strong>Link Details:</strong></p>
              <code style="background: #f3f4f6; padding: 8px; border-radius: 6px; display: block; word-break: break-all;">
                ${process.env.NEXT_PUBLIC_BASE_URL}/l/${slug}
              </code>
            </div>
            
            <div style="text-align: center;">
              <a href="${process.env.NEXT_PUBLIC_BASE_URL}/analytics/${slug}" class="button">
                View Detailed Analytics →
              </a>
            </div>
            
            <p style="margin-top: 20px; font-size: 14px;">
              Keep sharing your link to reach even more people!
            </p>
          </div>
        </body>
        </html>
      `,
    })

    if (error) {
      console.error('Resend alert error:', error)
      return { success: false, error }
    }

    console.log(`✅ Click alert sent to ${email} for /l/${slug}`)
    return { success: true, data }
  } catch (error) {
    console.error('Alert email error:', error)
    return { success: false, error }
  }
}

// Test function
export async function testEmailConnection() {
  if (!process.env.RESEND_API_KEY) {
    console.log('⚠️ No RESEND_API_KEY found. Emails will be logged only.')
    return false
  }

  console.log('✅ Resend is ready to send emails!')
  return true
}