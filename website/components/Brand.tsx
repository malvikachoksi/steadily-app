import Link from 'next/link';

export const MARK_PATH = 'M 24.5 74 H 56.5 A 12 12 0 0 0 56.5 50 H 40.5 A 12 12 0 0 1 40.5 26 H 60.5';

export function Mark({ size, color = 'currentColor', className }: { size: number; color?: string; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d={MARK_PATH} pathLength={1} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="73.5" cy="26" r="6.5" fill="var(--sun)" />
    </svg>
  );
}

export default function Brand({ size = 32 }: { size?: number }) {
  return (
    <Link className="brand" href="/" aria-label="Steadily home">
      <span className="brand__icon" style={{ width: size, height: size }}>
        <Mark size={size * 0.9} color="#fff" />
      </span>
      <span>Steadily</span>
    </Link>
  );
}
