// app/api/bio/click/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const { linkId } = await req.json()
    
    await prisma.bioLink.update({
      where: { id: linkId },
      data: { clicks: { increment: 1 } }
    })
    
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to track click' }, { status: 500 })
  }
}