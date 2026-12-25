interface VanyaLogoProps {
  variant?: 'dark' | 'light';
  showMark?: boolean;
  className?: string;
}

export function VanyaLogo({
  variant = 'dark',
  showMark = true,
  className = '',
}: VanyaLogoProps) {
  const stroke = variant === 'light' ? '#F5F2FA' : '#53347F';
  const accent = variant === 'light' ? '#FCD34D' : '#D99714';
  const textColor = variant === 'light' ? 'text-white' : 'text-plum-deep';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      {showMark && (
        <svg
          width="26"
          height="26"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <circle cx="16" cy="16" r="14.25" stroke={stroke} strokeWidth="1.25" />
          <path
            d="M16 6.5C12.5 11.2 10.5 14.9 10.5 18.2C10.5 21.4 13 24 16 24C19 24 21.5 21.4 21.5 18.2C21.5 14.9 19.5 11.2 16 6.5Z"
            stroke={accent}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M16 11.5V22" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M16 16.2L13 14.4M16 18.8L19 17" stroke={stroke} strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      )}
      <span className={`font-display text-xl font-semibold tracking-tight ${textColor}`}>
        Vanya Earth
      </span>
    </span>
  );
}
