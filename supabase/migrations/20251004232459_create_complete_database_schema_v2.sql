/*
  # Complete Database Schema for SiteSprint

  1. New Tables
    - `orders`
      - `id` (uuid, primary key)
      - `email` (text, not null)
      - `package_type` (text, not null) - 'basic' or 'standard'
      - `website_type` (text, not null)
      - `website_purpose` (text)
      - `features` (text array)
      - `color_preferences` (text)
      - `reference_sites` (text)
      - `additional_notes` (text)
      - `hosting_preference` (text)
      - `status` (text, default 'pending')
      - `created_at` (timestamptz, default now())
      - `updated_at` (timestamptz, default now())
    
    - `contacts`
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `email` (text, not null)
      - `message` (text, not null)
      - `created_at` (timestamptz, default now())
    
    - `canvas_pages`
      - `id` (uuid, primary key)
      - `order_id` (uuid, foreign key to orders)
      - `canvas_data` (text, not null) - JSON string of canvas drawing
      - `image_url` (text) - stored image of the sketch
      - `created_at` (timestamptz, default now())

  2. Storage
    - Create 'sketches' bucket for canvas image uploads
    - Enable public access for sketch images

  3. Security
    - Disable RLS on all tables for public access
    - Allow public inserts and reads
*/

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  package_type text NOT NULL CHECK (package_type IN ('basic', 'standard')),
  website_type text NOT NULL,
  website_purpose text,
  features text[] DEFAULT '{}',
  color_preferences text,
  reference_sites text,
  additional_notes text,
  hosting_preference text DEFAULT 'self',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create canvas_pages table
CREATE TABLE IF NOT EXISTS canvas_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  canvas_data text NOT NULL,
  image_url text,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS orders_email_idx ON orders(email);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS canvas_pages_order_id_idx ON canvas_pages(order_id);

-- Disable RLS for public access (since this is a simple contact/order form)
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE contacts DISABLE ROW LEVEL SECURITY;
ALTER TABLE canvas_pages DISABLE ROW LEVEL SECURITY;

-- Create storage bucket for sketches
INSERT INTO storage.buckets (id, name, public)
VALUES ('sketches', 'sketches', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for public access
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public can upload sketches'
  ) THEN
    CREATE POLICY "Public can upload sketches"
    ON storage.objects FOR INSERT
    WITH CHECK (bucket_id = 'sketches');
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND policyname = 'Public can view sketches'
  ) THEN
    CREATE POLICY "Public can view sketches"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'sketches');
  END IF;
END $$;
