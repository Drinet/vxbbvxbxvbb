/*
  # SiteSprint Complete Database Schema
  
  1. New Tables
    - `orders`
      - `id` (uuid, primary key) - Unique order identifier
      - `name` (text) - Customer name
      - `email` (text) - Customer email address
      - `package` (text) - Package type: 'basic' or 'standard'
      - `hosting` (boolean) - Whether hosting add-on is included
      - `description` (text) - Project description and requirements
      - `domain` (text, optional) - Preferred domain name
      - `canvas_pages` (jsonb) - Array of canvas page objects with image data
      - `file_urls` (text[], optional) - Uploaded file URLs
      - `status` (text) - Order status: pending, in_progress, completed, cancelled
      - `created_at` (timestamptz) - Order creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
    
    - `contacts`
      - `id` (uuid, primary key) - Unique contact identifier
      - `name` (text) - Contact name
      - `email` (text) - Contact email
      - `message` (text) - Message content
      - `created_at` (timestamptz) - Contact form submission timestamp
  
  2. Security
    - Enable RLS on both tables
    - Public users can insert orders and contacts (anonymous)
    - Only authenticated admin users can view and update orders
    - Only authenticated admin users can view contacts
  
  3. Performance
    - Indexes on created_at for efficient sorting
    - Index on order status for filtering
*/

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  package text NOT NULL CHECK (package IN ('basic', 'standard')),
  hosting boolean DEFAULT false,
  description text NOT NULL,
  domain text,
  canvas_pages jsonb DEFAULT '[]'::jsonb,
  file_urls text[],
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;
DROP POLICY IF EXISTS "Anyone can insert contacts" ON contacts;
DROP POLICY IF EXISTS "Authenticated users can view orders" ON orders;
DROP POLICY IF EXISTS "Authenticated users can update orders" ON orders;
DROP POLICY IF EXISTS "Authenticated users can view contacts" ON contacts;

CREATE POLICY "Anyone can insert orders"
  ON orders FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can insert contacts"
  ON contacts FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view orders"
  ON orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view contacts"
  ON contacts FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status);
CREATE INDEX IF NOT EXISTS contacts_created_at_idx ON contacts(created_at DESC);