'use client';

import { useState } from 'react';

const BASE = { residential: 24.5, business: 39.75 } as const;
const TIERS = [
  { name: 'First 8 HCF', from: 0, to: 8, rate: 3.18, color: '#4fa3cf' },
  { name: 'Next 12 HCF', from: 8, to: 20, rate: 4.81, color: '#1f7097' },
  { name: 'Everything over 20 HCF', from: 20, to: 50, rate: 6.95, color: '#a33f16' },
];
const MAX = 50;
const GALLONS = 748;
const money = (n: number) => `$${n.toFixed(2)}`;

export function BillEstimator() {
  const [usage, setUsage] = useState(12);
  const [meter, setMeter] = useState<keyof typeof BASE>('residential');
  const rows = TIERS.map((t) => {
    const used = Math.max(0, Math.min(usage, t.to) - t.from);
    return { ...t, used, cost: used * t.rate };
  });
  const total = BASE[meter] + rows.reduce((sum, r) => sum + r.cost, 0);
  const daily = Math.round((usage * GALLONS) / 30 / 5) * 5;

  return (
    <section aria-label="Estimate your bill" className="my-6 border border-slate-400 bg-[#eef6f9] p-5 sm:p-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="account-type" className="block font-bold">Account type</label>
          <select id="account-type" value={meter} onChange={(event) => setMeter(event.target.value as keyof typeof BASE)} className="mt-1 min-h-11 w-full border border-slate-500 bg-white px-3 py-2">
            <option value="residential">Residential standard meter</option>
            <option value="business">Business standard meter</option>
          </select>
        </div>
        <p role="status" aria-live="polite" className="m-0 md:text-right">
          <span className="block font-bold text-[#12394a]">Estimated monthly water charge</span>
          <span className="block text-5xl font-extrabold leading-tight tabular-nums text-[#12394a]">{money(total)}</span>
        </p>
      </div>

      <div className="mt-6">
        <label htmlFor="usage" className="block font-bold">
          Water used in a month: {usage} HCF
          <span className="font-normal">, about {daily.toLocaleString('en-US')} gallons a day</span>
        </label>
        {/* The bar is the whole 50 HCF range, colored by what each unit costs. */}
        <div aria-hidden="true" className="relative mt-3 flex h-9 overflow-hidden rounded-[4px] bg-white">
          {rows.map((t) => (
            <div key={t.name} className="relative h-full border-r-2 border-white last:border-r-0" style={{ width: `${((t.to - t.from) / MAX) * 100}%`, background: `color-mix(in srgb, ${t.color} 24%, white)` }}>
              <div className="h-full" style={{ width: `${(t.used / (t.to - t.from)) * 100}%`, background: t.color }} />
            </div>
          ))}
        </div>
        <input id="usage" type="range" min="0" max={MAX} step="1" value={usage} onChange={(event) => setUsage(Number(event.target.value))} className="mt-1 h-11 w-full accent-[#12394a]" />
      </div>

      <table className="mt-3 w-full border-collapse bg-white text-left">
        <caption className="sr-only">How the estimate adds up</caption>
        <thead>
          <tr className="border-b-2 border-[#12394a]">
            <th scope="col" className="px-3 py-2">Charge</th>
            <th scope="col" className="hidden px-3 py-2 sm:table-cell">Rate</th>
            <th scope="col" className="px-3 py-2 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          <tr className="border-b border-slate-300">
            <th scope="row" className="!bg-white px-3 py-2 !font-normal !text-inherit">Base service charge</th>
            <td className="hidden px-3 py-2 sm:table-cell">Flat, every month</td>
            <td className="px-3 py-2 text-right">{money(BASE[meter])}</td>
          </tr>
          {rows.map((t) => (
            <tr key={t.name} className="border-b border-slate-300">
              <th scope="row" className="!bg-white px-3 py-2 !font-normal !text-inherit">
                <span aria-hidden="true" className="mr-2 inline-block h-3 w-3 rounded-full" style={{ background: t.color }} />
                {t.name}
              </th>
              <td className="hidden px-3 py-2 sm:table-cell">{t.used} at {money(t.rate)}</td>
              <td className="px-3 py-2 text-right">{money(t.cost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mb-0 mt-4 text-sm">
        For education only. This is not an official bill or a rate quote. Your bill may include other charges, credits, taxes or adjustments.
      </p>
    </section>
  );
}
