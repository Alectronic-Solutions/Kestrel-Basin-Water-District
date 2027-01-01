'use client';

import { useEffect, useRef } from 'react';
import { PhotoScene, type PhotoHandle } from './photo-scene';
import type { Path } from '@/lib/photo-gl';

/*
  Photos of the system in public/photos/water: 0 reservoir, 1 treatment, 2 tank, 3 the main, 4 your tap, and "hero", the wide view.
  Each has a depth map, so the camera can drift through it as the page scrolls. Decorative: the words beside it carry the information.
*/
const drift: Path = (_, p) => ({ x: 0.06 * p, z: 0.3 * p, zoom: 1 + 0.13 * p });

/** One photo of the system that moves a little as it scrolls by. */
export function WaterScene({ photo, className = '', lazy }: { photo: 'hero' | 0 | 1 | 2 | 3 | 4; className?: string; lazy?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<PhotoHandle>(null);
  const index = photo === 'hero' ? 0 : photo;
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const b = box.current?.getBoundingClientRect();
      if (b) scene.current?.to(0, Math.min(1, Math.max(0, -b.top / b.height)));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    return () => { window.removeEventListener('scroll', queue); cancelAnimationFrame(frame); };
  }, [index]);
  return (
    <div ref={box} className={className}>
      <PhotoScene handle={scene} dir={photo === 'hero' ? 'water/wide' : 'water'} from={index} width={1920} height={1080} at={[0.5, photo === 2 ? 0.62 : photo === 4 ? 0.3 : 0.4]} path={drift} lazy={lazy} phone="(max-width: 767px)" className="h-full" />
    </div>
  );
}
