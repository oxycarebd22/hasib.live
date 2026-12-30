"use client"

import { useCallback, useMemo, useState } from "react"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

type SortDirection = "asc" | "desc"

interface Column<T> {
  key: string
  label: string
  sortable?: boolean
  render?: (value: unknown, row: T) => React.ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  pageSize?: number
  getRowId: (row: T) => string
  onRowSelect?: (ids: string[]) => void
  selectedIds?: string[]
  emptyMessage?: string
  className?: string
}

export function DataTable<T extends object>({
  columns,
  data,
  pageSize = 10,
  getRowId,
  onRowSelect,
  selectedIds = [],
  emptyMessage = "No records found.",
  className,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: SortDirection } | null>(null)
  const [page, setPage] = useState(0)

  const handleSort = useCallback(
    (key: string) => {
      setSort((prev) => {
        if (prev?.key === key) {
          return { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        }
        return { key, dir: "asc" }
      })
    },
    []
  )

  const sortedData = useMemo(() => {
    if (!sort) return data
    return [...data].sort((a, b) => {
      const av = (a as Record<string, unknown>)[sort.key]
      const bv = (b as Record<string, unknown>)[sort.key]
      const aVal = av as string | number | boolean
      const bVal = bv as string | number | boolean
      if (aVal < bVal) return sort.dir === "asc" ? -1 : 1
      if (aVal > bVal) return sort.dir === "asc" ? 1 : -1
      return 0
    })
  }, [data, sort])

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize))
  const currentPage = Math.min(Math.max(page, 0), totalPages - 1)
  const pageData = sortedData.slice(currentPage * pageSize, (currentPage + 1) * pageSize)

  const allSelected =
    pageData.length > 0 && pageData.every((row) => selectedIds.includes(getRowId(row)))

  const toggleSelectAll = useCallback(() => {
    if (!onRowSelect) return
    if (allSelected) {
      onRowSelect(selectedIds.filter((id) => !pageData.some((row) => getRowId(row) === id)))
    } else {
      onRowSelect([...selectedIds, ...pageData.map((row) => getRowId(row))])
    }
  }, [onRowSelect, selectedIds, pageData, allSelected])

  const toggleRow = useCallback(
    (id: string) => {
      if (!onRowSelect) return
      if (selectedIds.includes(id)) {
        onRowSelect(selectedIds.filter((x) => x !== id))
      } else {
        onRowSelect([...selectedIds, id])
      }
    },
    [onRowSelect, selectedIds]
  )

  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="data-table w-full min-w-full">
        <thead>
          <tr>
            {onRowSelect && (
              <th className="text-left p-3 border-b border-border w-8">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={toggleSelectAll}
                  aria-label="Select all"
                />
              </th>
            )}
            {columns.map((col) => {
              const isSorted = sort?.key === col.key
              return (
                <th
                  key={col.key}
                  className={cn(
                    "text-left p-3 border-b border-border cursor-pointer select-none",
                    col.sortable && "hover:bg-muted",
                    col.className
                  )}
                  onClick={() => col.sortable && handleSort(col.key)}
                >
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {col.label}
                    </span>
                    {col.sortable && (
                      <span className="w-3 h-3 shrink-0">
                        {isSorted ? (sort.dir === "asc" ? <ChevronUp /> : <ChevronDown />) : (
                          <ChevronDown className="text-muted-foreground/50" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              )
            })}
            <th className="text-left p-3 border-b border-border w-20" aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {pageData.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (onRowSelect ? 1 : 0) + 1}
                className="empty p-6"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            pageData.map((row) => {
              const id = getRowId(row)
              const isSelected = selectedIds.includes(id)
              return (
                <tr
                  key={id}
                  className={cn(
                    "border-b border-border hover:bg-muted/50 transition-colors",
                    isSelected && "bg-muted/30"
                  )}
                >
                  {onRowSelect && (
                    <td className="p-3 w-8">
                      <Checkbox checked={isSelected} onCheckedChange={() => toggleRow(id)} />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className={cn("p-3", col.className)}>
                      {col.render
                        ? col.render((row as Record<string, unknown>)[col.key], row)
                        : String((row as Record<string, unknown>)[col.key] ?? "")}
                    </td>
                  ))}
                  <td className="p-3 table-actions" />
                </tr>
              )
            })
          )}
        </tbody>
      </table>

      {sortedData.length > pageSize && (
        <div className="flex items-center justify-between px-3 py-2 border-t border-border text-sm">
          <div className="text-muted-foreground">
            Page {currentPage + 1} of {totalPages}
          </div>
          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 0}
              onClick={() => setPage((p) => Math.max(p - 1, 0))}
              className="btn btn-ghost btn-small disabled:opacity-50 disabled:pointer-events-none"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3 h-3" />
            </button>
            <button
              disabled={currentPage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(p + 1, totalPages - 1))}
              className="btn btn-ghost btn-small disabled:opacity-50 disabled:pointer-events-none"
              aria-label="Next page"
            >
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
