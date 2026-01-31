-- deeptether Storage Setup
-- Run this in Supabase SQL Editor

-- Create photos bucket (publicly readable, authenticated writable)
INSERT INTO storage.buckets (id, name, public)
VALUES ('photos', 'photos', true);

-- Set storage policies
-- Allow authenticated users to upload photos
CREATE POLICY "Users can upload photos"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'photos' AND
    auth.uid() = (storage.foldername(name))[1]::uuid
  );

-- Allow users to update their own photos
CREATE POLICY "Users can update own photos"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'photos' AND
    auth.uid() = (storage.foldername(name))[1]::uuid
  );

-- Allow anyone to view photos (they're public)
CREATE POLICY "Anyone can view photos"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'photos');

-- Allow users to delete their own photos
CREATE POLICY "Users can delete own photos"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'photos' AND
    auth.uid() = (storage.foldername(name))[1]::uuid
  );

-- Note: Configure RLS on the storage.objects table
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
