import Image from 'next/image';

export default function Phone({
  src,
  alt,
  priority = false,
  className = '',
}: {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`phone ${className}`}>
      <Image
        src={`/screens/${src}.webp`}
        alt={alt}
        width={780}
        height={1688}
        priority={priority}
        sizes="(max-width: 720px) 60vw, 300px"
      />
    </div>
  );
}
