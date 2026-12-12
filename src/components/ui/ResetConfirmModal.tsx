import { RotateCcw } from 'lucide-react';
import { ModalDialog } from './ModalDialog';

export function ResetConfirmModal({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Reset sample data?"
      subtitle="Restores the Lucknow demo workspace to its clean initial state."
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4 text-sm text-[#394A5A]">
        <p>Resetting clears browser-saved edits and restores:</p>
        <ul className="list-disc pl-5 space-y-1.5 text-xs leading-relaxed">
          <li>December rent totals (₹85,000 due, ₹57,000 collected, Indira Heights unpaid)</li>
          <li>Gomti Residence bathroom basin repair back to Awaiting approval (3 quotes)</li>
          <li>Sushant Courtyard back to vacant &amp; unassigned</li>
          <li>Initial Admin verifications and Vendor Future Expansion preview records</li>
        </ul>
        <div className="flex flex-wrap justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm font-medium text-[#10263B] hover:bg-[#F1F3F4] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10263B] text-white text-sm font-medium hover:bg-[#1A3754] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Confirm reset
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
