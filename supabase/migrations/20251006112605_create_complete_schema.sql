/*
  # Create Complete Database Schema for SiteSprint

  ## Overview
  This migration creates all necessary tables and storage buckets for the SiteSprint application,
  including orders management, canvas pages, and file storage with proper Row Level Security.

  ## New Tables
  
  ### orders
  - `id` (uuid, primary key) - Unique order identifier
  - `order_id` (text, unique) - Human-readable order ID (e.g., ORDER-123456)
  - `name` (text) - Customer name
  - `email` (text) - Customer email address
  - `package` (text) - Selected package (basic/standard)
  - `hosting` (boolean) - Whether customer selected hosting
  - `description` (text) - Project description
  - `domain` (text, nullable) - Preferred domain name
  - `status` (text) - Order status (pending/processing/completed/cancelled)
  - `created_at` (timestamptz) - Order creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### canvas_pages
  - `id` (uuid, primary key) - Unique page identifier
  - `order_id` (uuid, foreign key) - Reference to orders table
  - `page_number` (integer) - Page sequence number
  - `page_name` (text, nullable) - Custom page name
  - `image_path` (text) - URL/path to canvas image
  - `created_at` (timestamptz) - Page creation timestamp

  ## Storage
  - Creates `canvas-images` bucket for storing sketches and uploaded files
  - Public access enabled for easy retrieval
  
  ## Security
  - RLS enabled on all tables
  - Public can insert orders (for form submissions)
  - Public can read orders (for confirmation pages)
  - Public can insert canvas pages (for submissions)
  - Public can read canvas pages (for order reviews)
  - Storage bucket allows public uploads and reads

  ## Indexes
  - Index on `orders.order_id` for fast lookups
  - Index on `orders.email` for customer queries
  - Index on `canvas_pages.order_id` for efficient joins
*/

-- Create orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text UNIQUE NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  package text NOT NULL DEFAULT 'basic',
  hosting boolean DEFAULT false,
  description text NOT NULL,
  domain text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create canvas_pages table
CREATE TABLE IF NOT EXISTS public.canvas_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  page_number integer NOT NULL,
  page_name text,
  image_path text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_orders_order_id ON public.orders(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_email ON public.orders(email);
CREATE INDEX IF NOT EXISTS idx_canvas_pages_order_id ON public.canvas_pages(order_id);

-- Enable Row Level Security
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.canvas_pages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can insert orders" ON public.orders;
DROP POLICY IF EXISTS "Anyone can read orders" ON public.orders;
DROP POLICY IF EXISTS "Anyone can insert canvas pages" ON public.canvas_pages;
DROP POLICY IF EXISTS "Anyone can read canvas pages" ON public.canvas_pages;

-- Create RLS policies for orders (public access for submissions)
CREATE POLICY "Anyone can insert orders"
  ON public.orders
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read orders"
  ON public.orders
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Create RLS policies for canvas_pages (public access for submissions)
CREATE POLICY "Anyone can insert canvas pages"
  ON public.canvas_pages
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can read canvas pages"
  ON public.canvas_pages
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Create storage bucket for canvas images
INSERT INTO storage.buckets (id, name, public)
VALUES ('canvas-images', 'canvas-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage policies
DROP POLICY IF EXISTS "Anyone can upload images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read images" ON storage.objects;

CREATE POLICY "Anyone can upload images"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'canvas-images');

CREATE POLICY "Anyone can read images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'canvas-images');

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to orders table
DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();