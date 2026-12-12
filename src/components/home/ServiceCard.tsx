import React from 'react';
import {
  AnimatedServiceBackground,
  type ServiceIllustrationKey,
} from './AnimatedServiceBackground';
import { RevealOnScroll } from './RevealOnScroll';

interface ServiceCardProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  illustration: ServiceIllustrationKey;
  index: number;
}

/**
 * Preserves the exact service titles and descriptions while elevating them with
 * corner-masked animated backgrounds, gentle viewport reveal, and hover micro-motion.
 */
export function ServiceCard({
  icon: Icon,
  title,
  description,
  illustration,
  index,
}: ServiceCardProps) {
  return (
    <RevealOnScroll threshold={0.12}>
      {(inView) => (
        <article
          data-inview={inView ? 'true' : 'false'}
          style={{
            transitionDelay: `${index * 65}ms`,
          }}
          className="jn-service-card group relative overflow-hidden rounded-[22px] border border-[#DDE2E6] bg-white p-6 pb-24 sm:pb-24 min-h-[260px] flex flex-col justify-start shadow-[0_2px_10px_rgba(16,38,59,0.03)] hover:shadow-[0_14px_30px_rgba(16,38,59,0.08)] hover:border-[#B8C4CE] transition-all duration-300"
        >
          <AnimatedServiceBackground kind={illustration} />

          <div className="relative z-20 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#E8EBEB] text-[#10263B] flex items-center justify-center group-hover:bg-[#285A88] group-hover:text-white transition-colors duration-300">
              <Icon className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="font-sans text-[1.0625rem] font-semibold text-[#10263B] tracking-tight">
              {title}
            </h3>
            <p className="text-sm text-[#435364] leading-relaxed">{description}</p>
          </div>
        </article>
      )}
    </RevealOnScroll>
  );
}
