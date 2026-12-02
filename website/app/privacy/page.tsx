import type { Metadata } from 'next';
import Link from 'next/link';
import Brand from '@/components/Brand';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Privacy policy | Steadily',
  description: 'How Steadily handles your routine, journal, mood, meal, expense and photo data.',
  robots: { index: true, follow: true },
  alternates: { canonical: '/privacy' },
};

export default function Privacy() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav is-scrolled">
        <div className="wrap nav__inner">
          <Brand size={34} />
          <Link className="btn btn--small" href="/#download">Get the app</Link>
        </div>
      </header>

      <main id="main" className="legal">
        <div className="wrap wrap--narrow">
          <h1>Privacy policy</h1>
          <p className="updated">Last updated November 13, 2026</p>

          <h2>What Steadily stores</h2>
          <p>
            Steadily stores what you add to it: your account details, your routine and daily activities, completion notes,
            missed reasons, journal entries, meals, mood check-ins, expenses, daily reviews and photos you attach. This is kept
            on our servers so it is there when you sign in.
          </p>

          <h2>Who can see it</h2>
          <ul>
            <li>Your data is tied to your account and visible only to you.</li>
            <li>There is no public profile, feed or follower list.</li>
            <li>A report is shared only when you tap share, and only with the app you choose.</li>
          </ul>

          <h2>Device permissions</h2>
          <ul>
            <li>Camera and photos: only when you choose to attach a photo.</li>
            <li>Notifications: to remind you about activities you scheduled.</li>
          </ul>

          <h2>Assistant</h2>
          <p>The assistant reads your own Steadily records to write summaries and suggestions. It does not change your plans unless you add a suggestion yourself.</p>

          <h2>Your choices</h2>
          <p>You can edit or delete any entry at any time. Deleting your account permanently removes it along with every record and photo it owns.</p>

          <h2>Contact</h2>
          <p>Questions about privacy: <a href="mailto:privacy@steadily.app">privacy@steadily.app</a></p>
        </div>
      </main>

      <Footer />
    </>
  );
}
