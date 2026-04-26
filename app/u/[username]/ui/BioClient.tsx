'use client'

import { ExternalLink, Share2, QrCode, Edit } from 'lucide-react'
import Link from 'next/link'
import toast from "react-hot-toast"
import { useSession } from "next-auth/react"

export default function BioClient({ page }: any) {
    const { data: session } = useSession()
  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href)
  }

  const trackClick = async (linkId: string) => {
    await fetch('/api/bio/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ linkId }),
    }).catch(() => { })
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-md mx-auto px-4 py-12">

        {/* Profile */}
        <div className="text-center mb-10">
          {page.image ? (
            <img
              src={page.image}
              className="w-28 h-28 rounded-full mx-auto mb-4"
              alt={page.name}
            />
          ) : (
            <div className="w-28 h-28 rounded-full mx-auto mb-4 bg-purple-600 flex items-center justify-center text-white text-2xl">
              {page.name[0]}
            </div>
          )}

          <h1 className="text-3xl font-bold">{page.name}</h1>
          <p className="text-gray-500">@{page.username}</p>

          {/* Actions */}
          <div className="flex gap-2 justify-center mt-5">
            {session?.user?.id === page.userId && (
              <Link
                href={`/bio/edit/${page.username}`}
                className="px-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-purple-400 transition-all flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Edit Page
              </Link>
            )}

            <button
              onClick={() => {
                const url = window.location.href
                navigator.clipboard.writeText(url)
                toast?.success?.('Profile link copied!') || alert('Link copied!')
              }}
              className="px-4 py-2 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-purple-400 transition-all flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share Profile
            </button>

            <Link href={`/qr/${page.username}`} className="btn">
              <QrCode size={16} /> QR
            </Link>
          </div>
        </div>

        {/* Links */}
        <div className="space-y-3">
          {page.links.map((link: any) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              onClick={() => trackClick(link.id)}
              className="block p-4 bg-white dark:bg-gray-800 rounded-xl hover:scale-[1.02] transition"
            >
              <div className="flex justify-between">
                <span>{link.title}</span>
                <ExternalLink size={16} />
              </div>
            </a>
          ))}
        </div>

      </div>
    </main>
  )
}