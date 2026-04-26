// components/Hero.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Copy, Check } from 'lucide-react'
import toast from 'react-hot-toast'

export function Hero() {
  const [url, setUrl] = useState('')
  const [shortUrl, setShortUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const router = useRouter()


  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url) return

    setLoading(true)
    try {
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (data.slug) {
const short = `${BASE_URL}/l/${data.slug}`
        setShortUrl(short)
        toast.success('Link created!')
      }
    } catch (error) {
      toast.error('Failed to create link')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(shortUrl)
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <section className="pt-32 pb-20 px-4">
      <div className="max-w-5xl mx-auto text-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-purple-600 via-pink-600 to-purple-600 bg-clip-text text-transparent animate-fade-in">
          Short Links, Beautiful Bio Pages
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-12 max-w-2xl mx-auto">
          Create short, memorable links and stunning bio pages. Perfect for creators, students, and businesses in Africa.
        </p>

        <div className="max-w-2xl mx-auto mb-8">
          <form onSubmit={handleShorten} className="flex gap-3">
            <input
              type="url"
              placeholder="Paste your long URL here..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1 px-6 py-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Shorten'}
            </button>
          </form>

          {shortUrl && (
            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-between animate-slide-up">
              <code className="text-purple-600 dark:text-purple-400">{shortUrl}</code>
              <button
                onClick={copyToClipboard}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition"
              >
                {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-4 justify-center">
          <button
            onClick={() => router.push('/create')}
            className="px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-medium hover:opacity-90 transition"
          >
            Create Custom Link
          </button>
          <button
            onClick={() => router.push('/bio/create')}
            className="px-6 py-3 border-2 border-purple-600 text-purple-600 rounded-lg font-medium hover:bg-purple-50 dark:hover:bg-purple-950 transition"
          >
            Build Bio Page <ArrowRight className="inline w-4 h-4 ml-1" />
          </button>
        </div>
      </div>
    </section>
  )
}