'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

interface AnalyticsChartsProps {
  clicksByDay: { date: string; clicks: number }[]
  deviceStats: { mobile: number; desktop: number; tablet: number }
}

const COLORS = ['#8B5CF6', '#EC4899', '#F59E0B']

export function AnalyticsCharts({ clicksByDay, deviceStats }: AnalyticsChartsProps) {
  const deviceData = [
    { name: 'Mobile', value: deviceStats.mobile },
    { name: 'Desktop', value: deviceStats.desktop },
    { name: 'Tablet', value: deviceStats.tablet },
  ].filter(d => d.value > 0)

  return (
    <div className="grid lg:grid-cols-2 gap-6 mb-8">
      {/* Clicks Over Time */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-semibold mb-4">Clicks Over Time (Last 7 Days)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={clicksByDay}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="clicks" stroke="#8B5CF6" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Device Distribution */}
      {deviceData.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4">Device Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={deviceData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {deviceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}