'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Localized } from './localized';
import type { Path } from '@/lib/photo-gl';
import { PhotoScene, type PhotoHandle } from './photo-scene';
import css from './water-path.module.css';

const stops = [
  { name: ['Reservoir', 'Embalse'], en: 'Winter rain and snowmelt wait here for summer. Part of your rate keeps the dam, the liner and the intake in repair.', es: 'La lluvia y el deshielo esperan aquí hasta el verano. Parte de su tarifa mantiene la presa, el revestimiento y la toma.', href: '/transparency/compliance#projects', link: ['See the capital projects', 'Ver los proyectos de capital'] },
  { name: ['Treatment', 'Tratamiento'], en: 'The water settles, runs through filters and is disinfected. Staff test it every day, and the results go in the annual report.', es: 'El agua se asienta, pasa por filtros y se desinfecta. El personal la analiza todos los días y los resultados van en el informe anual.', href: '/services/water-quality-records', link: ['Check your water quality', 'Consultar la calidad del agua'] },
  { name: ['Pumps and storage', 'Bombas y almacenamiento'], en: 'Pumps lift the water to a tank on the hill. From there gravity makes your pressure, even when the power is out.', es: 'Las bombas suben el agua a un tanque en la colina. Desde ahí la gravedad da la presión, incluso sin electricidad.', href: '/services/report-water-problem', link: ['Report low pressure', 'Reportar baja presión'] },
  { name: ['The main in your street', 'La tubería de su calle'], en: 'This is where most of the money goes. Old pipe is replaced a few blocks at a time, before it breaks.', es: 'Aquí va la mayor parte del dinero. Las tuberías viejas se reemplazan por tramos, antes de que se rompan.', href: '/services/report-water-problem', link: ['Report a leak', 'Reportar una fuga'] },
  { name: ['Your meter and tap', 'Su medidor y su llave'], en: 'The District looks after everything up to the meter. Past it, the pipes are yours, so a leak there shows up on your bill.', es: 'El Distrito mantiene todo hasta el medidor. Después, las tuberías son suyas, y una fuga ahí aparece en su factura.', href: '/estimator', link: ['Estimate a bill', 'Calcular una factura'] },
];

// Each stop is its own photo. The camera moves in while you read, then the next photo comes through.
const walk: Path = (i, p) => {
  const t = Math.min(1, Math.max(0, p * 5 - i));
  // The tank is all straight lines, which bend if the camera moves far.
  if (i === 2) return { z: 0.06 * t, zoom: 1 + 0.16 * t };
  return { x: i % 2 ? -0.05 * t : 0.05 * t, z: 0.3 * t, zoom: 1 + 0.12 * t };
};

/** Follow the water from the reservoir to a house, and see what the rates pay for at each stop. */
export function WaterPath() {
  const track = useRef<HTMLDivElement>(null);
  const scene = useRef<PhotoHandle>(null);
  const [stop, setStop] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight)));
      const at = Math.min(4, Math.floor(p * 5));
      scene.current?.to(at, p);
      setStop(at);
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  function go(index: number) {
    const el = track.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      scene.current?.to(index, index / 5, true);
      setStop(index);
      return;
    }
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((index + 0.1) / 5) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
  }

  const now = stops[stop];
  return <section aria-labelledby="path-heading">
    <div ref={track} className={css.track}>
      <div className={css.pin}>
        <div className="shell w-full pb-5 pt-[4.5rem] lg:pb-7 lg:pt-24">
          <h2 id="path-heading" className="m-0 max-w-[18ch] text-4xl leading-none text-[#12394a] lg:max-w-none"><Localized en="Where your water comes from, and where your rates go" es="De dónde viene su agua y a dónde van sus tarifas" /></h2>
        </div>
        <div className="relative">
          <PhotoScene handle={scene} dir="water" count={5} width={1920} height={1200} at={[0.5, 0.45]} path={walk} lazy className={css.photos} />
          <div className="shell relative flex h-full items-end pb-6 lg:pb-10">
          <div className="mb-2 max-w-[34rem] rounded-lg bg-white p-4 lg:mb-0 lg:p-6">
            <h3 className="m-0 text-2xl text-[#12394a]"><Localized en={now.name[0]} es={now.name[1]} /></h3>
            <p className="mb-0 mt-2 min-h-[7.8rem] sm:min-h-[5.6rem]"><Localized en={now.en} es={now.es} /></p>
            <Link href={now.href} className="mt-2 inline-block py-2 font-bold"><Localized en={now.link[0]} es={now.link[1]} /></Link>
            <ol className="m-0 mt-2 grid list-none grid-cols-5 gap-1.5 p-0 pr-12 lg:pr-0">
              {stops.map((s, i) => <li key={s.href + i}><button type="button" onClick={() => go(i)} aria-current={i === stop ? 'step' : undefined} className="flex h-11 w-full items-center"><span className="sr-only"><Localized en={s.name[0]} es={s.name[1]} /></span><span aria-hidden="true" className={`block h-2.5 w-full ${i <= stop ? 'bg-[#00609a]' : 'bg-[#b7c4cb]'}`} /></button></li>)}
            </ol>
          </div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
