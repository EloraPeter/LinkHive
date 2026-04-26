'use client'

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { ExternalLink, Copy, Trash2, Edit, BarChart3, Check } from 'lucide-react'
import toast from 'react-hot-toast'

interface LinkType {
  id: string
  slug: string
  originalUrl: string
  clicks: number
  createdAt: string
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [links, setLinks] = useState<LinkType[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState<string | null>(null)

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (session?.user?.id) {
      fetchLinks()
    }
  }, [session])

  const fetchLinks = async () => {
    try {
      const res = await fetch('/api/links')
      const data = await res.json()
      setLinks(data)
    } catch (error) {
      toast.error('Failed to load links')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (slug: string) => {
    const url = `${BASE_URL}/l/${slug}`
    await navigator.clipboard.writeText(url)
    setCopied(slug)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(null), 2000)
  }

  const deleteLink = async (id: string, slug: string) => {
    if (!confirm(`Are you sure you want to delete ${BASE_URL}/l/${slug}?`)) return

    try {
      const res = await fetch(`/api/links/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        toast.success('Link deleted successfully')
        fetchLinks() // Refresh list
      } else {
        toast.error('Failed to delete link')
      }
    } catch (error) {
      toast.error('Failed to delete link')
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">My Links</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Welcome back, {session?.user?.name || session?.user?.email}
            </p>
          </div>
          <Link
            href="/create"
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition"
          >
            + Create New Link
          </Link>
        </div>

        {links.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl">
            <p className="text-gray-600 dark:text-gray-400 mb-4">No links yet</p>
            <Link
              href="/create"
              className="text-purple-600 hover:text-purple-700 font-medium"
            >
              Create your first link →
            </Link>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Short Link</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Original URL</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clicks</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {links.map((link) => (
                    <tr key={link.id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
                      <td className="px-6 py-4">
                        <code className="text-purple-600 dark:text-purple-400 text-sm">
                          {BASE_URL}/l/{link.slug}
                        </code>
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={link.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gray-600 dark:text-gray-400 hover:text-purple-600 text-sm flex items-center gap-1"
                        >
                          {link.originalUrl.length > 50 
                            ? link.originalUrl.substring(0, 50) + '...' 
                            : link.originalUrl}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-gray-400" />
                          <span className="font-semibold">{link.clicks}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(link.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => copyToClipboard(link.slug)}
                            className="p-2 text-gray-600 hover:text-purple-600 transition rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                            title="Copy link"
                          >
                            {copied === link.slug ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                          </button>
                          <Link
                            href={`/analytics/${link.slug}`}
                            className="p-2 text-gray-600 hover:text-blue-600 transition rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                            title="View analytics"
                          >
                            <BarChart3 className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/edit/${link.id}`}
                            className="p-2 text-gray-600 hover:text-yellow-600 transition rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                            title="Edit link"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => deleteLink(link.id, link.slug)}
                            className="p-2 text-gray-600 hover:text-red-600 transition rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                            title="Delete link"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}