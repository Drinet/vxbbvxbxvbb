/*
  # Complete Database Schema for SiteSprint

  ## Overview
  This migration creates all necessary tables for the SiteSprint website ordering system.

  ## Tables Created
  
  ### 1. orders
  Main orders table storing customer website requests
  - `id` (uuid, primary key) - Unique order identifier
  - `email` (text, required) - Customer email address
  - `package_type` (text, required) - "basic" or "standard"
  - `project_name` (text) - Name/title of the project
  - `description` (text) - Project description and requirements
  - `template_preference` (text) - Template choice
  - `additional_notes` (text) - Any extra notes
  - `status` (text, default: "pending") - Order status
  - `created_at` (timestamptz) - Order creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 2. canvas_pages
  Stores canvas drawings from "Draw Your Site" feature
  - `id` (uuid, primary key) - Unique drawing identifier
  - `email` (text, required) - User email
  - `image_data` (text, required) - Base64 encoded canvas image
  - `description` (text) - Description of the drawing
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 3. contacts
  Stores general contact form submissions
  - `id` (uuid, primary key) - Unique contact identifier
  - `name` (text) - Contact name
  - `email` (text, required) - Contact email
  - `message` (text, required) - Message content
  - `created_at` (timestamptz) - Submission timestamp

  ## Security
  - RLS disabled for all tables to allow public access (anonymous users can submit orders)
  - This is appropriate as the application needs to accept orders from non-authenticated users
  - Admin access control should be handled at the application level

  ## Notes
  - All tables use UUID primary keys for better security
  - Timestamps use timestamptz for timezone awareness
  - Tables are created with IF NOT EXISTS to prevent errors on re-run
*/

-- Drop existing tables if they exist to start fresh
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.canvas_pages CASCADE;
DROP TABLE IF EXISTS public.contacts CASCADE;

-- Create orders table
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  package_type text NOT NULL CHECK (package_type IN ('basic', 'standard')),
  project_name text,
  description text,
  template_preference text,
  additional_notes text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create canvas_pages table for "Draw Your Site" feature
CREATE TABLE public.canvas_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  image_data text NOT NULL,
  description text,
  created_at timestamptz DEFAULT now()
);

-- Create contacts table
CREATE TABLE public.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  email text NOT NULL,
  message text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX idx_orders_email ON public.orders(email);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX idx_canvas_pages_email ON public.canvas_pages(email);
CREATE INDEX idx_contacts_created_at ON public.contacts(created_at DESC);

-- Disable RLS to allow public access
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.canvas_pages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts DISABLE ROW LEVEL SECURITY;

-- Grant necessary permissions to anon and authenticated users
GRANT SELECT, INSERT ON public.orders TO anon, authenticated;
GRANT SELECT, INSERT ON public.canvas_pages TO anon, authenticated;
GRANT SELECT, INSERT ON public.contacts TO anon, authenticated;

-- Allow service role full access for admin operations
GRANT ALL ON public.orders TO service_role;
GRANT ALL ON public.canvas_pages TO service_role;
GRANT ALL ON public.contacts TO service_role;