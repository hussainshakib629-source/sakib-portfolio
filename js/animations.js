/**
 * Cinematic GSAP + ScrollTrigger Motion, CSS 3D Perspective Tilt & Skill Bars
 */

export function initAnimationsAnd3DTilt() {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const isTouchOnly = window.matchMedia?.('(hover: none)').matches;

  const revealEls = document.querySelectorAll('.reveal-up');
  const skillFills = document.querySelectorAll('.skill-fill[data-pct]');

  if (reducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    skillFills.forEach((el) => {
      el.style.width = `${el.dataset.pct}%`;
    });
    return;
  }

  // Register GSAP ScrollTrigger if loaded
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (gsap && ScrollTrigger) {
    try {
      gsap.registerPlugin(ScrollTrigger);

      // Hero Entrance Choreography
      gsap.from('.hero__content > *', {
        y: 26,
        opacity: 0,
        duration: 0.78,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      gsap.from('.portrait-stage', {
        y: 34,
        opacity: 0,
        scale: 0.96,
        duration: 0.95,
        delay: 0.15,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });

      // Subtle Scroll Parallax on About portrait
      if (window.innerWidth >= 920) {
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

  // IntersectionObserver for smooth scroll reveals across all devices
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

  // Desktop 3D Perspective Pointer Tilt across Hero, About, Services, Skills, Projects & Certificates
  if (!isTouchOnly) {
    bind3DTilt('.portrait-stage', 9);
    bind3DTilt('.about-sculpt-stage', 8);
    bind3DTilt('.service-card', 6);
    bind3DTilt('.skill-item', 5);
    bind3DTilt('.project-card', 5);
    bind3DTilt('.certificate-card', 5);
    bind3DTilt('.contact-form-card', 3);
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
      el.style.transform = `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}
