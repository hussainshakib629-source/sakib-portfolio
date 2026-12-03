/**
 * GSAP Scroll Animations, CSS 3D Perspective Tilt & Skill Progress Reveals
 */

export function initAnimationsAnd3DTilt() {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isTouchOnly = window.matchMedia?.('(hover: none)').matches;

  // 1. Reveal elements & animate skill progress bars via IntersectionObserver
  const revealEls = document.querySelectorAll('.reveal-up');
  const skillFills = document.querySelectorAll('.skill-fill[data-pct]');

  if (reducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    skillFills.forEach((el) => {
      el.style.width = `${el.dataset.pct}%`;
    });
  } else {
    const revealObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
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
      { threshold: 0.25 }
    );
    skillFills.forEach((el) => skillObs.observe(el));
  }

  // 2. Subtle CSS 3D perspective pointer tilt on Hero Portrait & Cards (desktop hover)
  if (!reducedMotion && !isTouchOnly) {
    bind3DTilt('.portrait-stage', 8);
    bind3DTilt('.service-card', 5);
  }

  // 3. Optional GSAP enhancement for hero entrance stagger (non-blocking CDN)
  if (!reducedMotion && window.gsap) {
    try {
      window.gsap.from('.hero__content > *', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      });
    } catch {
      // Safe fallback
    }
  }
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
      el.style.transform = `perspective(1100px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}
