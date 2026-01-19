-- Create summary_table for storing AI-generated summaries
CREATE TABLE public.summary_table (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content TEXT NOT NULL,
  model_used TEXT DEFAULT 'gemini-1.5-flash',
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Enable RLS
ALTER TABLE public.summary_table ENABLE ROW LEVEL SECURITY;

-- INSERT policy allows authenticated users to insert summaries
CREATE POLICY "Authenticated users can insert summaries" ON public.summary_table
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- SELECT and DELETE policies will be added in url_summary_table migration
-- since they reference that table
