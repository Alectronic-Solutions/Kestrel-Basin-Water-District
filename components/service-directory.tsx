'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { services } from '@/content/services';
import { Localized, useLocale } from './localized';

export function ServiceDirectory({ initialQuery = '' }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState('All');
  const spanish = useLocale() === 'es';
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('q');
    if (requested) setQuery(requested);
  }, []);
  const categories = ['All', ...Array.from(new Set(services.map((service) => service.category.en)))];
  const results = useMemo(() => services.filter((service) => (category === 'All' || service.category.en === category) && `${service.name.en} ${service.summary.en} ${service.category.en} ${service.name.es} ${service.summary.es} ${service.category.es}`.toLowerCase().includes(query.toLowerCase())), [category, query]);
  return <><form className="grid gap-4 border-y border-slate-300 bg-[#eef6f9] p-4 md:grid-cols-[1fr_260px]" onSubmit={(event) => event.preventDefault()}><div><label className="block text-sm font-bold" htmlFor="service-query"><Localized en="Search services" es="Buscar servicios" /></label><input id="service-query" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 w-full border border-slate-500 px-3 py-2" type="search" placeholder="e.g., bill, leak, rebate" data-placeholder-es="Ej.: factura, fuga, reembolso" /></div><div><label className="block text-sm font-bold" htmlFor="service-category"><Localized en="Filter by category" es="Filtrar por categoría" /></label><select id="service-category" value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full border border-slate-500 px-3 py-2"><option value="All">{spanish ? 'Todas las categorías' : 'All categories'}</option>{categories.slice(1).map((entry) => <option key={entry} value={entry}>{spanish ? services.find((service) => service.category.en === entry)?.category.es : entry}</option>)}</select></div></form><p className="my-4 text-sm" role="status" aria-live="polite"><Localized en={`${results.length} service${results.length === 1 ? '' : 's'} found.`} es={results.length === 1 ? '1 servicio encontrado.' : `${results.length} servicios encontrados.`} /></p>{results.length ? <ul className="m-0 grid list-none gap-x-10 p-0 md:grid-cols-2">{results.map((service) => <li key={service.slug} className="border-t border-slate-400 py-5"><h2 className="mb-1 mt-1 text-xl"><Link href={`/services/${service.slug}`}><Localized en={service.name.en} es={service.name.es} /></Link></h2><p className="m-0"><Localized en={service.summary.en} es={service.summary.es} /></p></li>)}</ul> : <div className="border border-slate-400 bg-[#fff8e9] p-4" role="status"><strong><Localized en="No services match your filters." es="Ningún servicio coincide con sus filtros." /></strong><p className="mb-0 mt-1"><Localized en="Try a different search term, choose all categories, or call Customer Services at (559) 555-0140." es="Pruebe otra palabra, elija todas las categorías o llame a Servicios al Cliente al (559) 555-0140." /></p></div>}</>;
}
