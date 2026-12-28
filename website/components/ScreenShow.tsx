'use client';

import { useEffect, useRef, useState } from 'react';
import Phone from './Phone';

const SLIDE_MS = 3500;
const SWIPE_PX = 40;

type Screen = readonly [src: string, label: string, text: string];

export default function ScreenShow({ screens }: { screens: readonly Screen[] }) {
  const [active, setActive] = useState(1);
  const [view, setView] = useState<'slides' | 'all'>('slides');
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false);
  const stage = useRef<HTMLUListElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const dragFrom = useRef<number | null>(null);
  const dragged = useRef(false);
  const count = screens.length;
  const slides = view === 'slides';

  useEffect(() => {
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.4 });
    if (stage.current) observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView || held || !slides) return;
    const timer = setTimeout(() => setActive((active + 1) % count), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [playing, inView, held, slides, active, count]);

  useEffect(() => {
    const strip = tabs.current;
    const tab = strip?.children[active] as HTMLElement | undefined;
    // scrollIntoView would also drag the page here while autoplay runs
    if (strip && tab) strip.scrollTo({ left: tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
  }, [active, view]);

  const go = (index: number) => {
    setPlaying(false);
    setActive((index + count) % count);
  };

  const pick = (index: number) => {
    if (dragged.current) return;
    go(index);
    if (slides) return;
    setView('slides');
    // The gallery is much taller, so leaving it from a lower row would strand the reader further down the page
    requestAnimationFrame(() => stage.current?.scrollIntoView({ block: 'start' }));
  };

  const place = (index: number) => {
    let offset = index - active;
    if (offset > count / 2) offset -= count;
    if (offset < -count / 2) offset += count;
    const depth = Math.abs(offset);
    return {
      far: depth > 3,
      style: { '--side': Math.sign(offset), '--depth': depth, '--i': index, zIndex: count - depth } as React.CSSProperties,
    };
  };

  return (
    <div className="show" data-view={view}>
      <div className="show__switch" role="group" aria-label="Choose a view">
        <button type="button" aria-pressed={slides} onClick={() => setView('slides')}>Slideshow</button>
        <button type="button" aria-pressed={!slides} onClick={() => setView('all')}>See all {count}</button>
      </div>

      <ul
        ref={stage}
        className="show__stage"
        aria-label="App screens"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={() => {
          setHeld(false);
          dragFrom.current = null;
        }}
        onPointerDown={(e) => {
          dragFrom.current = e.clientX;
          dragged.current = false;
        }}
        onPointerUp={(e) => {
          if (dragFrom.current === null || !slides) return;
          const moved = e.clientX - dragFrom.current;
          dragFrom.current = null;
          if (Math.abs(moved) < SWIPE_PX) return;
          dragged.current = true;
          go(active + (moved < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          dragFrom.current = null;
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        {screens.map(([src, label, text], i) => {
          const { far, style } = place(i);
          return (
            <li key={src} className={far ? 'show__item is-far' : 'show__item'} style={style} aria-hidden={slides && i !== active}>
              <button type="button" tabIndex={slides ? -1 : 0} onClick={() => pick(i)}>
                <Phone src={src} alt={`${label} screen`} />
                <span className="show__label">{label}</span>
                <span className="show__text">{text}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {slides && (
        <>
          <div className="show__bar">
            <button type="button" className="show__arrow" aria-label="Previous screen" onClick={() => go(active - 1)}>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <div className="show__caption" aria-live={playing ? 'off' : 'polite'}>
              <div key={active}>
                <h3>{screens[active][1]}</h3>
                <p>{screens[active][2]}</p>
              </div>
            </div>
            <button type="button" className="show__arrow" aria-label="Next screen" onClick={() => go(active + 1)}>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <div className="show__foot">
            <button type="button" className="show__arrow show__play" aria-label={playing ? 'Pause slideshow' : 'Play slideshow'} onClick={() => setPlaying(!playing)}>
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={playing ? 'M9 6v12M15 6v12' : 'M8 5l11 7-11 7z'} /></svg>
            </button>
            <div ref={tabs} className="show__tabs" role="group" aria-label="Jump to a screen">
              {screens.map(([src, label], i) => (
                <button key={src} type="button" aria-current={i === active} onClick={() => go(i)}>{label}</button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
