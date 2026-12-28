import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '@/components/InfoPage';
import { SUPPORT_EMAIL } from '@/app/site';

export const metadata: Metadata = {
  title: 'Terms of use | Steadily',
  description: 'The rules for using Steadily: your account, your content, the assistant and ending your use.',
  robots: { index: true, follow: true },
  alternates: { canonical: '/terms' },
};

export default function Terms() {
  return (
    <InfoPage>
      <h1 data-reveal>Terms of use</h1>
      <p className="updated" data-reveal>Last updated December 28, 2026</p>
      <p data-reveal>These terms apply when you use the Steadily app or this website. By creating an account, you agree to them.</p>

      <h2 data-reveal>Your account</h2>
      <ul data-reveal>
        <li>You must be at least 13 years old. If the law where you live asks for a parent’s consent at your age, you need that consent.</li>
        <li>Use an email address you can open. We use it to confirm that an account is yours.</li>
        <li>Keep your password private. You are responsible for what happens under your account.</li>
        <li>If you think someone else has used your account, email us as soon as you can.</li>
      </ul>

      <h2 data-reveal>Your content</h2>
      <p data-reveal>
        What you add to Steadily is yours. You allow us to store and process it only so the app can work for you: to save it, show
        it back to you and build your reviews and reports. How we handle it is described in the <Link href="/privacy">privacy policy</Link>.
      </p>

      <h2 data-reveal>Fair use</h2>
      <p data-reveal>Please do not:</p>
      <ul data-reveal>
        <li>break the law with Steadily, or store content you have no right to use;</li>
        <li>try to open another person’s account or data;</li>
        <li>attack, overload or disrupt the service;</li>
        <li>copy or resell the app, or pass it off as your own.</li>
      </ul>

      <h2 data-reveal>Assistant, insights and reports</h2>
      <p data-reveal>
        The assistant, insights and reports are built from your own records and can be incomplete or wrong. They are not medical,
        mental health or financial advice. If you are worried about your health, talk to a professional. In an emergency, call
        your local emergency number.
      </p>

      <h2 data-reveal>Reminders</h2>
      <p data-reveal>A reminder can arrive late or not at all. Do not rely on Steadily alone for medicine, safety or anything where a missed reminder could cause harm.</p>

      <h2 data-reveal>Price</h2>
      <p data-reveal>Steadily is free to download and use today. If we add paid features, you will see the price first and nothing is charged unless you agree.</p>

      <h2 data-reveal>Changes to the service</h2>
      <p data-reveal>We may add, change or remove features. The app may sometimes be unavailable while we fix or update it.</p>

      <h2 data-reveal>Ending your use</h2>
      <p data-reveal>
        You can stop at any time and <Link href="/delete-account">ask us to delete your account</Link>. We may suspend or close an
        account that breaks these terms.
      </p>

      <h2 data-reveal>Our responsibility</h2>
      <p data-reveal>
        Steadily is provided as it is, without a promise that it will always be available or free of errors. As far as the law
        allows, we are not responsible for indirect losses from using it. Nothing here removes rights the law gives you.
      </p>

      <h2 data-reveal>Changes to these terms</h2>
      <p data-reveal>When we change these terms, we update this page and the date at the top.</p>

      <h2 data-reveal>Contact</h2>
      <p data-reveal>Questions about these terms: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
    </InfoPage>
  );
}
