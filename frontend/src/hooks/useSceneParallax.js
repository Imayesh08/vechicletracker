import { useEffect, useRef } from 'react';

/**
 * Subtle mouse + scroll parallax for the off-road scene.
 * Disabled on mobile and when prefers-reduced-motion is set.
 */
export function useSceneParallax(containerRef) {
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const isMobile = () => window.innerWidth < 900;

    const onMouseMove = (e) => {
      if (isMobile()) return;
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      el.style.setProperty('--px', px.toFixed(4));
      el.style.setProperty('--py', py.toFixed(4));
    };

    const onScroll = () => {
      const scroll = Math.min(window.scrollY / 500, 1);
      el.style.setProperty('--scroll', scroll.toFixed(4));
    };

    if (!isMobile()) {
      el.addEventListener('mousemove', onMouseMove, { passive: true });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const onResize = () => {
      if (isMobile()) {
        el.style.setProperty('--px', '0');
        el.style.setProperty('--py', '0');
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      el.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [containerRef]);
}
