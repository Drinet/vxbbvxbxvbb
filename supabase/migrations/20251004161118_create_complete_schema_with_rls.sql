/*
  # Complete Database Schema with RLS

  1. New Tables
    - `orders`
      - `id` (uuid, primary key) - Unique order identifier
      - `order_id` (text, unique) - Human-readable order ID
      - `name` (text) - Customer name
      - `email` (text) - Customer email
      - `package` (text) - Package type (basic/standard)
      - `hosting` (boolean) - Whether hosting is included
      - `domain` (text, nullable) - Custom domain if provided
      - `description` (text) - Project description
      - `status` (text) - Order status (pending/in_progress/completed/cancelled)
      - `created_at` (timestamptz) - When order was created
      - `updated_at` (timestamptz) - When order was last updated
    
    - `canvas_pages`
      - `id` (uuid, primary key) - Unique page identifier
      - `order_id` (uuid, foreign key) - Reference to orders table
      - `page_number` (integer) - Page number in sequence
      - `page_name` (text, nullable) - Optional page name/title
      - `image_path` (text) - URL to the canvas image
      - `created_at` (timestamptz) - When page was created
    
    - `contact_messages`
      - `id` (uuid, primary key) - Unique message identifier
      - `name` (text) - Sender name
      - `email` (text) - Sender email
      - `message` (text) - Message content
      - `status` (text) - Message status (new/read/archived)
      - `created_at` (timestamptz) - When message was received

  2. Security
    - Enable RLS on all tables
    - Public can insert orders, canvas_pages, and contact_messages
    - Only authenticated users (admins) can view and update
*/

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text UNIQUE NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  package text NOT NULL,
  hosting boolean DEFAULT false,
  domain text,
  description text NOT NULL,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create canvas_pages table
CREATE TABLE IF NOT EXISTS canvas_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  page_number integer NOT NULL,
  page_name text,
  image_path text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create contact_messages table
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  status text DEFAULT 'new',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE canvas_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Orders policies: Public can insert, authenticated can view all
CREATE POLICY "Anyone can create orders"
  ON orders FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (true);

-- Canvas pages policies: Public can insert, authenticated can view all
CREATE POLICY "Anyone can create canvas pages"
  ON canvas_pages FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all canvas pages"
  ON canvas_pages FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update canvas pages"
  ON canvas_pages FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete canvas pages"
  ON canvas_pages FOR DELETE
  TO authenticated
  USING (true);

-- Contact messages policies: Public can insert, authenticated can view all
CREATE POLICY "Anyone can create contact messages"
  ON contact_messages FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all messages"
  ON contact_messages FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update messages"
  ON contact_messages FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete messages"
  ON contact_messages FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_canvas_pages_order_id ON canvas_pages(order_id);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages(created_at DESC);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for orders table
DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();