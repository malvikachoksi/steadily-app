import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found | Steadily',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className="legal">
      <div className="wrap wrap--narrow">
        <h1>This page isn&apos;t on today&apos;s plan.</h1>
        <p className="updated">The link may be old or mistyped.</p>
        <p style={{ marginTop: '2rem' }}>
          <Link className="btn" href="/">Go to the home page</Link>
        </p>
      </div>
    </main>
  );
}
