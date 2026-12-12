import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PortalIllustration, type PortalRoleKey } from './PortalIllustration';

interface PortalCardProps {
  role: PortalRoleKey;
  title: string;
  to: string;
  badge?: string;
}

/**
 * Illustration-first portal selection tile:
 * clickable surface, clean role artwork, portal title, subtle directional arrow,
 * and optional "Future Expansion" tag for the Vendor workspace.
 */
export function PortalCard({ role, title, to, badge }: PortalCardProps) {
  return (
    <Link
      to={to}
      aria-label={badge ? `${title} (${badge})` : title}
      className="jn-portal-card group relative flex flex-col items-center justify-between rounded-[24px] bg-white border border-[#DDE2E6] px-3.5 pt-5 pb-4 sm:px-5 sm:pt-7 sm:pb-6 text-center shadow-[0_2px_10px_rgba(16,38,59,0.03)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_18px_36px_rgba(16,38,59,0.10)] hover:border-[#285A88]/45 focus-visible:-translate-y-1.5 focus-visible:border-[#875C3D] active:scale-[0.98]"
    >
      {badge && (
        <span className="mb-2 sm:mb-0 sm:absolute sm:top-3.5 sm:right-3.5 inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-semibold tracking-wide bg-[#FDF2E2] text-[#875C3D] border border-[#E4DED3]">
          {badge}
        </span>
      )}

      <div className="w-full flex items-center justify-center pt-1 pb-3 sm:pb-4">
        <PortalIllustration role={role} />
      </div>

      <div className="inline-flex items-center justify-center gap-1.5 text-[#10263B]">
        <h3 className="font-sans text-[14px] sm:text-[17px] font-semibold leading-snug tracking-tight group-hover:text-[#285A88] transition-colors">
          {title}
        </h3>
        <ArrowRight
          className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#875C3D] shrink-0 transition-transform duration-300 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </div>
    </Link>
  );
}
