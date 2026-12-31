'use client';

import { useEffect, useRef } from 'react';
import { WaterScene } from './water-scene';

/** A strip of the water path above a page about that part of the system. It drifts a little downhill as you scroll. */
export function WaterBand({ at }: { at: number }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scene = box.current?.querySelector<HTMLElement>('[data-water]');
    if (!scene || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      scene.style.setProperty('--p', Math.min(1, at + Math.min(1, window.scrollY / 700) * 0.14).toFixed(4));
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.cancelAnimationFrame(frame); };
  }, [at]);
  return <div ref={box} className="border-b border-slate-300"><WaterScene className="h-40 md:h-56" style={{ '--p': at, '--fit': 0.62, '--at': '40%' } as React.CSSProperties} /></div>;
}
