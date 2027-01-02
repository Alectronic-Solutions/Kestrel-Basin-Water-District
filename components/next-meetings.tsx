'use client';

import { useEffect, useState } from 'react';
import { Localized } from './localized';

// The Board meets on the second and fourth Wednesday, so the next dates are worked out instead of typed in.
function nextBoardDates(count: number) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date()).split('-').map(Number);
  const today = Date.UTC(parts[0], parts[1] - 1, parts[2]);
  const found: Date[] = [];
  for (let offset = 0; found.length < count; offset += 1) {
    const day = new Date(today + offset * 86400000);
    const week = Math.ceil(day.getUTCDate() / 7);
    if (day.getUTCDay() === 3 && (week === 2 || week === 4)) found.push(day);
  }
  return found;
}

export function NextMeetings({ count = 2 }: { count?: number }) {
  const [dates, setDates] = useState<Date[]>([]);
  useEffect(() => setDates(nextBoardDates(count)), [count]);
  const show = (date: Date, locale: string) => date.toLocaleDateString(locale, { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return <ul className="m-0 min-h-[10rem] list-none divide-y divide-slate-300 p-0">
    {dates.length ? dates.map((date) => <li key={date.toISOString()} className="py-4">
      <h3 className="m-0 text-lg"><Localized en={show(date, 'en-US')} es={show(date, 'es-US')} /></h3>
      <p className="m-0"><Localized en="Regular meeting, 6:00 p.m." es="Reunión ordinaria, 6:00 p.m." /></p>
      <p className="m-0"><Localized en="District Board Room, 4100 Basin Way. The agenda is posted 72 hours before." es="Sala de Juntas del Distrito, 4100 Basin Way. La agenda se publica 72 horas antes." /></p>
    </li>) : <li className="py-4"><Localized en="Second and fourth Wednesday of each month, 6:00 p.m." es="Segundo y cuarto miércoles de cada mes, 6:00 p.m." /></li>}
  </ul>;
}
