import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'

// GET a single bio page
export async function GET(
  request: Request,
  { params }: { params: { username: string } }
) {
  try {
    const bioPage = await prisma.bioPage.findUnique({
      where: { username: params.username },
      include: { links: true }
    })

    if (!bioPage) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json(bioPage)
  } catch (error) {
    console.error('Fetch bio error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

// UPDATE a bio page
export async function PUT(
  request: Request,
  { params }: { params: { username: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    const { name, bio, image, links } = await request.json()

    // Check if user owns this bio page
    const existingBio = await prisma.bioPage.findUnique({
      where: { username: params.username }
    })

    if (!existingBio) {
      return NextResponse.json({ error: 'Bio page not found' }, { status: 404 })
    }

    if (existingBio.userId !== session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Update the bio page
    const updatedBio = await prisma.bioPage.update({
      where: { username: params.username },
      data: {
        name,
        bio,
        image,
        links: {
          deleteMany: {}, // Remove old links
          create: links.map((link: any) => ({
            title: link.title,
            url: link.url,
          })),
        }
      },
      include: { links: true }
    })

    return NextResponse.json(updatedBio)
  } catch (error) {
    console.error('Update bio error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}

// DELETE a bio page
export async function DELETE(
  request: Request,
  { params }: { params: { username: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    const existingBio = await prisma.bioPage.findUnique({
      where: { username: params.username }
    })

    if (!existingBio) {
      return NextResponse.json({ error: 'Bio page not found' }, { status: 404 })
    }

    if (existingBio.userId !== session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.bioPage.delete({
      where: { username: params.username }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete bio error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}