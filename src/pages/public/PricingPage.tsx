import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Check } from 'lucide-react';
import { formatInrFromPaise, parseRupeesInputToPaise } from '../../domain/format';
import { calculateRentFeeSplit } from '../../domain/money';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { StatusBadge } from '../../components/ui/StatusBadge';

export function PricingPage() {
  const [rentInput, setRentInput] = useState('25000');
  const parsedPaise = parseRupeesInputToPaise(rentInput);
  const effectivePaise = parsedPaise ?? 0;
  const split = calculateRentFeeSplit(effectivePaise);
  const exampleSplit = calculateRentFeeSplit(2500000);

  return (
    <PublicLayout>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
            Transparent Pricing
          </p>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#10263B]">
            8% of rent actually collected. Zero fee on vacant months.
          </h1>
          <p className="text-base text-[#506070] leading-relaxed">
            Our management fee aligns directly with real rent collected. Vendor and repair charges
            are quoted transparently and billed separately upon your approval.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Standard Plan + ₹25,000 Reference Example */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-[#DDE2E6] p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                  Standard Management Fee
                </p>
                <p className="font-editorial text-4xl font-semibold text-[#10263B] mt-1">
                  8% <span className="text-lg font-sans font-normal text-[#506070]">of collected rent</span>
                </p>
              </div>
              <StatusBadge tone="green">Aligned Fee</StatusBadge>
            </div>

            <ul className="space-y-2.5 text-sm text-[#394A5A]">
              {[
                'Uncollected or vacant periods earn ₹0 management fee',
                'Vendor and repair bills remain completely separate from monthly rent fee',
                'Includes tenant coordination, quarterly inspections, and document vault',
                '60% of the management fee goes directly to your verified local manager',
              ].map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#1E6B47] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-xl bg-[#F7F4ED] border border-[#E4DED3] p-5 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#875C3D]">
                Standard ₹25,000 Rent Example
              </p>
              <div className="space-y-2 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#506070]">Monthly rent collected</span>
                  <span className="font-semibold text-[#10263B]">
                    {formatInrFromPaise(exampleSplit.collectedPaise)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#506070]">Management fee (8%)</span>
                  <span className="font-semibold text-[#875C3D]">
                    {formatInrFromPaise(exampleSplit.feePaise)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#506070] pl-3">
                  <span>• Verified local manager share (60% of fee)</span>
                  <span>{formatInrFromPaise(exampleSplit.managerSharePaise)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#506070] pl-3">
                  <span>• Platform operations share (40% of fee)</span>
                  <span>{formatInrFromPaise(exampleSplit.platformSharePaise)}</span>
                </div>
                <div className="flex justify-between border-t border-[#E4DED3] pt-2">
                  <span className="font-semibold text-[#10263B]">Owner’s rent after management fee</span>
                  <span className="font-bold text-[#1E6B47]">
                    {formatInrFromPaise(exampleSplit.ownerNetPaise)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Calculator Using Shared Fee Function */}
          <div className="lg:col-span-6 rounded-2xl bg-[#10263B] text-[#F7F4ED] p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B74] flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5" />
                  Fee Calculator (Illustration)
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1">
                  Estimate your monthly net payout
                </h2>
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="pricing-rent-input" className="block text-xs font-medium text-[#D6DFE7]">
                Monthly Rent Collected (INR)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#10263B] font-semibold">
                  ₹
                </span>
                <input
                  id="pricing-rent-input"
                  type="text"
                  inputMode="numeric"
                  value={rentInput}
                  onChange={(e) => setRentInput(e.target.value)}
                  className="w-full rounded-lg bg-white text-[#10263B] pl-8 pr-4 py-2.5 text-base font-semibold tabular-nums border border-[#31506E]"
                  placeholder="25000"
                />
              </div>
              {parsedPaise === null && rentInput.trim() !== '' && (
                <p className="text-xs text-[#F5B7B1]">
                  Enter a positive rupee amount (for example 25000 or 32000).
                </p>
              )}
            </div>

            <div className="rounded-xl bg-[#1A3754] border border-[#2C4E70] p-5 space-y-2.5 text-sm tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-[#CBD6E2]">Collected rent</span>
                <span className="font-semibold text-white">
                  {formatInrFromPaise(split.collectedPaise)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#CBD6E2]">Proposed management fee (8%)</span>
                <span className="font-semibold text-[#E5B893]">
                  {formatInrFromPaise(split.feePaise)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#B9C6D3] pl-3">
                <span>Manager share (60%)</span>
                <span>{formatInrFromPaise(split.managerSharePaise)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#B9C6D3] pl-3">
                <span>Platform share (40%)</span>
                <span>{formatInrFromPaise(split.platformSharePaise)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#2E5275] pt-2.5">
                <span className="font-semibold text-white">Owner’s rent after fee</span>
                <span className="text-lg font-bold text-[#8CE0B3]">
                  {formatInrFromPaise(split.ownerNetPaise)}
                </span>
              </div>
            </div>

            <p className="text-xs text-[#B9C6D3] leading-relaxed">
              <strong>Illustration only:</strong> Outputs above call My Nivasa’s shared
              integer-paise fee engine directly. Approved repair invoices are billed separately.
            </p>

            <Link
              to="/owner/rent"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#875C3D] text-white text-sm font-semibold hover:bg-[#724C31]"
            >
              See live December ledger in Owner Portal
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
