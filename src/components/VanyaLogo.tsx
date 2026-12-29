interface VanyaLogoProps {
  variant?: 'dark' | 'light';
  showMark?: boolean;
  size?: 'md' | 'lg';
  className?: string;
}

export function VanyaLogo({
  variant = 'dark',
  showMark = true,
  size = 'md',
  className = '',
}: VanyaLogoProps) {
  const textColor = variant === 'light' ? 'text-white' : 'text-plum-deep';
  const markSize = size === 'lg' ? 'h-14 w-14' : 'h-11 w-11 md:h-12 md:w-12';
  const textSize = size === 'lg' ? 'text-2xl' : 'text-xl md:text-[22px]';

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      {showMark && (
        <img
          src="/vanyaearthlogo.png"
          alt="Vanya Earth logo"
          width={56}
          height={56}
          className={`${markSize} shrink-0 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]`}
        />
      )}
      <span className={`font-display ${textSize} font-semibold tracking-tight ${textColor}`}>
        Vanya Earth
      </span>
    </span>
  );
}
