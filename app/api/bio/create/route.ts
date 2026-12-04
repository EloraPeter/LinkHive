import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

function isWebUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 2048) return false
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)
  const userId = session?.user?.id
  if (!userId) {
    return NextResponse.json({ error: 'Sign in to create a bio page.' }, { status: 401 })
  }

  try {
    const body = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
    }
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : ''
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const bio = typeof body.bio === 'string' ? body.bio.trim() : ''
    const image = body.image === '' || body.image == null ? null : body.image

    if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/.test(username)) {
      return NextResponse.json({ error: 'Choose a username with 3–30 lowercase letters, numbers, or hyphens.' }, { status: 400 })
    }
    if (!name || name.length > 100 || bio.length > 500) {
      return NextResponse.json({ error: 'Enter a display name (up to 100 characters) and a bio under 500 characters.' }, { status: 400 })
    }
    if (image !== null && !isWebUrl(image)) {
      return NextResponse.json({ error: 'Profile image must be an HTTP or HTTPS URL.' }, { status: 400 })
    }
    if (!Array.isArray(body.links) || body.links.length === 0) {
      return NextResponse.json({ error: 'Add at least one profile link.' }, { status: 400 })
    }

    const links: Array<{ title: string; url: string }> = []
    for (const link of body.links) {
      const title = typeof link?.title === 'string' ? link.title.trim() : ''
      const url = link?.url
      if (!title || title.length > 80 || !isWebUrl(url)) {
        return NextResponse.json({ error: 'Each link needs a title and a valid HTTP or HTTPS URL.' }, { status: 400 })
      }
      links.push({ title, url })
    }

    const existing = await prisma.bioPage.findUnique({ where: { username } })
    if (existing) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 409 })
    }

    const bioPage = await prisma.bioPage.create({
      data: {
        username,
        name,
        bio: bio || null,
        image,
        userId,
        links: { create: links },
      },
    })

    return NextResponse.json({ username: bioPage.username }, { status: 201 })
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002') {
      return NextResponse.json({ error: 'Username already taken' }, { status: 409 })
    }
    console.error('Error creating bio page:', error)
    return NextResponse.json({ error: 'Could not create bio page. Please try again.' }, { status: 500 })
  }
}
