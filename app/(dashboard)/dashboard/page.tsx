import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { signOut } from '@/server/actions/auth'
import { getSummaries, getSummaryStats } from '@/server/queries/summaries'
import { StatsCard } from '@/components/features/youtube/stats-card'
import { UrlSubmitForm } from '@/components/features/youtube/url-submit-form'
import { SummaryList } from '@/components/features/youtube/summary-list'

async function handleSignOut() {
  'use server'
  await signOut()
}

export default async function DashboardPage() {
  // Load data in parallel
  const [summaries, stats] = await Promise.all([
    getSummaries(),
    getSummaryStats(),
  ])

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">YouTube Summarizer</h1>
          <p className="text-muted-foreground">
            Save time by getting AI summaries of YouTube videos
          </p>
        </div>
        <form action={handleSignOut}>
          <Button variant="outline" type="submit">
            Sign Out
          </Button>
        </form>
      </div>

      <div className="space-y-8">
        {/* Stats */}
        <StatsCard
          totalCount={stats.totalCount}
          totalTimeSaved={stats.totalTimeSaved}
          favoriteCount={stats.favoriteCount}
        />

        {/* URL Submit Form */}
        <Card>
          <CardHeader>
            <CardTitle>Summarize a Video</CardTitle>
            <CardDescription>
              Paste a YouTube URL to generate an AI-powered summary
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UrlSubmitForm />
          </CardContent>
        </Card>

        {/* Summary List */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Your Summaries</h2>
          <SummaryList summaries={summaries} />
        </div>
      </div>
    </div>
  )
}