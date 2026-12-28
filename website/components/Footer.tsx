import Link from 'next/link';
import Brand from './Brand';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__inner" data-reveal>
        <Brand size={28} />
        <nav aria-label="Footer">
          <ul className="footer__links">
            <li><Link href="/support">Support</Link></li>
            <li><Link href="/privacy">Privacy policy</Link></li>
            <li><Link href="/terms">Terms of use</Link></li>
            <li><Link href="/delete-account">Delete account</Link></li>
          </ul>
        </nav>
        <p className="footer__copy">© {new Date().getFullYear()} Steadily</p>
      </div>
    </footer>
  );
}
