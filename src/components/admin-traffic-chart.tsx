"use client"

import { cn } from "@/lib/utils"

export interface TrafficPoint {
  day: string
  views: number
  visitors: number
}

interface AdminTrafficChartProps {
  points?: TrafficPoint[]
  range?: string
}

const defaultTraffic: TrafficPoint[] = [
  { day: "Mon", views: 124, visitors: 89 },
  { day: "Tue", views: 187, visitors: 132 },
  { day: "Wed", views: 231, visitors: 167 },
  { day: "Thu", views: 198, visitors: 141 },
  { day: "Fri", views: 276, visitors: 194 },
  { day: "Sat", views: 153, visitors: 108 },
  { day: "Sun", views: 112, visitors: 79 },
]

export function AdminTrafficChart({ points, range }: AdminTrafficChartProps) {
  const traffic = points ?? defaultTraffic

  const totalViews = traffic.reduce((sum, d) => sum + d.views, 0)
  const totalVisitors = traffic.reduce((sum, d) => sum + d.visitors, 0)
  const topDay = traffic.reduce((a, b) => (b.views > a.views ? b : a))
  const maxViews = Math.max(...traffic.map((d) => d.views), 1)
  const maxVisitors = Math.max(...traffic.map((d) => d.visitors), 1)

  return (
    <section className="card flex flex-col h-full">
      <div className="section-header small">
        <div>
          <h2>Traffic Monitor</h2>
          <p className="muted">
            Page views and unique visitors{range ? ` ({range})` : " over the last 7 days"}.
          </p>
        </div>
      </div>
      <div className="grid two traffic-grid flex-1 min-h-0">
        <div className="card stat-card traffic-stat">
          <span className="stat-value">{totalViews}</span>
          <p>Total views</p>
        </div>
        <div className="card stat-card traffic-stat">
          <span className="stat-value">{totalVisitors}</span>
          <p>Unique visitors</p>
        </div>
        <div className="card stat-card traffic-stat">
          <span className="stat-value">{topDay.views}</span>
          <p>Peak day: {topDay.day}</p>
        </div>
        <div className="card stat-card traffic-stat">
          <span className="stat-value">{Math.round(totalViews / 7)}</span>
          <p>Avg views per day</p>
        </div>
      </div>
      <div className="chart-card flex-1 min-h-0">
        <svg
          width="100%"
          height="220"
          viewBox="0 0 500 220"
          role="img"
          aria-label="Traffic chart: page views per day"
        >
          <defs>
            <linearGradient id="grad-views" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <polyline
            points={traffic
              .map((d, i) => {
                const x = 60 + (i * 380) / 6
                const y = 180 - (d.views / maxViews) * 120
                return `${x},${y}`
              })
              .join(" ")}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {traffic.map((d, i) => {
            const x = 60 + (i * 380) / 6
            const y = 180 - (d.views / maxViews) * 120
            return (
              <circle key={d.day} cx={x} cy={y} r="5" fill="#22d3ee" />
            )
          })}
          <polyline
            points={traffic
              .map((d, i) => {
                const x = 60 + (i * 380) / 6
                const y = 180 - (d.visitors / maxVisitors) * 120
                return `${x},${y}`
              })
              .join(" ")}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <text x="250" y="205" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="system-ui, sans-serif">
            Days of week
          </text>
          <text x="20" y="120" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="system-ui, sans-serif" transform="rotate(-90 20,120)">
            Views / Visitors
          </text>
          {traffic.map((d, i) => {
            const x = 60 + (i * 380) / 6
            return (
              <g key={d.day}>
                <text
                  x={x}
                  y="200"
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="11"
                  fontFamily="system-ui, sans-serif"
                >
                  {d.day}
                </text>
              </g>
            )
          })}
        </svg>
        <div className="chart-legend">
          <span className="legend-item">
            <span className="legend-dot" style={{ background: "#22d3ee" }} />
            Page views
          </span>
          <span className="legend-item">
            <span className="legend-dot" style={{ background: "#94a3b8" }} />
            Unique visitors
          </span>
        </div>
      </div>
    </section>
  )
}
