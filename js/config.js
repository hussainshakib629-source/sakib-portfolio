/**
 * Application Configuration & Constants
 * ---------------------------------------------------------------------------
 * SECURITY NOTE:
 * Only put the public Supabase Project URL and public Publishable / Anon Key here.
 * NEVER place a service_role key, database password, or admin password in frontend code.
 *
 * For local development, you can optionally create an untracked `js/env.local.js`
 * that sets `window.__SAKIB_CONFIG__ = { SUPABASE_URL: '...', SUPABASE_ANON_KEY: '...' }`.
 * For GitHub Pages deployment, paste your public URL and publishable key below.
 */

const runtimeConfig = (typeof window !== 'undefined' && window.__SAKIB_CONFIG__) || {};

export const APP_CONFIG = {
  SUPABASE_URL: runtimeConfig.SUPABASE_URL || 'https://ijzindjavmabajughhat.supabase.co',
  SUPABASE_ANON_KEY: runtimeConfig.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlqemluZGphdm1hYmFqdWdoaGF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMDI2ODEsImV4cCI6MjExMTg3ODY4MX0.rIo2ExZxyojBvB1DadET9iURfZW8qKGirU-iijKU4Gs',
  SITE_NAME: 'SAKIB',
  ADMIN_LOGIN_PATH: './login.html',
  ADMIN_DASHBOARD_PATH: './index.html',
  PUBLIC_HOME_PATH: '../index.html'
};

export const DEFAULT_THEME = {
  bgPrimary: '#F8FAF6',
  bgSecondary: '#EFF3EC',
  softSage: '#DCE8DC',
  primarySage: '#91AA91',
  deepSage: '#526D59',
  textDark: '#26352C',
  textSecondary: '#6F7B70',
  surfaceWhite: '#FFFFFF',
  borderColor: '#E3E9E1',
  buttonBg: '#526D59',
  buttonText: '#FFFFFF'
};

export const DEFAULT_SECTION_VISIBILITY = {
  hero: true,
  about: true,
  services: true,
  statistics: true,
  skills: true,
  portfolio: true,
  experience: true,
  education: true,
  certificates: true,
  testimonials: true,
  contact: true
};

export const STORAGE_BUCKETS = {
  'profile-images': {
    label: 'Profile Images',
    maxBytes: 5 * 1024 * 1024,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
  },
  'project-images': {
    label: 'Project Images',
    maxBytes: 10 * 1024 * 1024,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  },
  certificates: {
    label: 'Certificates',
    maxBytes: 10 * 1024 * 1024,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  },
  'cv-documents': {
    label: 'CV Documents',
    maxBytes: 10 * 1024 * 1024,
    allowedTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
  },
  'general-media': {
    label: 'General Media',
    maxBytes: 10 * 1024 * 1024,
    allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'application/pdf']
  }
};

export function isSupabaseConfigured() {
  return Boolean(
    APP_CONFIG.SUPABASE_URL &&
    APP_CONFIG.SUPABASE_ANON_KEY &&
    !APP_CONFIG.SUPABASE_URL.includes('https://ijzindjavmabajughhat.supabase.co') &&
    !APP_CONFIG.SUPABASE_ANON_KEY.includes('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlqemluZGphdm1hYmFqdWdoaGF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMDI2ODEsImV4cCI6MjExMTg3ODY4MX0.rIo2ExZxyojBvB1DadET9iURfZW8qKGirU-iijKU4Gs') &&
    APP_CONFIG.SUPABASE_URL.startsWith('https://')
  );
}
