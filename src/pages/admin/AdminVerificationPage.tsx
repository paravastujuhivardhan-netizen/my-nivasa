import { useState } from 'react';
import { BadgeCheck, MessageSquareWarning } from 'lucide-react';
import { formatShortDate } from '../../domain/format';
import type { VerificationApplication } from '../../domain/types';
import { useDemoStore } from '../../state/DemoStoreContext';
import { PortalShell } from '../../components/layout/PortalShell';
import { ModalDialog } from '../../components/ui/ModalDialog';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function AdminVerificationPage() {
  const { state, actions } = useDemoStore();
  const [reviewTarget, setReviewTarget] = useState<VerificationApplication | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <PortalShell
      portal="admin"
      pageTitle="Manager & Vendor Verification"
      pageDescription="Review submitted KYC, background checks, and trade licenses before adding partners to active Lucknow operations"
    >
      <div className="space-y-4">
        {state.verificationApplications.map((app) => (
          <article
            key={app.id}
            className="rounded-xl bg-white border border-[#DDE2E6] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-sans text-base font-semibold text-[#10263B]">
                  {app.applicantName}
                </h2>
                <StatusBadge tone="navy" showDot={false}>
                  {app.applicantType === 'manager' ? 'Local Manager' : 'Service Vendor'}
                </StatusBadge>
                <StatusBadge
                  tone={
                    app.status === 'verified'
                      ? 'green'
                      : app.status === 'needs_review'
                        ? 'red'
                        : 'amber'
                  }
                >
                  {app.status === 'verified'
                    ? 'Verified'
                    : app.status === 'needs_review'
                      ? 'Further review requested'
                      : 'Pending verification'}
                </StatusBadge>
              </div>
              <p className="text-xs text-[#506070]">
                Area: {app.area} • Submitted {formatShortDate(app.submittedDate)}
              </p>
              <p className="text-xs text-[#10263B]">
                <strong>Credentials:</strong> {app.credentialsSummary}
              </p>
              <p className="text-xs text-[#506070]">
                <strong>Review Notes:</strong> {app.reviewNotes}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {app.status !== 'verified' && (
                <button
                  type="button"
                  onClick={() =>
                    actions.updateVerificationApplication({
                      applicationId: app.id,
                      decision: 'verified',
                      reviewNotes: 'All KYC, police verification, and references approved.',
                      actorId: 'user-admin-meera',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1E6B47] text-white text-xs font-semibold hover:bg-[#175337] cursor-pointer"
                >
                  <BadgeCheck className="w-3.5 h-3.5" />
                  Verify &amp; activate
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setReviewTarget(app);
                  setReviewNote('');
                  setError(null);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DDE2E6] text-xs font-semibold text-[#9F2F36] hover:bg-[#FCEBEC] cursor-pointer"
              >
                <MessageSquareWarning className="w-3.5 h-3.5" />
                Request further review
              </button>
            </div>
          </article>
        ))}
      </div>

      <ModalDialog
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={reviewTarget ? `Request Further Review — ${reviewTarget.applicantName}` : ''}
        maxWidthClass="max-w-md"
      >
        {reviewTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = actions.updateVerificationApplication({
                applicationId: reviewTarget.id,
                decision: 'needs_review',
                reviewNotes: reviewNote,
                actorId: 'user-admin-meera',
              });
              if (res.ok) {
                setReviewTarget(null);
              } else {
                setError(res.error);
              }
            }}
            className="space-y-4"
          >
            {error && (
              <p role="alert" className="text-xs text-[#9F2F36] bg-[#FCEBEC] p-2.5 rounded-lg">
                {error}
              </p>
            )}
            <div>
              <label htmlFor="verif-note" className="block text-xs font-semibold text-[#10263B] mb-1">
                Review Note (Required) *
              </label>
              <textarea
                id="verif-note"
                required
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Specify missing documents or reference check items..."
                className="w-full rounded-lg border border-[#DDE2E6] px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#DDE2E6] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#9F2F36] text-white text-sm font-semibold cursor-pointer"
              >
                Save review note
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </PortalShell>
  );
}
