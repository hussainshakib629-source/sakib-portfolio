/**
 * Public Portfolio Entry Point
 */
import { fetchPublicPortfolioData, getBaselinePortfolioData, submitContactMessage } from './api.js';
import { initAnimationsAnd3DTilt } from './animations.js';
import {
  applySectionVisibility,
  applySeoAndBrand,
  renderAbout,
  renderCertificates,
  renderContact,
  renderExperienceAndEducation,
  renderFooter,
  renderHero,
  renderNavigation,
  renderProjects,
  renderServices,
  renderSkills,
  renderStatistics,
  renderTestimonials
} from './portfolio.js';
import { initHeroThreeScene } from './three-scene.js';
import { applyThemeConfig } from './utils.js';

const formLoadedAt = Date.now();

async function bootstrap() {
  let data;
  const statusBanner = document.getElementById('data-status-banner');

  try {
    data = await fetchPublicPortfolioData();
    if (!data.connected && statusBanner) {
      statusBanner.hidden = false;
      statusBanner.textContent = 'Running in initial baseline preview mode. Connect your Supabase URL & Publishable Key in js/config.js to enable live CMS data.';
    }
  } catch (err) {
    console.error('Failed to load portfolio data from Supabase:', err);
    data = getBaselinePortfolioData();
    if (statusBanner) {
      statusBanner.hidden = false;
      statusBanner.className = 'alert alert--error';
      statusBanner.textContent = `Could not reach Supabase (${err.message || 'connection error'}). Showing safe baseline layout.`;
    }
  }

  applyThemeConfig(data.settings?.theme_config);
  applySeoAndBrand(data);
  applySectionVisibility(data.settings?.section_visibility);

  renderNavigation(data.navigation, data.profile);
  renderHero(data.profile);
  renderAbout(data.profile);
  renderServices(data.services);
  renderStatistics(data.statistics);
  renderSkills(data.skills);
  renderProjects(data.projects);
  renderExperienceAndEducation(data.experiences, data.education);
  renderCertificates(data.certificates);
  renderTestimonials(data.testimonials);
  renderContact(data.profile, data.socialLinks);
  renderFooter(data.settings, data.navigation);

  bindNavigationControls();
  bindContactForm();
  initAnimationsAnd3DTilt();

  const canvas = document.getElementById('hero-canvas');
  if (canvas) {
    initHeroThreeScene(canvas);
  }
}

function bindNavigationControls() {
  const header = document.getElementById('site-header');
  const toggleBtn = document.getElementById('nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const backToTop = document.getElementById('back-to-top');

  const closeDrawer = () => {
    drawer?.classList.remove('is-open');
    toggleBtn?.setAttribute('aria-expanded', 'false');
  };

  toggleBtn?.addEventListener('click', () => {
    const open = drawer.classList.toggle('is-open');
    toggleBtn.setAttribute('aria-expanded', String(open));
  });

  drawer?.addEventListener('click', (e) => {
    if (e.target.closest('a')) closeDrawer();
  });

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener(
    'scroll',
    () => {
      header?.classList.toggle('is-scrolled', window.scrollY > 18);
    },
    { passive: true }
  );

  // Active section scrollspy
  const sections = document.querySelectorAll('main section[id]');
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        document.querySelectorAll('.nav-links .nav-link').forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );
  sections.forEach((s) => spy.observe(s));
}

function bindContactForm() {
  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('contact-feedback');
  const submitBtn = document.getElementById('contact-submit-btn');
  if (!form || !feedback || !submitBtn) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback.hidden = true;

    // Anti-spam: honeypot + minimum fill time (2s)
    const honeypot = form.querySelector('input[name="website"]')?.value || '';
    if (honeypot.trim() !== '' || Date.now() - formLoadedAt < 2000) {
      feedback.hidden = false;
      feedback.className = 'alert alert--error';
      feedback.textContent = 'Submission blocked by spam protection. Please wait a moment and try again.';
      return;
    }

    const full_name = form.full_name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim();
    const message = form.message.value.trim();

    if (full_name.length < 2 || !email.includes('@') || message.length < 5) {
      feedback.hidden = false;
      feedback.className = 'alert alert--error';
      feedback.textContent = 'Please provide your name, a valid email address, and a message (at least 5 characters).';
      return;
    }

    const originalHtml = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      await submitContactMessage({ full_name, email, subject, message });
      form.reset();
      feedback.hidden = false;
      feedback.className = 'alert alert--success';
      feedback.textContent = 'Thank you! Your message has been delivered securely.';
    } catch (err) {
      feedback.hidden = false;
      feedback.className = 'alert alert--error';
      feedback.textContent = err.message || 'Unable to send message right now. Please try again.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalHtml;
    }
  });
}

bootstrap();
