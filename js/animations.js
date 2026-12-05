/**
 * Cinematic 3D Sculpted Halo Parallax, GSAP ScrollTrigger & Skill Bars
 */

export function initAnimationsAnd3DTilt() {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isTouchOnly = window.matchMedia?.('(hover: none)').matches;
  const isMobile = window.innerWidth < 920;

  const revealEls = document.querySelectorAll('.reveal-up');
  const skillFills = document.querySelectorAll('.skill-fill[data-pct]');

  if (reducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    skillFills.forEach((el) => {
      el.style.width = `${el.dataset.pct}%`;
    });
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (gsap && ScrollTrigger) {
    try {
      gsap.registerPlugin(ScrollTrigger);

      gsap.from('.hero__content > *', {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      gsap.from('.portrait-stage', {
        y: 32,
        opacity: 0,
        scale: 0.96,
        duration: 0.95,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      if (!isMobile) {
        gsap.to('.about-circle-mask', {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: '#about',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8
          }
        });
      }
    } catch {
      // Safe fallback to IntersectionObserver below
    }
  }

  const revealObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
  );
  revealEls.forEach((el) => revealObs.observe(el));

  const skillObs = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const pct = Number(entry.target.dataset.pct);
          if (!Number.isNaN(pct)) {
            entry.target.style.width = `${Math.max(0, Math.min(100, pct))}%`;
          }
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  skillFills.forEach((el) => skillObs.observe(el));

  // Desktop 3D Depth Parallax on Sculpted Halo Portrait & Cards (kept lightweight on mobile)
  if (!isTouchOnly && !isMobile) {
    bindHaloParallax('#hero-portrait-stage', 7, 12);
    bindHaloParallax('#about-sculpt-stage', 6, 9);
    bind3DTilt('.service-card', 6);
    bind3DTilt('.skill-item', 5);
    bind3DTilt('.project-card', 5);
    bind3DTilt('.certificate-card', 5);
    bind3DTilt('.contact-form-card', 3);
  }
}

function bindHaloParallax(stageSelector, maxDeg = 7, maxShift = 12) {
  const stage = document.querySelector(stageSelector);
  if (!stage || stage.dataset.haloBound === '1') return;
  stage.dataset.haloBound = '1';

  const layers = stage.querySelectorAll('[data-depth]');
  const area = stage.closest('section') || stage;

  area.addEventListener('pointermove', (e) => {
    const rect = area.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    const rotY = (x * maxDeg * 2).toFixed(2);
    const rotX = (-y * maxDeg * 2).toFixed(2);
    stage.style.transform = `perspective(1400px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;

    layers.forEach((layer) => {
      const depth = Number(layer.dataset.depth) || 1;
      const dx = (x * maxShift * depth).toFixed(1);
      const dy = (y * maxShift * depth).toFixed(1);
      const baseZ = layer.classList.contains('portrait-halo--ambient') || layer.classList.contains('about-halo--ambient')
        ? -50
        : layer.classList.contains('portrait-halo--rim') || layer.classList.contains('about-sculpt-rim')
          ? -24
          : layer.classList.contains('portrait-halo--inner-rim')
            ? 6
            : layer.classList.contains('hero__floating-tag')
              ? 64
              : 28;
      layer.style.transform = `translate3d(${dx}px, ${dy}px, ${baseZ}px)`;
    });
  });

  area.addEventListener('pointerleave', () => {
    stage.style.transform = '';
    layers.forEach((layer) => {
      layer.style.transform = '';
    });
  });
}

function bind3DTilt(selector, maxDeg = 6) {
  document.querySelectorAll(selector).forEach((el) => {
    if (el.dataset.tiltBound === '1') return;
    el.dataset.tiltBound = '1';

    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotY = (x * maxDeg * 2).toFixed(2);
      const rotX = (-y * maxDeg * 2).toFixed(2);
      el.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}
