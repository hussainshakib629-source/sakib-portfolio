-- =============================================================================
-- SAKIB PERSONAL PORTFOLIO & CMS — SUPABASE POSTGRESQL SCHEMA
-- File: supabase/schema.sql
-- Execution order: 1. schema.sql -> 2. rls-policies.sql -> 3. storage-policies.sql -> 4. seed.sql
-- Safe & repeatable (uses IF NOT EXISTS / CREATE OR REPLACE).
-- =============================================================================

-- Enable UUID generation helper if not already active
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- Shared trigger function to automatically update `updated_at`
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 0. ADMIN USERS (Single-Administrator Authorization Registry)
-- Only users listed in this table are granted admin privileges by RLS.
-- Add your manually created Supabase Auth user via SQL Editor (see README.md).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Security helper function checked by RLS policies across tables & storage
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.admin_users au
      WHERE au.user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 1. PROFILES (Owner Identity, Hero, About, Contact Details)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL DEFAULT 'MOHAMMAD SHAHADAT HOSSEN SAKIB',
  brand_name text NOT NULL DEFAULT 'SAKIB',
  professional_title text NOT NULL DEFAULT 'Creative Professional & Multi-Skilled Digital Creator',
  hero_badge text NOT NULL DEFAULT 'Creative Professional',
  hero_intro text NOT NULL DEFAULT 'I combine creativity, technology and digital strategy to create meaningful digital experiences.',
  hero_cta_primary text NOT NULL DEFAULT 'Explore My Work',
  hero_cta_secondary text NOT NULL DEFAULT 'Let''s Work Together',
  hero_tagline text NOT NULL DEFAULT 'Dream Create Grow',
  intro_video_url text DEFAULT '',
  about_heading text NOT NULL DEFAULT 'Designing With Purpose & Precision',
  bio text DEFAULT '',
  creative_philosophy text DEFAULT '',
  working_approach text DEFAULT '',
  profile_image_url text DEFAULT '',
  profile_image_path text DEFAULT '',
  cv_url text DEFAULT '',
  cv_path text DEFAULT '',
  email text DEFAULT '',
  phone text DEFAULT '',
  whatsapp text DEFAULT '',
  location text DEFAULT '',
  contact_intro text NOT NULL DEFAULT 'Have a project in mind or want to collaborate? Feel free to reach out—I''d love to hear from you.',
  availability_status text DEFAULT 'Available for select projects',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON public.profiles(is_active);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. SKILLS (Percentage may be NULL until supplied by Admin; 0-100 validated)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL DEFAULT 'General',
  icon text NOT NULL DEFAULT 'sparkles',
  description text DEFAULT '',
  percentage integer NULL CHECK (percentage IS NULL OR (percentage >= 0 AND percentage <= 100)),
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_skills_order_visible ON public.skills(is_visible, display_order);

DROP TRIGGER IF EXISTS trg_skills_updated_at ON public.skills;
CREATE TRIGGER trg_skills_updated_at
  BEFORE UPDATE ON public.skills
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. SERVICES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'layers',
  image_url text DEFAULT '',
  image_path text DEFAULT '',
  category text NOT NULL DEFAULT 'Digital Solutions',
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_services_published_order ON public.services(is_published, display_order);

DROP TRIGGER IF EXISTS trg_services_updated_at ON public.services;
CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. PROJECTS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE,
  category text NOT NULL DEFAULT 'General',
  cover_image_url text DEFAULT '',
  cover_image_path text DEFAULT '',
  description text NOT NULL DEFAULT '',
  details text DEFAULT '',
  tools_used text[] NOT NULL DEFAULT '{}',
  project_url text DEFAULT '',
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_published_order ON public.projects(is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON public.projects(is_featured) WHERE is_published = true;

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. PROJECT IMAGES (Multi-image gallery per project)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.project_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  image_path text DEFAULT '',
  alt_text text DEFAULT '',
  caption text DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_project_images_project_id ON public.project_images(project_id, display_order);

DROP TRIGGER IF EXISTS trg_project_images_updated_at ON public.project_images;
CREATE TRIGGER trg_project_images_updated_at
  BEFORE UPDATE ON public.project_images
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 6. EXPERIENCES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  position text NOT NULL,
  company text NOT NULL,
  employment_type text DEFAULT 'Full-time',
  location text DEFAULT '',
  start_date text NOT NULL DEFAULT '',
  end_date text DEFAULT '',
  is_current boolean NOT NULL DEFAULT false,
  description text DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_experiences_visible_order ON public.experiences(is_visible, display_order);

DROP TRIGGER IF EXISTS trg_experiences_updated_at ON public.experiences;
CREATE TRIGGER trg_experiences_updated_at
  BEFORE UPDATE ON public.experiences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 7. EDUCATION
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution text NOT NULL,
  degree text NOT NULL,
  subject text DEFAULT '',
  start_date text NOT NULL DEFAULT '',
  end_date text DEFAULT '',
  description text DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_education_visible_order ON public.education(is_visible, display_order);

DROP TRIGGER IF EXISTS trg_education_updated_at ON public.education;
CREATE TRIGGER trg_education_updated_at
  BEFORE UPDATE ON public.education
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 8. CERTIFICATES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  issuing_organization text NOT NULL,
  issue_date text DEFAULT '',
  credential_id text DEFAULT '',
  verification_url text DEFAULT '',
  image_url text DEFAULT '',
  image_path text DEFAULT '',
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_certificates_visible_order ON public.certificates(is_visible, display_order);

DROP TRIGGER IF EXISTS trg_certificates_updated_at ON public.certificates;
CREATE TRIGGER trg_certificates_updated_at
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 9. STATISTICS (Genuine metrics entered by Admin only)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.statistics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  value text NOT NULL,
  icon text NOT NULL DEFAULT 'award',
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_statistics_visible_order ON public.statistics(is_visible, display_order);

DROP TRIGGER IF EXISTS trg_statistics_updated_at ON public.statistics;
CREATE TRIGGER trg_statistics_updated_at
  BEFORE UPDATE ON public.statistics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. TESTIMONIALS (Section hidden publicly unless genuine rows are visible)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  client_designation text DEFAULT '',
  client_image_url text DEFAULT '',
  client_image_path text DEFAULT '',
  testimonial_text text NOT NULL,
  rating integer NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  is_visible boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_testimonials_visible_order ON public.testimonials(is_visible, display_order);

DROP TRIGGER IF EXISTS trg_testimonials_updated_at ON public.testimonials;
CREATE TRIGGER trg_testimonials_updated_at
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. SOCIAL LINKS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL,
  label text NOT NULL,
  url text NOT NULL,
  icon text NOT NULL DEFAULT 'globe',
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_social_links_visible_order ON public.social_links(is_visible, display_order);

DROP TRIGGER IF EXISTS trg_social_links_updated_at ON public.social_links;
CREATE TRIGGER trg_social_links_updated_at
  BEFORE UPDATE ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 12. CONTACT MESSAGES (Private — Admin Read/Manage Only)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL DEFAULT 'General Inquiry',
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_read_created ON public.contact_messages(is_read, created_at DESC);

DROP TRIGGER IF EXISTS trg_contact_messages_updated_at ON public.contact_messages;
CREATE TRIGGER trg_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 13. SITE SETTINGS (SEO, Branding, Theme Customizer, Section Visibility)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_name text NOT NULL DEFAULT 'SAKIB',
  logo_url text DEFAULT '',
  logo_path text DEFAULT '',
  favicon_url text DEFAULT '',
  favicon_path text DEFAULT '',
  seo_title text NOT NULL DEFAULT 'SAKIB — Mohammad Shahadat Hossen Sakib | Creative Professional',
  seo_description text NOT NULL DEFAULT 'Portfolio of Mohammad Shahadat Hossen Sakib — Creative Professional & Multi-Skilled Digital Creator specializing in Digital Marketing, Graphic Design, Web Development, UI/UX, and Motion.',
  og_image_url text DEFAULT '',
  og_image_path text DEFAULT '',
  canonical_url text DEFAULT '',
  copyright_text text NOT NULL DEFAULT '© 2026 MOHAMMAD SHAHADAT HOSSEN SAKIB. All rights reserved.',
  theme_config jsonb NOT NULL DEFAULT '{
    "bgPrimary": "#F0EDE4",
    "bgSecondary": "#E5E0D4",
    "softSage": "#D6C5A7",
    "primarySage": "#47736C",
    "deepSage": "#173B3A",
    "forestTeal": "#285653",
    "warmCopper": "#B88D63",
    "champagne": "#D6C5A7",
    "textDark": "#202927",
    "textSecondary": "#4E5D59",
    "surfaceWhite": "#FAF8F3",
    "borderColor": "#D8D2C5",
    "buttonBg": "#B88D63",
    "buttonText": "#FFFFFF"
  }'::jsonb,
  section_visibility jsonb NOT NULL DEFAULT '{
    "hero": true,
    "about": true,
    "services": true,
    "statistics": true,
    "skills": true,
    "portfolio": true,
    "experience": true,
    "education": true,
    "certificates": true,
    "testimonials": true,
    "contact": true
  }'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 14. NAVIGATION ITEMS
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.navigation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  href text NOT NULL,
  is_cta boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_navigation_items_order ON public.navigation_items(is_visible, display_order);

DROP TRIGGER IF EXISTS trg_navigation_items_updated_at ON public.navigation_items;
CREATE TRIGGER trg_navigation_items_updated_at
  BEFORE UPDATE ON public.navigation_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 15. MEDIA ASSETS (Centralized Media Library Metadata & Alt Text)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket_name text NOT NULL,
  file_path text NOT NULL,
  public_url text NOT NULL,
  file_name text NOT NULL,
  mime_type text DEFAULT '',
  file_size bigint DEFAULT 0,
  alt_text text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bucket_name, file_path)
);

CREATE INDEX IF NOT EXISTS idx_media_assets_bucket ON public.media_assets(bucket_name, created_at DESC);

DROP TRIGGER IF EXISTS trg_media_assets_updated_at ON public.media_assets;
CREATE TRIGGER trg_media_assets_updated_at
  BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
