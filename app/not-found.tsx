'use client'

import Link from 'next/link'
import { Search, Home, Sparkles, ArrowRight } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function NotFound() {
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState<{ slug: string; originalUrl: string }[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Get the attempted URL from localStorage or path
    const attemptedPath = window.location.pathname
    const searchTerm = attemptedPath.split('/').pop() || ''
    if (searchTerm && searchTerm.length > 3) {
      searchSimilarLinks(searchTerm)
    }
  }, [])

  const searchSimilarLinks = async (query: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/search?q=${query}`)
      const data = await res.json()
      setSuggestions(data.slice(0, 3))
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery) return
    await searchSimilarLinks(searchQuery)
  }

  const handleSuggestionClick = (slug: string) => {
    router.push(`/l/${slug}`)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center max-w-2xl">
        {/* 404 Animation */}
        <div className="mb-8 relative">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-32 h-32 bg-purple-600/10 rounded-full animate-ping" />
          </div>
          <Sparkles className="w-20 h-20 text-purple-600 mx-auto mb-4 relative z-10 animate-bounce" />
          <h1 className="text-8xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            404
          </h1>
          <h2 className="text-2xl font-semibold mt-4">Link Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            The link you're looking for doesn't exist or has expired.
          </p>
        </div>
        
        {/* Search for similar links */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for similar links..."
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition"
              >
                Search
              </button>
            </div>
          </form>

          {/* Suggestions */}
          {loading && (
            <div className="text-center py-4">
              <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600" />
            </div>
          )}

          {suggestions.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-500 mb-3">Did you mean?</h3>
              <div className="space-y-2">
                {suggestions.map((link) => (
                  <button
                    key={link.slug}
                    onClick={() => handleSuggestionClick(link.slug)}
                    className="w-full text-left p-3 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-950 transition group"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <code className="text-purple-600 dark:text-purple-400 text-sm">
                          /l/{link.slug}
                        </code>
                        <p className="text-xs text-gray-500 truncate mt-1">
                          {link.originalUrl}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Action Buttons */}
        <div className="space-y-3">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90 transition"
          >
            <Home className="w-4 h-4" />
            Go to Homepage
          </Link>
          
          <Link 
            href="/create"
            className="inline-flex items-center gap-2 px-6 py-3 border border-purple-600 text-purple-600 rounded-lg font-semibold hover:bg-purple-50 transition ml-3"
          >
            <Sparkles className="w-4 h-4" />
            Create Your Own Link
          </Link>
        </div>
        
        <p className="text-sm text-gray-500 mt-8">
          Want to create short links that never break?{' '}
          <Link href="/register" className="text-purple-600 hover:text-purple-700 font-medium">
            Sign up for free
          </Link>
        </p>
      </div>
    </div>
  )
}