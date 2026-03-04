-- Create leads table for BBER landing page
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  selected_offer TEXT NOT NULL CHECK (selected_offer IN ('guia', 'clase')),
  source TEXT DEFAULT 'landing',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS leads_email_idx ON public.leads(email);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS leads_created_at_idx ON public.leads(created_at DESC);

-- Enable RLS but allow public inserts (no auth required for lead capture)
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Policy to allow anyone to insert leads (public form)
CREATE POLICY "Allow public lead insertion" ON public.leads
  FOR INSERT
  WITH CHECK (true);

-- Policy to allow reading leads (for admin purposes - you may want to restrict this later)
CREATE POLICY "Allow reading leads" ON public.leads
  FOR SELECT
  USING (true);
