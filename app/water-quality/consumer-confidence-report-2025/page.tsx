import { Label } from '@/components/label';
import Link from 'next/link';
import { Breadcrumbs, PageStamp } from '@/components/interior';
import { Localized } from '@/components/localized';

export const metadata = {
  title: '2025 Consumer Confidence Report',
  description: 'Accessible HTML demonstration of an annual drinking-water quality report.',
};

const results = [
  ['Arsenic', '2.1 ppb', '10 ppb', 'No'],
  ['Fluoride', '0.71 ppm', '2 ppm', 'No'],
  ['Nitrate', '2.8 ppm', '10 ppm', 'No'],
  ['Total trihalomethanes', '34 ppb', '80 ppb', 'No'],
];

export default function ConsumerConfidenceReportPage() {
  return (
    <main id="main-content">
      <Breadcrumbs water={0.2} items={[
        { label: 'Home', href: '/' },
        { label: 'Water quality records', href: '/services/water-quality-records' },
        { label: '2025 Consumer Confidence Report' },
      ]} />
      <article className="prose shell py-8">
        
        <h1 className="mb-2 mt-1 text-4xl text-[#12394a]"><Localized en="2025 Consumer Confidence Report" es="Informe de Confianza del Consumidor 2025" /></h1>
        <div className="border-t-4 border-[#8f1d21] bg-[#fff4f4] p-4 text-sm">
          <strong><Localized en="Fictional demonstration:" es="Demostración ficticia:" /></strong>{' '}
          <Localized en="These results do not describe any real water system and must not be used for health or service decisions." es="Estos resultados no describen ningún sistema de agua real y no deben usarse para decisiones de salud o servicio." />
        </div>

        <h2><Localized en="Water quality summary" es="Resumen de calidad del agua" /></h2>
        <p><Localized en="The fictional District collected samples throughout 2025. Every demonstration result shown below is beneath its listed regulatory limit." es="El Distrito ficticio recolectó muestras durante 2025. Cada resultado de demostración a continuación está por debajo de su límite reglamentario indicado." /></p>
        <div className="table-wrap">
          <table role="table" className="responsive-table">
            <caption><Localized en="Selected 2025 demonstration monitoring results" es="Resultados seleccionados de monitoreo de demostración de 2025" /></caption>
            <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col"><Localized en="Substance" es="Sustancia" /></th><th role="columnheader" scope="col"><Localized en="Detected level" es="Nivel detectado" /></th><th role="columnheader" scope="col"><Localized en="Regulatory limit" es="Límite reglamentario" /></th><th role="columnheader" scope="col"><Localized en="Violation" es="Infracción" /></th></tr></thead>
            <tbody role="rowgroup">{results.map(([substance, detected, limit, violation]) => <tr role="row" key={substance}><th role="rowheader" scope="row" data-label="Substance" data-label-es="Sustancia" className="bg-white text-[#1d2935]"><Label of={substance} /></th><td role="cell" data-label="Detected level" data-label-es="Nivel detectado">{detected}</td><td role="cell" data-label="Regulatory limit" data-label-es="Límite reglamentario">{limit}</td><td role="cell" data-label="Violation" data-label-es="Infracción"><Label of={violation} /></td></tr>)}</tbody>
          </table>
        </div>

        <h2><Localized en="Terms used in this report" es="Términos usados en este informe" /></h2>
        <dl>
          <dt className="font-bold">ppb</dt><dd><Localized en="Parts per billion." es="Partes por mil millones." /></dd>
          <dt className="font-bold">ppm</dt><dd><Localized en="Parts per million." es="Partes por millón." /></dd>
        </dl>

        <h2><Localized en="Questions and alternate formats" es="Preguntas y formatos alternativos" /></h2>
        <p><Localized en="For this demonstration, return to the water-quality service page for fictional contact information and format guidance." es="Para esta demostración, vuelva a la página del servicio de calidad del agua para obtener información de contacto ficticia y orientación sobre formatos." /></p>
        <p><Link href="/services/water-quality-records"><Localized en="Return to water quality records" es="Volver a registros de calidad del agua" /></Link></p>
        <PageStamp date="2026-07-29" />
      </article>
    </main>
  );
}
