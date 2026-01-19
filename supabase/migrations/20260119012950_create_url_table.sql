-- Create url_table for storing YouTube URLs
CREATE TABLE public.url_table (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  video_id TEXT NOT NULL,
  video_title TEXT,
  video_duration INTEGER NOT NULL DEFAULT 0,
  count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, video_id)
);

-- Enable RLS
ALTER TABLE public.url_table ENABLE ROW LEVEL SECURITY;

-- RLS policies for user isolation
CREATE POLICY "Users can view their own URLs" ON public.url_table
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own URLs" ON public.url_table
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own URLs" ON public.url_table
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own URLs" ON public.url_table
  FOR DELETE USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_url_table_user_id ON public.url_table(user_id);
CREATE INDEX idx_url_table_video_id ON public.url_table(video_id);
CREATE INDEX idx_url_table_video_duration ON public.url_table(video_duration);

-- Trigger for updating updated_at
CREATE TRIGGER set_url_table_updated_at
  BEFORE UPDATE ON public.url_table
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
