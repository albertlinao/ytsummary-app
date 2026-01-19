'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDuration } from '@/lib/youtube'

interface StatsCardProps {
  totalCount: number
  totalTimeSaved: number
  favoriteCount: number
}

export function StatsCard({ totalCount, totalTimeSaved, favoriteCount }: StatsCardProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Total Summaries
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalCount}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Time Saved
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {totalTimeSaved > 0 ? formatDuration(totalTimeSaved) : '0m'}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Favorites
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{favoriteCount}</div>
        </CardContent>
      </Card>
    </div>
  )
}
