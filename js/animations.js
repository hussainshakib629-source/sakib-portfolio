/**
 * Architectural Multi-Layer 3D Parallax, GSAP ScrollTrigger & Skill Bars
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

      // Smooth Editorial Hero Entrance
      gsap.from('.hero__content > *', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      gsap.from('.arch-stage > *', {
        y: 26,
        opacity: 0,
        duration: 0.88,
        stagger: 0.08,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'opacity'
      });

      // Subtle Scroll Parallax on Desktop
      if (!isMobile) {
        gsap.to('.about-arch-stage', {
          y: -16,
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
      // Safe fallback to IntersectionObserver
    }
  }

  // IntersectionObserver Scroll Reveals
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

  // Skill Bar Fills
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

  // Desktop Multi-Layer Architectural Parallax + Card Tilt (lightweight, omitted on touch-only mobile)
  if (!isTouchOnly && !isMobile) {
    bindLayeredParallax('#hero-arch-stage', 5, 14);
    bindLayeredParallax('#about-arch-stage', 4, 10);
    bind3DTilt('.service-card', 5);
    bind3DTilt('.skill-item', 4);
    bind3DTilt('.project-card', 4);
    bind3DTilt('.certificate-card', 4);
  }
}

function bindLayeredParallax(stageSelector, maxDeg = 5, maxShift = 14) {
  const stage = document.querySelector(stageSelector);
  if (!stage || stage.dataset.parallaxBound === '1') return;
  stage.dataset.parallaxBound = '1';

  const layers = stage.querySelectorAll('[data-depth]');
  const triggerArea = stage.closest('section') || stage;

  triggerArea.addEventListener('pointermove', (e) => {
    const rect = triggerArea.getBoundingClientRect();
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
      const baseZ = layer.classList.contains('arch-panel--left')
        ? -48
        : layer.classList.contains('arch-panel--right') || layer.classList.contains('about-arch-panel')
          ? -24
          : layer.classList.contains('arch-portrait') || layer.classList.contains('about-arch-portrait')
            ? 36
            : layer.classList.contains('hero__identity-card')
              ? 64
              : 0;
      layer.style.transform = `translate3d(${dx}px, ${dy}px, ${baseZ}px)`;
    });
  });

  triggerArea.addEventListener('pointerleave', () => {
    stage.style.transform = '';
    layers.forEach((layer) => {
      layer.style.transform = '';
    });
  });
}

function bind3DTilt(selector, maxDeg = 5) {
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
