import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage';
import { SUPPORT_EMAIL } from '@/app/site';

export const metadata: Metadata = {
  title: 'Delete your account | Steadily',
  description: 'How to delete your Steadily account and the data stored with it.',
  robots: { index: true, follow: true },
  alternates: { canonical: '/delete-account' },
};

const REQUEST = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Delete my Steadily account')}&body=${encodeURIComponent(
  'Please delete my Steadily account and all the data stored with it.\n\nThe email address on my account is: ',
)}`;

export default function DeleteAccount() {
  return (
    <InfoPage>
      <h1 data-reveal>Delete your Steadily account</h1>
      <p data-reveal>You can ask us to delete your account and everything stored with it. You do not need the app installed.</p>

      <h2 data-reveal>How to ask</h2>
      <ol data-reveal>
        <li>Email <a href={REQUEST}>{SUPPORT_EMAIL}</a> with the subject “Delete my Steadily account”.</li>
        <li>Send it from the email address you use to sign in, so we know the account is yours.</li>
        <li>We reply to that address and ask you to confirm. Nothing is deleted until you do.</li>
      </ol>
      <p data-reveal><a className="btn" href={REQUEST}>Email a deletion request</a></p>
      <p data-reveal>Never send us your password. We do not need it.</p>

      <h2 data-reveal>What is deleted</h2>
      <ul data-reveal>
        <li>Your account: name, email address, password and settings.</li>
        <li>Your routine, daily activities, completion notes and missed reasons.</li>
        <li>Your journal entries, meals and mood check-ins.</li>
        <li>Your expenses and daily reviews.</li>
        <li>Your assistant messages and notifications.</li>
        <li>Photos stored with your account. Photos in your phone’s own gallery are not touched.</li>
      </ul>

      <h2 data-reveal>How long it takes</h2>
      <p data-reveal>We delete the account within 30 days of your confirmation, and email you when it is done.</p>

      <h2 data-reveal>Before you ask</h2>
      <ul data-reveal>
        <li>Deletion is permanent. We cannot bring an account back.</li>
        <li>Uninstalling the app does not delete your account.</li>
        <li>To remove only some of your data, delete those entries in the app and keep your account.</li>
      </ul>
      <p data-reveal>More on what we store: <Link href="/privacy">Privacy policy</Link>.</p>
    </InfoPage>
  );
}
