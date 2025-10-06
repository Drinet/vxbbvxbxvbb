/*
  # Fix RLS Policies for Public Access
  
  1. Changes
    - Add policies that allow both 'anon' and 'public' roles to insert
    - This ensures anonymous users from the frontend can create orders
  
  2. Security
    - Maintains security by only allowing inserts from public
    - Admins still need authentication to view/manage data
*/

-- Drop existing insert policies
DROP POLICY IF EXISTS "Anyone can create orders" ON orders;
DROP POLICY IF EXISTS "Anyone can create canvas pages" ON canvas_pages;
DROP POLICY IF EXISTS "Anyone can create contact messages" ON contact_messages;

-- Create new policies that work with both anon and public roles
CREATE POLICY "Public can create orders"
  ON orders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can create canvas pages"
  ON canvas_pages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can create contact messages"
  ON contact_messages FOR INSERT
  WITH CHECK (true);