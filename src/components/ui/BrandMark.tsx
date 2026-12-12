interface BrandMarkProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandMark({ variant = 'dark', compact = false }: BrandMarkProps) {
  const textColor = variant === 'light' ? 'text-[#F7F4ED]' : 'text-[#10263B]';
  const subColor = variant === 'light' ? 'text-[#D6CFC2]' : 'text-[#506070]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={variant === 'light' ? '#1A3754' : '#10263B'}
        />
        <path
          d="M8 15.2L16 8.5L24 15.2V23.2C24 23.64 23.64 24 23.2 24H8.8C8.36 24 8 23.64 8 23.2V15.2Z"
          stroke="#F7F4ED"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M13.5 24V17.8H18.5V24"
          stroke="#C89B74"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-editorial text-[1.15rem] font-semibold tracking-tight ${textColor}`}>
          My Nivasa
        </span>
        {!compact && (
          <span className={`text-[10.5px] font-medium tracking-wide uppercase mt-0.5 ${subColor}`}>
            Lucknow Property Care
          </span>
        )}
      </span>
    </span>
  );
}
