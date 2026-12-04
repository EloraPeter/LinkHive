'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Plus, Trash2, Copy, Check, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import QRCode from 'qrcode'

interface BioLink {
  title: string
  url: string
}

export default function CreateBioPage() {
  const { status } = useSession()
  const [username, setUsername] = useState('')
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [image, setImage] = useState('')
  const [links, setLinks] = useState<BioLink[]>([{ title: '', url: '' }])
  const [bioUrl, setBioUrl] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [uploading, setUploading] = useState(false)


  const router = useRouter()

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000')

  if (status === 'loading') {
    return <main className="min-h-screen pt-24 px-4 text-center">Checking your account…</main>
  }

  if (status === 'unauthenticated') {
    return (
      <main className="min-h-screen flex items-center justify-center px-4 pt-24 pb-20">
        <section className="max-w-md rounded-2xl bg-white p-8 text-center shadow-sm dark:bg-gray-800">
          <h1 className="text-2xl font-bold mb-3">Sign in to create your page</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Your account keeps this bio page connected to you so you can edit it later.</p>
          <div className="flex justify-center gap-3">
            <Link href="/login" className="rounded-lg bg-purple-600 px-5 py-3 font-semibold text-white">Sign in</Link>
            <Link href="/register" className="rounded-lg border border-purple-300 px-5 py-3 font-semibold text-purple-700 dark:text-purple-300">Create account</Link>
          </div>
        </section>
      </main>
    )
  }

  const addLink = () => {
    setLinks([...links, { title: '', url: '' }])
  }

  const removeLink = (index: number) => {
    setLinks(links.filter((_, i) => i !== index))
  }

  const updateLink = (index: number, field: keyof BioLink, value: string) => {
    const updated = [...links]
    updated[index][field] = value
    setLinks(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username || !name || links.length === 0) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/bio/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.toLowerCase(),
          name,
          bio,
          image,
          links: links.filter(l => l.title && l.url),
        }),
      })
      const data = await res.json()
      if (data.username) {
        const url = `${BASE_URL}/u/${data.username}`
        setBioUrl(url)

        const qr = await QRCode.toDataURL(url)
        setQrCode(qr)

        toast.success('Bio page created!')
      } else if (data.error) {
        toast.error(data.error)
      }
    } catch (error) {
      toast.error('Failed to create bio page')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(bioUrl)
    setCopied(true)
    toast.success('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadQR = () => {
    const link = document.createElement('a')
    link.download = 'bio-qrcode.png'
    link.href = qrCode
    link.click()
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      setImage(data.url)
      toast.success('Image uploaded!')
    } catch (error) {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <main className="min-h-screen pt-24 pb-20 px-2">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-4 text-center">Create Your Bio Page</h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
          Build a beautiful page to share all your important links
        </p>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 md:p-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Username *</label>
              <div className="flex items-center gap-2">
                {/* ✅ Fixed: Use BASE_URL instead of window.location.origin */}
                <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
                  {BASE_URL}/u/
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="yourname"
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Only lowercase letters, numbers, and hyphens</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Display Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Name"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell the world about yourself..."
                rows={3}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Upload Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
                className="w-full px-4 py-3 rounded-lg border"
              />
              {uploading && <p className="text-xs text-gray-500 mt-1">Uploading...</p>}
              <p className="text-xs text-gray-500 mt-1">Or enter URL below</p>
            </div>

            {/* <div>
              <label className="block text-sm font-medium mb-2">Profile Image URL</label>
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div> */}

            <div>
              <label className="block text-sm font-medium mb-2">Links *</label>
              <div className="space-y-4">
                {links.map((link, index) => (
                  <div key={index} className="flex gap-3 items-start">
                    <div className="flex-1 space-y-2">
                      <input
                        type="text"
                        placeholder="Title (e.g., Twitter)"
                        value={link.title}
                        onChange={(e) => updateLink(index, 'title', e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                      <input
                        type="url"
                        placeholder="URL"
                        value={link.url}
                        onChange={(e) => updateLink(index, 'url', e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                    {links.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLink(index)}
                        className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg transition"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addLink}
                className="mt-3 text-purple-600 hover:text-purple-700 text-sm font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Link
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Bio Page'}
            </button>
          </div>
        </form>

        {bioUrl && (
          <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 animate-slide-up">
            <h2 className="text-xl font-semibold mb-4">Your Bio Page is Live!</h2>
            <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg mb-6">
              <code className="text-purple-600 dark:text-purple-400 break-all">{bioUrl}</code>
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
                href={bioUrl}
                target="_blank"
                className="text-purple-600 hover:text-purple-700 font-medium"
              >
                View Your Bio Page →
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
