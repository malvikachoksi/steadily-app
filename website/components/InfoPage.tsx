import Link from 'next/link';
import Brand from './Brand';
import Footer from './Footer';
import ScrollEffects from './ScrollEffects';

export default function InfoPage({ children }: { children: React.ReactNode }) {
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
        <div className="wrap wrap--narrow">{children}</div>
      </main>

      <ScrollEffects />
      <Footer />
    </>
  );
}
