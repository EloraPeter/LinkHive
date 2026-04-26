import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    const { username, name, bio, image, links } = await request.json()

    // Check if username exists
    const existing = await prisma.bioPage.findUnique({
      where: { username }
    })

    if (existing) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 400 })
    }

    // Create bio page with user ID if logged in
    const bioPage = await prisma.bioPage.create({
      data: {
        username,
        name,
        bio,
        image,
        userId: session?.user?.id || null, // ✅ Associate with user
        links: {
          create: links.map((link: any) => ({
            title: link.title,
            url: link.url,
          })),
        },
      },
      include: {
        links: true,
      },
    })

    return NextResponse.json({ username: bioPage.username })
  } catch (error) {
    console.error('Error creating bio page:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}