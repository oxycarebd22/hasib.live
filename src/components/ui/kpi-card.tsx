"use client"

import { ArrowDown, ArrowUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface KPICardProps {
  value: number | string
  label: string
  change: number
}

export function KPICard({ value, label, change }: KPICardProps) {
  const isPositive = change >= 0
  const absChange = Math.abs(change)

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        <CardDescription className="flex items-center gap-1">
          {change !== 0 ? (
            <>
              {isPositive ? <ArrowUp className="w-3 h-3 text-success" /> : <ArrowDown className="w-3 h-3 text-danger" />}
              <span className={`text-xs font-medium ${isPositive ? "text-success" : "text-danger"}`}>
                {absChange}%
              </span>
              <span className="text-xs text-muted-foreground">vs last month</span>
            </>
          ) : (
            <span className="text-xs text-muted-foreground">No change</span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
      </CardContent>
    </Card>
  )
}
