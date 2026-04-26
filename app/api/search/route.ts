import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get('q')

  if (!q || q.length < 2) {
    return NextResponse.json([])
  }

  try {
    const links = await prisma.link.findMany({
      where: {
        OR: [
          { slug: { contains: q, mode: 'insensitive' } },
          { originalUrl: { contains: q, mode: 'insensitive' } }
        ]
      },
      select: {
        slug: true,
        originalUrl: true,
        clicks: true
      },
      take: 10,
      orderBy: {
        clicks: 'desc'
      }
    })

    return NextResponse.json(links)
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json([])
  }
}