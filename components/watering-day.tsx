'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Localized } from './localized';

const dayNames = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
};
// Stage 1: odd house numbers water Tuesday and Saturday, even numbers Wednesday and Sunday.
const schedule = { odd: [2, 6], even: [3, 0] };

export function WateringDay() {
  const [today, setToday] = useState<number | null>(null);
  const [number, setNumber] = useState('');
  useEffect(() => {
    const name = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', weekday: 'long' }).format(new Date());
    setToday(dayNames.en.indexOf(name));
  }, []);

  const digits = number.match(/\d+/)?.[0];
  const days = digits ? schedule[Number(digits) % 2 ? 'odd' : 'even'] : null;
  const allowed = days !== null && today !== null && days.includes(today);

  return <section aria-labelledby="watering-heading" className="self-end rounded-lg bg-white p-5 text-[#1d2935] shadow-[0_18px_40px_-18px_rgba(18,57,74,.5)] sm:p-6">
    <h2 id="watering-heading" className="m-0 text-2xl text-[#12394a]"><Localized en="Can I water today?" es="¿Puedo regar hoy?" /></h2>
    <label htmlFor="house-number" className="mt-3 block font-bold"><Localized en="Your house number" es="Su número de casa" /></label>
    <input id="house-number" inputMode="numeric" autoComplete="off" maxLength={6} value={number} onChange={(event) => setNumber(event.target.value)} className="mt-1 h-12 w-32 border-2 border-[#55758d] px-3 text-xl" />
    <div aria-live="polite" className="mt-3 min-h-[5.5rem]">
      {days && today !== null ? <>
        <p className={`m-0 text-xl font-bold ${allowed ? 'text-[#1e6a44]' : 'text-[#8f1d21]'}`}>
          {allowed
            ? <Localized en={`Yes. Today is ${dayNames.en[today]}.`} es={`Sí. Hoy es ${dayNames.es[today]}.`} />
            : <Localized en={`Not today. Today is ${dayNames.en[today]}.`} es={`Hoy no. Hoy es ${dayNames.es[today]}.`} />}
        </p>
        <p className="mb-0 mt-1"><Localized en={`Your days are ${dayNames.en[days[0]]} and ${dayNames.en[days[1]]}.`} es={`Sus días son ${dayNames.es[days[0]]} y ${dayNames.es[days[1]]}.`} /></p>
      </> : <p className="m-0"><Localized en="Stage 1 rules allow two days a week. Odd numbers water Tuesday and Saturday, even numbers Wednesday and Sunday." es="Las reglas de etapa 1 permiten dos días por semana. Números impares: martes y sábado. Números pares: miércoles y domingo." /></p>}
    </div>
    <Link href="/services/outdoor-water-use" className="mt-2 inline-block font-bold"><Localized en="Read the watering rules" es="Lea las reglas de riego" /></Link>
  </section>;
}
