export type PortalRoleKey = 'owner' | 'manager' | 'admin' | 'vendor';

const ROLE_ASSETS: Record<PortalRoleKey, { src: string; alt: string }> = {
  owner: {
    src: '/assets/illustrations/portals/owner/character.png',
    alt: 'Friendly Indian homeowner holding a miniature modern house and property key',
  },
  manager: {
    src: '/assets/illustrations/portals/manager/character.png',
    alt: 'Professional Indian property manager holding property keys and an inspection checklist',
  },
  admin: {
    src: '/assets/illustrations/portals/admin/character.png',
    alt: 'Platform operations administrator with a laptop and security verification shield',
  },
  vendor: {
    src: '/assets/illustrations/portals/vendor/character.png',
    alt: 'Maintenance technician carrying a precision wrench and wooden toolbox',
  },
};

export function PortalIllustration({ role }: { role: PortalRoleKey }) {
  const asset = ROLE_ASSETS[role];

  return (
    <div
      className="relative mx-auto w-[96px] h-[96px] sm:w-[136px] sm:h-[136px] lg:w-[156px] lg:h-[156px] flex items-end justify-center select-none"
      aria-hidden="true"
    >
      {/* Soft circular studio backdrop behind character */}
      <div
        className="absolute inset-2 rounded-full bg-gradient-to-b from-[#E8EBEB] to-[#F8F7F4] border border-[#DDE2E6]/70 transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />

      {/* Role-specific layered micro-animated props */}
      {role === 'owner' && (
        <div className="jn-prop-key absolute top-1.5 right-1 sm:top-2 sm:right-2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 border border-[#E4DED3] shadow-xs flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
            <circle cx="8" cy="12" r="4" stroke="#875C3D" strokeWidth="2" />
            <path d="M12 12 H21 V15 M17.5 12 V14.5" stroke="#875C3D" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )}

      {role === 'manager' && (
        <div className="absolute top-1.5 right-1 sm:top-2 sm:right-2 z-20 px-1.5 py-1 rounded-lg bg-white/95 border border-[#DDE2E6] shadow-xs flex items-center gap-1">
          <svg viewBox="0 0 20 14" className="w-4 h-3" fill="none">
            <path
              d="M2 7 L5 10 L11 3"
              stroke="#285A88"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="jn-draw-on-hover"
            />
            <line x1="13" y1="7" x2="18" y2="7" stroke="#A6AAA9" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      )}

      {role === 'admin' && (
        <div className="absolute top-1.5 right-1 sm:top-2 sm:right-2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#285A88] border border-white shadow-xs flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
            <path
              d="M6.5 12.5 L10.2 16.2 L17.5 8.5"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="jn-draw-on-hover"
            />
          </svg>
        </div>
      )}

      {role === 'vendor' && (
        <div className="jn-prop-wrench absolute top-1.5 right-1 sm:top-2 sm:right-2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 border border-[#E4DED3] shadow-xs flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
            <path
              d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
              stroke="#875C3D"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {/* 3D Transparent Character Image */}
      <div className="relative z-10 w-[88%] h-[88%] overflow-hidden rounded-b-full flex items-end justify-center">
        <img
          src={asset.src}
          alt={asset.alt}
          width={512}
          height={512}
          decoding="async"
          className="jn-float-idle w-full h-full object-contain object-bottom transition-transform duration-300 ease-out group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
        />
      </div>
    </div>
  );
}
