'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface DeleteSummaryResult {
  success: boolean
  error?: string
}

/**
 * Delete a URL and its associated summary (cascades via foreign key)
 */
export async function deleteSummary(urlId: string): Promise<DeleteSummaryResult> {
  const supabase = await createClient()

  // Verify user is authenticated
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return { success: false, error: 'You must be signed in to delete summaries' }
  }

  try {
    // Delete the URL (cascades to url_summary_table)
    // The RLS policy ensures only the owner can delete
    const { error: deleteError } = await supabase
      .from('url_table')
      .delete()
      .eq('id', urlId)
      .eq('user_id', user.id)

    if (deleteError) {
      throw new Error(`Failed to delete: ${deleteError.message}`)
    }

    revalidatePath('/dashboard')
    return { success: true }
  } catch (error) {
    console.error('Error deleting summary:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred'
    }
  }
}
