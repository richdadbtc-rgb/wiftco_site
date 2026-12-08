'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Motion is progressive enhancement: content is always visible without JS. */
export default function SmoothMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const animations = new Set<Animation>();
    let observer: IntersectionObserver | undefined;
    let frame = 0;

    const stop = () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      animations.forEach(animation => animation.cancel());
      animations.clear();
    };
    const start = () => {
      stop();
      if (preference.matches || !('IntersectionObserver' in window)) return;
      frame = window.requestAnimationFrame(() => {
        const root = document.querySelector('.wf-home, .wf-public, .marketing-page');
        if (!root) return;
        const targets = root.querySelectorAll<HTMLElement>([
          'h1', '.wf-hero-copy > p', '.wf-hero-copy > .wf-actions',
          '.wf-inner-grid > div > p', '.wf-inner-grid > div > .wf-button',
          '.wf-page-header p', '.wf-header-icon', '.wf-inner-photo',
          '.wf-section-head', '.wf-service-card', '.wf-feature-panel',
          '.wf-duo > article', '.wf-control > div', '.wf-download > .wf-wrap',
          '.wf-info-card', '.wf-small-cta > .wf-container',
          '.wf-blog-feature', '.wf-blog-card', '.wf-value-card', '.wf-role-row',
          '.wf-topic-card', '.wf-platform-card', '.wf-newsletter-grid', '.wf-provider',
          '.wf-document main > .wf-container',
          '.section-heading', '.partner-card', '.capability-grid > span',
          '.people-hero', '.feature-card', '.early-card',
        ].join(','));
        const order = new Map<Element, number>();
        targets.forEach((target, index) => order.set(target, index));
        observer = new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            observer?.unobserve(entry.target);
            const target = entry.target as HTMLElement;
            if (typeof target.animate !== 'function' || preference.matches) continue;
            // Run once on entry; no persistent opacity or transform to strand content.
            const animation = target.animate([
              { opacity: 0.35, translate: '0 20px' },
              { opacity: 1, translate: '0 0' },
            ], {
              duration: 620,
              delay: ((order.get(target) || 0) % 4) * 55,
              easing: 'cubic-bezier(.2,.7,.2,1)',
              fill: 'none',
            });
            animations.add(animation);
            animation.onfinish = () => animations.delete(animation);
            animation.oncancel = () => animations.delete(animation);
          }
        }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
        targets.forEach(target => observer?.observe(target));
      });
    };

    start();
    preference.addEventListener('change', start);
    return () => {
      preference.removeEventListener('change', start);
      stop();
    };
  }, [pathname]);

  return null;
}
