// components/Features.tsx
import { Zap, Link2, QrCode, BarChart3, Globe, Shield } from 'lucide-react'

const features = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Optimized for African markets with fast redirects and minimal data usage',
  },
  {
    icon: Link2,
    title: 'Smart Links',
    description: 'Create custom slugs and track every click with detailed analytics',
  },
  {
    icon: QrCode,
    title: 'QR Codes',
    description: 'Generate QR codes for your links and bio pages instantly',
  },
  {
    icon: BarChart3,
    title: 'Click Analytics',
    description: 'Track total clicks, devices, and locations (coming soon)',
  },
  {
    icon: Globe,
    title: 'Bio Pages',
    description: 'Beautiful mobile-friendly pages to showcase all your links',
  },
  {
    icon: Shield,
    title: 'Privacy First',
    description: 'No tracking cookies, just pure link management',
  },
]

export function Features() {
  return (
    <section className="py-20 px-4 bg-gray-50 dark:bg-gray-800/50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-center mb-4">Everything you need</h2>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-12">
          Powerful features to help you share and grow your online presence
        </p>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-md transition"
            >
              <feature.icon className="w-12 h-12 text-purple-600 mb-4" />
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}