// app/qr/[username]/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import QRCode from 'qrcode'
import { Download, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'

export default function QRPage() {
  const params = useParams()
  const username = params.username as string
  const [qrCode, setQrCode] = useState('')
  const [url, setUrl] = useState('')

  useEffect(() => {
    const fullUrl = `${window.location.origin}/u/${username}`
    setUrl(fullUrl)
    QRCode.toDataURL(fullUrl, { width: 300, margin: 2 }).then(setQrCode)
  }, [username])

  const downloadQR = () => {
    const link = document.createElement('a')
    link.download = `${username}-qrcode.png`
    link.href = qrCode
    link.click()
    toast.success('QR Code downloaded!')
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 py-12 px-4">
      <div className="max-w-md mx-auto">
        <Link href={`/u/${username}`} className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-6 hover:text-purple-600 transition">
          <ArrowLeft className="w-4 h-4" />
          Back to Profile
        </Link>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
          <h1 className="text-2xl font-bold mb-2">QR Code for @{username}</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-8">Scan to visit this bio page instantly</p>
          
          {qrCode && (
            <>
              <img src={qrCode} alt="QR Code" className="w-64 h-64 mx-auto mb-6" />
              <div className="space-y-3">
                <p className="text-xs text-gray-500 break-all">{url}</p>
                <button
                  onClick={downloadQR}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download QR Code
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  )
}