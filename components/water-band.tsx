import { WaterScene } from './water-scene';

const stops = [[0.1, 0], [0.3, 1], [0.55, 2], [0.75, 3], [2, 4]] as const;

/** A photo of the part of the system a page is about, 0 reservoir to 1 tap. It drifts a little as you scroll. */
export function WaterBand({ at }: { at: number }) {
  const photo = stops.find(([end]) => at < end)![1];
  return <div className="border-b border-slate-300"><WaterScene photo={photo} className="h-44 md:h-64" /></div>;
}
