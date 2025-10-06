/*
  # Fix Complete Schema and Storage

  1. Tables
    - Create `orders` table with all fields
    - Create `canvas_pages` table linked to orders
  
  2. Storage
    - Create `canvas-images` bucket for storing drawings and uploads
    - Set up public access policies
  
  3. Security
    - Enable RLS on all tables
    - Allow public INSERT and SELECT for both tables (no auth required)
*/

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id bigserial PRIMARY KEY,
  order_id text UNIQUE NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  package text NOT NULL,
  hosting boolean DEFAULT false,
  description text NOT NULL,
  domain text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create canvas_pages table
CREATE TABLE IF NOT EXISTS canvas_pages (
  id bigserial PRIMARY KEY,
  order_id bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  page_number integer NOT NULL,
  page_name text,
  image_path text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE canvas_pages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public insert to orders" ON orders;
DROP POLICY IF EXISTS "Allow public select from orders" ON orders;
DROP POLICY IF EXISTS "Allow public insert to canvas_pages" ON canvas_pages;
DROP POLICY IF EXISTS "Allow public select from canvas_pages" ON canvas_pages;

-- Orders policies (public access for form submission)
CREATE POLICY "Allow public insert to orders"
ON orders FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Allow public select from orders"
ON orders FOR SELECT
TO anon
USING (true);

-- Canvas pages policies (public access for form submission)
CREATE POLICY "Allow public insert to canvas_pages"
ON canvas_pages FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Allow public select from canvas_pages"
ON canvas_pages FOR SELECT
TO anon
USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_orders_order_id ON orders(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_canvas_pages_order_id ON canvas_pages(order_id);

-- Create storage bucket for canvas images
INSERT INTO storage.buckets (id, name, public)
VALUES ('canvas-images', 'canvas-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage policies for canvas-images bucket
DROP POLICY IF EXISTS "Public upload access" ON storage.objects;
DROP POLICY IF EXISTS "Public read access" ON storage.objects;

CREATE POLICY "Public upload access"
ON storage.objects FOR INSERT
TO anon
WITH CHECK (bucket_id = 'canvas-images');

CREATE POLICY "Public read access"
ON storage.objects FOR SELECT
TO anon
USING (bucket_id = 'canvas-images');
