/*
  # Initial Database Schema Setup
  
  1. New Tables
    - `orders` - Stores customer order information
      - `id` (uuid, primary key) - Unique order identifier
      - `name` (text) - Customer name
      - `email` (text) - Customer email address
      - `phone` (text) - Customer phone number (optional)
      - `package_type` (text) - Selected package (Basic or Standard)
      - `total_price` (numeric) - Order total price
      - `status` (text) - Order status (default: 'pending')
      - `created_at` (timestamptz) - Order creation timestamp
    
    - `canvas_pages` - Stores customer sketch/drawing submissions
      - `id` (uuid, primary key) - Unique page identifier
      - `order_id` (uuid) - References orders table
      - `image_data` (text) - Base64 encoded image data
      - `created_at` (timestamptz) - Creation timestamp
  
  2. Security
    - Disable RLS for public access to both tables
    - This allows anonymous order submissions without authentication
  
  3. Storage
    - Create 'sketches' bucket for uploaded drawings
    - Enable public access for uploaded sketches
*/

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  package_type text NOT NULL,
  total_price numeric(10,2) NOT NULL,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create canvas_pages table
CREATE TABLE IF NOT EXISTS canvas_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  image_data text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Disable RLS for public access
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE canvas_pages DISABLE ROW LEVEL SECURITY;

-- Create storage bucket for sketches
INSERT INTO storage.buckets (id, name, public)
VALUES ('sketches', 'sketches', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for public access
CREATE POLICY "Public can upload sketches"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'sketches');

CREATE POLICY "Public can view sketches"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'sketches');
