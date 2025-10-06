/*
  # Fix Storage RLS Policies for Canvas Images

  1. Storage Bucket Setup
    - Create canvas-images bucket if it doesn't exist
    - Configure bucket for public access
  
  2. Security Policies
    - Allow public INSERT for canvas images (no auth required)
    - Allow public SELECT for viewing images
    - Storage objects will be publicly accessible via URLs
  
  Notes:
    - Canvas images need to be uploadable without authentication
    - Images are publicly viewable once uploaded
    - Bucket is configured for public access to support email delivery
*/

-- Create canvas-images bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('canvas-images', 'canvas-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow public upload to canvas-images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read from canvas-images" ON storage.objects;

-- Allow anyone to upload to canvas-images bucket
CREATE POLICY "Allow public upload to canvas-images"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'canvas-images');

-- Allow anyone to read from canvas-images bucket
CREATE POLICY "Allow public read from canvas-images"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'canvas-images');