// components/Footer.tsx
import { Sparkles } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 py-8">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <div className="flex items-center justify-center space-x-2 mb-4">
          <Sparkles className="w-5 h-5 text-purple-600" />
          <span className="font-semibold">LinkHive</span>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Empowering creators and students across Africa with smart link management
        </p>
        <p className="text-xs text-gray-500 mt-4">
          © 2024-2026 LinkHive. All rights reserved.
        </p>
      </div>
    </footer>
  )
}