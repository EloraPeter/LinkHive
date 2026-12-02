import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { notFound } from 'next/navigation'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { BarChart3, MousePointer, Smartphone, Monitor, Globe, Clock, TrendingUp } from 'lucide-react'
import { AnalyticsCharts } from '@/components/AnalyticsCharts'

interface PageProps {
  params: { slug: string }
}

export default async function AnalyticsPage({ params }: PageProps) {
  const session = await getServerSession(authOptions)
  const link = await prisma.link.findUnique({
    where: { slug: params.slug },
    include: { analytics: { orderBy: { timestamp: 'desc' } } }
  })
  
  // Analytics contain per-click timestamps and user-agent details. Only the
  // account that owns the link may view them; hide missing and foreign links
  // the same way so slugs cannot be used to enumerate accounts.
  if (!link || !session?.user?.id || link.userId !== session.user.id) notFound()
  
  const deviceStats = {
    mobile: link.analytics.filter(a => a.device === 'mobile').length,
    desktop: link.analytics.filter(a => a.device === 'desktop').length,
    tablet: link.analytics.filter(a => a.device === 'tablet').length,
  }
  
  // Calculate clicks by day (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - i)
    return date.toISOString().split('T')[0]
  }).reverse()
  
  const clicksByDay = last7Days.map(date => ({
    date,
    clicks: link.analytics.filter(a => a.timestamp.toISOString().split('T')[0] === date).length
  }))
  
  // Fixed: TypeScript error with referrer - check if field exists
  const referrersMap = new Map<string, number>()
  
  link.analytics.forEach(a => {
    // @ts-ignore - referrer field may not exist in schema yet
    const referrer = a.referrer || 'Direct'
    referrersMap.set(referrer, (referrersMap.get(referrer) || 0) + 1)
  })
  
  const topReferrers = Array.from(referrersMap.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
  
  const totalClicks = link.clicks
  const uniqueVisitors = new Set(link.analytics.map(a => a.userAgent)).size
  
  // Fixed: Properly calculate average clicks per visitor
  const avgClicksPerVisitor = uniqueVisitors > 0 
    ? Math.round((totalClicks / uniqueVisitors) * 10) / 10 
    : 0
  
  return (
    <>
      <Navbar />
      <main className="pt-24 pb-20 px-4 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">Link Analytics</h1>
            <code className="text-purple-600 dark:text-purple-400 text-sm break-all">
              {process.env.NEXT_PUBLIC_BASE_URL || 'https://linkhive.com'}/l/{params.slug}
            </code>
          </div>
          
          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-medium text-gray-500">Total Clicks</h2>
                <MousePointer className="w-5 h-5 text-purple-600" />
              </div>
              <p className="text-3xl font-bold">{totalClicks.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-2">All time clicks</p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-medium text-gray-500">Unique Visitors</h2>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <p className="text-3xl font-bold">{uniqueVisitors.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-2">Estimated unique devices</p>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-medium text-gray-500">Devices</h2>
                <Smartphone className="w-5 h-5 text-blue-600" />
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Mobile</span>
                  <span className="font-semibold">{deviceStats.mobile}</span>
                </div>
                <div className="flex justify-between">
                  <span>Desktop</span>
                  <span className="font-semibold">{deviceStats.desktop}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tablet</span>
                  <span className="font-semibold">{deviceStats.tablet}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-medium text-gray-500">Click Rate</h2>
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <p className="text-3xl font-bold">{avgClicksPerVisitor}</p>
              <p className="text-xs text-gray-500 mt-2">Avg clicks per visitor</p>
            </div>
          </div>
          
          {/* Charts Section */}
          <AnalyticsCharts clicksByDay={clicksByDay} deviceStats={deviceStats} />
          
          {/* Top Referrers */}
          {topReferrers.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Globe className="w-5 h-5 text-purple-600" />
                <h2 className="text-lg font-semibold">Top Traffic Sources</h2>
              </div>
              <div className="space-y-3">
                {topReferrers.map((ref) => (
                  <div key={ref.source} className="flex items-center justify-between">
                    <span className="text-sm truncate flex-1">
                      {ref.source === 'Direct' ? 'Direct / Unknown' : ref.source}
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full"
                          style={{ width: `${(ref.count / totalClicks) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold min-w-[50px]">{(ref.count as number).toString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Recent Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">Recent Clicks</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {link.analytics.slice(0, 20).map((click) => (
                <div key={click.id} className="flex items-center justify-between text-sm p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                  <div className="flex items-center gap-4">
                    <span className="text-gray-500">
                      {new Date(click.timestamp).toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      {click.device === 'mobile' ? <Smartphone className="w-3 h-3" /> : 
                       click.device === 'tablet' ? <Monitor className="w-3 h-3" /> : 
                       <Monitor className="w-3 h-3" />}
                      {click.device || 'unknown'}
                    </span>
                  </div>
                  {/* Fixed: TypeScript error with referrer - safely check */}
                  {(click as any).referrer && (
                    <span className="text-gray-500 text-xs truncate max-w-md hidden md:block">
                      via {(click as any).referrer?.split('/')[2] || 'direct'}
                    </span>
                  )}
                </div>
              ))}
              {link.analytics.length === 0 && (
                <p className="text-center text-gray-500 py-8">No clicks yet. Share your link to see analytics!</p>
              )}
            </div>
          </div>
          
          {/* Link Info */}
          <div className="mt-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">Link Information</h2>
            <div className="space-y-2">
              <p className="text-sm">
                <span className="font-medium">Original URL:</span>{' '}
                <a href={link.originalUrl} target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline break-all">
                  {link.originalUrl}
                </a>
              </p>
              <p className="text-sm text-gray-500">
                Created on {new Date(link.createdAt).toLocaleDateString()} at {new Date(link.createdAt).toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
