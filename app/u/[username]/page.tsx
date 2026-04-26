import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import BioClient from './ui/BioClient'

async function getPage(username: string) {
  return prisma.bioPage.findUnique({
    where: { username },
    include: { links: true }
  })
}

export async function generateMetadata(
  { params }: { params: { username: string } }
): Promise<Metadata> {
  const page = await getPage(params.username)

  if (!page) {
    return {
      title: 'Page Not Found | LinkHive',
    }
  }

  return {
    title: `${page.name} | LinkHive`,
    description: page.bio || `Links for ${page.name}`,
  }
}

export default async function Page({ params }: { params: { username: string } }) {
  const page = await getPage(params.username)

  if (!page) notFound()

  return <BioClient page={page} />
}