import { env } from './env'

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

export interface SummaryResult {
  content: string
  model: string
}

/**
 * Generate a summary of a YouTube video using Gemini AI
 */
export async function generateSummary(videoUrl: string): Promise<SummaryResult> {
  const apiKey = env.GOOGLE_API_KEY

  const prompt = `Please provide a comprehensive summary of this YouTube video: ${videoUrl}

Your summary should:
1. Start with a brief one-sentence overview of the main topic
2. List the key points and main takeaways (use bullet points)
3. Mention any important examples, demonstrations, or case studies discussed
4. Note any actionable advice or recommendations given
5. End with a brief conclusion

Keep the summary informative yet concise. Focus on the most valuable insights that would help someone decide if they should watch the full video.`

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new Error(
      `Gemini API error: ${response.statusText}${errorData.error?.message ? ` - ${errorData.error.message}` : ''}`
    )
  }

  const data = await response.json()

  if (!data.candidates || data.candidates.length === 0) {
    throw new Error('No summary generated')
  }

  const content = data.candidates[0].content?.parts?.[0]?.text
  if (!content) {
    throw new Error('Empty summary generated')
  }

  return {
    content,
    model: 'gemini-1.5-flash',
  }
}
