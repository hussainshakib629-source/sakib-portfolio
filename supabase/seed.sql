-- =============================================================================
-- SAKIB PERSONAL PORTFOLIO & CMS — INITIAL SAFE SEED DATA
-- File: supabase/seed.sql
-- Execution order: 4 (after storage-policies.sql)
-- NOTE: Does NOT fabricate projects, services, experience, stats, or testimonials.
--       Seeds ONLY the owner's initial identity, site settings, navigation,
--       and the 9 requested initial skills with NULL percentage until set by Admin.
-- =============================================================================

-- 1. Initial Active Profile (inserted only if profiles is empty)
INSERT INTO public.profiles (
  full_name,
  brand_name,
  professional_title,
  hero_badge,
  hero_intro,
  hero_cta_primary,
  hero_cta_secondary,
  hero_tagline,
  about_heading,
  profile_image_url,
  contact_intro,
  availability_status,
  is_active
)
SELECT
  'MOHAMMAD SHAHADAT HOSSEN SAKIB',
  'SAKIB',
  'Digital Creative | Designer | Developer',
  'Creative Professional',
  'I combine creativity, technology and digital strategy to create meaningful digital experiences.',
  'Explore My Work',
  'Let''s Work Together',
  'Dream Create Grow',
  'Designing With Purpose & Precision',
  './assets/images/sakib-profile-cutout.png',
  'Have a project in mind or want to collaborate? Feel free to reach out—I''d love to hear from you.',
  'Available for select projects',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.profiles);

-- 2. Default Site Settings (Sage Green & Ivory Preset)
INSERT INTO public.site_settings (
  site_name,
  seo_title,
  seo_description,
  copyright_text
)
SELECT
  'SAKIB',
  'SAKIB — Mohammad Shahadat Hossen Sakib | Creative Professional',
  'Personal portfolio of Mohammad Shahadat Hossen Sakib — Creative Professional & Multi-Skilled Digital Creator.',
  '© 2026 MOHAMMAD SHAHADAT HOSSEN SAKIB. All rights reserved.'
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

-- 3. Default Navigation Items
INSERT INTO public.navigation_items (label, href, is_cta, display_order, is_visible)
SELECT v.label, v.href, v.is_cta, v.display_order, true
FROM (
  VALUES
    ('Home', '#home', false, 1),
    ('About', '#about', false, 2),
    ('Skills', '#skills', false, 3),
    ('Services', '#services', false, 4),
    ('Portfolio', '#portfolio', false, 5),
    ('Experience', '#experience', false, 6),
    ('Contact', '#contact', false, 7),
    ('Contact Me', '#contact', true, 8)
) AS v(label, href, is_cta, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.navigation_items);

-- 4. Nine Initial Skills (percentage intentionally NULL — never fabricated!)
INSERT INTO public.skills (name, category, icon, description, percentage, display_order, is_visible)
SELECT v.name, v.category, v.icon, v.description, NULL::integer, v.display_order, true
FROM (
  VALUES
    ('Digital Marketing', 'Marketing & Growth', 'megaphone', 'Strategic campaign planning, audience growth, and data-backed digital reach.', 1),
    ('Graphic Design', 'Visual Design', 'pen-tool', 'Clean visual identity, editorial layouts, branding assets, and print-ready graphics.', 2),
    ('Web Development', 'Engineering', 'monitor', 'Modern responsive websites and interactive front-end digital experiences.', 3),
    ('Video Editing', 'Production', 'clapperboard', 'Story-driven pacing, clean cuts, color grading, and engaging visual narratives.', 4),
    ('Content Creation', 'Creative Media', 'wand-sparkles', 'Purposeful digital storytelling crafted across visual and written formats.', 5),
    ('Social Media Marketing', 'Marketing & Growth', 'share-2', 'Platform-native content systems and consistent audience engagement strategies.', 6),
    ('UI/UX Design', 'Visual Design', 'pencil-ruler', 'User-centered interfaces, wireframes, and calm, intuitive product experiences.', 7),
    ('Adobe Stock Contributor', 'Creative Media', 'image', 'Commercial-grade vector, illustration, and visual asset creation for global licensing.', 8),
    ('Animation & Motion Graphics', 'Production', 'video', 'Refined motion systems, kinetic typography, and engaging animated visuals.', 9)
) AS v(name, category, icon, description, display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.skills);

-- =============================================================================
-- IMPORTANT FINAL MANUAL STEP — LINK YOUR SINGLE ADMIN ACCOUNT
-- 1. In Supabase Dashboard -> Authentication -> Users -> "Add User" (Create User)
--    with your admin email & strong password (Disable public signups in Auth Settings!).
-- 2. Copy the created User's UUID and Email, then run:
--
--    INSERT INTO public.admin_users (user_id, email)
--    VALUES ('PASTE-YOUR-AUTH-USER-UUID-HERE', 'your-admin-email@example.com')
--    ON CONFLICT (user_id) DO NOTHING;
-- =============================================================================
