import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const link = await prisma.link.findUnique({
    where: { slug: params.slug },
    include: { analytics: true }
  })

  if (!link || link.userId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Create CSV
  const headers = ['Timestamp', 'Device', 'User Agent', 'Referrer']
  const rows = link.analytics.map(a => [
    a.timestamp.toISOString(),
    a.device || 'unknown',
    a.userAgent || 'unknown',
    a.referrer || 'direct'
  ])

  const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`
  const csv = [headers, ...rows].map(row => row.map(escapeCsv).join(',')).join('\n')
  
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="analytics-${params.slug}.csv"`
    }
  })
}
