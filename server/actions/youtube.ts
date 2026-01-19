'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { extractVideoId, getVideoMetadata } from '@/lib/youtube'
import { generateSummary } from '@/lib/gemini'

export interface SubmitYoutubeUrlResult {
  success: boolean
  error?: string
  isExisting?: boolean
  summaryId?: string
}

/**
 * Submit a YouTube URL for summarization
 * - Checks for duplicates (increments count if exists)
 * - Fetches video metadata
 * - Generates AI summary
 * - Saves all data to database
 */
export async function submitYoutubeUrl(url: string): Promise<SubmitYoutubeUrlResult> {
  const supabase = await createClient()

  // Get current user
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { success: false, error: 'You must be signed in to submit URLs' }
  }

  // Extract video ID
  const videoId = extractVideoId(url)
  if (!videoId) {
    return { success: false, error: 'Invalid YouTube URL' }
  }

  try {
    // Check if URL already exists for this user
    const { data: existingUrl } = await supabase
      .from('url_table')
      .select('id, count')
      .eq('user_id', user.id)
      .eq('video_id', videoId)
      .single()

    if (existingUrl) {
      // Increment count for existing URL
      await supabase
        .from('url_table')
        .update({ count: existingUrl.count + 1 })
        .eq('id', existingUrl.id)

      revalidatePath('/dashboard')
      return { success: true, isExisting: true }
    }

    // Fetch video metadata
    const metadata = await getVideoMetadata(videoId)

    // Generate summary
    const summaryResult = await generateSummary(url)

    // Insert URL record
    const { data: urlRecord, error: urlError } = await supabase
      .from('url_table')
      .insert({
        user_id: user.id,
        url,
        video_id: videoId,
        video_title: metadata.title,
        video_duration: metadata.duration,
      })
      .select()
      .single()

    if (urlError) {
      throw new Error(`Failed to save URL: ${urlError.message}`)
    }

    // Insert summary record
    const { data: summaryRecord, error: summaryError } = await supabase
      .from('summary_table')
      .insert({
        content: summaryResult.content,
        model_used: summaryResult.model,
      })
      .select()
      .single()

    if (summaryError) {
      throw new Error(`Failed to save summary: ${summaryError.message}`)
    }

    // Link URL and summary in junction table
    const { error: linkError } = await supabase
      .from('url_summary_table')
      .insert({
        url_id: urlRecord.id,
        summary_id: summaryRecord.id,
      })

    if (linkError) {
      throw new Error(`Failed to link URL and summary: ${linkError.message}`)
    }

    revalidatePath('/dashboard')
    return { success: true, summaryId: summaryRecord.id }
  } catch (error) {
    console.error('Error submitting YouTube URL:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    }
  }
}
