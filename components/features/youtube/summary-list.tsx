'use client'

import { useState, useMemo } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { SummaryCard } from './summary-card'
import type { SummaryWithUrl } from '@/server/queries/summaries'

interface SummaryListProps {
  summaries: SummaryWithUrl[]
}

type SortOption = 'newest' | 'oldest' | 'time-saved' | 'favorites'
type FilterOption = 'all' | 'favorites'

export function SummaryList({ summaries }: SummaryListProps) {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [filterBy, setFilterBy] = useState<FilterOption>('all')

  const filteredAndSortedSummaries = useMemo(() => {
    let result = [...summaries]

    // Filter by search
    if (search.trim()) {
      const searchLower = search.toLowerCase()
      result = result.filter(
        (s) =>
          s.videoTitle?.toLowerCase().includes(searchLower) ||
          s.summaryContent.toLowerCase().includes(searchLower)
      )
    }

    // Filter by favorites
    if (filterBy === 'favorites') {
      result = result.filter((s) => s.isFavorite)
    }

    // Sort
    switch (sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
      case 'oldest':
        result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
        break
      case 'time-saved':
        result.sort((a, b) => b.videoDuration - a.videoDuration)
        break
      case 'favorites':
        result.sort((a, b) => (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0))
        break
    }

    return result
  }, [summaries, search, sortBy, filterBy])

  if (summaries.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          No summaries yet. Paste a YouTube URL above to get started!
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <Input
          placeholder="Search summaries..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:max-w-xs"
        />
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={filterBy === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterBy('all')}
          >
            All
          </Button>
          <Button
            variant={filterBy === 'favorites' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterBy('favorites')}
          >
            Favorites
          </Button>
          <div className="border-l mx-2" />
          <Button
            variant={sortBy === 'newest' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setSortBy('newest')}
          >
            Newest
          </Button>
          <Button
            variant={sortBy === 'time-saved' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setSortBy('time-saved')}
          >
            Time Saved
          </Button>
        </div>
      </div>

      {filteredAndSortedSummaries.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No summaries match your filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredAndSortedSummaries.map((summary) => (
            <SummaryCard key={summary.urlId} summary={summary} />
          ))}
        </div>
      )}
    </div>
  )
}
