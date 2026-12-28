import { cn } from "@/lib/utils"

interface FlowNode {
  id: string
  label: string
  sub: string
  x: number
  y: number
  w: number
  h: number
  type: "public" | "admin" | "data" | "action"
}

const nodes: FlowNode[] = [
  { id: "browser", label: "Browser", sub: "Visitor / Admin", x: 40, y: 110, w: 120, h: 52, type: "public" },
  { id: "nextjs", label: "Next.js 16", sub: "App Router + Server Actions", x: 260, y: 110, w: 160, h: 52, type: "public" },
  { id: "prisma", label: "Prisma ORM", sub: "Type-safe queries", x: 520, y: 110, w: 120, h: 52, type: "data" },
  { id: "postgres", label: "PostgreSQL 16", sub: "Admin, Post, Project, Message", x: 740, y: 110, w: 160, h: 52, type: "data" },
  { id: "actions", label: "Server Actions", sub: "Zod → Auth → Write → Revalidate", x: 400, y: 230, w: 200, h: 52, type: "action" },
]

const edges: { from: string; to: string; label: string }[] = [
  { from: "browser", to: "nextjs", label: "HTTP request" },
  { from: "nextjs", to: "prisma", label: "Read / Write" },
  { from: "prisma", to: "postgres", label: "SQL" },
  { from: "nextjs", to: "actions", label: "Mutations" },
  { from: "actions", to: "prisma", label: "Validated write" },
]

const typeStyles: Record<string, { fill: string; stroke: string; text: string }> = {
  public: { fill: "#14243d", stroke: "#22d3ee", text: "#e8eef8" },
  admin: { fill: "#1e3a4a", stroke: "#60a5fa", text: "#e8eef8" },
  data: { fill: "#101c30", stroke: "#94a3b8", text: "#e8eef8" },
  action: { fill: "#1c2d42", stroke: "#fb7185", text: "#e8eef8" },
}

export function AdminFlowDiagram() {
  return (
    <section className="card">
      <div className="section-header small">
        <div>
          <h2>Architecture Flow</h2>
          <p className="muted">Request lifecycle from browser to database and back.</p>
        </div>
      </div>
      <div className="flow-wrapper">
        <svg
          width="940"
          height="300"
          viewBox="0 0 940 300"
          role="img"
          aria-label="Architecture flow: Browser → Next.js → Prisma → PostgreSQL → Server Actions"
        >
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8" />
            </marker>
          </defs>
          {edges.map((edge) => {
            const from = nodes.find((n) => n.id === edge.from)!
            const to = nodes.find((n) => n.id === edge.to)!
            const x1 = from.x + from.w / 2
            const y1 = from.y + from.h
            const x2 = to.x + to.w / 2
            const y2 = to.y
            return (
              <path
                key={edge.from + edge.to}
                d={`M ${x1} ${y1} L ${x2} ${y2}`}
                fill="none"
                stroke="#64748b"
                strokeWidth="2"
                markerEnd="url(#arrowhead)"
              />
            )
          })}
          {nodes.map((node) => {
            const style = typeStyles[node.type]
            return (
              <g key={node.id}>
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx={10}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth="2"
                />
                <text
                  x={node.x + node.w / 2}
                  y={node.y + 22}
                  textAnchor="middle"
                  fill={style.text}
                  fontSize="14"
                  fontWeight="600"
                  fontFamily="system-ui, -apple-ui, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={node.x + node.w / 2}
                  y={node.y + 40}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="system-ui, -apple-ui, sans-serif"
                >
                  {node.sub}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </section>
  )
}
