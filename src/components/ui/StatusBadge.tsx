import type { ReactNode } from 'react';

export type BadgeTone = 'green' | 'amber' | 'red' | 'navy' | 'neutral';

const TONE_CLASSES: Record<BadgeTone, string> = {
  green: 'bg-[#E7F4EC] text-[#1E6B47] border-[#BFE2CD]',
  amber: 'bg-[#FDF2E2] text-[#945610] border-[#F0D3A8]',
  red: 'bg-[#FCEBEC] text-[#9F2F36] border-[#F0C1C4]',
  navy: 'bg-[#E9EFF5] text-[#10263B] border-[#C9D6E2]',
  neutral: 'bg-[#F1F3F4] text-[#455463] border-[#D7DCE0]',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  green: 'bg-[#1E6B47]',
  amber: 'bg-[#945610]',
  red: 'bg-[#9F2F36]',
  navy: 'bg-[#10263B]',
  neutral: 'bg-[#5B6B7A]',
};

export function StatusBadge({
  tone,
  children,
  showDot = true,
}: {
  tone: BadgeTone;
  children: ReactNode;
  showDot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${DOT_CLASSES[tone]}`} aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}

export function payoutTone(status: string): BadgeTone {
  if (status === 'transferred' || status === 'paid') return 'green';
  if (status === 'scheduled' || status === 'approved_for_payment') return 'navy';
  if (status === 'pending' || status === 'under_review') return 'amber';
  return 'neutral';
}

export function payoutLabel(status: string, isVacant?: boolean): string {
  if (isVacant && status === 'none') return 'No payout';
  switch (status) {
    case 'transferred':
      return 'Transferred';
    case 'scheduled':
      return 'Scheduled';
    case 'pending':
      return 'Pending';
    case 'none':
      return 'No payout yet';
    case 'paid':
      return 'Paid';
    case 'approved_for_payment':
      return 'Approved';
    case 'under_review':
      return 'Under review';
    default:
      return status;
  }
}

export function repairStatusTone(status: string): BadgeTone {
  switch (status) {
    case 'completed':
      return 'green';
    case 'approved':
    case 'in_progress':
      return 'navy';
    case 'awaiting_approval':
    case 'quotes_pending':
      return 'amber';
    case 'revision_requested':
      return 'red';
    default:
      return 'neutral';
  }
}

export function repairStatusLabel(status: string): string {
  switch (status) {
    case 'reported':
      return 'Reported';
    case 'quotes_pending':
      return 'Collecting quotes';
    case 'awaiting_approval':
      return 'Awaiting approval';
    case 'revision_requested':
      return 'Revision requested';
    case 'approved':
      return 'Approved';
    case 'in_progress':
      return 'Work in progress';
    case 'completed':
      return 'Completed';
    default:
      return status;
  }
}
