/*
  # Create Orders and Canvas Pages Tables

  1. New Tables
    - `orders`
      - `id` (bigint, primary key, auto-increment)
      - `order_id` (text, unique, the display order ID)
      - `name` (text, customer name)
      - `email` (text, customer email)
      - `package` (text, package type: basic or standard)
      - `hosting` (boolean, hosting option)
      - `description` (text, project description)
      - `domain` (text, optional domain preference)
      - `created_at` (timestamptz, order creation time)
      - `status` (text, order status, default 'pending')
    
    - `canvas_pages`
      - `id` (bigint, primary key, auto-increment)
      - `order_id` (bigint, foreign key to orders.id)
      - `page_number` (integer, page number)
      - `page_name` (text, optional page name)
      - `image_path` (text, public URL to the image)
      - `created_at` (timestamptz, creation time)
  
  2. Security
    - Enable RLS on both tables
    - Allow public INSERT for orders (no auth required for form submission)
    - Allow public INSERT for canvas_pages (no auth required)
    - Allow public SELECT for viewing data
  
  Notes:
    - Orders need to be submittable without authentication
    - Canvas pages are linked to orders via foreign key
    - All data is publicly readable for admin dashboard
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
TO public
WITH CHECK (true);

CREATE POLICY "Allow public select from orders"
ON orders FOR SELECT
TO public
USING (true);

-- Canvas pages policies (public access for form submission)
CREATE POLICY "Allow public insert to canvas_pages"
ON canvas_pages FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "Allow public select from canvas_pages"
ON canvas_pages FOR SELECT
TO public
USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_orders_order_id ON orders(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_canvas_pages_order_id ON canvas_pages(order_id);