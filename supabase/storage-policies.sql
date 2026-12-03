-- =============================================================================
-- SAKIB PERSONAL PORTFOLIO & CMS — SUPABASE STORAGE BUCKETS & POLICIES
-- File: supabase/storage-policies.sql
-- Execution order: 3 (after rls-policies.sql)
-- =============================================================================

-- 1. Create / Update all 5 Storage Buckets safely
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'profile-images',
    'profile-images',
    true,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
  ),
  (
    'project-images',
    'project-images',
    true,
    10485760, -- 10 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  ),
  (
    'certificates',
    'certificates',
    true,
    10485760, -- 10 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'cv-documents',
    'cv-documents',
    true,
    10485760, -- 10 MB
    ARRAY[
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
  ),
  (
    'general-media',
    'general-media',
    true,
    52428800, -- 50 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf', 'video/mp4', 'video/webm']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Storage Object RLS Policies (Public Read for Portfolio Buckets, Admin-Only Write)
DROP POLICY IF EXISTS "portfolio_storage_public_read" ON storage.objects;
CREATE POLICY "portfolio_storage_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'cv-documents', 'general-media')
  );

DROP POLICY IF EXISTS "portfolio_storage_admin_insert" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_admin()
    AND bucket_id IN ('profile-images', 'project-images', 'certificates', 'cv-documents', 'general-media')
  );

DROP POLICY IF EXISTS "portfolio_storage_admin_update" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    public.is_admin()
    AND bucket_id IN ('profile-images', 'project-images', 'certificates', 'cv-documents', 'general-media')
  )
  WITH CHECK (
    public.is_admin()
    AND bucket_id IN ('profile-images', 'project-images', 'certificates', 'cv-documents', 'general-media')
  );

DROP POLICY IF EXISTS "portfolio_storage_admin_delete" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    public.is_admin()
    AND bucket_id IN ('profile-images', 'project-images', 'certificates', 'cv-documents', 'general-media')
  );
