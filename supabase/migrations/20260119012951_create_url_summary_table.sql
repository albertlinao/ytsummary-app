-- Create junction table for URL-Summary relationships
CREATE TABLE public.url_summary_table (
  url_id UUID REFERENCES public.url_table(id) ON DELETE CASCADE NOT NULL,
  summary_id UUID REFERENCES public.summary_table(id) ON DELETE CASCADE NOT NULL,
  is_favorite BOOLEAN DEFAULT false NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  PRIMARY KEY (url_id, summary_id)
);

-- Enable RLS
ALTER TABLE public.url_summary_table ENABLE ROW LEVEL SECURITY;

-- RLS policies via url_table ownership
CREATE POLICY "Users can view their own URL-summary links" ON public.url_summary_table
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.url_table ut
      WHERE ut.id = url_summary_table.url_id
      AND ut.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert links for their own URLs" ON public.url_summary_table
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.url_table ut
      WHERE ut.id = url_summary_table.url_id
      AND ut.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update links for their own URLs" ON public.url_summary_table
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.url_table ut
      WHERE ut.id = url_summary_table.url_id
      AND ut.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete links for their own URLs" ON public.url_summary_table
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.url_table ut
      WHERE ut.id = url_summary_table.url_id
      AND ut.user_id = auth.uid()
    )
  );

-- Indexes for performance
CREATE INDEX idx_url_summary_table_url_id ON public.url_summary_table(url_id);
CREATE INDEX idx_url_summary_table_summary_id ON public.url_summary_table(summary_id);
CREATE INDEX idx_url_summary_table_is_favorite ON public.url_summary_table(is_favorite);

-- Add SELECT and DELETE policies to summary_table (now that url_summary_table exists)
CREATE POLICY "Users can view summaries linked to their URLs" ON public.summary_table
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.url_summary_table ust
      JOIN public.url_table ut ON ust.url_id = ut.id
      WHERE ust.summary_id = summary_table.id
      AND ut.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete summaries linked to their URLs" ON public.summary_table
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.url_summary_table ust
      JOIN public.url_table ut ON ust.url_id = ut.id
      WHERE ust.summary_id = summary_table.id
      AND ut.user_id = auth.uid()
    )
  );
