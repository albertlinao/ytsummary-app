'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface ToggleFavoriteResult {
  success: boolean
  error?: string
  isFavorite?: boolean
}

/**
 * Toggle the favorite status of a URL-summary relationship
 */
export async function toggleFavorite(
  urlId: string,
  summaryId: string
): Promise<ToggleFavoriteResult> {
  const supabase = await createClient()

  // Verify user is authenticated
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { success: false, error: 'You must be signed in to favorite summaries' }
  }

  try {
    // Get current favorite status
    const { data: current, error: fetchError } = await supabase
      .from('url_summary_table')
      .select('is_favorite')
      .eq('url_id', urlId)
      .eq('summary_id', summaryId)
      .single()

    if (fetchError) {
      throw new Error('Summary not found')
    }

    // Toggle favorite status
    const newFavoriteStatus = !current.is_favorite

    const { error: updateError } = await supabase
      .from('url_summary_table')
      .update({ is_favorite: newFavoriteStatus })
      .eq('url_id', urlId)
      .eq('summary_id', summaryId)

    if (updateError) {
      throw new Error(`Failed to update favorite: ${updateError.message}`)
    }

    revalidatePath('/dashboard')
    return { success: true, isFavorite: newFavoriteStatus }
  } catch (error) {
    console.error('Error toggling favorite:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    }
  }
}
