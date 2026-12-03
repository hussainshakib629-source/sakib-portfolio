/**
 * Admin Profile, Hero, About, Contact Info & Social Links Modules
 */
import { fetchTableRows, upsertRow } from '../js/api.js';
import { escapeHtml, showToast } from '../js/utils.js';
import {
  bindFileUploadInputs,
  buildFieldHtml,
  extractFormPayload,
  mountCrudModule,
  renderAdminCard
} from './admin-core.js';

async function getActiveProfile() {
  const rows = await fetchTableRows('profiles', 'created_at', true);
  return rows[0] || { is_active: true };
}

async function mountProfileFormSection(container, title, fields) {
  const profile = await getActiveProfile();
  const hydrated = fields.map((f) => ({
    ...f,
    pathValue: f.pathField ? profile[f.pathField] || '' : ''
  }));

  container.innerHTML = renderAdminCard(
    title,
    '',
    `
    <form class="form-grid" id="profile-section-form">
      ${hydrated.map((f) => buildFieldHtml(f, profile[f.name])).join('')}
      <div style="display:flex;justify-content:flex-end;">
        <button type="submit" class="btn btn--primary btn--sm" id="profile-save-btn">Save Changes</button>
      </div>
    </form>
  `
  );

  const form = container.querySelector('#profile-section-form');
  bindFileUploadInputs(form, hydrated, profile);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = container.querySelector('#profile-save-btn');
    btn.disabled = true;
    btn.textContent = 'Saving...';
    try {
      const payload = extractFormPayload(form, hydrated);
      await upsertRow('profiles', { ...payload, is_active: true }, profile.id || null);
      showToast(`${title} updated in Supabase.`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save.', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Save Changes';
    }
  });
}

export async function renderProfileModule(container) {
  await mountProfileFormSection(container, 'Profile Management', [
    { name: 'full_name', label: 'Full Name', required: true },
    { name: 'brand_name', label: 'Brand Name / Short Name', required: true },
    { name: 'professional_title', label: 'Professional Title', required: true },
    { name: 'profile_image_url', pathField: 'profile_image_path', label: 'Profile Photo', type: 'file', bucket: 'profile-images', accept: 'image/jpeg,image/png,image/webp,image/svg+xml' },
    { name: 'cv_url', pathField: 'cv_path', label: 'Downloadable CV (PDF / DOCX)', type: 'file', bucket: 'cv-documents', isDocument: true, accept: '.pdf,.doc,.docx' },
    { name: 'bio', label: 'Short Biography', type: 'textarea' }
  ]);
}

export async function renderHeroModule(container) {
  await mountProfileFormSection(container, 'Hero Section Settings', [
    { name: 'hero_badge', label: 'Hero Pill Badge Text' },
    { name: 'full_name', label: 'Main Display Name', required: true },
    { name: 'professional_title', label: 'Professional Title / Role', required: true },
    { name: 'hero_intro', label: 'Hero Introduction Paragraph', type: 'textarea' },
    { name: 'hero_cta_primary', label: 'Primary CTA Button Label' },
    { name: 'hero_cta_secondary', label: 'Secondary CTA Button Label' },
    { name: 'hero_tagline', label: 'Side Script Accent (e.g. Dream Create Grow)' },
    { name: 'intro_video_url', label: 'Optional Intro Video URL (MP4/WebM or link — upload in Media Library)', type: 'url', placeholder: 'https://...' }
  ]);
}

export async function renderAboutModule(container) {
  await mountProfileFormSection(container, 'About Me Section', [
    { name: 'about_heading', label: 'About Section Heading', required: true },
    { name: 'bio', label: 'Personal Biography & Introduction', type: 'textarea' },
    { name: 'creative_philosophy', label: 'Creative Philosophy', type: 'textarea' },
    { name: 'working_approach', label: 'Working Approach', type: 'textarea' },
    { name: 'cv_url', pathField: 'cv_path', label: 'Downloadable CV', type: 'file', bucket: 'cv-documents', isDocument: true, accept: '.pdf,.doc,.docx' }
  ]);
}

export async function renderContactInfoModule(container) {
  await mountProfileFormSection(container, 'Contact Information', [
    { name: 'contact_intro', label: 'Contact Section Introduction', type: 'textarea' },
    { name: 'email', label: 'Public Email Address', type: 'email' },
    { name: 'phone', label: 'Phone Number', type: 'text' },
    { name: 'whatsapp', label: 'WhatsApp Number (with country code)', type: 'text', placeholder: '+8801...' },
    { name: 'location', label: 'Location / City' },
    { name: 'availability_status', label: 'Availability Status' }
  ]);
}

export async function renderSocialLinksModule(container) {
  await mountCrudModule(container, {
    title: 'Social Links',
    singular: 'Social Link',
    table: 'social_links',
    columns: [
      { key: 'platform', label: 'Platform' },
      { key: 'label', label: 'Label' },
      { key: 'url', label: 'URL', render: (r) => `<span style="font-size:0.8rem;word-break:break-all;">${escapeHtml(r.url)}</span>` }
    ],
    fields: [
      {
        name: 'platform',
        label: 'Platform',
        type: 'select',
        options: ['Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'Behance', 'GitHub', 'Dribbble', 'X', 'Website']
      },
      { name: 'label', label: 'Display Label', required: true, placeholder: 'e.g. LinkedIn' },
      { name: 'url', label: 'Profile URL', type: 'url', required: true, placeholder: 'https://...' },
      {
        name: 'icon',
        label: 'Icon Key',
        type: 'select',
        options: ['facebook', 'instagram', 'linkedin', 'youtube', 'github', 'globe', 'share-2']
      },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0 },
      { name: 'is_visible', label: 'Visible on public website', type: 'checkbox', defaultValue: true }
    ]
  });
}
