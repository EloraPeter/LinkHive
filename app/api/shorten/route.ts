import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { nanoid } from 'nanoid'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const { url, customSlug, enableAlerts, alertThreshold } = await req.json()
    
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }
    
    let slug = customSlug
    
    if (slug) {
      // Check if custom slug exists
      const existing = await prisma.link.findUnique({
        where: { slug }
      })
      if (existing) {
        return NextResponse.json({ error: 'Custom slug already taken' }, { status: 400 })
      }
    } else {
      // Generate unique slug
      slug = nanoid(8)
      let existing = await prisma.link.findUnique({ where: { slug } })
      while (existing) {
        slug = nanoid(8)
        existing = await prisma.link.findUnique({ where: { slug } })
      }
    }
    
    // Create link with alert settings
    const link = await prisma.link.create({
      data: {
        originalUrl: url,
        slug,
        userId: session?.user?.id || null,
        alertThreshold: enableAlerts ? alertThreshold : null,  // ✅ Add this
      }
    })
    
    return NextResponse.json({ slug: link.slug })
  } catch (error) {
    console.error('Error creating short link:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}