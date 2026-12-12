import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';

const STEPS = [
  {
    step: 'Step 01',
    title: 'Add your property & get matched with a verified local manager',
    detail:
      'Enter your property details, occupancy, and lease terms. Operations Desk assigns a background-verified Lucknow manager such as Anika Mehta, and your property moves immediately from Assignment Pending into active care.',
    ctaLabel: 'See Owner Properties',
    ctaTo: '/owner/properties',
  },
  {
    step: 'Step 02',
    title: 'Track leases, rent collections, and scheduled payouts',
    detail:
      'Your local manager records rent payments (full or partial) with transaction references. Management commission of 8% applies only to collected rent, while owner payouts track independently from Pending to Scheduled to Transferred.',
    ctaLabel: 'Open Rent & Payouts',
    ctaTo: '/owner/rent',
  },
  {
    step: 'Step 03',
    title: 'Review room-by-room inspections from anywhere',
    detail:
      'Managers schedule visits in IST, log room-level notes and sample photos, and publish reports directly to your Documents vault so small issues like under-sink moisture are caught early.',
    ctaLabel: 'View Inspections',
    ctaTo: '/owner/inspections',
  },
  {
    step: 'Step 04',
    title: 'Compare three quotes and approve before work starts',
    detail:
      'When a repair arises—like the Gomti Residence bathroom basin leak—the manager confirms scope and submits comparable quotes with visit timelines and warranties. Nothing starts until you explicitly approve or request a revision.',
    ctaLabel: 'Follow a sample repair',
    ctaTo: '/owner/repairs?repair=rep-gomti-basin#quotes',
  },
  {
    step: 'Step 05',
    title: 'Verify completion with before-and-after proof and invoice',
    detail:
      'Once work finishes, the manager publishes matching before-and-after photographs, completion test notes, and an itemized sample invoice tied directly to the quote you approved.',
    ctaLabel: 'View Completed Proof Example',
    ctaTo: '/owner/repairs',
  },
];

export function HowItWorksPage() {
  return (
    <PublicLayout>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
            How My Nivasa Works
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#10263B]">
            Every rupee and every repair follows one transparent chain
          </h1>
          <p className="text-base text-[#506070] leading-relaxed">
            Built for homeowners in Canada, Singapore, the UK, or another Indian city who want
            dependable ground oversight in Lucknow without blind trust.
          </p>
        </div>

        <div className="space-y-5">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl bg-white border border-[#DDE2E6] p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                  <CheckCircle2 className="w-4 h-4 text-[#1E6B47]" />
                  {item.step}
                </div>
                <h2 className="font-editorial text-2xl font-semibold text-[#10263B]">{item.title}</h2>
                <p className="text-sm text-[#506070] leading-relaxed">{item.detail}</p>
              </div>
              <Link
                to={item.ctaTo}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10263B] text-white text-sm font-semibold hover:bg-[#1A3754]"
              >
                {item.ctaLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
