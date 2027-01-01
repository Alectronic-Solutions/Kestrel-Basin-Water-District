import Link from 'next/link';
import { notices } from '@/content/notices';
import { Localized } from '@/components/localized';
import { NextMeetings } from '@/components/next-meetings';
import { WaterPath } from '@/components/water-path';
import { WaterScene } from '@/components/water-scene';
import { WateringDay } from '@/components/watering-day';

const quickLinks = [
  { en: 'Pay your bill', es: 'Pagar su factura', body: 'Payment options, due dates and assistance', bodyEs: 'Opciones de pago, fechas y asistencia', href: '/services/pay-your-bill' },
  { en: 'Start or stop service', es: 'Iniciar o suspender servicio', body: 'Move in, move out or update an account', bodyEs: 'Mudanzas y cambios de cuenta', href: '/services/start-water-service' },
  { en: 'Report a water problem', es: 'Reportar un problema de agua', body: 'Leaks, low pressure, main breaks and discolored water', bodyEs: 'Fugas, baja presión, roturas y agua descolorida', href: '/services/report-water-problem' },
  { en: 'Estimate a bill', es: 'Calcular una factura', body: 'See what a month of water would cost', bodyEs: 'Vea cuánto costaría un mes de agua', href: '/estimator' },
  { en: 'Find a form', es: 'Encontrar un formulario', body: 'Applications, permits, rebates and records requests', bodyEs: 'Solicitudes, permisos, reembolsos y registros', href: '/forms' },
  { en: 'Check your water quality', es: 'Consultar la calidad del agua', body: 'The annual report and monitoring results', bodyEs: 'El informe anual y los resultados', href: '/services/water-quality-records' },
];
// Standing notices, so the front page does not lead with a date that has passed.
const standing = ['stage-1-conservation', 'consumer-confidence-report-2025', 'conservation-rebate-funding'];

export default function HomePage() {
  const featured = standing.flatMap((slug) => notices.filter((notice) => notice.slug === slug));
  return <main id="main-content">
    <section className="relative isolate overflow-hidden bg-[#1d5570]">
      <WaterScene photo="hero" className="absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-[#082836]/80 via-[#082836]/45 to-transparent lg:bg-gradient-to-r" />
      <div className="shell grid min-h-[40rem] content-between gap-52 py-8 lg:gap-10 lg:min-h-[42rem] lg:grid-cols-[1.35fr_.65fr] lg:grid-rows-[auto_1fr] lg:gap-y-8 lg:py-14">
        <div className="lg:col-span-2">
          <h1 className="m-0 max-w-[12ch] text-5xl font-extrabold leading-[.95] text-white md:text-6xl xl:text-[4.1rem]"><Localized en="Safe water for Arroyo Vale, every day" es="Agua segura para Arroyo Vale, todos los días" /></h1>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/services/pay-your-bill" className="button"><Localized en="Pay your bill" es="Pagar su factura" /></Link>
            <Link href="/services/report-water-problem" className="button secondary"><Localized en="Report a problem" es="Reportar un problema" /></Link>
          </div>
        </div>
        <div className="max-w-md self-end lg:col-start-2 lg:-mt-20 lg:max-w-none lg:self-start"><WateringDay /></div>
      </div>
    </section>

    <section className="shell py-10 lg:py-14">
      <h2 className="m-0 text-3xl text-[#12394a]"><Localized en="What do you need?" es="¿Qué necesita?" /></h2>
      <ul className="m-0 mt-5 grid list-none gap-x-12 border-t-2 border-[#12394a] p-0 md:grid-cols-2">
        {quickLinks.map(({ en, es, body, bodyEs, href }) => <li key={href} className="border-b border-[#b7c4cb] py-4">
          <Link href={href} className="text-xl font-bold"><Localized en={en} es={es} /></Link>
          <p className="m-0 mt-0.5"><Localized en={body} es={bodyEs} /></p>
        </li>)}
      </ul>
    </section>

    <div className="border-y border-slate-300 bg-[#eef6f9]"><div className="shell grid gap-10 py-10 lg:grid-cols-2 lg:py-14">
      <section aria-labelledby="meetings-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-[#12394a] pb-2"><h2 id="meetings-heading" className="m-0 text-2xl text-[#12394a]"><Localized en="Next Board meetings" es="Próximas reuniones de la Junta" /></h2><Link className="font-bold" href="/meetings"><Localized en="Agendas and minutes" es="Agendas y actas" /></Link></div>
        <NextMeetings />
      </section>
      <section aria-labelledby="notices-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-[#12394a] pb-2"><h2 id="notices-heading" className="m-0 text-2xl text-[#12394a]"><Localized en="Notices" es="Avisos" /></h2><Link className="font-bold" href="/notices"><Localized en="All notices" es="Todos los avisos" /></Link></div>
        <ul className="m-0 list-none divide-y divide-slate-300 p-0">{featured.map((notice) => <li key={notice.slug} className="py-4"><h3 className="m-0 text-lg"><Link href={`/notices/${notice.slug}`}><Localized en={notice.title.en} es={notice.title.es} /></Link></h3><p className="m-0"><Localized en={notice.summary.en} es={notice.summary.es} /></p></li>)}</ul>
      </section>
    </div></div>

    <WaterPath />
  </main>;
}
