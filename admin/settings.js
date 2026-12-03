/**
 * Admin Theme Customizer, Navigation, SEO, General Settings & Security Modules
 */
import { fetchTableRows, upsertRow } from '../js/api.js';
import { updateAdminPassword } from '../js/auth.js';
import { DEFAULT_SECTION_VISIBILITY, DEFAULT_THEME } from '../js/config.js';
import { applyThemeConfig, escapeHtml, showToast } from '../js/utils.js';
import {
  bindFileUploadInputs,
  buildFieldHtml,
  extractFormPayload,
  mountCrudModule,
  renderAdminCard
} from './admin-core.js';

async function getActiveSettings() {
  const rows = await fetchTableRows('site_settings', 'created_at', true);
  return (
    rows[0] || {
      is_active: true,
      theme_config: { ...DEFAULT_THEME },
      section_visibility: { ...DEFAULT_SECTION_VISIBILITY }
    }
  );
}

export async function renderThemeCustomizerModule(container) {
  const settings = await getActiveSettings();
  let theme = { ...DEFAULT_THEME, ...(settings.theme_config || {}) };

  const colorKeys = [
    ['deepSage', 'Deep Teal (Primary Brand)'],
    ['forestTeal', 'Forest Teal'],
    ['primarySage', 'Muted Teal'],
    ['warmCopper', 'Warm Copper Accent'],
    ['champagne', 'Soft Champagne'],
    ['bgPrimary', 'Warm Ivory Background'],
    ['bgSecondary', 'Secondary Ivory'],
    ['textDark', 'Deep Charcoal Text'],
    ['textSecondary', 'Secondary Text'],
    ['buttonBg', 'Button Background'],
    ['buttonText', 'Button Text'],
    ['borderColor', 'Border Color']
  ];

  function render() {
    container.innerHTML = renderAdminCard(
      'Theme Customizer (Live Preview)',
      `<button type="button" class="btn btn--outline btn--sm" id="reset-sage-btn">Reset Deep Teal &amp; Ivory Preset</button>`,
      `
      <form id="theme-form" class="form-grid">
        <div class="color-grid">
          ${colorKeys
            .map(
              ([key, label]) => `
            <label class="color-field">
              <input type="color" name="${key}" value="${escapeHtml(theme[key] || '#173B3A')}">
              <div>
                <strong style="display:block;font-size:0.84rem;">${escapeHtml(label)}</strong>
                <span style="font-size:0.76rem;color:var(--text-secondary);" data-hex="${key}">${escapeHtml(theme[key] || '')}</span>
              </div>
            </label>
          `
            )
            .join('')}
        </div>

        <div class="admin-card" id="theme-preview-box" style="background:var(--deep-teal);border-color:var(--border-color);color:var(--warm-ivory);">
          <span class="eyebrow" style="color:var(--champagne);">Live Preview</span>
          <h3 style="font-family:var(--font-display);font-weight:800;margin-block:0.4rem;">SAKIB Portfolio Theme</h3>
          <p style="color:var(--champagne);margin-bottom:0.85rem;">Preview how your Deep Teal, Copper, Champagne &amp; Ivory palette looks before applying.</p>
          <span class="btn btn--sm" style="background:var(--btn-primary-bg);color:var(--btn-primary-text);">Primary Button</span>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="submit" class="btn btn--primary btn--sm" id="save-theme-btn">Apply &amp; Save Theme</button>
        </div>
      </form>
    `
    );

    const form = container.querySelector('#theme-form');
    form.querySelectorAll('input[type="color"]').forEach((inp) => {
      inp.addEventListener('input', () => {
        theme[inp.name] = inp.value;
        const hexEl = form.querySelector(`[data-hex="${inp.name}"]`);
        if (hexEl) hexEl.textContent = inp.value;
        applyThemeConfig(theme);
      });
    });

    container.querySelector('#reset-sage-btn').addEventListener('click', () => {
      theme = { ...DEFAULT_THEME };
      applyThemeConfig(theme);
      render();
      showToast('Sage & Ivory preset restored in preview. Click Save to persist.', 'info');
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = container.querySelector('#save-theme-btn');
      btn.disabled = true;
      try {
        await upsertRow('site_settings', { theme_config: theme, is_active: true }, settings.id || null);
        showToast('Theme saved to Supabase!', 'success');
      } catch (err) {
        showToast(err.message || 'Save failed.', 'error');
      } finally {
        btn.disabled = false;
      }
    });
  }

  render();
}

export async function renderNavigationModule(container) {
  await mountCrudModule(container, {
    title: 'Navigation Management',
    singular: 'Nav Item',
    table: 'navigation_items',
    columns: [
      { key: 'label', label: 'Label' },
      { key: 'href', label: 'Target Anchor / URL' },
      { key: 'is_cta', label: 'Button Style', render: (r) => (r.is_cta ? 'CTA Pill' : 'Link') }
    ],
    fields: [
      { name: 'label', label: 'Menu Label', required: true },
      { name: 'href', label: 'Target (#about, #portfolio, etc.)', required: true },
      { name: 'is_cta', label: 'Render as CTA button', type: 'checkbox', defaultValue: false },
      { name: 'display_order', label: 'Display Order', type: 'number', min: 0 },
      { name: 'is_visible', label: 'Visible in Navigation', type: 'checkbox', defaultValue: true }
    ]
  });
}

export async function renderSeoSettingsModule(container) {
  const settings = await getActiveSettings();
  const fields = [
    { name: 'seo_title', label: 'Default SEO Page Title', required: true },
    { name: 'seo_description', label: 'Meta Description', type: 'textarea', required: true },
    { name: 'canonical_url', label: 'Canonical URL', type: 'url', placeholder: 'https://...' },
    { name: 'og_image_url', pathField: 'og_image_path', label: 'Social Sharing (OG) Image', type: 'file', bucket: 'general-media', accept: 'image/*' },
    { name: 'favicon_url', pathField: 'favicon_path', label: 'Site Favicon', type: 'file', bucket: 'general-media', accept: 'image/*' }
  ].map((f) => ({ ...f, pathValue: f.pathField ? settings[f.pathField] || '' : '' }));

  container.innerHTML = renderAdminCard(
    'SEO & Social Sharing Settings',
    '',
    `
    <form class="form-grid" id="seo-form">
      ${fields.map((f) => buildFieldHtml(f, settings[f.name])).join('')}
      <div style="display:flex;justify-content:flex-end;">
        <button type="submit" class="btn btn--primary btn--sm" id="seo-save-btn">Save SEO Settings</button>
      </div>
    </form>
  `
  );

  const form = container.querySelector('#seo-form');
  bindFileUploadInputs(form, fields, settings);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const payload = extractFormPayload(form, fields);
      await upsertRow('site_settings', { ...payload, is_active: true }, settings.id || null);
      showToast('SEO settings saved.', 'success');
    } catch (err) {
      showToast(err.message || 'Save failed.', 'error');
    }
  });
}

export async function renderGeneralSettingsModule(container) {
  const settings = await getActiveSettings();
  const vis = { ...DEFAULT_SECTION_VISIBILITY, ...(settings.section_visibility || {}) };
  const fields = [
    { name: 'site_name', label: 'Website Brand Name', required: true },
    { name: 'logo_url', pathField: 'logo_path', label: 'Website Logo Image (Optional)', type: 'file', bucket: 'general-media', accept: 'image/*' },
    { name: 'copyright_text', label: 'Footer Copyright Text', required: true }
  ].map((f) => ({ ...f, pathValue: f.pathField ? settings[f.pathField] || '' : '' }));

  const sectionLabels = [
    ['hero', 'Hero Section'],
    ['about', 'About Me'],
    ['services', 'Services'],
    ['statistics', 'Results & Statistics'],
    ['skills', 'Core Skills'],
    ['portfolio', 'Portfolio Projects'],
    ['experience', 'Experience'],
    ['education', 'Education'],
    ['certificates', 'Certificates'],
    ['testimonials', 'Testimonials'],
    ['contact', 'Contact Section']
  ];

  container.innerHTML = renderAdminCard(
    'General Website & Section Visibility Settings',
    '',
    `
    <form class="form-grid" id="general-settings-form">
      ${fields.map((f) => buildFieldHtml(f, settings[f.name])).join('')}
      <div style="padding-top:0.5rem;border-top:1px solid var(--border-color);">
        <strong style="display:block;margin-bottom:0.65rem;font-size:0.9rem;">Public Section Visibility</strong>
        <div class="form-grid form-grid--2">
          ${sectionLabels
            .map(
              ([key, label]) => `
            <label style="display:flex;align-items:center;gap:0.5rem;font-size:0.88rem;">
              <input type="checkbox" data-vis-key="${key}" ${vis[key] ? 'checked' : ''} style="width:17px;height:17px;accent-color:var(--deep-sage);">
              <span>${escapeHtml(label)}</span>
            </label>
          `
            )
            .join('')}
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;">
        <button type="submit" class="btn btn--primary btn--sm">Save Website Settings</button>
      </div>
    </form>
  `
  );

  const form = container.querySelector('#general-settings-form');
  bindFileUploadInputs(form, fields, settings);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const payload = extractFormPayload(form, fields);
      const nextVis = {};
      form.querySelectorAll('[data-vis-key]').forEach((cb) => {
        nextVis[cb.dataset.visKey] = cb.checked;
      });
      await upsertRow('site_settings', { ...payload, section_visibility: nextVis, is_active: true }, settings.id || null);
      showToast('Website settings saved.', 'success');
    } catch (err) {
      showToast(err.message || 'Save failed.', 'error');
    }
  });
}

export async function renderSecuritySettingsModule(container, user) {
  container.innerHTML = renderAdminCard(
    'Security & Administrator Account Settings',
    '',
    `
    <div class="form-grid" style="max-width:520px;">
      <div class="alert alert--info">
        <strong>Authenticated Administrator:</strong> ${escapeHtml(user?.email || '')}<br>
        <span style="font-size:0.82rem;">Verified against <code>public.admin_users</code> with Supabase RLS enabled. Public registration is disabled.</span>
      </div>

      <form class="form-grid" id="password-change-form">
        <div class="form-field">
          <label class="form-label" for="new-pass">New Password (min 8 characters)</label>
          <input class="form-input" id="new-pass" name="password" type="password" minlength="8" required autocomplete="new-password">
        </div>
        <div class="form-field">
          <label class="form-label" for="confirm-pass">Confirm New Password</label>
          <input class="form-input" id="confirm-pass" name="confirm" type="password" minlength="8" required autocomplete="new-password">
        </div>
        <div>
          <button type="submit" class="btn btn--primary btn--sm">Update Admin Password</button>
        </div>
      </form>
    </div>
  `
  );

  container.querySelector('#password-change-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const p1 = form.password.value;
    const p2 = form.confirm.value;
    if (p1 !== p2) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    try {
      await updateAdminPassword(p1);
      form.reset();
      showToast('Administrator password updated.', 'success');
    } catch (err) {
      showToast(err.message || 'Password update failed.', 'error');
    }
  });
}
