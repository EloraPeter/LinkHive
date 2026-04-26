'use client'

import Link from 'next/link'
import { useTheme } from './ThemeProvider'
import { Sun, Moon, Sparkles, Menu, X } from 'lucide-react'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'

export function Navbar() {
  const { theme, toggleTheme } = useTheme()
  const { data: session, status } = useSession()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen)

  return (
    <nav className="fixed top-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-md z-50 border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2" onClick={() => setIsMenuOpen(false)}>
            <Sparkles className="w-6 h-6 text-purple-600" />
            <span className="font-bold text-xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              LinkHive
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/create" className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-purple-600 transition">
              Shorten URL
            </Link>
            <Link href="/bio/create" className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:opacity-90 transition">
              Create Bio Page
            </Link>

            {status === "loading" ? (
              <div className="w-20 h-10 bg-gray-200 animate-pulse rounded" />
            ) : session ? (
              <>
                <Link href="/dashboard" className="text-gray-700 dark:text-gray-300 hover:text-purple-600 transition">
                  Dashboard
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="px-4 py-2 text-sm text-red-600 hover:text-red-700 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-purple-600 hover:text-purple-700 transition">
                  Login
                </Link>
                <Link href="/register" className="px-4 py-2 text-sm bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:opacity-90 transition">
                  Sign Up
                </Link>
              </>
            )}

            <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition">
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button onClick={toggleMenu} className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition">
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 dark:border-gray-800 space-y-3">
            <Link href="/create" className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg" onClick={toggleMenu}>
              Shorten URL
            </Link>
            <Link href="/bio/create" className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg" onClick={toggleMenu}>
              Create Bio Page
            </Link>

            {session ? (
              <>
                <Link href="/dashboard" className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg" onClick={toggleMenu}>
                  Dashboard
                </Link>
                onClick={() => {
                  toggleMenu()
                  signOut({ callbackUrl: "/login" })
                }}
              </>
            ) : (
              <>
                <Link href="/login" className="block px-4 py-2 text-purple-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg" onClick={toggleMenu}>
                  Login
                </Link>
                <Link href="/register" className="block px-2 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg mx-2 text-center" onClick={toggleMenu}>
                  Sign Up
                </Link>
              </>
            )}

            <button onClick={() => { toggleTheme(); toggleMenu(); }} className="block w-full text-left px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            </button>
          </div>
        )}
      </div>
    </nav>
  )
}