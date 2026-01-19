'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toggleFavorite } from '@/server/actions/favorites'
import { deleteSummary } from '@/server/actions/summaries'
import { formatDuration } from '@/lib/youtube'
import type { SummaryWithUrl } from '@/server/queries/summaries'

interface SummaryCardProps {
  summary: SummaryWithUrl
}

export function SummaryCard({ summary }: SummaryCardProps) {
  const [isFavorite, setIsFavorite] = useState(summary.isFavorite)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isTogglingFavorite, setIsTogglingFavorite] = useState(false)

  async function handleToggleFavorite() {
    setIsTogglingFavorite(true)
    try {
      const result = await toggleFavorite(summary.urlId, summary.summaryId)
      if (result.success) {
        setIsFavorite(result.isFavorite ?? false)
        toast.success(result.isFavorite ? 'Added to favorites' : 'Removed from favorites')
      } else {
        toast.error('Failed to update favorite', { description: result.error })
      }
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setIsTogglingFavorite(false)
    }
  }

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this summary?')) {
      return
    }

    setIsDeleting(true)
    try {
      const result = await deleteSummary(summary.urlId)
      if (result.success) {
        toast.success('Summary deleted')
      } else {
        toast.error('Failed to delete summary', { description: result.error })
      }
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="line-clamp-2 text-base">
              {summary.videoTitle || 'Untitled Video'}
            </CardTitle>
            <CardDescription className="mt-1 flex items-center gap-2">
              <Badge variant="secondary">{formatDuration(summary.videoDuration)}</Badge>
              {summary.count > 1 && (
                <Badge variant="outline">Viewed {summary.count}x</Badge>
              )}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleFavorite}
            disabled={isTogglingFavorite}
            className="shrink-0"
          >
            {isFavorite ? (
              <HeartFilledIcon className="h-5 w-5 text-red-500" />
            ) : (
              <HeartIcon className="h-5 w-5" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <p className="whitespace-pre-wrap text-sm text-muted-foreground line-clamp-6">
            {summary.summaryContent}
          </p>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between gap-2 border-t pt-4">
        <a
          href={summary.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary hover:underline"
        >
          Watch on YouTube
        </a>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDelete}
          disabled={isDeleting}
          className="text-destructive hover:text-destructive"
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </Button>
      </CardFooter>
    </Card>
  )
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
      />
    </svg>
  )
}

function HeartFilledIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="m11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z" />
    </svg>
  )
}
