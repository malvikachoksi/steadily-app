import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage';
import { SUPPORT_EMAIL } from '@/app/site';

export const metadata: Metadata = {
  title: 'Support | Steadily',
  description: 'Get help with Steadily: installing the app on Android, signing in, reminders and your account.',
  robots: { index: true, follow: true },
  alternates: { canonical: '/support' },
};

const PROBLEMS = [
  {
    q: 'Android says the file is from an unknown source',
    a: 'Android shows this for any app installed from outside Google Play. Continue only if you downloaded the file from this website. You can turn the permission off again after installing.',
  },
  {
    q: '“App not installed” appears',
    a: 'Check that your phone runs Android 8 or newer and has free storage. Then delete the downloaded file, download it again and retry.',
  },
  {
    q: 'I forgot my password',
    a: 'The app has no password reset yet. Email us from the address on your account and we will help you.',
  },
  {
    q: 'I am not getting reminders',
    a: 'Open Profile and check that Activity reminders is on. Reminders appear inside Steadily for now, not as phone notifications, so open the app to see them.',
  },
  {
    q: 'My day does not load',
    a: 'Steadily needs an internet connection to load and save your day. Check your connection, then close the app and open it again.',
  },
  {
    q: 'I changed my routine but an earlier day looks the same',
    a: 'That is on purpose. Changes apply to today and future days, and never rewrite days you already lived.',
  },
];

export default function Support() {
  return (
    <InfoPage>
      <h1 data-reveal>How can we help?</h1>
      <p data-reveal>Email us and tell us what happened.</p>
      <p data-reveal><a className="btn" href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Steadily support')}`}>Email support</a></p>
      <p data-reveal>
        Or write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. It helps to include your phone model, Android version
        and a screenshot. Never send your password.
      </p>

      <h2 data-reveal>Install Steadily on Android</h2>
      <ol data-reveal>
        <li>On your phone, open this website and tap <Link href="/#download">Download for Android</Link>.</li>
        <li>When the download finishes, open <strong>steadily.apk</strong> from the notification or your Downloads folder.</li>
        <li>If Android asks, tap Settings and allow your browser to install apps. Then go back.</li>
        <li>Tap Install, then Open.</li>
      </ol>
      <p data-reveal>You need Android 8 or newer. The wording can differ a little between phones.</p>

      <h2 data-reveal>Common problems</h2>
      <div className="faq">
        {PROBLEMS.map(({ q, a }) => (
          <details key={q} data-reveal>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>

      <h2 data-reveal>Your account and data</h2>
      <ul data-reveal>
        <li><Link href="/delete-account">Delete your account</Link></li>
        <li><Link href="/privacy">Privacy policy</Link></li>
        <li><Link href="/terms">Terms of use</Link></li>
      </ul>
    </InfoPage>
  );
}
