import { env } from './env'

/**
 * Extract video ID from various YouTube URL formats
 * Supports:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube.com/v/VIDEO_ID
 * - https://m.youtube.com/watch?v=VIDEO_ID
 */
export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/, // Direct video ID
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) {
      return match[1]
    }
  }

  return null
}

export interface VideoMetadata {
  videoId: string
  title: string
  duration: number // in seconds
  channelTitle: string
  thumbnailUrl: string
}

/**
 * Fetch video metadata from YouTube Data API
 */
export async function getVideoMetadata(videoId: string): Promise<VideoMetadata> {
  const apiKey = env.GOOGLE_API_KEY
  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${videoId}&key=${apiKey}`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`YouTube API error: ${response.statusText}`)
  }

  const data = await response.json()

  if (!data.items || data.items.length === 0) {
    throw new Error('Video not found')
  }

  const video = data.items[0]
  const duration = parseDuration(video.contentDetails.duration)

  return {
    videoId,
    title: video.snippet.title,
    duration,
    channelTitle: video.snippet.channelTitle,
    thumbnailUrl: video.snippet.thumbnails.high?.url || video.snippet.thumbnails.default?.url,
  }
}

/**
 * Parse ISO 8601 duration format (PT1H2M3S) to seconds
 */
export function parseDuration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return 0

  const hours = parseInt(match[1] || '0', 10)
  const minutes = parseInt(match[2] || '0', 10)
  const seconds = parseInt(match[3] || '0', 10)

  return hours * 3600 + minutes * 60 + seconds
}

/**
 * Format duration in seconds to human-readable string
 * Examples: "5m", "1h 23m", "2h 0m"
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`
  }

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)

  if (hours === 0) {
    return `${minutes}m`
  }

  return `${hours}h ${minutes}m`
}

/**
 * Validate if a string is a valid YouTube URL
 */
export function isValidYoutubeUrl(url: string): boolean {
  return extractVideoId(url) !== null
}
