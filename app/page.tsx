import Link from 'next/link';
import { notices } from '@/content/notices';
import { Localized } from '@/components/localized';
import { NextMeetings } from '@/components/next-meetings';
import { ParallaxHeroImage } from '@/components/parallax-hero-image';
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
    <section className="relative isolate overflow-hidden bg-[#123b5d]">
      <ParallaxHeroImage />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,35,55,.94)_0%,rgba(12,48,77,.82)_45%,rgba(12,48,77,.3)_100%)]" />
      <div className="shell relative grid gap-8 py-9 lg:grid-cols-[1.2fr_.8fr] lg:gap-14 lg:py-16">
        <div className="self-center text-white">
          <h1 className="m-0 max-w-[16ch] text-4xl font-bold leading-tight md:text-5xl"><Localized en="Safe water for Arroyo Vale, every day" es="Agua segura para Arroyo Vale, todos los días" /></h1>
          <p className="mb-0 mt-4 max-w-[46ch] text-lg md:text-xl"><Localized en="Pay a bill, report a leak, check the watering rules or see what the Board is deciding." es="Pague su factura, reporte una fuga, consulte las reglas de riego o vea qué decide la Junta." /></p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/services/pay-your-bill" className="button border-white bg-white text-[#123b5d] hover:bg-[#e7eff3] hover:text-[#0b2d47]"><Localized en="Pay your bill" es="Pagar su factura" /></Link>
            <Link href="/services/report-water-problem" className="button border-white bg-transparent text-white hover:bg-white hover:text-[#123b5d]"><Localized en="Report a problem" es="Reportar un problema" /></Link>
          </div>
        </div>
        <WateringDay />
      </div>
    </section>

    <section className="shell py-10 lg:py-14">
      <h2 className="m-0 text-3xl text-[#123b5d]"><Localized en="What do you need?" es="¿Qué necesita?" /></h2>
      <ul className="m-0 mt-5 grid list-none gap-x-12 border-t-2 border-[#123b5d] p-0 md:grid-cols-2">
        {quickLinks.map(({ en, es, body, bodyEs, href }) => <li key={href} className="border-b border-[#b7c4cb] py-4">
          <Link href={href} className="text-xl font-bold"><Localized en={en} es={es} /></Link>
          <p className="m-0 mt-0.5"><Localized en={body} es={bodyEs} /></p>
        </li>)}
      </ul>
    </section>

    <div className="border-y border-slate-300 bg-[#f1f5f7]"><div className="shell grid gap-10 py-10 lg:grid-cols-2 lg:py-14">
      <section aria-labelledby="meetings-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-[#123b5d] pb-2"><h2 id="meetings-heading" className="m-0 text-2xl text-[#123b5d]"><Localized en="Next Board meetings" es="Próximas reuniones de la Junta" /></h2><Link className="font-bold" href="/meetings"><Localized en="Agendas and minutes" es="Agendas y actas" /></Link></div>
        <NextMeetings />
      </section>
      <section aria-labelledby="notices-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-[#123b5d] pb-2"><h2 id="notices-heading" className="m-0 text-2xl text-[#123b5d]"><Localized en="Notices" es="Avisos" /></h2><Link className="font-bold" href="/notices"><Localized en="All notices" es="Todos los avisos" /></Link></div>
        <ul className="m-0 list-none divide-y divide-slate-300 p-0">{featured.map((notice) => <li key={notice.slug} className="py-4"><h3 className="m-0 text-lg"><Link href={`/notices/${notice.slug}`}><Localized en={notice.title.en} es={notice.title.es} /></Link></h3><p className="m-0"><Localized en={notice.summary.en} es={notice.summary.es} /></p></li>)}</ul>
      </section>
    </div></div>

    <section className="shell py-10 lg:py-14">
      <h2 className="m-0 text-3xl text-[#123b5d]"><Localized en="Where your rates go" es="A dónde van sus tarifas" /></h2>
      <p className="mb-0 mt-3 max-w-[65ch]"><Localized en="Most capital money goes to replacing old mains and keeping the reservoir ready for drought. Each project page shows its budget, schedule and status." es="La mayor parte del capital se destina a reemplazar tuberías viejas y a mantener el embalse listo para la sequía. Cada proyecto muestra su presupuesto, calendario y estado." /></p>
      <Link href="/transparency/compliance#projects" className="mt-4 inline-block font-bold"><Localized en="See the capital projects" es="Ver los proyectos de capital" /></Link>
    </section>
  </main>;
}
