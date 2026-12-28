import type { Metadata } from 'next';
import Brand, { Mark } from '@/components/Brand';
import Footer from '@/components/Footer';
import Phone from '@/components/Phone';
import ScreenShow from '@/components/ScreenShow';
import ScrollEffects from '@/components/ScrollEffects';
import ScrollNav from '@/components/ScrollNav';
import TrailHero from '@/components/TrailHero';
import { SITE } from '@/app/site';

const TITLE = 'Steadily: daily routine planner, journal and mood tracker';
const DESCRIPTION =
  'Plan a daily routine that repeats, check it off as you go, note your mood and spending, and review your progress in one calm app.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ['daily routine app', 'routine planner', 'habit tracker', 'journal app', 'mood tracker', 'expense tracker', 'daily review', 'Steadily'],
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'Steadily',
    title: 'Steadily: structure your day, find your peace',
    description: DESCRIPTION,
    url: '/',
    images: [{ url: '/assets/og-image.png', width: 1200, height: 630, alt: 'Steadily app screens: My Day, day review and insights' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Steadily: structure your day, find your peace',
    description: 'Routine, journal, mood, meals, expenses and a daily review in one calm app.',
    images: ['/assets/og-image.png'],
  },
};

const FACTS = [
  { icon: 'android', title: 'Made for Android', text: 'iOS is on the way' },
  { icon: 'lock', title: 'Private by default', text: 'Only you see your diary' },
  { icon: 'bolt', title: 'Quick everywhere', text: 'Loads once, then feels instant' },
  { icon: 'gift', title: 'Free to download', text: 'Set up in a few minutes' },
] as const;

const HELPS = [
  {
    icon: 'repeat',
    title: 'A routine that repeats',
    text: 'Set your day up once. It repeats on the days you choose, and changing it never rewrites the days you already lived.',
  },
  {
    icon: 'flag',
    title: 'An honest record',
    text: 'Mark things done, missed, skipped or moved. Saying why you missed something turns into patterns you can actually fix.',
  },
  {
    icon: 'leaf',
    title: 'Room to reflect',
    text: 'A few taps at night to note how you felt, what you ate and what the day taught you.',
  },
  {
    icon: 'wallet',
    title: 'Money with context',
    text: 'Log spending on the day it happened, link it to an activity, and see where the month went.',
  },
] as const;

const STEPS = [
  {
    title: 'Plan the routine once',
    text: 'Your mornings, meals, work blocks and walks become a routine that shows up on its own every day you choose.',
    screen: 'routine',
    alt: 'My Routine screen listing activities with times, repeat days and on/off switches',
    points: ['Every day, weekdays, weekends or custom days', 'Timed or flexible activities', 'One-off plans for a single date', 'Reorder, pause or copy one day to another'],
  },
  {
    title: 'Follow it through the day',
    text: 'My Day shows what is done and what is next. Finish something late, move it, or skip it without breaking the plan.',
    screen: 'my-day',
    alt: 'My Day screen with a 50% progress ring and completed activities',
    points: ['A progress ring for today', 'Complete late, reschedule or skip', 'Notes and photos on what you did', 'A reminder before each activity'],
  },
  {
    title: 'Note how it went',
    text: 'Check in with your mood, write a short journal entry and log meals and spending, all tied to the same day.',
    screen: 'mood-check-in',
    alt: 'Mood check-in screen with five moods, feelings and a note',
    points: ['One mood a day, with feelings', 'Journal prompts for wins and lessons', 'Breakfast, lunch, snacks and dinner', 'Expenses linked to an activity'],
  },
  {
    title: 'Review and grow',
    text: 'At night, see the day at a glance. Over weeks, see which habits hold, which slip, and why.',
    screen: 'insights',
    alt: 'Insights screen with completion by category, streak and a written weekly summary',
    points: ['A daily review with a day score', 'Weekly insights and streaks', 'A monthly report you can share', 'An assistant that summarises your own records'],
  },
] as const;

const SCREENS = [
  ['launch', 'Opening Steadily', 'A calm start, straight into your day.'],
  ['my-day', 'My Day', 'What is done, what is next, and how far along you are.'],
  ['routine', 'My routine', 'Every repeating activity, with its time and days.'],
  ['day', 'Day review', 'One day at a glance: done, pending, missed and spent.'],
  ['calendar', 'Calendar', 'Look back at any date, with mood and activity marks.'],
  ['insights', 'Insights', 'See which habits hold and which ones slip.'],
  ['monthly-report', 'Monthly report', 'Your whole month in one report you can share.'],
  ['mood-check-in', 'Mood check-in', 'Pick a mood, add feelings and a short note.'],
  ['mood-history', 'Mood history', 'How you have been feeling over time.'],
  ['journal', 'Journal and meals', 'Wins, lessons and meals, kept with the day.'],
  ['expenses', 'Expenses', 'Log spending on the day it happened.'],
  ['expense-reports', 'Spending report', 'See where the money went.'],
  ['assistant', 'Assistant', 'Summaries written from your own records.'],
  ['profile', 'Profile', 'Your account and settings.'],
] as const;

const FAQ = [
  {
    q: 'Is Steadily just a to-do list?',
    a: 'No. A to-do list forgets yesterday. Steadily keeps a record of each day: what you finished, what you missed and why, how you felt and what you spent.',
  },
  {
    q: 'Do I have to set up my routine every day?',
    a: 'No. You set it up once and it repeats on the days you choose. One-time activities are added to a single date and never change the routine.',
  },
  {
    q: 'Does Steadily mark an activity as missed automatically?',
    a: 'No. When the time passes, the activity stays pending so you can still finish it late, move it, or mark it missed with a reason.',
  },
  {
    q: 'Who can see my journal, mood and expenses?',
    a: 'Only you. There is no public profile and nothing to like or share unless you choose to share a report.',
  },
  {
    q: 'Does the assistant change my plans?',
    a: 'No. It writes summaries from your own records. Nothing is added to your day unless you tap to add it.',
  },
  {
    q: 'Which phones does Steadily support?',
    a: 'Android 8 or newer today. iOS is coming soon.',
  },
  {
    q: 'How do I install Steadily?',
    a: 'Download the app file from this page on your Android phone, open it and tap Install. Android may ask you to allow installs from your browser first. The Support page walks you through each step.',
  },
  {
    q: 'Is Steadily free?',
    a: 'Yes. Steadily is free to download and use today. If paid features are ever added, you will see the price first and nothing is charged unless you agree.',
  },
  {
    q: 'What can I record in a day?',
    a: 'Your activities with notes and photos, one mood check-in with feelings, journal entries for wins and lessons, your breakfast, lunch, snacks and dinner, and what you spent. It is all tied to the same date, so the day review shows it together.',
  },
  {
    q: 'What do the insights show me?',
    a: 'How much of your plan you completed in each part of life, your current streak, which activities you miss most often and the reasons you gave, and how much you spent. A monthly report puts the whole month on one page that you can share.',
  },
  {
    q: 'Do I need an internet connection?',
    a: 'Yes. Steadily needs a connection to load your day and save your changes. Your records are tied to your account, so they are there when you sign in again.',
  },
  {
    q: 'Can I delete my account and data?',
    a: 'Yes. You can edit or delete single entries in the app, or ask us to delete your account with everything stored in it. The Delete account page explains what is removed and how long it takes.',
  },
];

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Steadily', url: `${SITE}/`, logo: `${SITE}/assets/icon-512.png` },
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Steadily', publisher: { '@id': `${SITE}/#org` } },
    {
      '@type': 'MobileApplication',
      name: 'Steadily',
      operatingSystem: 'Android',
      applicationCategory: 'LifestyleApplication',
      description: DESCRIPTION,
      url: `${SITE}/`,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      screenshot: SCREENS.map(([s]) => `${SITE}/screens/${s}.webp`),
      publisher: { '@id': `${SITE}/#org` },
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQ.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
  ],
};

const ICONS: Record<string, React.ReactNode> = {
  android: <path d="M7 10h10v6a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM8 10a4 4 0 0 1 8 0M9 6 8 4.5M15 6l1-1.5M4.5 11v4M19.5 11v4" />,
  lock: <path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6zM12 15v2" />,
  bolt: <path d="M13 3 6 13h5l-1 8 7-10h-5z" />,
  gift: <path d="M4 10h16v4H4zM6 14h12v6H6zM12 10v10M12 10c-1.5-3-5-3.5-5-1.5S10 10 12 10c2 0 5 0 5-1.5S13.5 7 12 10" />,
  repeat: <path d="M5 9a6 6 0 0 1 11-2l2 2M19 15a6 6 0 0 1-11 2l-2-2M18 4v5h-5M6 20v-5h5" />,
  flag: <path d="M6 21V4M6 4h10l-2 4 2 4H6" />,
  leaf: <path d="M5 19c0-8 5-13 14-14 0 9-5 14-14 14zM5 19l8-8" />,
  wallet: <path d="M4 7h14a2 2 0 0 1 2 2v9H4zM4 7l11-3v3M15 13h2" />,
};

// Staggers siblings that reveal together
const stagger = (i: number) => ({ '--i': i }) as React.CSSProperties;

function Icon({ name }: { name: string }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }} />
      <a className="skip" href="#main">Skip to content</a>

      <ScrollNav>
        <div className="wrap nav__inner">
          <Brand size={34} />
          <nav aria-label="Main">
            <ul className="nav__links">
              <li><a href="#day">How a day works</a></li>
              <li><a href="#screens">Screens</a></li>
              <li><a href="#privacy">Privacy</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </nav>
          <a className="btn btn--small" href="#download">Get the app</a>
        </div>
      </ScrollNav>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="wrap hero__grid">
            <div className="hero__copy">
              <p className="hero__kicker" data-reveal>
                Daily routine planner for Android
              </p>
              <h1 id="hero-title" className="wordmark" aria-label="Steadily" data-reveal>
                <span aria-hidden="true">
                  Stead<span className="wordmark__i">ı<span className="wordmark__sun" /></span>ly
                </span>
              </h1>
              <p className="hero__tagline" data-reveal>Structure your day. Find your peace.</p>
              <p className="lede" data-reveal>
                Steadily keeps your routine, your notes, your mood and your spending in one calm place. Plan in the morning, check
                things off as you go, and see at night how the day really went.
              </p>
              <div className="hero__cta" data-reveal>
                <a className="btn" href="#download">Download for Android</a>
                <a className="btn btn--ghost" href="#day">See how a day works</a>
              </div>
            </div>
            <TrailHero />
          </div>

          <ul className="wrap facts" aria-label="At a glance">
            {FACTS.map((f, i) => (
              <li key={f.title} data-reveal style={stagger(i)}>
                <Icon name={f.icon} />
                <div>
                  <strong>{f.title}</strong>
                  <span>{f.text}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="helps" aria-labelledby="h-helps">
          <div className="wrap">
            <div data-reveal>
              <p className="kicker">Why Steadily</p>
              <h2 id="h-helps">What Steadily helps with.</h2>
            </div>
            <div className="helps__grid">
              {HELPS.map((h, i) => (
                <article key={h.title} data-reveal style={stagger(i)}>
                  <Icon name={h.icon} />
                  <h3>{h.title}</h3>
                  <p>{h.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="day" id="day" aria-labelledby="h-day">
          <div className="wrap">
            <div data-reveal>
              <p className="kicker">How a day works</p>
              <h2 id="h-day">Four small steps, every day.</h2>
            </div>
            <div className="steps-path">
              <div className="steps-pin">
                <span className="steps-path__trail" aria-hidden="true" />
                <ol className="steps">
                  {STEPS.map((s, i) => (
                    <li key={s.title} className="step" style={{ '--n': i } as React.CSSProperties}>
                      <div className="step__media" data-reveal>
                        <Phone src={s.screen} alt={s.alt} />
                      </div>
                      <div className="step__copy" data-reveal>
                        <span className="step__num" aria-hidden="true">{i + 1}</span>
                        <h3>{s.title}</h3>
                        <p>{s.text}</p>
                        <ul className="checks">
                          {s.points.map((p) => <li key={p}>{p}</li>)}
                        </ul>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section className="screens" id="screens" aria-labelledby="h-screens">
          <div className="wrap" data-reveal>
            <p className="kicker">Steadily screens</p>
            <h2 id="h-screens">Inside Steadily.</h2>
          </div>
          <div className="wrap" data-reveal>
            <ScreenShow screens={SCREENS} />
          </div>
        </section>

        <section className="privacy" id="privacy" aria-labelledby="h-privacy">
          <div className="wrap privacy__inner">
            <div data-reveal>
              <p className="kicker">Privacy</p>
              <h2 id="h-privacy">Your diary is not a feed.</h2>
            </div>
            <dl className="privacy__list">
              <div data-reveal style={stagger(0)}>
                <dt>Only you can see it</dt>
                <dd>Your routine, journal, mood and expenses are tied to your account. There is no public profile.</dd>
              </div>
              <div data-reveal style={stagger(1)}>
                <dt>The assistant only suggests</dt>
                <dd>It reads your own records to write summaries. Nothing changes in your day unless you add it.</dd>
              </div>
              <div data-reveal style={stagger(2)}>
                <dt>You stay in control</dt>
                <dd>Edit or delete any entry at any time. Photos are only used when you attach one.</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="faq" id="faq" aria-labelledby="h-faq">
          <div className="wrap wrap--narrow">
            <h2 id="h-faq" data-reveal>Questions</h2>
            {FAQ.map(({ q, a }, i) => (
              <details key={q} data-reveal style={stagger(i)}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="download" id="download" aria-labelledby="h-download">
          <div className="wrap download__inner" data-reveal>
            <Mark size={88} color="#fff" className="mark-draw" />
            <h2 id="h-download">Start tomorrow with a plan.</h2>
            <p>Set up your routine in a few minutes. Steadily takes it from there.</p>
            <div className="hero__cta">
              <a className="btn btn--sun" href="/downloads/steadily.apk" download>Download for Android</a>
            </div>
          </div>
        </section>
      </main>
      <ScrollEffects />

      <Footer />
    </>
  );
}
