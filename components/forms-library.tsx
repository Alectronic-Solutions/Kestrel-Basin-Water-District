'use client';

import { useMemo, useState } from 'react';
import { forms } from '@/content/forms';
import { longDate } from '@/lib/dates';
import { Localized, useLocale } from './localized';
import { publicAsset } from '@/lib/paths';

export function FormsLibrary() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const spanish = useLocale() === 'es';
  const categories = Array.from(new Set(forms.map((form) => form.category.en)));
  const results = useMemo(() => forms.filter((form) => (
    category === 'All' || form.category.en === category
  ) && `${form.title.en} ${form.description.en} ${form.category.en} ${form.title.es} ${form.description.es} ${form.category.es}`.toLowerCase().includes(query.toLowerCase())), [query, category]);

  return <>
    <form className="grid gap-4 border-y border-slate-300 bg-[#eef6f9] p-4 md:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
      <div><label htmlFor="form-search" className="block text-sm font-bold"><Localized en="Search forms" es="Buscar formularios" /></label><input id="form-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 w-full border border-slate-500 px-3 py-2" placeholder="e.g., service, rebate, records" data-placeholder-es="Ej.: servicio, reembolso, registros" /></div>
      <div><label htmlFor="form-category" className="block text-sm font-bold"><Localized en="Filter by category" es="Filtrar por categoría" /></label><select id="form-category" value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 w-full border border-slate-500 bg-white px-3 py-2"><option value="All">{spanish ? 'Todas las categorías' : 'All categories'}</option>{categories.map((entry) => <option key={entry} value={entry}>{spanish ? forms.find((form) => form.category.en === entry)?.category.es : entry}</option>)}</select></div>
    </form>
    <p role="status" aria-live="polite" className="my-4 text-sm"><Localized en={`${results.length} form${results.length === 1 ? '' : 's'} found.`} es={results.length === 1 ? '1 formulario encontrado.' : `${results.length} formularios encontrados.`} /></p>
    {results.length ? <div className="table-wrap responsive-table-wrap"><table role="table" className="responsive-table forms-table"><caption><Localized en="Downloadable district forms" es="Formularios del Distrito para descargar" /></caption><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col"><Localized en="Form and purpose" es="Formulario y propósito" /></th><th role="columnheader" scope="col"><Localized en="Category" es="Categoría" /></th><th role="columnheader" scope="col"><Localized en="Last revised" es="Última revisión" /></th></tr></thead><tbody role="rowgroup">{results.map((form) => <tr role="row" id={form.id} key={form.id}><td role="cell" data-label="Form and purpose" data-label-es="Formulario y propósito"><a href={publicAsset(`/documents/forms/${form.id}.pdf`)}><Localized en={form.title.en} es={form.title.es} /> <Localized en={`(${form.format}, ${form.size})`} es={`(${form.format} en inglés, ${form.size})`} /></a><p className="mb-0 mt-1 text-sm"><Localized en={form.description.en} es={form.description.es} /></p></td><td role="cell" data-label="Category" data-label-es="Categoría"><Localized en={form.category.en} es={form.category.es} /></td><td role="cell" data-label="Last revised" data-label-es="Última revisión" className="md:whitespace-nowrap"><Localized en={longDate(form.revised)} es={longDate(form.revised, 'es')} /></td></tr>)}</tbody></table></div> : <div role="status" className="border border-slate-400 bg-[#fff8e9] p-4"><strong><Localized en="No forms match your filters." es="Ningún formulario coincide con sus filtros." /></strong><p className="mb-0"><Localized en="Call Customer Services at (559) 555-0140 if you need help finding a form." es="Llame a Servicios al Cliente al (559) 555-0140 si necesita ayuda para encontrar un formulario." /></p></div>}
  </>;
}
