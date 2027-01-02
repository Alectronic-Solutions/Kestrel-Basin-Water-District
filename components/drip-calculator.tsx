'use client';

import { useState } from 'react';
import { Localized } from '@/components/localized';

// The U.S. Geological Survey counts about 15,140 drips to a gallon.
const DRIPS_PER_GALLON = 15140;
const GALLONS_PER_HCF = 748;
const TUB = 40;

export function DripCalculator() {
  const [drips, setDrips] = useState(30);
  const [taps, setTaps] = useState(1);
  const year = (drips * taps * 60 * 24 * 365) / DRIPS_PER_GALLON;
  const gallons = Math.round(year / 10) * 10;
  const tubs = Math.round(year / TUB);
  const n = (v: number) => v.toLocaleString('en-US');
  return (
    <section aria-labelledby="drip-heading" className="not-prose my-8 border border-slate-400 bg-[#eef6f9] p-5 sm:p-6">
      <h2 id="drip-heading" className="m-0 text-2xl text-[#12394a]"><Localized en="What a drip adds up to" es="Cuánto suma una gotera" /></h2>
      <p className="mb-0 mt-2"><Localized en="Count the drips for one minute, then set the slider." es="Cuente las gotas durante un minuto y ajuste el control." /></p>
      <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_9rem]">
        <div>
          <label htmlFor="drips" className="block font-bold"><Localized en={`Drips a minute: ${drips}`} es={`Gotas por minuto: ${drips}`} /></label>
          <input id="drips" type="range" min={5} max={240} step={5} value={drips} onChange={(e) => setDrips(Number(e.target.value))} className="mt-1 h-11 w-full accent-[#12394a]" />
        </div>
        <div>
          <label htmlFor="taps" className="block font-bold"><Localized en="Dripping taps" es="Llaves que gotean" /></label>
          <select id="taps" value={taps} onChange={(e) => setTaps(Number(e.target.value))} className="mt-1 min-h-11 w-full border border-slate-500 bg-white px-3 py-2">
            {[1, 2, 3, 4, 5].map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>
      <p role="status" className="mb-0 mt-4 border-t border-slate-400 pt-4">
        <span className="block text-4xl font-extrabold leading-tight tabular-nums text-[#12394a] sm:text-5xl"><Localized en={`${n(gallons)} gallons a year`} es={`${n(gallons)} galones al año`} /></span>
        <span className="mt-1 block"><Localized en={`About ${n(tubs)} ${tubs === 1 ? 'bathtub' : 'bathtubs'}, or ${(year / GALLONS_PER_HCF).toFixed(1)} HCF on your bill.`} es={`Unas ${n(tubs)} ${tubs === 1 ? 'tina' : 'tinas'}, o ${(year / GALLONS_PER_HCF).toFixed(1)} HCF en su factura.`} /></span>
      </p>
      <p className="mb-0 mt-3 text-sm"><Localized en="An estimate only, using the U.S. Geological Survey figure of about 15,140 drips to a gallon and a 40 gallon bathtub. Hidden leaks often waste far more." es="Solo una estimación, con la cifra del Servicio Geológico de EE. UU. de unas 15,140 gotas por galón y una tina de 40 galones. Las fugas ocultas suelen desperdiciar mucho más." /></p>
    </section>
  );
}
