/**
 * Admin Dashboard Router & Overview Controller (All 21 Modules)
 */
import { fetchTableRows } from '../js/api.js';
import { requireAdminAuth, signOutAdmin } from '../js/auth.js';
import { applyThemeConfig, escapeHtml, formatDate } from '../js/utils.js';
import { renderAdminCard } from './admin-core.js';
import { renderCertificatesModule } from './certificates.js';
import { renderEducationModule } from './education.js';
import { renderExperiencesModule, renderStatisticsModule } from './experiences.js';
import { renderMediaModule } from './media.js';
import { renderMessagesModule } from './messages.js';
import {
  renderAboutModule,
  renderContactInfoModule,
  renderHeroModule,
  renderProfileModule,
  renderSocialLinksModule
} from './profile.js';
import { renderProjectsModule } from './projects.js';
import { renderServicesModule } from './services.js';
import {
  renderGeneralSettingsModule,
  renderNavigationModule,
  renderSecuritySettingsModule,
  renderSeoSettingsModule,
  renderThemeCustomizerModule
} from './settings.js';
import { renderSkillsModule } from './skills.js';
import { renderTestimonialsModule } from './testimonials.js';

const MODULES = [
  { group: 'Overview', id: 'overview', label: 'Dashboard Overview' },
  { group: 'Identity & Content', id: 'profile', label: 'Profile Management' },
  { group: 'Identity & Content', id: 'hero', label: 'Hero Section' },
  { group: 'Identity & Content', id: 'about', label: 'About Me' },
  { group: 'Portfolio & Skills', id: 'skills', label: 'Skills Management' },
  { group: 'Portfolio & Skills', id: 'services', label: 'Services Management' },
  { group: 'Portfolio & Skills', id: 'projects', label: 'Portfolio Projects' },
  { group: 'Career & Proof', id: 'experience', label: 'Experience Management' },
  { group: 'Career & Proof', id: 'education', label: 'Education Management' },
  { group: 'Career & Proof', id: 'certificates', label: 'Certificates Management' },
  { group: 'Career & Proof', id: 'statistics', label: 'Statistics Management' },
  { group: 'Career & Proof', id: 'testimonials', label: 'Testimonials Management' },
  { group: 'Communication', id: 'contact-info', label: 'Contact Information' },
  { group: 'Communication', id: 'messages', label: 'Contact Messages' },
  { group: 'Communication', id: 'social-links', label: 'Social Links' },
  { group: 'Assets & Customization', id: 'media', label: 'Media Library' },
  { group: 'Assets & Customization', id: 'theme', label: 'Theme Customizer' },
  { group: 'Assets & Customization', id: 'navigation', label: 'Navigation Management' },
  { group: 'System', id: 'seo', label: 'SEO Settings' },
  { group: 'System', id: 'general', label: 'General Website Settings' },
  { group: 'System', id: 'security', label: 'Security / Account Settings' }
];

let currentUser = null;
let activeModuleId = 'overview';
let unreadCount = 0;

async function refreshUnreadBadge() {
  try {
    const msgs = await fetchTableRows('contact_messages', 'created_at', false);
    unreadCount = msgs.filter((m) => !m.is_read).length;
    const badge = document.getElementById('unread-msg-badge');
    if (badge) {
      badge.textContent = String(unreadCount);
      badge.hidden = unreadCount === 0;
    }
  } catch {
    // Ignore transient badge error
  }
}

async function renderOverviewModule(container) {
  const [projects, skills, services, messages, settingsRows] = await Promise.all([
    fetchTableRows('projects', 'updated_at', false),
    fetchTableRows('skills', 'updated_at', false),
    fetchTableRows('services', 'updated_at', false),
    fetchTableRows('contact_messages', 'created_at', false),
    fetchTableRows('site_settings', 'updated_at', false)
  ]);

  if (settingsRows[0]?.theme_config) {
    applyThemeConfig(settingsRows[0].theme_config);
  }

  const publishedProjects = projects.filter((p) => p.is_published).length;
  const unreadMessages = messages.filter((m) => !m.is_read).length;

  const recentUpdates = [
    ...projects.slice(0, 3).map((p) => ({ section: 'Project', name: p.title, updated_at: p.updated_at })),
    ...services.slice(0, 2).map((s) => ({ section: 'Service', name: s.title, updated_at: s.updated_at })),
    ...skills.slice(0, 2).map((s) => ({ section: 'Skill', name: s.name, updated_at: s.updated_at }))
  ]
    .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
    .slice(0, 6);

  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-box">
        <div class="kpi-box__num">${publishedProjects}</div>
        <div class="kpi-box__label">Published Projects</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-box__num">${skills.length}</div>
        <div class="kpi-box__label">Total Skills</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-box__num">${services.length}</div>
        <div class="kpi-box__label">Total Services</div>
      </div>
      <div class="kpi-box">
        <div class="kpi-box__num">${unreadMessages}</div>
        <div class="kpi-box__label">Unread Contact Messages</div>
      </div>
    </div>

    ${renderAdminCard(
      'Quick Actions',
      '',
      `
      <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
        <button type="button" class="btn btn--primary btn--sm" data-goto="profile">Upload Profile Photo / CV</button>
        <button type="button" class="btn btn--outline btn--sm" data-goto="skills">Update Skill Percentages</button>
        <button type="button" class="btn btn--outline btn--sm" data-goto="projects">Add Portfolio Project</button>
        <button type="button" class="btn btn--outline btn--sm" data-goto="services">Manage Services</button>
        <button type="button" class="btn btn--outline btn--sm" data-goto="messages">Check Inbox (${unreadMessages})</button>
      </div>
    `
    )}

    ${renderAdminCard(
      'Recently Updated Content',
      '',
      recentUpdates.length
        ? `
        <div class="table-wrap">
          <table class="admin-table">
            <thead><tr><th>Section</th><th>Item</th><th>Last Updated</th></tr></thead>
            <tbody>
              ${recentUpdates.map((u) => `<tr><td>${escapeHtml(u.section)}</td><td>${escapeHtml(u.name)}</td><td>${formatDate(u.updated_at)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>`
        : `<p style="color:var(--text-secondary);">No updates recorded yet.</p>`
    )}
  `;

  container.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => loadModule(btn.dataset.goto));
  });
}

function renderSidebarNav() {
  const nav = document.getElementById('admin-nav');
  if (!nav) return;

  let lastGroup = '';
  nav.innerHTML = MODULES.map((m) => {
    const groupHdr = m.group !== lastGroup ? `<div class="admin-nav__group">${escapeHtml(m.group)}</div>` : '';
    lastGroup = m.group;
    const badge =
      m.id === 'messages'
        ? `<span class="admin-badge" id="unread-msg-badge" ${unreadCount === 0 ? 'hidden' : ''}>${unreadCount}</span>`
        : '';
    return `
      ${groupHdr}
      <button type="button" class="admin-nav__item${m.id === activeModuleId ? ' is-active' : ''}" data-module="${m.id}">
        <span class="admin-nav__left">${escapeHtml(m.label)}</span>
        ${badge}
      </button>
    `;
  }).join('');

  nav.querySelectorAll('[data-module]').forEach((btn) => {
    btn.addEventListener('click', () => {
      closeMobileSidebar();
      loadModule(btn.dataset.module);
    });
  });
}

async function loadModule(moduleId) {
  activeModuleId = moduleId;
  const modMeta = MODULES.find((m) => m.id === moduleId) || MODULES[0];
  document.getElementById('admin-page-title').textContent = modMeta.label;
  document.querySelectorAll('.admin-nav__item').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.module === moduleId);
  });

  const container = document.getElementById('admin-content');
  container.innerHTML = `<div class="admin-card"><p style="color:var(--text-secondary);">Loading ${escapeHtml(modMeta.label)}...</p></div>`;

  try {
    switch (moduleId) {
      case 'overview':
        await renderOverviewModule(container);
        break;
      case 'profile':
        await renderProfileModule(container);
        break;
      case 'hero':
        await renderHeroModule(container);
        break;
      case 'about':
        await renderAboutModule(container);
        break;
      case 'skills':
        await renderSkillsModule(container);
        break;
      case 'services':
        await renderServicesModule(container);
        break;
      case 'projects':
        await renderProjectsModule(container);
        break;
      case 'experience':
        await renderExperiencesModule(container);
        break;
      case 'education':
        await renderEducationModule(container);
        break;
      case 'certificates':
        await renderCertificatesModule(container);
        break;
      case 'statistics':
        await renderStatisticsModule(container);
        break;
      case 'testimonials':
        await renderTestimonialsModule(container);
        break;
      case 'contact-info':
        await renderContactInfoModule(container);
        break;
      case 'messages':
        await renderMessagesModule(container, refreshUnreadBadge);
        break;
      case 'social-links':
        await renderSocialLinksModule(container);
        break;
      case 'media':
        await renderMediaModule(container);
        break;
      case 'theme':
        await renderThemeCustomizerModule(container);
        break;
      case 'navigation':
        await renderNavigationModule(container);
        break;
      case 'seo':
        await renderSeoSettingsModule(container);
        break;
      case 'general':
        await renderGeneralSettingsModule(container);
        break;
      case 'security':
        await renderSecuritySettingsModule(container, currentUser);
        break;
      default:
        await renderOverviewModule(container);
    }
  } catch (err) {
    container.innerHTML = `<div class="alert alert--error">${escapeHtml(err.message || 'Failed to load module.')}</div>`;
  }
}

function closeMobileSidebar() {
  document.getElementById('admin-sidebar')?.classList.remove('is-open');
  document.getElementById('sidebar-backdrop')?.classList.remove('is-open');
}

async function init() {
  const session = await requireAdminAuth();
  if (!session) return;

  currentUser = session.user;
  document.getElementById('auth-gate').hidden = true;
  document.getElementById('admin-shell').hidden = false;
  document.getElementById('admin-user-email').textContent = `Signed in as ${currentUser.email}`;

  document.getElementById('logout-btn').addEventListener('click', signOutAdmin);
  document.getElementById('open-sidebar-btn').addEventListener('click', () => {
    document.getElementById('admin-sidebar').classList.add('is-open');
    document.getElementById('sidebar-backdrop').classList.add('is-open');
  });
  document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);
  document.getElementById('close-sidebar-btn').addEventListener('click', closeMobileSidebar);

  await refreshUnreadBadge();
  renderSidebarNav();
  await loadModule('overview');
}

init();
