-- =============================================================================
-- SAKIB PERSONAL PORTFOLIO & CMS — ROW LEVEL SECURITY (RLS) POLICIES
-- File: supabase/rls-policies.sql
-- Execution order: 2 (after schema.sql)
-- =============================================================================

-- Enable RLS on ALL tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 0. ADMIN_USERS (No public access, no client-side insert/update/delete)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "admin_users_select_admin" ON public.admin_users;
CREATE POLICY "admin_users_select_admin"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() AND public.is_admin());

-- -----------------------------------------------------------------------------
-- 1. PROFILES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_public_read" ON public.profiles;
CREATE POLICY "profiles_public_read"
  ON public.profiles FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "profiles_admin_insert" ON public.profiles;
CREATE POLICY "profiles_admin_insert"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "profiles_admin_delete" ON public.profiles;
CREATE POLICY "profiles_admin_delete"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 2. SKILLS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "skills_public_read" ON public.skills;
CREATE POLICY "skills_public_read"
  ON public.skills FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "skills_admin_write" ON public.skills;
CREATE POLICY "skills_admin_write"
  ON public.skills FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 3. SERVICES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "services_public_read" ON public.services;
CREATE POLICY "services_public_read"
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "services_admin_write" ON public.services;
CREATE POLICY "services_admin_write"
  ON public.services FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. PROJECTS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "projects_public_read" ON public.projects;
CREATE POLICY "projects_public_read"
  ON public.projects FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "projects_admin_write" ON public.projects;
CREATE POLICY "projects_admin_write"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 5. PROJECT_IMAGES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "project_images_public_read" ON public.project_images;
CREATE POLICY "project_images_public_read"
  ON public.project_images FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_images.project_id AND p.is_published = true
    )
  );

DROP POLICY IF EXISTS "project_images_admin_write" ON public.project_images;
CREATE POLICY "project_images_admin_write"
  ON public.project_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 6. EXPERIENCES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "experiences_public_read" ON public.experiences;
CREATE POLICY "experiences_public_read"
  ON public.experiences FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "experiences_admin_write" ON public.experiences;
CREATE POLICY "experiences_admin_write"
  ON public.experiences FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 7. EDUCATION
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "education_public_read" ON public.education;
CREATE POLICY "education_public_read"
  ON public.education FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "education_admin_write" ON public.education;
CREATE POLICY "education_admin_write"
  ON public.education FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 8. CERTIFICATES
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "certificates_public_read" ON public.certificates;
CREATE POLICY "certificates_public_read"
  ON public.certificates FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "certificates_admin_write" ON public.certificates;
CREATE POLICY "certificates_admin_write"
  ON public.certificates FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 9. STATISTICS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "statistics_public_read" ON public.statistics;
CREATE POLICY "statistics_public_read"
  ON public.statistics FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "statistics_admin_write" ON public.statistics;
CREATE POLICY "statistics_admin_write"
  ON public.statistics FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 10. TESTIMONIALS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "testimonials_public_read" ON public.testimonials;
CREATE POLICY "testimonials_public_read"
  ON public.testimonials FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "testimonials_admin_write" ON public.testimonials;
CREATE POLICY "testimonials_admin_write"
  ON public.testimonials FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 11. SOCIAL_LINKS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "social_links_public_read" ON public.social_links;
CREATE POLICY "social_links_public_read"
  ON public.social_links FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "social_links_admin_write" ON public.social_links;
CREATE POLICY "social_links_admin_write"
  ON public.social_links FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 12. CONTACT_MESSAGES (Private! Public can INSERT only; Admin reads/manages)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "contact_messages_public_insert" ON public.contact_messages;
CREATE POLICY "contact_messages_public_insert"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(full_name)) BETWEEN 2 AND 150
    AND char_length(trim(email)) BETWEEN 5 AND 200
    AND position('@' in email) > 1
    AND char_length(trim(subject)) BETWEEN 1 AND 200
    AND char_length(trim(message)) BETWEEN 5 AND 5000
    AND is_read = false
  );

DROP POLICY IF EXISTS "contact_messages_admin_select" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_select"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_update" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_update"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "contact_messages_admin_delete" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_delete"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- -----------------------------------------------------------------------------
-- 13. SITE_SETTINGS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "site_settings_public_read" ON public.site_settings;
CREATE POLICY "site_settings_public_read"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "site_settings_admin_write" ON public.site_settings;
CREATE POLICY "site_settings_admin_write"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 14. NAVIGATION_ITEMS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "navigation_items_public_read" ON public.navigation_items;
CREATE POLICY "navigation_items_public_read"
  ON public.navigation_items FOR SELECT
  TO anon, authenticated
  USING (is_visible = true OR public.is_admin());

DROP POLICY IF EXISTS "navigation_items_admin_write" ON public.navigation_items;
CREATE POLICY "navigation_items_admin_write"
  ON public.navigation_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 15. MEDIA_ASSETS
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "media_assets_public_read" ON public.media_assets;
CREATE POLICY "media_assets_public_read"
  ON public.media_assets FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "media_assets_admin_write" ON public.media_assets;
CREATE POLICY "media_assets_admin_write"
  ON public.media_assets FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
