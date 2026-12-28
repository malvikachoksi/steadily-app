'use client';

import { useEffect } from 'react';

const REACHED_AT = 0.62;
// Elements fade in once this much of them is between the edges, and fade out again below it
const SHOWN_RATIO = 0.3;
const EDGE_TOP = 80;
const EDGE_BOTTOM = 48;
// Keep in step with the pinned steps media query in globals.css
const PINNED = '(max-width: 980px) and (min-height: 600px)';

const isShown = (visible: number, height: number) =>
  visible >= height * SHOWN_RATIO || visible >= window.innerHeight * SHOWN_RATIO;

// Content is visible without JS; this only opts the page into reveal-on-scroll once it can run
export default function ScrollEffects() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const root = document.documentElement;
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const show = (el: HTMLElement, visible: boolean, above: boolean) => {
      el.classList.toggle('is-visible', visible);
      el.classList.toggle('is-above', !visible && above);
    };
    // Mark what is already on screen first, so nothing above the fold flashes hidden
    for (const el of targets) {
      const r = el.getBoundingClientRect();
      const height = Math.min(r.bottom, window.innerHeight - EDGE_BOTTOM) - Math.max(r.top, EDGE_TOP);
      show(el, isShown(height, r.height), r.top < EDGE_TOP);
    }
    root.classList.add('reveal-ready');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const { intersectionRatio, intersectionRect, boundingClientRect } = entry;
          const shown = intersectionRatio >= SHOWN_RATIO || intersectionRect.height >= window.innerHeight * SHOWN_RATIO;
          show(entry.target as HTMLElement, shown, boundingClientRect.top < EDGE_TOP);
        }
      },
      { rootMargin: `-${EDGE_TOP}px 0px -${EDGE_BOTTOM}px 0px`, threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, SHOWN_RATIO] },
    );
    targets.forEach((el) => observer.observe(el));

    // The day trail fills as you scroll, and each step lights up once its middle passes the reading line
    const path = document.querySelector<HTMLElement>('.steps-path');
    const pin = document.querySelector<HTMLElement>('.steps-pin');
    const pinned = window.matchMedia(PINNED);
    const steps = Array.from(document.querySelectorAll<HTMLElement>('.step'));
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!path || !pin) return;
      if (pinned.matches) {
        const travel = path.offsetHeight - pin.offsetHeight;
        const moved = pin.getBoundingClientRect().top - path.getBoundingClientRect().top;
        const progress = Math.min(1, Math.max(0, moved / travel));
        const active = Math.min(steps.length - 1, Math.floor(progress * steps.length));
        path.style.setProperty('--trail', progress.toFixed(4));
        steps.forEach((step, i) => {
          step.classList.toggle('is-active', i === active);
          step.classList.toggle('is-past', i < active);
          step.classList.toggle('is-reached', i <= active);
        });
        return;
      }
      const line = window.innerHeight * REACHED_AT;
      const box = path.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (line - box.top) / box.height));
      path.style.setProperty('--trail', progress.toFixed(4));
      for (const step of steps) {
        const r = step.getBoundingClientRect();
        step.classList.toggle('is-reached', r.top + r.height / 2 < line);
      }
      // On desktop the cards stack: each one eases back as the next slides over it
      steps.slice(0, -1).forEach((step, i) => {
        const gap = steps[i + 1].getBoundingClientRect().top - step.getBoundingClientRect().top;
        const cover = Math.min(1, Math.max(0, 1 - gap / step.offsetHeight));
        step.style.setProperty('--cover', cover.toFixed(4));
      });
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
