import Brand from './Brand';

export default function Footer({ children }: { children?: React.ReactNode }) {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <Brand size={28} />
        {children}
        <p className="footer__copy">© {new Date().getFullYear()} Steadily</p>
      </div>
    </footer>
  );
}
