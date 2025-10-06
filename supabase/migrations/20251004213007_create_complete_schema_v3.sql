/*
  # Complete Database Schema for DrawYourSite

  1. New Tables
    - `orders`
      - `id` (uuid, primary key)
      - `name` (text, customer name)
      - `email` (text, customer email)
      - `phone` (text, customer phone)
      - `package_type` (text, selected package)
      - `canvas_data` (jsonb, sketch data)
      - `additional_notes` (text, optional notes)
      - `status` (text, order status)
      - `created_at` (timestamptz, creation timestamp)
      - `updated_at` (timestamptz, last update timestamp)
    
    - `canvas_pages`
      - `id` (uuid, primary key)
      - `order_id` (uuid, references orders)
      - `page_name` (text, name of the page)
      - `canvas_data` (jsonb, canvas sketch data)
      - `created_at` (timestamptz, creation timestamp)
      - `updated_at` (timestamptz, last update timestamp)

  2. Storage
    - Create `canvas-images` bucket for uploaded images
    - Public access enabled for viewing images

  3. Security
    - RLS disabled on all tables for public access
    - Storage policies allow public read and write
    
  4. Important Notes
    - Orders table stores customer information and main canvas data
    - Canvas pages stores multiple pages per order
    - All timestamps use UTC timezone
    - JSONB used for flexible canvas data storage
*/

-- Create orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  package_type text NOT NULL,
  canvas_data jsonb,
  additional_notes text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create canvas_pages table
CREATE TABLE IF NOT EXISTS public.canvas_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE,
  page_name text NOT NULL,
  canvas_data jsonb NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Disable RLS for public access
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.canvas_pages DISABLE ROW LEVEL SECURITY;

-- Create storage bucket for canvas images
INSERT INTO storage.buckets (id, name, public)
VALUES ('canvas-images', 'canvas-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for canvas-images bucket
DO $$
BEGIN
  DROP POLICY IF EXISTS "Public read access" ON storage.objects;
  CREATE POLICY "Public read access"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'canvas-images');
EXCEPTION
  WHEN undefined_table THEN NULL;
END $$;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Public upload access" ON storage.objects;
  CREATE POLICY "Public upload access"
  ON storage.objects FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'canvas-images');
EXCEPTION
  WHEN undefined_table THEN NULL;
END $$;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Public update access" ON storage.objects;
  CREATE POLICY "Public update access"
  ON storage.objects FOR UPDATE
  TO public
  USING (bucket_id = 'canvas-images')
  WITH CHECK (bucket_id = 'canvas-images');
EXCEPTION
  WHEN undefined_table THEN NULL;
END $$;

DO $$
BEGIN
  DROP POLICY IF EXISTS "Public delete access" ON storage.objects;
  CREATE POLICY "Public delete access"
  ON storage.objects FOR DELETE
  TO public
  USING (bucket_id = 'canvas-images');
EXCEPTION
  WHEN undefined_table THEN NULL;
END $$;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_orders_email ON public.orders(email);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_canvas_pages_order_id ON public.canvas_pages(order_id);
