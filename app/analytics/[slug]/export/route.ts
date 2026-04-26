import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const link = await prisma.link.findUnique({
    where: { slug: params.slug },
    include: { analytics: true }
  })

  if (!link) {
    return NextResponse.json({ error: 'Link not found' }, { status: 404 })
  }

  // Create CSV
  const headers = ['Timestamp', 'Device', 'User Agent', 'Referrer']
  const rows = link.analytics.map(a => [
    a.timestamp.toISOString(),
    a.device || 'unknown',
    a.userAgent || 'unknown',
    a.referrer || 'direct'
  ])

  const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
  
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="analytics-${params.slug}.csv"`
    }
  })
}