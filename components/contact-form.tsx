'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Bilingual } from '@/content/types';
import { Label } from './label';
import { Localized, useLocale } from './localized';
import { sayThanks } from './ThankYou';

type FieldName = 'name' | 'email' | 'topic' | 'message';
type Fields = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, Bilingual>>;

const topics: Bilingual[] = [
  { en: 'Billing and account', es: 'Facturación y cuenta' },
  { en: 'Water quality', es: 'Calidad del agua' },
  { en: 'Conservation', es: 'Conservación' },
  { en: 'Development and permits', es: 'Desarrollo y permisos' },
  { en: 'Public records', es: 'Registros públicos' },
  { en: 'Other', es: 'Otro' },
];

const initialFields: Fields = { name: '', email: '', topic: '', message: '' };

export function ContactForm() {
  const spanish = useLocale() === 'es';
  const [ready, setReady] = useState(false);
  const [fields, setFields] = useState<Fields>(initialFields);
  const [errors, setErrors] = useState<Errors>({});
  const errorSummary = useRef<HTMLDivElement>(null);

  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (Object.keys(errors).length > 0) errorSummary.current?.focus();
  }, [errors]);

  const update = (field: FieldName, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Errors = {};
    if (!fields.name.trim()) next.name = { en: 'Enter your name.', es: 'Escriba su nombre.' };
    if (!fields.email.trim()) next.email = { en: 'Enter your email address.', es: 'Escriba su correo electrónico.' };
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) next.email = { en: 'Enter an email address like name@example.com.', es: 'Escriba un correo como nombre@example.com.' };
    if (!fields.topic) next.topic = { en: 'Choose a topic.', es: 'Elija un tema.' };
    if (!fields.message.trim()) next.message = { en: 'Enter a message.', es: 'Escriba un mensaje.' };
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setFields(initialFields);
    sayThanks();
  };

  const describedBy = (field: FieldName) => errors[field] ? `${field}-error` : undefined;

  return (
    <form noValidate onSubmit={submit} aria-label="Contact form" data-label-es="Formulario de contacto" className="mt-4 border border-slate-400 p-5">
      {Object.keys(errors).length > 0 && (
        <div ref={errorSummary} id="form-errors" role="alert" tabIndex={-1} className="mb-5 border-t-4 border-[#8f1d21] bg-[#fff4f4] p-4">
          <strong><Localized en={Object.keys(errors).length === 1 ? 'Please fix this:' : `Please fix these ${Object.keys(errors).length} things:`} es={Object.keys(errors).length === 1 ? 'Corrija esto:' : `Corrija estos ${Object.keys(errors).length} datos:`} /></strong>
          <ul className="mb-0 mt-1">
            {Object.entries(errors).map(([field, message]) => <li key={field}><a href={`#${field}`}><Label of={message} /></a></li>)}
          </ul>
        </div>
      )}
      {!ready && <p role="status" className="mt-0 text-sm"><Localized en="Loading the private, browser-only demonstration form." es="Cargando el formulario de demostración, que funciona solo en su navegador." /></p>}
      <p className="mt-0 text-sm"><Localized en="Fields marked" es="Los campos marcados con" /> <span aria-hidden="true">*</span> <Localized en="are required." es="son obligatorios." /></p>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="name" className="font-bold"><Localized en="Name" es="Nombre" /> <span aria-hidden="true">*</span></label>
          <input required disabled={!ready} autoComplete="name" maxLength={100} aria-invalid={Boolean(errors.name)} aria-describedby={describedBy('name')} id="name" name="name" value={fields.name} onChange={(event) => update('name', event.target.value)} className="mt-1 w-full border border-slate-500 px-3 py-2 disabled:bg-slate-100" />
          {errors.name && <p id="name-error" className="mb-0 mt-1 text-sm text-[#8f1d21]"><Label of={errors.name} /></p>}
        </div>
        <div>
          <label htmlFor="email" className="font-bold"><Localized en="Email address" es="Correo electrónico" /> <span aria-hidden="true">*</span></label>
          <input required disabled={!ready} autoComplete="email" maxLength={254} aria-invalid={Boolean(errors.email)} aria-describedby={describedBy('email')} id="email" name="email" type="email" value={fields.email} onChange={(event) => update('email', event.target.value)} className="mt-1 w-full border border-slate-500 px-3 py-2 disabled:bg-slate-100" />
          {errors.email && <p id="email-error" className="mb-0 mt-1 text-sm text-[#8f1d21]"><Label of={errors.email} /></p>}
        </div>
      </div>
      <div className="mt-4">
        <label htmlFor="topic" className="font-bold"><Localized en="Topic" es="Tema" /> <span aria-hidden="true">*</span></label>
        <select required disabled={!ready} aria-invalid={Boolean(errors.topic)} aria-describedby={describedBy('topic')} id="topic" name="topic" value={fields.topic} onChange={(event) => update('topic', event.target.value)} className="mt-1 w-full border border-slate-500 bg-white px-3 py-2 disabled:bg-slate-100">
          <option value="">{spanish ? 'Elija un tema' : 'Choose a topic'}</option>
          {topics.map((topic) => <option key={topic.en} value={topic.en}>{spanish ? topic.es : topic.en}</option>)}
        </select>
        {errors.topic && <p id="topic-error" className="mb-0 mt-1 text-sm text-[#8f1d21]"><Label of={errors.topic} /></p>}
      </div>
      <div className="mt-4">
        <label htmlFor="message" className="font-bold"><Localized en="Message" es="Mensaje" /> <span aria-hidden="true">*</span></label>
        <textarea required disabled={!ready} maxLength={2000} aria-invalid={Boolean(errors.message)} aria-describedby={describedBy('message')} id="message" name="message" rows={6} value={fields.message} onChange={(event) => update('message', event.target.value)} className="mt-1 w-full border border-slate-500 px-3 py-2 disabled:bg-slate-100" />
        {errors.message && <p id="message-error" className="mb-0 mt-1 text-sm text-[#8f1d21]"><Label of={errors.message} /></p>}
      </div>
      <button className="button mt-5 disabled:cursor-not-allowed disabled:opacity-60" type="submit" disabled={!ready}><Localized en="Send message" es="Enviar mensaje" /></button>
    </form>
  );
}
