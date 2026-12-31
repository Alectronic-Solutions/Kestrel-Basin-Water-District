import type { CSSProperties } from 'react';
import land from './water-art/land.avif';
import landSmall from './water-art/land-small.avif';
import pipe from './water-art/pipe.avif';
import pipeSmall from './water-art/pipe-small.avif';
import css from './water-path.module.css';

/*
  Reservoir, treatment, pumps and tank, the main under the street, and a house, as one long rendered model.
  The pipe with water in it is a second picture laid over the first and uncovered from left to right.
  Decorative: the words beside it carry the information.
*/
type Art = { src: string };

function Picture({ large, small, lazy }: { large: Art; small: Art; lazy?: boolean }) {
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={small.src} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={large.src} width={2100} height={1008} alt="" loading={lazy ? 'lazy' : 'eager'} decoding="async" />
    </picture>
  );
}

export function WaterScene({ className, style, lazy }: { className?: string; style?: CSSProperties; lazy?: boolean }) {
  return (
    <div className={`${css.stage} ${className ?? ''}`} style={style} data-water aria-hidden="true">
      <div className={css.world}>
        <Picture large={land} small={landSmall} lazy={lazy} />
        <div className={css.wipe}><div><Picture large={pipe} small={pipeSmall} lazy={lazy} /></div></div>
      </div>
    </div>
  );
}
