import { MARK_PATH } from './Brand';
import Phone from './Phone';

// The logo's switchback trail, scaled up: it climbs behind the phones and ends at the sun
export default function TrailHero() {
  return (
    <div className="trail-hero" data-reveal>
      <svg className="trail-hero__art" viewBox="0 0 100 100" aria-hidden="true">
        <circle className="trail-hero__glow" cx="73.5" cy="26" r="22" />
        <path className="trail-hero__path" d={MARK_PATH} pathLength={1} />
        <circle className="trail-hero__sun" cx="73.5" cy="26" r="6.5" />
      </svg>
      <Phone className="trail-hero__phone trail-hero__phone--1" src="my-day" alt="My Day screen: 6 of 12 activities done, with today's routine checked off" priority />
      <Phone className="trail-hero__phone trail-hero__phone--2" src="day" alt="Day review: completed, pending and missed activities with notes" priority />
      <Phone className="trail-hero__phone trail-hero__phone--3" src="insights" alt="Insights: completion by category, a 21-day streak and a weekly summary" priority />
    </div>
  );
}
