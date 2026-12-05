/**
 * Public Portfolio Rendering Modules — Immersive Editorial 3D Edition
 * Renders all public sections strictly from live Supabase data (or clean empty states).
 */
import { DEFAULT_SECTION_VISIBILITY } from './config.js';
import { escapeHtml, getIconSvg, sanitizeUrl } from './utils.js';

const DEFAULT_PORTRAIT = './assets/images/sakib-profile-cutout.png';

export function applySeoAndBrand(data) {
  const { settings, profile } = data;
  if (settings?.seo_title) document.title = settings.seo_title;

  const setMeta = (selector, attr, val) => {
    const el = document.querySelector(selector);
    if (el && val) el.setAttribute(attr, val);
  };
  setMeta('meta[name="description"]', 'content', settings?.seo_description);
  setMeta('meta[property="og:title"]', 'content', settings?.seo_title);
  setMeta('meta[property="og:description"]', 'content', settings?.seo_description);
  setMeta('meta[property="og:image"]', 'content', sanitizeUrl(settings?.og_image_url));
  if (settings?.canonical_url) {
    setMeta('link[rel="canonical"]', 'href', sanitizeUrl(settings.canonical_url));
  }
  if (settings?.favicon_url) {
    setMeta('link[rel="icon"]', 'href', sanitizeUrl(settings.favicon_url));
  }

  const brandName = settings?.site_name || profile?.brand_name || 'SAKIB';
  document.querySelectorAll('[data-brand-name]').forEach((el) => {
    el.textContent = brandName;
  });

  if (settings?.logo_url) {
    const safeLogo = sanitizeUrl(settings.logo_url);
    if (safeLogo) {
      document.querySelectorAll('[data-brand-mark]').forEach((el) => {
        el.innerHTML = `<img src="${escapeHtml(safeLogo)}" alt="${escapeHtml(brandName)} logo">`;
      });
    }
  }
}

export function applySectionVisibility(visibility = {}) {
  const merged = { ...DEFAULT_SECTION_VISIBILITY, ...(visibility || {}) };
  Object.entries(merged).forEach(([key, isShown]) => {
    const section = document.querySelector(`[data-section="${key}"]`);
    if (section) section.hidden = !isShown;
  });
}

export function openContactChoiceModal(profile = {}) {
  const rawWa = profile?.whatsapp || profile?.phone || '+8801882896989';
  const waDigits = String(rawWa).replace(/[^\d]/g, '') || '8801882896989';
  const waUrl = `https://wa.me/${waDigits}`;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-choice-title" style="max-width:460px;">
      <button type="button" class="modal-close" aria-label="Close">${getIconSvg('x', 18)}</button>
      <span class="eyebrow" style="margin-bottom:0.45rem;">Quick Connect</span>
      <h2 id="contact-choice-title" style="font-family:var(--font-display);font-size:1.45rem;font-weight:800;margin-bottom:0.4rem;">How would you like to reach me?</h2>
      <p style="font-size:0.92rem;color:var(--text-secondary);margin-bottom:1.35rem;">Choose the contact form on this page or message me directly on WhatsApp.</p>

      <div style="display:grid;gap:0.85rem;">
        <button type="button" class="btn btn--primary" id="choice-contact-form" style="width:100%;justify-content:space-between;">
          <span>Contact Me (Send Message)</span>
          ${getIconSvg('mail', 18)}
        </button>
        <a class="btn btn--outline" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" style="width:100%;justify-content:space-between;border-color:var(--deep-teal);color:var(--deep-teal);">
          <span>Contact on WhatsApp (${escapeHtml(rawWa)})</span>
          ${getIconSvg('message-circle', 18)}
        </a>
      </div>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.querySelector('.modal-close').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#choice-contact-form').addEventListener('click', () => {
    close();
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('cf-name')?.focus(), 450);
    }
  });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') close();
    },
    { once: true }
  );
  document.body.appendChild(backdrop);
}

export function renderNavigation(items = [], profile = {}) {
  const navList = document.getElementById('nav-links');
  const navCtaWrap = document.getElementById('nav-cta-wrap');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (!navList || !mobileDrawer) return;

  const regularItems = items.filter((i) => !i.is_cta && i.is_visible !== false);
  const ctaItem = items.find((i) => i.is_cta && i.is_visible !== false);

  navList.innerHTML = regularItems
    .map(
      (item, idx) =>
        `<li><a class="nav-link${idx === 0 ? ' is-active' : ''}" href="${escapeHtml(sanitizeUrl(item.href) || '#home')}">${escapeHtml(item.label)}</a></li>`
    )
    .join('');

  if (navCtaWrap) {
    const label = ctaItem?.label || 'Contact Me';
    navCtaWrap.innerHTML = `<button type="button" class="btn btn--primary btn--sm" id="nav-contact-trigger">${escapeHtml(label)} ${getIconSvg('send', 15)}</button>`;
    navCtaWrap.querySelector('#nav-contact-trigger')?.addEventListener('click', () => openContactChoiceModal(profile));
  }

  mobileDrawer.innerHTML = regularItems
    .map((item) => `<a class="nav-link" href="${escapeHtml(sanitizeUrl(item.href) || '#home')}">${escapeHtml(item.label)}</a>`)
    .join('');
}

export function renderHero(profile) {
  const badgeEl = document.getElementById('hero-badge');
  const titleEl = document.getElementById('hero-title');
  const roleEl = document.getElementById('hero-role');
  const introEl = document.getElementById('hero-intro');
  const actionsEl = document.getElementById('hero-actions');
  const metaEl = document.getElementById('hero-meta-strip');
  const portraitEl = document.getElementById('hero-portrait');
  const taglineEl = document.getElementById('hero-tagline');

  if (badgeEl) {
    badgeEl.innerHTML = `<span class="hero__badge-dot"></span><span>${escapeHtml(profile.hero_badge || 'Creative Professional')}</span>`;
  }

  if (titleEl) {
    const fullName = (profile.full_name || 'MOHAMMAD SHAHADAT HOSSEN SAKIB').trim();
    const parts = fullName.split(/\s+/);
    const lastWord = parts.length > 1 ? parts.pop() : '';
    const lead = parts.join(' ');
    titleEl.innerHTML = lastWord
      ? `${escapeHtml(lead)} <span class="hero__name-accent">${escapeHtml(lastWord)}</span>`
      : escapeHtml(fullName);
  }

  if (roleEl) roleEl.textContent = profile.professional_title || 'Digital Creative | Designer | Developer';
  if (introEl) introEl.textContent = profile.hero_intro || '';

  if (taglineEl) {
    const tag = String(profile.hero_tagline || 'Dream Create Grow').trim();
    taglineEl.innerHTML = `<span class="hero__identity-dot"></span><div><span>Creative Ethos</span><strong>${escapeHtml(tag)}</strong></div>`;
  }

  if (actionsEl) {
    const hasVideo = Boolean(sanitizeUrl(profile.intro_video_url));
    actionsEl.innerHTML = `
      <a class="btn btn--primary" href="#portfolio">${escapeHtml(profile.hero_cta_primary || 'Explore My Work')} ${getIconSvg('arrow-right', 17)}</a>
      <a class="btn btn--glass" href="#contact">${escapeHtml(profile.hero_cta_secondary || "Let's Work Together")}</a>
      ${hasVideo ? `<a class="btn btn--glass" href="#video-showcase">${getIconSvg('play-circle', 17)} Watch Intro</a>` : ''}
    `;
  }

  if (metaEl) {
    const bits = [];
    if (profile.availability_status) bits.push(`<span>● ${escapeHtml(profile.availability_status)}</span>`);
    if (profile.location) bits.push(`<span>${escapeHtml(profile.location)}</span>`);
    metaEl.innerHTML = bits.join('<span>•</span>');
    metaEl.hidden = bits.length === 0;
  }

  if (portraitEl) {
    const imgUrl = sanitizeUrl(profile.profile_image_url) || DEFAULT_PORTRAIT;
    portraitEl.src = imgUrl;
    portraitEl.alt = `${profile.full_name || 'Sakib'} portrait`;
    portraitEl.onerror = () => {
      if (portraitEl.src !== DEFAULT_PORTRAIT) portraitEl.src = DEFAULT_PORTRAIT;
    };
  }
}

export function renderAbout(profile) {
  const photoEl = document.getElementById('about-photo');
  const headingEl = document.getElementById('about-heading');
  const bioEl = document.getElementById('about-bio');
  const pillarsEl = document.getElementById('about-pillars');
  const cvWrap = document.getElementById('about-cv-wrap');
  const videoWrap = document.getElementById('video-showcase');

  if (photoEl) {
    photoEl.src = sanitizeUrl(profile.profile_image_url) || DEFAULT_PORTRAIT;
    photoEl.alt = `${profile.full_name || 'Sakib'} profile photograph`;
  }

  if (headingEl) {
    const raw = (profile.about_heading || 'Designing With Purpose & Precision').trim();
    const words = raw.split(/\s+/);
    if (words.length > 2) {
      const tail = words.splice(-2).join(' ');
      headingEl.innerHTML = `${escapeHtml(words.join(' '))} <span class="accent-serif">${escapeHtml(tail)}</span>`;
    } else {
      headingEl.textContent = raw;
    }
  }

  if (bioEl) {
    bioEl.textContent =
      profile.bio ||
      `${profile.full_name || 'Mohammad Shahadat Hossen Sakib'} — ${profile.professional_title || 'Digital Creative | Designer | Developer'}. Biography can be updated anytime from the Admin Dashboard.`;
  }

  if (pillarsEl) {
    const cards = [];
    if (profile.creative_philosophy) {
      cards.push(`<article class="pillar-card"><h3>Creative Philosophy</h3><p>${escapeHtml(profile.creative_philosophy)}</p></article>`);
    }
    if (profile.working_approach) {
      cards.push(`<article class="pillar-card"><h3>Working Approach</h3><p>${escapeHtml(profile.working_approach)}</p></article>`);
    }
    pillarsEl.innerHTML = cards.join('');
    pillarsEl.hidden = cards.length === 0;
  }

  if (cvWrap) {
    const safeCv = sanitizeUrl(profile.cv_url);
    cvWrap.innerHTML = safeCv
      ? `<a class="btn btn--primary" href="${escapeHtml(safeCv)}" target="_blank" rel="noopener noreferrer" download>${getIconSvg('download', 17)} Download CV</a>`
      : '';
  }

  // Optional Responsive HTML5 Video Showcase (ONLY rendered when owner supplies a genuine video)
  if (videoWrap) {
    const videoUrl = sanitizeUrl(profile.intro_video_url);
    if (!videoUrl) {
      videoWrap.hidden = true;
      videoWrap.innerHTML = '';
    } else {
      const poster = sanitizeUrl(profile.profile_image_url) || DEFAULT_PORTRAIT;
      const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(videoUrl);
      videoWrap.hidden = false;
      videoWrap.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1rem;">
          <div>
            <span class="eyebrow" style="color:var(--champagne);">Motion Reel</span>
            <h3 style="font-family:var(--font-display);font-size:1.35rem;font-weight:700;">Creative Introduction</h3>
          </div>
        </div>
        <div class="video-showcase__frame">
          ${
            isDirectVideo
              ? `<video controls playsinline muted loop preload="metadata" poster="${escapeHtml(poster)}"><source src="${escapeHtml(videoUrl)}"></video>`
              : `<div style="display:grid;place-items:center;height:100%;padding:2rem;text-align:center;"><a class="btn btn--primary" href="${escapeHtml(videoUrl)}" target="_blank" rel="noopener noreferrer">${getIconSvg('play-circle', 18)} Open Intro Video</a></div>`
          }
        </div>
      `;
    }
  }
}

export function renderServices(services = []) {
  const grid = document.getElementById('services-grid');
  if (!grid) return;

  if (!services.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state__icon">${getIconSvg('layers', 22)}</div>
        <strong>No services published yet</strong>
        <span>Services added and published in the Admin Dashboard will appear here automatically.</span>
      </div>
    `;
    return;
  }

  grid.innerHTML = services
    .map((svc, idx) => {
      const safeImg = sanitizeUrl(svc.image_url);
      const num = String(idx + 1).padStart(2, '0');
      return `
        <article class="service-card reveal-up">
          <span class="service-card__num">${num}</span>
          ${safeImg ? `<img class="service-card__thumb" src="${escapeHtml(safeImg)}" alt="${escapeHtml(svc.title)}" loading="lazy">` : `<div class="service-card__icon">${getIconSvg(svc.icon || 'layers', 22)}</div>`}
          <h3 class="service-card__title">${escapeHtml(svc.title)}</h3>
          <p class="service-card__desc">${escapeHtml(svc.description)}</p>
          <div class="service-card__footer">
            <span class="service-card__cat">${escapeHtml(svc.category || 'Service')}</span>
            <a class="circle-arrow" href="#contact" aria-label="Inquire about ${escapeHtml(svc.title)}">${getIconSvg('arrow-right', 15)}</a>
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderStatistics(stats = []) {
  const grid = document.getElementById('stats-grid');
  if (!grid) return;

  if (!stats.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state__icon">${getIconSvg('award', 22)}</div>
        <strong>Metrics not published yet</strong>
        <span>Genuine statistics added by the administrator will display here.</span>
      </div>
    `;
    return;
  }

  grid.innerHTML = stats
    .map(
      (s) => `
      <article class="stat-card reveal-up">
        <div class="stat-card__icon">${getIconSvg(s.icon || 'award', 20)}</div>
        <div>
          <div class="stat-card__value">${escapeHtml(s.value)}</div>
          <div class="stat-card__label">${escapeHtml(s.label)}</div>
        </div>
      </article>
    `
    )
    .join('');
}

export function renderSkills(skills = []) {
  const filterWrap = document.getElementById('skills-filter');
  const listEl = document.getElementById('skills-list');
  if (!listEl) return;

  if (!skills.length) {
    if (filterWrap) filterWrap.innerHTML = '';
    listEl.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state__icon">${getIconSvg('sparkles', 22)}</div>
        <strong>No skills visible yet</strong>
        <span>Skills can be configured and published from the Admin Dashboard.</span>
      </div>
    `;
    return;
  }

  const categories = ['All', ...new Set(skills.map((s) => s.category).filter(Boolean))];
  let activeCategory = 'All';

  const drawList = () => {
    const filtered = activeCategory === 'All' ? skills : skills.filter((s) => s.category === activeCategory);
    listEl.innerHTML = filtered
      .map((skill, idx) => {
        const hasPct =
          skill.percentage !== null &&
          skill.percentage !== undefined &&
          skill.percentage !== '' &&
          !Number.isNaN(Number(skill.percentage));
        const pct = hasPct ? Math.max(0, Math.min(100, Number(skill.percentage))) : null;
        const num = String(idx + 1).padStart(2, '0');

        return `
          <article class="skill-item">
            <div class="skill-item__head">
              <div class="skill-item__title-wrap">
                <span class="skill-item__icon">${getIconSvg(skill.icon || 'sparkles', 16)}</span>
                <span class="skill-item__name">${escapeHtml(skill.name)}</span>
              </div>
              ${hasPct ? `<span class="skill-item__pct">${pct}%</span>` : `<span style="font-family:var(--font-serif);font-style:italic;font-weight:700;color:rgba(184,141,99,0.55);font-size:1.05rem;">${num}</span>`}
            </div>
            ${skill.category ? `<span class="skill-item__cat">${escapeHtml(skill.category)}</span>` : ''}
            ${skill.description ? `<p class="skill-item__desc">${escapeHtml(skill.description)}</p>` : ''}
            ${
              hasPct
                ? `<div class="skill-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escapeHtml(skill.name)} proficiency"><div class="skill-fill" data-pct="${pct}"></div></div>`
                : ''
            }
          </article>
        `;
      })
      .join('');

    listEl.querySelectorAll('.skill-fill[data-pct]').forEach((bar) => {
      requestAnimationFrame(() => {
        bar.style.width = `${bar.dataset.pct}%`;
      });
    });
  };

  if (filterWrap) {
    filterWrap.innerHTML = categories
      .map((cat) => `<button type="button" class="filter-pill${cat === activeCategory ? ' is-active' : ''}" data-skill-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`)
      .join('');
    filterWrap.querySelectorAll('[data-skill-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.skillCat;
        filterWrap.querySelectorAll('[data-skill-cat]').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawList();
      });
    });
  }

  drawList();
}

export function renderProjects(projects = []) {
  const filterWrap = document.getElementById('portfolio-filters');
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  if (!projects.length) {
    if (filterWrap) filterWrap.innerHTML = '';
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state__icon">${getIconSvg('image', 22)}</div>
        <strong>Portfolio showcase awaiting your first project</strong>
        <span>Upload real projects with cover images and galleries from the Admin Dashboard.</span>
      </div>
    `;
    return;
  }

  const categories = ['All', ...new Set(projects.map((p) => p.category).filter(Boolean))];
  let activeCategory = 'All';

  const drawGrid = () => {
    const filtered = activeCategory === 'All' ? projects : projects.filter((p) => p.category === activeCategory);
    grid.innerHTML = filtered
      .map((proj) => {
        const safeCover = sanitizeUrl(proj.cover_image_url);
        return `
          <article class="project-card reveal-up is-visible" tabindex="0" role="button" data-project-id="${escapeHtml(proj.id)}" aria-label="View details for ${escapeHtml(proj.title)}">
            ${
              safeCover
                ? `<img class="project-card__img" src="${escapeHtml(safeCover)}" alt="${escapeHtml(proj.title)}" loading="lazy">`
                : `<div class="project-card__placeholder">${getIconSvg('image', 36)}</div>`
            }
            ${proj.is_featured ? `<span class="project-card__badge">Featured</span>` : ''}
            <div class="project-card__overlay">
              <div class="project-card__bottom">
                <div>
                  <h3 class="project-card__title">${escapeHtml(proj.title)}</h3>
                  <p class="project-card__meta">${escapeHtml(proj.category || 'Project')}</p>
                </div>
                <span class="project-card__arrow">${getIconSvg('arrow-right', 16)}</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-project-id]').forEach((card) => {
      const open = () => {
        const found = projects.find((p) => String(p.id) === card.dataset.projectId);
        if (found) openProjectModal(found);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  };

  if (filterWrap) {
    filterWrap.innerHTML = categories
      .map((cat) => `<button type="button" class="filter-pill${cat === activeCategory ? ' is-active' : ''}" data-proj-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`)
      .join('');
    filterWrap.querySelectorAll('[data-proj-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.projCat;
        filterWrap.querySelectorAll('[data-proj-cat]').forEach((b) => b.classList.toggle('is-active', b === btn));
        drawGrid();
      });
    });
  }

  drawGrid();
}

export function openProjectModal(project) {
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const safeCover = sanitizeUrl(project.cover_image_url);
  const safeUrl = sanitizeUrl(project.project_url);
  const tools = Array.isArray(project.tools_used) ? project.tools_used : [];
  const gallery = Array.isArray(project.project_images) ? project.project_images : [];

  backdrop.innerHTML = `
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-proj-title">
      <button type="button" class="modal-close" aria-label="Close project details">${getIconSvg('x', 18)}</button>
      <span class="eyebrow" style="margin-bottom:0.5rem;">${escapeHtml(project.category || 'Project')}</span>
      <h2 id="modal-proj-title" style="font-family:var(--font-display);font-size:1.65rem;font-weight:800;margin-bottom:0.75rem;">${escapeHtml(project.title)}</h2>
      ${safeCover ? `<img src="${escapeHtml(safeCover)}" alt="${escapeHtml(project.title)}" style="width:100%;max-height:360px;object-fit:cover;border-radius:var(--radius-md);margin-bottom:1rem;border:1px solid var(--border-color);">` : ''}
      <p style="color:var(--deep-charcoal);margin-bottom:0.85rem;">${escapeHtml(project.description)}</p>
      ${project.details ? `<p style="color:var(--text-secondary);font-size:0.94rem;white-space:pre-line;">${escapeHtml(project.details)}</p>` : ''}
      ${tools.length ? `<div class="tools-tags">${tools.map((t) => `<span class="tool-tag">${escapeHtml(t)}</span>`).join('')}</div>` : ''}
      ${
        gallery.length
          ? `<div class="modal-gallery">${gallery
              .map((img) => {
                const url = sanitizeUrl(img.image_url);
                return url ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(img.alt_text || project.title)}" loading="lazy">` : '';
              })
              .join('')}</div>`
          : ''
      }
      ${
        safeUrl
          ? `<div style="margin-top:1.4rem;"><a class="btn btn--primary" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">Visit Live Project ${getIconSvg('external-link', 16)}</a></div>`
          : ''
      }
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.querySelector('.modal-close').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') close();
    },
    { once: true }
  );
  document.body.appendChild(backdrop);
}

export function renderExperienceAndEducation(experiences = [], education = []) {
  const expList = document.getElementById('experience-list');
  const eduList = document.getElementById('education-list');

  if (expList) {
    if (!experiences.length) {
      expList.innerHTML = `<div class="empty-state"><strong>No experience entries added yet</strong><span>Work history added in Admin will appear here.</span></div>`;
    } else {
      expList.innerHTML = experiences
        .map(
          (exp) => `
          <article class="timeline-card reveal-up">
            <div class="timeline-card__top">
              <h3 class="timeline-card__role">${escapeHtml(exp.position)}</h3>
              <span class="timeline-card__date">${escapeHtml(exp.start_date)} — ${exp.is_current ? 'Present' : escapeHtml(exp.end_date || 'Present')}</span>
            </div>
            <p class="timeline-card__org">${escapeHtml(exp.company)}${exp.employment_type ? ` · ${escapeHtml(exp.employment_type)}` : ''}${exp.location ? ` · ${escapeHtml(exp.location)}` : ''}</p>
            ${exp.description ? `<p class="timeline-card__desc">${escapeHtml(exp.description)}</p>` : ''}
          </article>
        `
        )
        .join('');
    }
  }

  if (eduList) {
    if (!education.length) {
      eduList.innerHTML = `<div class="empty-state"><strong>No education entries added yet</strong><span>Academic qualifications added in Admin will appear here.</span></div>`;
    } else {
      eduList.innerHTML = education
        .map(
          (edu) => `
          <article class="timeline-card reveal-up">
            <div class="timeline-card__top">
              <h3 class="timeline-card__role">${escapeHtml(edu.degree)}</h3>
              <span class="timeline-card__date">${escapeHtml(edu.start_date)} — ${escapeHtml(edu.end_date || 'Present')}</span>
            </div>
            <p class="timeline-card__org">${escapeHtml(edu.institution)}${edu.subject ? ` · ${escapeHtml(edu.subject)}` : ''}</p>
            ${edu.description ? `<p class="timeline-card__desc">${escapeHtml(edu.description)}</p>` : ''}
          </article>
        `
        )
        .join('');
    }
  }
}

export function renderCertificates(certificates = []) {
  const grid = document.getElementById('certificates-grid');
  if (!grid) return;

  if (!certificates.length) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state__icon">${getIconSvg('award', 22)}</div>
        <strong>No certificates published yet</strong>
        <span>Verified certificates uploaded through the Admin Dashboard will display here.</span>
      </div>
    `;
    return;
  }

  grid.innerHTML = certificates
    .map((cert) => {
      const safeImg = sanitizeUrl(cert.image_url);
      const safeVerify = sanitizeUrl(cert.verification_url);
      return `
        <article class="certificate-card reveal-up">
          ${
            safeImg
              ? `<div class="certificate-card__img-wrap" data-cert-img="${escapeHtml(safeImg)}" data-cert-title="${escapeHtml(cert.title)}"><img src="${escapeHtml(safeImg)}" alt="${escapeHtml(cert.title)}" loading="lazy"></div>`
              : ''
          }
          <div class="certificate-card__body">
            <h3 class="service-card__title">${escapeHtml(cert.title)}</h3>
            <p style="font-size:0.88rem;color:var(--text-secondary);">${escapeHtml(cert.issuing_organization)}${cert.issue_date ? ` · ${escapeHtml(cert.issue_date)}` : ''}</p>
            ${cert.credential_id ? `<p style="font-size:0.8rem;color:var(--text-secondary);">Credential ID: ${escapeHtml(cert.credential_id)}</p>` : ''}
            ${
              safeVerify
                ? `<a class="btn btn--ghost btn--sm" style="align-self:flex-start;margin-top:auto;" href="${escapeHtml(safeVerify)}" target="_blank" rel="noopener noreferrer">Verify Credential ${getIconSvg('external-link', 14)}</a>`
                : ''
            }
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-cert-img]').forEach((el) => {
    el.addEventListener('click', () => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop';
      backdrop.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" style="max-width:760px;">
          <button type="button" class="modal-close" aria-label="Close preview">${getIconSvg('x', 18)}</button>
          <h3 style="font-family:var(--font-display);font-weight:700;margin-bottom:0.75rem;">${escapeHtml(el.dataset.certTitle)}</h3>
          <img src="${escapeHtml(el.dataset.certImg)}" alt="${escapeHtml(el.dataset.certTitle)}" style="width:100%;border-radius:var(--radius-sm);">
        </div>
      `;
      backdrop.querySelector('.modal-close').addEventListener('click', () => backdrop.remove());
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.remove();
      });
      document.body.appendChild(backdrop);
    });
  });
}

export function renderTestimonials(testimonials = []) {
  const section = document.querySelector('[data-section="testimonials"]');
  const grid = document.getElementById('testimonials-grid');
  if (!section || !grid) return;

  if (!testimonials.length) {
    section.hidden = true;
    return;
  }

  grid.innerHTML = testimonials
    .map((t) => {
      const stars = '★'.repeat(Math.max(1, Math.min(5, Number(t.rating) || 5)));
      const safeAvatar = sanitizeUrl(t.client_image_url);
      const initial = escapeHtml((t.client_name || 'C').charAt(0).toUpperCase());
      return `
        <article class="testimonial-card reveal-up">
          <div>
            <div class="testimonial-card__stars" aria-label="${t.rating || 5} out of 5 stars">${stars}</div>
            <p class="testimonial-card__quote" style="margin-top:0.65rem;">“${escapeHtml(t.testimonial_text)}”</p>
          </div>
          <div class="testimonial-card__author">
            <div class="testimonial-card__avatar">
              ${safeAvatar ? `<img src="${escapeHtml(safeAvatar)}" alt="${escapeHtml(t.client_name)}" style="width:100%;height:100%;object-fit:cover;">` : initial}
            </div>
            <div>
              <strong style="display:block;font-size:0.93rem;">${escapeHtml(t.client_name)}</strong>
              <span style="font-size:0.8rem;color:var(--champagne);">${escapeHtml(t.client_designation || '')}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

export function renderContact(profile, socialLinks = []) {
  const introEl = document.getElementById('contact-intro');
  const infoListEl = document.getElementById('contact-info-list');
  const socialRowEl = document.getElementById('contact-social-row');

  if (introEl) introEl.textContent = profile.contact_intro || '';

  if (infoListEl) {
    const items = [];
    if (profile.email) {
      items.push(`<a class="contact-info-item" href="mailto:${escapeHtml(profile.email)}"><span class="contact-info-item__icon">${getIconSvg('mail', 18)}</span><span>${escapeHtml(profile.email)}</span></a>`);
    }
    if (profile.phone) {
      items.push(`<a class="contact-info-item" href="tel:${escapeHtml(profile.phone)}"><span class="contact-info-item__icon">${getIconSvg('phone', 18)}</span><span>${escapeHtml(profile.phone)}</span></a>`);
    }
    if (profile.whatsapp) {
      const waDigits = String(profile.whatsapp).replace(/[^\d]/g, '');
      items.push(`<a class="contact-info-item" href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener noreferrer"><span class="contact-info-item__icon">${getIconSvg('message-circle', 18)}</span><span>WhatsApp: ${escapeHtml(profile.whatsapp)}</span></a>`);
    }
    if (profile.location) {
      items.push(`<div class="contact-info-item"><span class="contact-info-item__icon">${getIconSvg('map-pin', 18)}</span><span>${escapeHtml(profile.location)}</span></div>`);
    }
    infoListEl.innerHTML = items.length
      ? items.join('')
      : `<p style="font-size:0.92rem;color:var(--text-secondary);">Direct contact details can be updated anytime in the Admin Dashboard.</p>`;
  }

  if (socialRowEl) {
    socialRowEl.innerHTML = socialLinks
      .map((s) => {
        const safeHref = sanitizeUrl(s.url);
        if (!safeHref) return '';
        return `<a class="social-btn" href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(s.label || s.platform)}" title="${escapeHtml(s.label || s.platform)}">${getIconSvg(s.icon || s.platform, 17)}</a>`;
      })
      .join('');
  }
}

export function renderFooter(settings, navigation = []) {
  const copyEl = document.getElementById('footer-copy');
  const linksEl = document.getElementById('footer-links');
  if (copyEl) copyEl.textContent = settings?.copyright_text || '© 2026 SAKIB. All rights reserved.';

  if (linksEl) {
    const quick = navigation.filter((n) => !n.is_cta && n.is_visible !== false).slice(0, 6);
    linksEl.innerHTML =
      quick.map((n) => `<a href="${escapeHtml(sanitizeUrl(n.href) || '#home')}">${escapeHtml(n.label)}</a>`).join('') +
      `<a href="./admin/login.html" style="opacity:0.75;">Admin</a>`;
  }
}
