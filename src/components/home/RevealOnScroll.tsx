import React, { useEffect, useRef, useState } from 'react';

interface RevealOnScrollProps {
  children: (inView: boolean) => React.ReactNode;
  className?: string;
  threshold?: number;
  once?: boolean;
}

/**
 * Observes visibility so entrance animations run when scrolling into view
 * and idle loops pause automatically when off-screen.
 */
export function RevealOnScroll({
  children,
  className = '',
  threshold = 0.16,
  once = false,
}: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hasEntered, setHasEntered] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEntered(true);
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          setHasEntered(true);
          if (once) observer.unobserve(el);
        }
      },
      { threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  return (
    <div
      ref={ref}
      className={`${className} ${isVisible ? '' : 'jn-paused'}`.trim()}
      data-inview={hasEntered ? 'true' : 'false'}
    >
      {children(hasEntered)}
    </div>
  );
}
