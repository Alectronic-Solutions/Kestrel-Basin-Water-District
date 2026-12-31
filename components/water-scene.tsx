import type { CSSProperties, ReactNode } from 'react';
import css from './water-path.module.css';

/*
  Reservoir, treatment, pumps and tank, the main under the street, and a house, built from flat CSS planes.
  x runs downhill, y toward the reader, z up. Decorative: the words beside it carry the information.
*/
const LONG = 2060;
const DEEP = 340;
const SOIL = 170;

function Face({ w, h, bg, t, left = 0, top = 0, clip, children }: { w: number; h: number; bg?: string; t?: string; left?: number; top?: number; clip?: string; children?: ReactNode }) {
  return <div className={css.face} style={{ width: w, height: h, left, top, background: bg, transform: t, clipPath: clip }}>{children}</div>;
}

function Box({ x, y, w, d, h, z = 0, top, front, side }: { x: number; y: number; w: number; d: number; h: number; z?: number; top: string; front: string; side: string }) {
  return (
    <div style={{ left: x, top: y, transform: `translateZ(${z}px)` }}>
      <Face w={w} h={d} bg={top} t={`translateZ(${h}px)`} />
      <Face w={w} h={h} bg={front} top={d} t={`translateZ(${h}px) rotateX(-90deg)`} />
      <Face w={h} h={d} bg={side} left={w} t={`translateZ(${h}px) rotateY(90deg)`} />
    </div>
  );
}

function House({ x, y, w = 92, d = 84, h = 46, wall = '#f4efe2', roof = '#8a4b3a' }: { x: number; y: number; w?: number; d?: number; h?: number; wall?: string; roof?: string }) {
  const r = 34;
  const slope = Math.hypot(w / 2 + 7, r);
  const a = (Math.atan2(r, w / 2 + 7) * 180) / Math.PI;
  return (
    <div style={{ left: x, top: y }}>
      <Face w={w} h={h} top={d} t={`translateZ(${h}px) rotateX(-90deg)`} bg={`linear-gradient(90deg, #0000 14%, #3f6d86 14% 34%, #0000 34% 56%, #5a3a2a 56% 76%, #0000 76%), ${wall}`} />
      <Face w={h} h={d} left={w} t={`translateZ(${h}px) rotateY(90deg)`} bg="#cfc7b4" />
      <Face w={w} h={r - 4} top={d} t={`translateZ(${h + r - 4}px) rotateX(-90deg)`} bg={wall} clip="polygon(50% 0, 100% 100%, 0 100%)" />
      <Face w={slope} h={d + 12} left={w / 2} top={-4} t={`translateZ(${h + r}px) rotateY(${180 - a}deg)`} bg={roof} />
      <Face w={slope} h={d + 12} left={w / 2} top={-4} t={`translateZ(${h + r}px) rotateY(${a}deg)`} bg={`linear-gradient(90deg, #0002, #0004), ${roof}`} />
    </div>
  );
}

function Tank({ x, y, size, h, lid = '#dfe8ec', wall = '#a9bcc6' }: { x: number; y: number; size: number; h: number; lid?: string; wall?: string }) {
  const n = Math.ceil(h / 6);
  return (
    <div style={{ left: x, top: y }}>
      {Array.from({ length: n + 1 }, (_, i) => (
        <div key={i} className={css.face} style={{ width: size, height: size, borderRadius: '50%', background: i === n ? lid : wall, border: i === n ? '5px solid #7f98a5' : undefined, transform: `translateZ(${i * 6}px)` }} />
      ))}
    </div>
  );
}

function Hill({ x, y, w, d, steps, tones }: { x: number; y: number; w: number; d: number; steps: number; tones: string[] }) {
  return (
    <div style={{ left: x, top: y }}>
      {Array.from({ length: steps }, (_, i) => (
        <div key={i} className={css.face} style={{ left: (i * w) / (steps * 2.3), top: (i * d) / (steps * 2.3), width: w - (i * w) / (steps * 1.15), height: d - (i * d) / (steps * 1.15), borderRadius: '46% 54% 58% 42% / 52% 44% 56% 48%', background: tones[i % tones.length], transform: `translateZ(${i * 11}px)` }} />
      ))}
    </div>
  );
}

const Tree = ({ x, y }: { x: number; y: number }) => (
  <div style={{ left: x, top: y }}>
    {[[4, 14], [16, 30], [26, 34], [36, 28], [46, 16]].map(([z, s]) => (
      <div key={z} className={css.face} style={{ left: -s / 2, top: -s / 2, width: s, height: s, borderRadius: '50%', background: z > 30 ? '#6f9468' : '#55794f', transform: `translateZ(${z}px)` }} />
    ))}
  </div>
);

const PIPE = `M150 0V66H500V0M690 0V66H880V0M960 0V66H1880V0`;
const Pipe = ({ water }: { water?: boolean }) => (
  <svg width={LONG} height={SOIL} viewBox={`0 0 ${LONG} ${SOIL}`}>
    <path d={PIPE} fill="none" stroke={water ? '#2f9bd6' : '#e8eef1'} strokeWidth={water ? 14 : 24} strokeLinejoin="round" />
    {water && <path d={PIPE} fill="none" stroke="#bfe4f7" strokeWidth="3" strokeDasharray="22 26" strokeLinejoin="round" />}
  </svg>
);

export function WaterScene({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div className={`${css.stage} ${className ?? ''}`} style={style} data-water aria-hidden="true">
      <div className={css.world}>
        {/* Ground, and the cut edge with the pipe in it */}
        <Face w={LONG} h={DEEP} bg="linear-gradient(90deg, #8fa873, #a7b884 34%, #b8bf94 62%, #a9b98b)" />
        <Face w={LONG} h={SOIL} top={DEEP} t="rotateX(-90deg)" bg="linear-gradient(#7d6248 0 10%, #9a7b5a 10% 58%, #846848 58%)">
          <Pipe />
          <div className={css.wipe}><div><Pipe water /></div></div>
        </Face>
        <Face w={SOIL} h={DEEP} left={LONG} t="rotateY(90deg)" bg="linear-gradient(90deg, #6b5440 0 10%, #846848 10%)" />

        {/* 1. Reservoir in the hills */}
        <Hill x={-20} y={-30} w={250} d={170} steps={8} tones={['#7f9a66', '#8ba671', '#97b07c']} />
        <Hill x={200} y={-60} w={260} d={150} steps={6} tones={['#86a06d', '#93ac78']} />
        <div className={css.face} style={{ left: 60, top: 128, width: 330, height: 186, borderRadius: '44% 56% 40% 60% / 58% 46% 54% 42%', background: '#d9cfae', transform: 'translateZ(1px)' }} />
        <div className={css.face} style={{ left: 74, top: 140, width: 302, height: 162, borderRadius: '44% 56% 40% 60% / 58% 46% 54% 42%', background: 'linear-gradient(120deg, #2f7fae, #5fb0d6 60%, #2f7fae)', transform: 'translateZ(3px)' }} />
        <Box x={336} y={206} w={26} d={110} h={34} top="#d8dcdc" front="#aeb7ba" side="#8d989d" />

        {/* 2. Treatment plant */}
        <Face w={330} h={280} left={470} top={34} bg="#c9cfcb" t="translateZ(1px)" />
        {[0, 1, 2].map((i) => <Box key={i} x={490} y={60 + i * 62} w={150} d={46} h={18} top="linear-gradient(90deg, #cfd8db 5%, #4aa3cf 5% 95%, #cfd8db 95%)" front="#aab6bb" side="#8d9aa1" />)}
        <Tank x={672} y={62} size={96} h={30} lid="radial-gradient(#8ed0ee 52%, #5fb0d6 54%)" />
        <Box x={664} y={196} w={118} d={82} h={62} top="#7a5a3d" front="linear-gradient(90deg, #0000 10%, #315a78 10% 30%, #0000 30% 40%, #315a78 40% 60%, #0000 60% 70%, #315a78 70% 90%, #0000 90%), #ece5d3" side="#c5bca6" />

        {/* 3. Pumps and the storage tank */}
        <Box x={850} y={226} w={86} d={62} h={44} top="#123b5d" front="linear-gradient(90deg, #0000 34%, #4a5a66 34% 66%, #0000 66%), #e6e9e6" side="#b9c2c4" />
        <Hill x={930} y={6} w={280} d={200} steps={5} tones={['#97a878', '#a3b384']} />
        <div style={{ left: 1016, top: 50, transform: 'translateZ(44px)' }}><Tank x={0} y={0} size={112} h={84} /></div>

        {/* 4. The street */}
        <Face w={LONG - 1240} h={74} left={1240} top={196} bg="repeating-linear-gradient(90deg, #0000 0 26px, #e9d9a4 26px 52px) 0 50% / 100% 4px no-repeat, #6d767b" t="translateZ(2px)" />
        <Face w={LONG - 1240} h={14} left={1240} top={182} bg="#d3d5cf" t="translateZ(3px)" />
        <House x={1270} y={66} roof="#5d6f7d" />
        <House x={1410} y={58} wall="#dfe6dc" roof="#7a5a3d" />
        <House x={1550} y={70} wall="#f2e3c9" roof="#8a4b3a" />
        <Tree x={1392} y={150} /><Tree x={1530} y={140} /><Tree x={1690} y={120} /><Tree x={1250} y={300} /><Tree x={820} y={90} /><Tree x={450} y={70} /><Tree x={1450} y={306} />
        <Box x={1330} y={282} w={16} d={16} h={24} top="#c98b16" front="#c98b16" side="#9a6a0e" />

        {/* 5. Your house, with the meter by the street */}
        <House x={1800} y={44} w={150} d={112} h={62} wall="#fbf6e8" roof="#123b5d" />
        <Face w={34} h={60} left={1886} top={156} bg="#cfcabb" t="translateZ(2px)" />
        <Box x={1864} y={292} w={34} d={24} h={8} top="linear-gradient(90deg, #0000 30%, #123b5d 30% 70%, #0000 70%), #dfe8ec" front="#a9bcc6" side="#8aa0ab" />
        <Tree x={1770} y={90} /><Tree x={1990} y={130} />
      </div>
    </div>
  );
}
