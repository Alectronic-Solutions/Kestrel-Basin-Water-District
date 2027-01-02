import { Localized } from '@/components/localized';
import Link from 'next/link';
import { Breadcrumbs, ContactCard, PageStamp, SectionNav } from '@/components/interior';
import { Helpful } from '@/components/helpful';

export const metadata = { title: 'Accessibility statement', description: 'How this website works with keyboards, screen readers and zoom, known limits, and how to ask for help.' };

export default function AccessibilityPage() {
  return <main id="main-content">
    <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Accessibility' }]} />
    <div className="shell grid gap-7 py-7 lg:grid-cols-[230px_minmax(0,1fr)_260px]">
      <SectionNav title="District" links={[{ label: 'Contact directory', href: '/contact' }, { label: 'Accessibility', href: '/accessibility', current: true }, { label: 'Transparency & compliance', href: '/transparency/compliance' }, { label: 'Employment', href: '/services/job-opportunities' }, { label: 'Public records', href: '/services/public-records-request' }]} />
      <article className="prose">
        
        <h1 className="mb-2 mt-1 text-4xl text-[#12394a]"><Localized en="Accessibility statement" es="Declaración de accesibilidad" /></h1>
        <p className="text-xl"><Localized en="Kestrel Basin Water District is committed to providing information and services that are accessible to people with disabilities." es="Kestrel Basin Water District se compromete a ofrecer información y servicios accesibles para las personas con discapacidades." /></p>
        <h2><Localized en="Our accessibility standard" es="Nuestra norma de accesibilidad" /></h2>
        <p><Localized en="We design and review this site against the Web Content Accessibility Guidelines (WCAG) 2.2, Level AA, and applicable Section 508 requirements. We check it with automated tools, by keyboard alone and in high contrast mode. People who use a screen reader every day have not tested it yet. Accessibility is an ongoing effort, and this statement does not replace an independent legal or technical conformance evaluation." es="Diseñamos y revisamos este sitio según las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA, y los requisitos aplicables de la Sección 508. Lo revisamos con herramientas automáticas, solo con el teclado y en modo de alto contraste. Las personas que usan un lector de pantalla a diario aún no lo han probado. La accesibilidad es un trabajo continuo, y esta declaración no sustituye una evaluación legal o técnica independiente." /></p>
        <h2><Localized en="Features available on this site" es="Funciones disponibles en este sitio" /></h2>
        <ul><li><Localized en="A skip link, clear heading structure, descriptive links, and visible keyboard focus." es="Un enlace para saltar al contenido, encabezados claros, enlaces descriptivos y un foco de teclado visible." /></li><li><Localized en="Responsive layouts that support text enlargement and use without a mouse." es="Páginas adaptables que permiten ampliar el texto y navegar sin ratón." /></li><li><Localized en="Controls that respect reduced-motion preferences, including the moving alert and hero image." es="Controles que respetan la preferencia de movimiento reducido, incluidos el aviso en movimiento y la imagen principal." /></li><li><Localized en="Document links that identify their file type and size, plus a way to request another format." es="Enlaces a documentos que indican el tipo y el tamaño del archivo, y una forma de pedir otro formato." /></li></ul>
        <h2><Localized en="Need help or an alternate format?" es="¿Necesita ayuda u otro formato?" /></h2>
        <p><Localized en="If you experience difficulty using this website or need a document in an alternate format, contact Customer Services. Please provide the page address or document title, a short description of the problem, and a safe way to reach you. Do not send account numbers, payment details, or other sensitive information by email." es="Si tiene dificultades para usar este sitio o necesita un documento en otro formato, comuníquese con Servicios al Cliente. Indique la dirección de la página o el título del documento, una breve descripción del problema y una forma segura de comunicarnos con usted. No envíe números de cuenta, datos de pago ni otra información confidencial por correo electrónico." /></p>
        <p><strong><Localized en="Phone:" es="Teléfono:" /></strong> <a href="tel:+15595550140">(559) 555-0140</a><br /><strong><Localized en="Relay service:" es="Servicio de retransmisión:" /></strong> 711<br /><strong><Localized en="Email:" es="Correo electrónico:" /></strong> <a href="mailto:accessibility@kestrelbasin.example">accessibility@kestrelbasin.example</a></p>
        <h2><Localized en="Language assistance" es="Ayuda con el idioma" /></h2>
        <p><Localized en="Free language assistance is available. Use the language control in the site header to view core content in Spanish, or contact the District to request interpretation or translated materials." es="Ofrecemos ayuda gratuita con el idioma. Use el control de idioma en la parte superior del sitio para ver el contenido en español, o comuníquese con el Distrito para pedir un intérprete o materiales traducidos." /></p>
        <h2><Localized en="Report an accessibility barrier" es="Informe de una barrera de accesibilidad" /></h2>
        <p><Localized en="Describe what you were trying to do, the barrier you encountered, the date and time, and any assistive technology or browser you were using. We will review the report and work with you on a reasonable way to access the information or service." es="Describa lo que intentaba hacer, la barrera que encontró, la fecha y la hora, y la tecnología de asistencia o el navegador que usaba. Revisaremos el informe y buscaremos con usted una forma razonable de acceder a la información o al servicio." /></p>
        <p><Link href="/contact"><Localized en="Use the contact form" es="Use el formulario de contacto" /></Link></p>
        <PageStamp />
        <Helpful />
      </article>
      <div className="space-y-4"><ContactCard division="Accessibility Coordinator" phone="(559) 555-0140" email="accessibility@kestrelbasin.example" /><aside className="border-t-4 border-[#c98b16] bg-[#fff8e9] p-4 text-sm"><strong><Localized en="Document access" es="Acceso a documentos" /></strong><p className="mb-0"><Localized en="If a PDF or other document is not usable for you, tell us the document title and preferred format. We can help identify an accessible alternative." es="Si no puede usar un PDF u otro documento, díganos el título del documento y el formato que prefiere. Podemos ayudarle a encontrar una alternativa accesible." /></p></aside></div>
    </div>
  </main>;
}
