/**
 * Supabase Data & Storage API Layer
 * ---------------------------------------------------------------------------
 * Handles all live PostgreSQL queries, mutations, and Storage file uploads/deletes.
 * When Supabase credentials are not yet configured, returns a clean non-fake
 * baseline (owner name/title, 9 skills with percentage=null, empty content arrays).
 */
import { DEFAULT_SECTION_VISIBILITY, DEFAULT_THEME, STORAGE_BUCKETS, isSupabaseConfigured } from './config.js';
import { getSupabase } from './supabase.js';
import { slugify } from './utils.js';

const BASELINE_INITIAL_SKILLS = [
  { id: 'init-1', name: 'Digital Marketing', category: 'Marketing & Growth', icon: 'megaphone', description: 'Strategic campaign planning, audience growth, and data-backed digital reach.', percentage: null, display_order: 1, is_visible: true },
  { id: 'init-2', name: 'Graphic Design', category: 'Visual Design', icon: 'pen-tool', description: 'Clean visual identity, editorial layouts, branding assets, and print-ready graphics.', percentage: null, display_order: 2, is_visible: true },
  { id: 'init-3', name: 'Web Development', category: 'Engineering', icon: 'monitor', description: 'Modern responsive websites and interactive front-end digital experiences.', percentage: null, display_order: 3, is_visible: true },
  { id: 'init-4', name: 'Video Editing', category: 'Production', icon: 'clapperboard', description: 'Story-driven pacing, clean cuts, color grading, and engaging visual narratives.', percentage: null, display_order: 4, is_visible: true },
  { id: 'init-5', name: 'Content Creation', category: 'Creative Media', icon: 'wand-sparkles', description: 'Purposeful digital storytelling crafted across visual and written formats.', percentage: null, display_order: 5, is_visible: true },
  { id: 'init-6', name: 'Social Media Marketing', category: 'Marketing & Growth', icon: 'share-2', description: 'Platform-native content systems and consistent audience engagement strategies.', percentage: null, display_order: 6, is_visible: true },
  { id: 'init-7', name: 'UI/UX Design', category: 'Visual Design', icon: 'pencil-ruler', description: 'User-centered interfaces, wireframes, and calm, intuitive product experiences.', percentage: null, display_order: 7, is_visible: true },
  { id: 'init-8', name: 'Adobe Stock Contributor', category: 'Creative Media', icon: 'image', description: 'Commercial-grade vector, illustration, and visual asset creation for global licensing.', percentage: null, display_order: 8, is_visible: true },
  { id: 'init-9', name: 'Animation & Motion Graphics', category: 'Production', icon: 'video', description: 'Refined motion systems, kinetic typography, and engaging animated visuals.', percentage: null, display_order: 9, is_visible: true }
];

const BASELINE_NAV = [
  { id: 'nav-1', label: 'Home', href: '#home', is_cta: false, display_order: 1, is_visible: true },
  { id: 'nav-2', label: 'About', href: '#about', is_cta: false, display_order: 2, is_visible: true },
  { id: 'nav-3', label: 'Skills', href: '#skills', is_cta: false, display_order: 3, is_visible: true },
  { id: 'nav-4', label: 'Services', href: '#services', is_cta: false, display_order: 4, is_visible: true },
  { id: 'nav-5', label: 'Portfolio', href: '#portfolio', is_cta: false, display_order: 5, is_visible: true },
  { id: 'nav-6', label: 'Experience', href: '#experience', is_cta: false, display_order: 6, is_visible: true },
  { id: 'nav-7', label: 'Contact', href: '#contact', is_cta: false, display_order: 7, is_visible: true },
  { id: 'nav-8', label: 'Contact Me', href: '#contact', is_cta: true, display_order: 8, is_visible: true }
];

export function getBaselinePortfolioData() {
  return {
    connected: false,
    profile: {
      full_name: 'MOHAMMAD SHAHADAT HOSSEN SAKIB',
      brand_name: 'SAKIB',
      professional_title: 'Digital Creative | Designer | Developer',
      hero_badge: 'Creative Professional',
      hero_intro: 'I combine creativity, technology and digital strategy to create meaningful digital experiences.',
      hero_cta_primary: 'Explore My Work',
      hero_cta_secondary: "Let's Work Together",
      hero_tagline: 'Dream Create Grow',
      intro_video_url: '',
      about_heading: 'Designing With Purpose & Precision',
      bio: '',
      creative_philosophy: '',
      working_approach: '',
      profile_image_url: './assets/images/sakib-profile-cutout.png',
      cv_url: '',
      email: '',
      phone: '',
      whatsapp: '',
      location: '',
      contact_intro: "Have a project in mind or want to collaborate? Feel free to reach out—I'd love to hear from you.",
      availability_status: 'Available for select projects'
    },
    settings: {
      site_name: 'SAKIB',
      logo_url: '',
      favicon_url: '',
      seo_title: 'SAKIB — Mohammad Shahadat Hossen Sakib | Creative Professional',
      seo_description: 'Portfolio of Mohammad Shahadat Hossen Sakib — Creative Professional & Multi-Skilled Digital Creator.',
      og_image_url: '',
      canonical_url: '',
      copyright_text: '© 2026 MOHAMMAD SHAHADAT HOSSEN SAKIB. All rights reserved.',
      theme_config: { ...DEFAULT_THEME },
      section_visibility: { ...DEFAULT_SECTION_VISIBILITY }
    },
    navigation: BASELINE_NAV,
    skills: BASELINE_INITIAL_SKILLS,
    services: [],
    projects: [],
    experiences: [],
    education: [],
    certificates: [],
    statistics: [],
    testimonials: [],
    socialLinks: []
  };
}

export async function fetchPublicPortfolioData() {
  if (!isSupabaseConfigured()) {
    return getBaselinePortfolioData();
  }
  const supabase = await getSupabase();
  if (!supabase) return getBaselinePortfolioData();

  const [
    profileRes,
    settingsRes,
    navRes,
    skillsRes,
    servicesRes,
    projectsRes,
    experiencesRes,
    educationRes,
    certsRes,
    statsRes,
    testimonialsRes,
    socialsRes
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('is_active', true).limit(1).maybeSingle(),
    supabase.from('site_settings').select('*').eq('is_active', true).limit(1).maybeSingle(),
    supabase.from('navigation_items').select('*').eq('is_visible', true).order('display_order', { ascending: true }),
    supabase.from('skills').select('*').eq('is_visible', true).order('display_order', { ascending: true }),
    supabase.from('services').select('*').eq('is_published', true).order('display_order', { ascending: true }),
    supabase.from('projects').select('*, project_images(*)').eq('is_published', true).order('display_order', { ascending: true }),
    supabase.from('experiences').select('*').eq('is_visible', true).order('display_order', { ascending: true }),
    supabase.from('education').select('*').eq('is_visible', true).order('display_order', { ascending: true }),
    supabase.from('certificates').select('*').eq('is_visible', true).order('display_order', { ascending: true }),
    supabase.from('statistics').select('*').eq('is_visible', true).order('display_order', { ascending: true }),
    supabase.from('testimonials').select('*').eq('is_visible', true).order('display_order', { ascending: true }),
    supabase.from('social_links').select('*').eq('is_visible', true).order('display_order', { ascending: true })
  ]);

  const firstErr = [
    profileRes.error,
    settingsRes.error,
    navRes.error,
    skillsRes.error,
    servicesRes.error,
    projectsRes.error
  ].find(Boolean);

  if (firstErr) {
    throw firstErr;
  }

  const base = getBaselinePortfolioData();
  return {
    connected: true,
    profile: profileRes.data || base.profile,
    settings: settingsRes.data || base.settings,
    navigation: (navRes.data && navRes.data.length > 0) ? navRes.data : base.navigation,
    skills: skillsRes.data || [],
    services: servicesRes.data || [],
    projects: (projectsRes.data || []).map((proj) => ({
      ...proj,
      project_images: (proj.project_images || []).sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
    })),
    experiences: experiencesRes.data || [],
    education: educationRes.data || [],
    certificates: certsRes.data || [],
    statistics: statsRes.data || [],
    testimonials: testimonialsRes.data || [],
    socialLinks: socialsRes.data || []
  };
}

export async function submitContactMessage({ full_name, email, subject, message }) {
  const supabase = await getSupabase();
  if (!supabase) {
    throw new Error('Contact form requires Supabase connection. Please configure js/config.js first.');
  }
  const { error } = await supabase.from('contact_messages').insert([
    {
      full_name: full_name.trim(),
      email: email.trim(),
      subject: subject.trim() || 'General Inquiry',
      message: message.trim(),
      is_read: false
    }
  ]);
  if (error) throw error;
}

/* ===========================================================================
   ADMIN CRUD & STORAGE HELPERS
   =========================================================================== */
export async function fetchTableRows(table, orderColumn = 'display_order', ascending = true) {
  const supabase = await getSupabase();
  const query = supabase.from(table).select('*');
  if (orderColumn) query.order(orderColumn, { ascending });
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchProjectsWithImages() {
  const supabase = await getSupabase();
  const { data, error } = await supabase
    .from('projects')
    .select('*, project_images(*)')
    .order('display_order', { ascending: true });
  if (error) throw error;
  return (data || []).map((p) => ({
    ...p,
    project_images: (p.project_images || []).sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
  }));
}

export async function upsertRow(table, payload, id = null) {
  const supabase = await getSupabase();
  if (id) {
    const { data, error } = await supabase.from(table).update(payload).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase.from(table).insert([payload]).select().single();
  if (error) throw error;
  return data;
}

export async function deleteRow(table, id) {
  const supabase = await getSupabase();
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
}

export function validateStorageFile(bucketName, file) {
  const rule = STORAGE_BUCKETS[bucketName];
  if (!rule) throw new Error(`Unknown storage bucket: ${bucketName}`);
  if (!file) throw new Error('No file selected.');
  if (file.size > rule.maxBytes) {
    throw new Error(`File exceeds maximum allowed size (${Math.round(rule.maxBytes / (1024 * 1024))} MB).`);
  }
  if (!rule.allowedTypes.includes(file.type)) {
    throw new Error(`Unsupported file type (${file.type || 'unknown'}). Allowed: ${rule.allowedTypes.join(', ')}`);
  }
}

export async function uploadToBucket({ bucketName, file, folder = '', altText = '', oldPath = '' }) {
  validateStorageFile(bucketName, file);
  const supabase = await getSupabase();

  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const baseName = slugify(file.name.replace(/\.[^.]+$/, ''));
  const prefix = folder ? `${folder.replace(/^\/+|\/+$/g, '')}/` : '';
  const filePath = `${prefix}${Date.now()}-${baseName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(bucketName)
    .upload(filePath, file, { cacheControl: '3600', upsert: false, contentType: file.type });

  if (uploadError) throw uploadError;

  const { data: pubData } = supabase.storage.from(bucketName).getPublicUrl(filePath);
  const publicUrl = pubData?.publicUrl || '';

  // Record in media_assets for centralized Media Library management
  await supabase.from('media_assets').upsert(
    [
      {
        bucket_name: bucketName,
        file_path: filePath,
        public_url: publicUrl,
        file_name: file.name,
        mime_type: file.type,
        file_size: file.size,
        alt_text: altText || file.name
      }
    ],
    { onConflict: 'bucket_name,file_path' }
  );

  // Clean up replaced file to avoid orphaned storage objects
  if (oldPath && oldPath !== filePath) {
    await deleteStorageObject(bucketName, oldPath).catch(() => {});
  }

  return { bucketName, filePath, publicUrl };
}

export async function deleteStorageObject(bucketName, filePath) {
  if (!bucketName || !filePath) return;
  const supabase = await getSupabase();
  const { error } = await supabase.storage.from(bucketName).remove([filePath]);
  if (error) throw error;
  await supabase.from('media_assets').delete().match({ bucket_name: bucketName, file_path: filePath });
}
