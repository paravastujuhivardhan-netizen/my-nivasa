export type ServiceIllustrationKey =
  | 'lease-tracking'
  | 'rent-payouts'
  | 'inspections'
  | 'maintenance'
  | 'quote-approval'
  | 'document-vault';

/**
 * Layered, GPU-friendly SVG vector backgrounds anchored cleanly to the bottom-right corner
 * of each service card with a smooth fade mask toward the text column.
 */
export function AnimatedServiceBackground({ kind }: { kind: ServiceIllustrationKey }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[22px] select-none"
    >
      {/* Top-to-bottom + left-to-right calm white fade keeping heading & text completely clear */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(170deg, rgba(255,255,255,0.99) 0%, rgba(255,255,255,0.95) 48%, rgba(255,255,255,0.16) 88%, rgba(255,255,255,0) 100%)',
        }}
      />

      <div className="absolute right-3 bottom-2 w-36 h-24 sm:w-40 sm:h-28 opacity-65 transition-transform duration-500 ease-out group-hover:translate-x-[-2px] group-hover:translate-y-[-2px]">
        {kind === 'lease-tracking' && <LeaseTrackingSvg />}
        {kind === 'rent-payouts' && <RentPayoutsSvg />}
        {kind === 'inspections' && <InspectionsSvg />}
        {kind === 'maintenance' && <MaintenanceSvg />}
        {kind === 'quote-approval' && <QuoteApprovalSvg />}
        {kind === 'document-vault' && <DocumentVaultSvg />}
      </div>
    </div>
  );
}

function LeaseTrackingSvg() {
  return (
    <svg viewBox="0 0 200 160" fill="none" className="w-full h-full">
      {/* Small house outline */}
      <g opacity="0.45">
        <path
          d="M28 74 L52 54 L76 74 V104 H28 Z"
          fill="#E8EBEB"
          stroke="#6385A3"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <rect x="46" y="84" width="12" height="20" rx="2" fill="#B88B64" opacity="0.7" />
      </g>

      {/* Sliding lease document */}
      <g className="jn-service-slide">
        <rect
          x="84"
          y="22"
          width="88"
          height="112"
          rx="10"
          fill="#FFFFFF"
          stroke="#A6AAA9"
          strokeWidth="1.5"
        />
        {/* Tenant profile circle & lines */}
        <circle cx="104" cy="44" r="9" fill="#E8EBEB" stroke="#285A88" strokeWidth="1.5" />
        <circle cx="104" cy="42" r="3" fill="#285A88" />
        <path d="M98 50 C100 47, 108 47, 110 50" stroke="#285A88" strokeWidth="1.4" strokeLinecap="round" />

        <line x1="120" y1="40" x2="156" y2="40" stroke="#6385A3" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="120" y1="48" x2="146" y2="48" stroke="#A6AAA9" strokeWidth="2" strokeLinecap="round" />

        <line x1="98" y1="68" x2="158" y2="68" stroke="#E8EBEB" strokeWidth="3" strokeLinecap="round" />
        <line x1="98" y1="78" x2="152" y2="78" stroke="#E8EBEB" strokeWidth="3" strokeLinecap="round" />
        <line x1="98" y1="88" x2="138" y2="88" stroke="#E8EBEB" strokeWidth="3" strokeLinecap="round" />

        {/* Animated signature stroke */}
        <path
          d="M98 112 C106 102, 112 117, 120 107 C126 101, 130 113, 139 109"
          stroke="#875C3D"
          strokeWidth="2.2"
          strokeLinecap="round"
          className="jn-service-draw"
        />
      </g>

      {/* Property key accent */}
      <g transform="translate(36 114)" className="jn-float-idle">
        <circle cx="10" cy="10" r="7" stroke="#875C3D" strokeWidth="2" fill="#FFFFFF" />
        <path d="M17 10 H36 V15 M29 10 V14" stroke="#875C3D" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Verification badge */}
      <g transform="translate(150 98)">
        <circle cx="14" cy="14" r="12" fill="#285A88" />
        <path
          d="M9 14.5 L12.5 18 L19.5 10.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="jn-service-draw"
        />
      </g>
    </svg>
  );
}

function RentPayoutsSvg() {
  return (
    <svg viewBox="0 0 200 160" fill="none" className="w-full h-full">
      {/* Digital rent receipt card */}
      <g className="jn-service-slide">
        <rect
          x="64"
          y="20"
          width="108"
          height="112"
          rx="12"
          fill="#FFFFFF"
          stroke="#A6AAA9"
          strokeWidth="1.5"
        />
        {/* Rupee badge */}
        <circle cx="88" cy="44" r="12" fill="#E8EBEB" />
        <text
          x="88"
          y="49"
          textAnchor="middle"
          fill="#10263B"
          fontSize="13"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          ₹
        </text>
        <line x1="108" y1="39" x2="152" y2="39" stroke="#6385A3" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="108" y1="48" x2="140" y2="48" stroke="#A6AAA9" strokeWidth="2" strokeLinecap="round" />

        {/* Progressive financial trend line */}
        <path
          d="M78 96 L98 84 L118 89 L140 68 L158 72"
          stroke="#285A88"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="jn-service-draw"
        />
        <circle cx="158" cy="72" r="3.5" fill="#875C3D" />
      </g>

      {/* Stacked oak/bronze coins settling */}
      <g className="jn-service-coin" style={{ animationDelay: '120ms' }}>
        <ellipse cx="48" cy="128" rx="18" ry="6" fill="#875C3D" />
        <ellipse cx="48" cy="123" rx="18" ry="6" fill="#B88B64" />
      </g>
      <g className="jn-service-coin" style={{ animationDelay: '220ms' }}>
        <ellipse cx="48" cy="116" rx="18" ry="6" fill="#875C3D" />
        <ellipse cx="48" cy="111" rx="18" ry="6" fill="#B88B64" />
      </g>
      <g className="jn-service-coin" style={{ animationDelay: '320ms' }}>
        <ellipse cx="48" cy="104" rx="18" ry="6" fill="#875C3D" />
        <ellipse cx="48" cy="99" rx="18" ry="6" fill="#D2AC88" />
      </g>

      {/* Payment confirmation checkmark */}
      <g transform="translate(148 106)">
        <circle cx="14" cy="14" r="12" fill="#285A88" />
        <path
          d="M9 14 L12.5 17.5 L19.5 10"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="jn-service-draw"
        />
      </g>
    </svg>
  );
}

function InspectionsSvg() {
  return (
    <svg viewBox="0 0 200 160" fill="none" className="w-full h-full">
      {/* Subtle residential roof outline */}
      <path
        d="M24 68 L54 42 L84 68"
        stroke="#A6AAA9"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.65"
      />

      {/* Calendar & Checklist board */}
      <g className="jn-service-slide">
        <rect
          x="72"
          y="22"
          width="102"
          height="112"
          rx="12"
          fill="#FFFFFF"
          stroke="#A6AAA9"
          strokeWidth="1.5"
        />
        <rect x="72" y="22" width="102" height="22" rx="10" fill="#285A88" opacity="0.14" />
        {/* Calendar highlight pill */}
        <rect x="84" y="28" width="22" height="10" rx="4" fill="#875C3D" opacity="0.85" />
        <rect x="114" y="30" width="44" height="6" rx="3" fill="#6385A3" opacity="0.5" />

        {/* Checklist rows */}
        {[58, 80, 102].map((y, idx) => (
          <g key={y}>
            <rect x="84" y={y} width="14" height="14" rx="4" fill="#E8EBEB" stroke="#6385A3" strokeWidth="1.2" />
            <path
              d={`M87 ${y + 7} L90.5 ${y + 10.5} L95.5 ${y + 4}`}
              stroke="#285A88"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="jn-service-draw"
              style={{ animationDelay: `${idx * 150}ms` }}
            />
            <line x1="106" y1={y + 7} x2="158" y2={y + 7} stroke="#A6AAA9" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        ))}
      </g>

      {/* Gently moving magnifying glass */}
      <g className="jn-magnify-scan">
        <circle
          cx="144"
          cy="108"
          r="19"
          fill="#FFFFFF"
          fillOpacity="0.82"
          stroke="#285A88"
          strokeWidth="3"
        />
        <circle cx="144" cy="108" r="12" stroke="#6385A3" strokeWidth="1.2" strokeDasharray="3 3" />
        <line
          x1="158"
          y1="122"
          x2="174"
          y2="138"
          stroke="#875C3D"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

function MaintenanceSvg() {
  return (
    <svg viewBox="0 0 200 160" fill="none" className="w-full h-full">
      {/* House repair outline */}
      <path
        d="M34 94 V56 L62 34 L90 56 V94 H34 Z"
        fill="#E8EBEB"
        fillOpacity="0.65"
        stroke="#6385A3"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Slow rotating mechanical gear */}
      <g transform="translate(142 48)">
        <g className="jn-spin-slow" style={{ transformOrigin: '0px 0px' }}>
          <circle cx="0" cy="0" r="18" fill="#E8EBEB" stroke="#6385A3" strokeWidth="2" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="-3"
              y="-24"
              width="6"
              height="8"
              rx="2"
              fill="#6385A3"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="7" fill="#FFFFFF" stroke="#285A88" strokeWidth="2" />
        </g>
      </g>

      {/* Wooden-brown toolbox */}
      <g className="jn-service-slide">
        <rect x="80" y="88" width="76" height="44" rx="8" fill="#875C3D" />
        <rect x="80" y="88" width="76" height="14" rx="6" fill="#B88B64" />
        <path d="M106 88 V81 C106 79, 108 78, 110 78 H126 C128 78, 130 79, 130 81 V88" stroke="#10263B" strokeWidth="2.5" />
        <rect x="112" y="99" width="12" height="7" rx="2" fill="#E8EBEB" />
      </g>

      {/* Wrench & screwdriver accent */}
      <g transform="translate(52 72)" className="jn-float-idle">
        <path
          d="M14 4 C10 2, 5 5, 6 10 L2 14 L8 20 L12 16 C17 17, 20 12, 18 8 L13 13 L9 9 Z"
          fill="#A6AAA9"
          stroke="#10263B"
          strokeWidth="1.4"
        />
        <line x1="22" y1="6" x2="36" y2="20" stroke="#285A88" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Completion tick */}
      <g transform="translate(154 114)">
        <circle cx="12" cy="12" r="11" fill="#285A88" />
        <path
          d="M7.5 12.2 L10.8 15.5 L16.8 9"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="jn-service-draw"
        />
      </g>
    </svg>
  );
}

function QuoteApprovalSvg() {
  return (
    <svg viewBox="0 0 200 160" fill="none" className="w-full h-full">
      {/* Quote 1 (back) */}
      <g className="jn-service-slide" style={{ animationDelay: '60ms' }}>
        <rect
          x="36"
          y="34"
          width="68"
          height="88"
          rx="9"
          fill="#E8EBEB"
          stroke="#A6AAA9"
          strokeWidth="1.4"
        />
        <line x1="48" y1="52" x2="88" y2="52" stroke="#A6AAA9" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="48" y1="64" x2="78" y2="64" stroke="#A6AAA9" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Quote 2 (middle) */}
      <g className="jn-service-slide" style={{ animationDelay: '150ms' }}>
        <rect
          x="64"
          y="24"
          width="74"
          height="96"
          rx="10"
          fill="#FFFFFF"
          stroke="#6385A3"
          strokeWidth="1.5"
        />
        <line x1="76" y1="42" x2="122" y2="42" stroke="#6385A3" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="76" y1="54" x2="112" y2="54" stroke="#A6AAA9" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Quote 3 (highlighted approved card) */}
      <g className="jn-service-slide" style={{ animationDelay: '240ms' }}>
        <rect
          x="96"
          y="32"
          width="80"
          height="104"
          rx="11"
          fill="#FFFFFF"
          stroke="#285A88"
          strokeWidth="2"
        />
        <rect x="108" y="44" width="38" height="8" rx="4" fill="#B88B64" opacity="0.8" />
        <line x1="108" y1="64" x2="164" y2="64" stroke="#6385A3" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="108" y1="76" x2="152" y2="76" stroke="#A6AAA9" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="108" y1="88" x2="144" y2="88" stroke="#E8EBEB" strokeWidth="2.2" strokeLinecap="round" />

        {/* Approval seal & self-drawing checkmark */}
        <circle cx="152" cy="112" r="14" fill="#285A88" />
        <circle cx="152" cy="112" r="11" stroke="#B88B64" strokeWidth="1.2" strokeDasharray="2 2" />
        <path
          d="M146.5 112.5 L150.5 116.5 L158 108.5"
          stroke="#FFFFFF"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="jn-service-draw"
        />
      </g>
    </svg>
  );
}

function DocumentVaultSvg() {
  return (
    <svg viewBox="0 0 200 160" fill="none" className="w-full h-full">
      {/* Sliding documents into folder */}
      <g className="jn-service-slide">
        <rect
          x="64"
          y="26"
          width="74"
          height="66"
          rx="7"
          fill="#FFFFFF"
          stroke="#A6AAA9"
          strokeWidth="1.5"
        />
        <line x1="76" y1="42" x2="122" y2="42" stroke="#6385A3" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="76" y1="54" x2="112" y2="54" stroke="#A6AAA9" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Folder base */}
      <path
        d="M44 58 H88 L98 68 H162 C166.4 68 170 71.6 170 76 V126 C170 130.4 166.4 134 162 134 H44 C39.6 134 36 130.4 36 126 V66 C36 61.6 39.6 58 44 58 Z"
        fill="#E8EBEB"
        stroke="#6385A3"
        strokeWidth="1.6"
      />

      {/* Padlock */}
      <g transform="translate(56 80)">
        <path d="M8 14 V9 C8 4.6 11.6 1 16 1 C20.4 1 24 4.6 24 9 V14" stroke="#10263B" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="4" y="13" width="24" height="20" rx="5" fill="#875C3D" />
        <circle cx="16" cy="22" r="2.5" fill="#FFFFFF" />
      </g>

      {/* Security shield with sheen */}
      <g transform="translate(122 68)">
        <clipPath id="jn-shield-clip">
          <path d="M24 2 L46 10 V28 C46 42 36 52 24 58 C12 52 2 42 2 28 V10 Z" />
        </clipPath>
        <path
          d="M24 2 L46 10 V28 C46 42 36 52 24 58 C12 52 2 42 2 28 V10 Z"
          fill="#285A88"
          stroke="#10263B"
          strokeWidth="1.5"
        />
        <g clipPath="url(#jn-shield-clip)">
          <rect
            x="-20"
            y="-10"
            width="18"
            height="80"
            fill="#FFFFFF"
            opacity="0.25"
            className="jn-sweep-sheen"
          />
        </g>
        <path
          d="M16 30 L22 36 L34 22"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="jn-service-draw"
        />
      </g>
    </svg>
  );
}
