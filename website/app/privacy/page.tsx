import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage';

export const metadata: Metadata = {
  title: 'Privacy policy | Steadily',
  description: 'How Steadily handles your routine, journal, mood, meal, expense and photo data.',
  robots: { index: true, follow: true },
  alternates: { canonical: '/privacy' },
};

export default function Privacy() {
  return (
    <InfoPage>
      <h1 data-reveal>Privacy policy</h1>
      <p className="updated" data-reveal>Last updated November 13, 2026</p>

      <h2 data-reveal>What Steadily stores</h2>
      <p data-reveal>
        Steadily stores what you add to it: your account details, your routine and daily activities, completion notes,
        missed reasons, journal entries, meals, mood check-ins, expenses, daily reviews and photos you attach. This is kept
        on our servers so it is there when you sign in.
      </p>

      <h2 data-reveal>Who can see it</h2>
      <ul data-reveal>
        <li>Your data is tied to your account and visible only to you.</li>
        <li>There is no public profile, feed or follower list.</li>
        <li>A report is shared only when you tap share, and only with the app you choose.</li>
      </ul>

      <h2 data-reveal>Device permissions</h2>
      <ul data-reveal>
        <li>Camera and photos: only when you choose to attach a photo.</li>
        <li>Notifications: to remind you about activities you scheduled.</li>
      </ul>

      <h2 data-reveal>Assistant</h2>
      <p data-reveal>The assistant reads your own Steadily records to write summaries and suggestions. It does not change your plans unless you add a suggestion yourself.</p>

      <h2 data-reveal>Your choices</h2>
      <p data-reveal>You can edit or delete any entry at any time. Deleting your account permanently removes it along with every record and photo it owns. See <Link href="/delete-account">how to delete your account</Link>.</p>

      <h2 data-reveal>Contact</h2>
      <p data-reveal>Questions about privacy: <a href="mailto:privacy@steadily.app">privacy@steadily.app</a></p>
    </InfoPage>
  );
}
