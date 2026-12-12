import { formatInrFromPaise } from '../../domain/format';

export interface SixMonthPoint {
  periodId: string;
  label: string;
  rentDuePaise: number;
  collectedPaise: number;
  feePaise: number;
  ownerNetPaise: number;
}

export function SixMonthRentChart({ data }: { data: SixMonthPoint[] }) {
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.rentDuePaise, d.collectedPaise)));

  return (
    <div className="space-y-3" role="img" aria-label="Six-month rent due and collected bar chart">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#506070]">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#D8E0E8] border border-[#BAC6D2]" />
            Rent due
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#10263B]" />
            Collected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#875C3D]" />
            8% Fee
          </span>
        </div>
        <span className="text-[11px]">All figures in INR (₹)</span>
      </div>

      <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-44 pt-4 pb-1 px-2 border-b border-[#DDE2E6]">
        {data.map((pt) => {
          const duePct = Math.round((pt.rentDuePaise / maxVal) * 100);
          const colPct = Math.round((pt.collectedPaise / maxVal) * 100);
          const feePct = Math.max(pt.feePaise > 0 ? 4 : 0, Math.round((pt.feePaise / maxVal) * 100));

          return (
            <div key={pt.periodId} className="flex flex-col items-center h-full justify-end gap-1.5">
              <span className="text-[10px] sm:text-[11px] font-semibold text-[#10263B] tabular-nums text-center">
                {formatInrFromPaise(pt.collectedPaise)}
              </span>
              <div className="w-full max-w-[54px] flex items-end justify-center gap-1 h-28">
                <div
                  title={`${pt.label} Due: ${formatInrFromPaise(pt.rentDuePaise)}`}
                  style={{ height: `${Math.max(4, duePct)}%` }}
                  className="w-1/3 rounded-t bg-[#D8E0E8] transition-all duration-300"
                />
                <div
                  title={`${pt.label} Collected: ${formatInrFromPaise(pt.collectedPaise)}`}
                  style={{ height: `${Math.max(pt.collectedPaise > 0 ? 4 : 0, colPct)}%` }}
                  className="w-1/3 rounded-t bg-[#10263B] transition-all duration-300"
                />
                <div
                  title={`${pt.label} Fee (8%): ${formatInrFromPaise(pt.feePaise)}`}
                  style={{ height: `${feePct}%` }}
                  className="w-1/4 rounded-t bg-[#875C3D] transition-all duration-300"
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-6 gap-2 sm:gap-4 text-center px-2">
        {data.map((pt) => (
          <div key={pt.periodId} className="text-[11px] font-medium text-[#506070]">
            {pt.label}
          </div>
        ))}
      </div>
    </div>
  );
}
