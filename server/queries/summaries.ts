import { createClient } from '@/lib/supabase/server'

export interface SummaryWithUrl {
  urlId: string
  summaryId: string
  url: string
  videoId: string
  videoTitle: string | null
  videoDuration: number
  summaryContent: string
  modelUsed: string | null
  isFavorite: boolean
  createdAt: string
  count: number
}

export interface SummaryStats {
  totalCount: number
  totalTimeSaved: number
  favoriteCount: number
}

/**
 * Get all summaries for the current user
 */
export async function getSummaries(): Promise<SummaryWithUrl[]> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return []
  }

  const { data, error } = await supabase
    .from('url_table')
    .select(`
      id,
      url,
      video_id,
      video_title,
      video_duration,
      count,
      created_at,
      url_summary_table!inner (
        summary_id,
        is_favorite,
        summary_table!inner (
          id,
          content,
          model_used
        )
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching summaries:', error)
    return []
  }

  // Transform the nested data structure
  return data.map((item) => {
    const urlSummary = item.url_summary_table[0]
    const summary = urlSummary.summary_table

    return {
      urlId: item.id,
      summaryId: summary.id,
      url: item.url,
      videoId: item.video_id,
      videoTitle: item.video_title,
      videoDuration: item.video_duration,
      summaryContent: summary.content,
      modelUsed: summary.model_used,
      isFavorite: urlSummary.is_favorite,
      createdAt: item.created_at,
      count: item.count,
    }
  })
}

/**
 * Get summary statistics for the current user
 */
export async function getSummaryStats(): Promise<SummaryStats> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { totalCount: 0, totalTimeSaved: 0, favoriteCount: 0 }
  }

  // Get total count and time saved
  const { data: urls, error: urlError } = await supabase
    .from('url_table')
    .select('video_duration, count')
    .eq('user_id', user.id)

  if (urlError) {
    console.error('Error fetching URL stats:', urlError)
    return { totalCount: 0, totalTimeSaved: 0, favoriteCount: 0 }
  }

  const totalTimeSaved = urls?.reduce((acc, url) => acc + url.video_duration, 0) || 0
  const totalCount = urls?.length || 0

  // Get favorite count via join
  const { data: favorites } = await supabase
    .from('url_table')
    .select(`
      id,
      url_summary_table!inner (
        is_favorite
      )
    `)
    .eq('user_id', user.id)
    .eq('url_summary_table.is_favorite', true)

  return {
    totalCount,
    totalTimeSaved,
    favoriteCount: favorites?.length || 0,
  }
}

/**
 * Get total time saved across all user summaries
 */
export async function getTotalTimeSaved(): Promise<number> {
  const stats = await getSummaryStats()
  return stats.totalTimeSaved
}
