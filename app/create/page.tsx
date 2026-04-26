'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Copy, Check, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import QRCode from 'qrcode'

export default function CreatePage() {
  const [url, setUrl] = useState('')
  const [customSlug, setCustomSlug] = useState('')
  const [shortUrl, setShortUrl] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [enableAlerts, setEnableAlerts] = useState(false)
  const [alertThreshold, setAlertThreshold] = useState(100)
  const router = useRouter()

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url) return

    setLoading(true)
    try {
      const res = await fetch('/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, customSlug: customSlug || undefined, enableAlerts, alertThreshold }),
      })
      const data = await res.json()
      if (data.slug) {
        const short = `${BASE_URL}/l/${data.slug}`
        setShortUrl(short)

        // Generate QR code
        const qr = await QRCode.toDataURL(short)
        setQrCode(qr)

        toast.success('Link created successfully!')
      } else if (data.error) {
        toast.error(data.error)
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

  const downloadQR = () => {
    const link = document.createElement('a')
    link.download = 'qrcode.png'
    link.href = qrCode
    link.click()
  }

  return (
    <main className="pt-24 pb-20 px-4 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-4 text-center">Create Short Link</h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
          Make your long URLs short, memorable, and trackable
        </p>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 md:p-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Long URL *</label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/very/long/url"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Custom Slug (Optional)</label>
              <div className="flex items-center gap-2">
                <div className="text-gray-500 dark:text-gray-400 text-sm bg-gray-100 dark:bg-gray-800 px-3 py-3 rounded-l-lg">
                  yoursite.com/l/
                </div>
                <input
                  type="text"
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                  placeholder="my-custom-link"
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-l-none"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Your full link will be: {BASE_URL}/l/{customSlug || 'your-custom-slug'}
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Short Link'}
            </button>
          </div>

          {/* Click Alerts Section */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <label className="block text-sm font-medium mb-2">
              Click Alerts
            </label>
            <div className="space-y-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={enableAlerts}
                  onChange={(e) => setEnableAlerts(e.target.checked)}
                  className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                />
                <span className="text-sm">Send me email alerts when clicks reach</span>
              </label>

              {enableAlerts && (
                <div className="flex items-center gap-3 pl-6">
                  <input
                    type="number"
                    value={alertThreshold}
                    onChange={(e) => setAlertThreshold(parseInt(e.target.value) || 100)}
                    min={10}
                    step={10}
                    className="w-28 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-500">clicks</span>
                </div>
              )}

              <p className="text-xs text-gray-500 mt-1">
                You'll receive an email notification when your link reaches this milestone
              </p>
            </div>
          </div>
        </form>

        {shortUrl && (
          <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 animate-slide-up">
            <h2 className="text-xl font-semibold mb-4">Your Short Link is Ready!</h2>
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg mb-6">
              <code className="text-purple-600 dark:text-purple-400 break-all">{shortUrl}</code>
              <button
                onClick={copyToClipboard}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-lg transition ml-2 flex-shrink-0"
              >
                {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>

            {qrCode && (
              <div className="text-center">
                <h3 className="font-medium mb-3">QR Code</h3>
                <img src={qrCode} alt="QR Code" className="w-48 h-48 mx-auto mb-4" />
                <button
                  onClick={downloadQR}
                  className="px-4 py-2 border border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-950 transition inline-flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download QR Code
                </button>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <a
                href={`/analytics/${shortUrl.split('/').pop()}`}
                className="text-purple-600 hover:text-purple-700 font-medium"
              >
                View Analytics →
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}