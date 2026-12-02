'use client';

import { useEffect } from 'react';

const REACHED_AT = 0.62;

// Content is visible without JS; this only opts the page into reveal-on-scroll once it can run
export default function ScrollEffects() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = document.documentElement;
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const inView = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight * 0.92 && r.bottom > 0;
    };
    // Mark what is already on screen first, so nothing above the fold flashes hidden
    targets.filter(inView).forEach((el) => el.classList.add('is-visible'));
    root.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    targets.filter((el) => !el.classList.contains('is-visible')).forEach((el) => observer.observe(el));

    // The day trail fills as you scroll, and each step lights up once its middle passes the reading line
    const path = document.querySelector<HTMLElement>('.steps-path');
    const steps = Array.from(document.querySelectorAll<HTMLElement>('.step'));
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!path) return;
      const line = window.innerHeight * REACHED_AT;
      const box = path.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (line - box.top) / box.height));
      path.style.setProperty('--trail', progress.toFixed(4));
      for (const step of steps) {
        const r = step.getBoundingClientRect();
        step.classList.toggle('is-reached', r.top + r.height / 2 < line);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
      root.classList.remove('reveal-ready');
    };
  }, []);

  return null;
}
