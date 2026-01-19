'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'
import { submitYoutubeUrl } from '@/server/actions/youtube'
import { isValidYoutubeUrl } from '@/lib/youtube'

const formSchema = z.object({
  url: z.string().min(1, 'Please enter a URL').refine(isValidYoutubeUrl, {
    message: 'Please enter a valid YouTube URL',
  }),
})

type FormValues = z.infer<typeof formSchema>

export function UrlSubmitForm() {
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: '',
    },
  })

  async function onSubmit(values: FormValues) {
    setIsLoading(true)
    try {
      const result = await submitYoutubeUrl(values.url)

      if (result.success) {
        if (result.isExisting) {
          toast.info('Video already summarized', {
            description: 'View count has been updated.',
          })
        } else {
          toast.success('Summary generated!', {
            description: 'Your video summary is ready.',
          })
        }
        form.reset()
      } else {
        toast.error('Failed to generate summary', {
          description: result.error,
        })
      }
    } catch {
      toast.error('An unexpected error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-2">
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Input
                  placeholder="Paste YouTube URL here..."
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Generating...' : 'Summarize'}
        </Button>
      </form>
    </Form>
  )
}
