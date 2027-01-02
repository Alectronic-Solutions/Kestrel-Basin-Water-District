import type { Metadata } from 'next';
import '@fontsource/overpass/400.css';
import '@fontsource/overpass/600.css';
import '@fontsource/overpass/700.css';
import '@fontsource/overpass/800.css';
import './globals.css';
import './reveal.css';
import './lines.css';
import './scroll.css';
import { SiteChrome } from '@/components/site-chrome';
import { Footer } from '@/components/footer';
import { DemoChat } from '@/components/DemoChat';
import { BackToTop } from '@/components/back-to-top';
import { Localized } from '@/components/localized';
import { publicAsset, publicBasePath } from '@/lib/paths';
import SampleBar, { SAMPLE_BAR_JS } from '@/components/sample-bar';
import ThankYou from '@/components/ThankYou';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const metadataBase = new URL(siteUrl ?? 'https://alectronic-solutions.github.io/kestrel-basin-water-district');
const shareImage = { url: '/og.jpg', width: 1200, height: 630, alt: 'The reservoir above Arroyo Vale' };

export const metadata: Metadata = {
  metadataBase,
  title: { default: 'Kestrel Basin Water District', template: '%s | Kestrel Basin Water District' },
  description: 'Public information and service guidance for the fictional Kestrel Basin Water District demonstration website.',
  applicationName: 'Kestrel Basin Water District',
  category: 'Government and public services',
  referrer: 'strict-origin-when-cross-origin',
  robots: { index: false, follow: false },
  icons: { icon: publicAsset('/icon.svg'), shortcut: publicAsset('/icon.svg'), apple: publicAsset('/apple-touch-icon.png') },
  manifest: publicAsset('/manifest.webmanifest'),
  openGraph: { images: [shareImage], type: 'website', locale: 'en_US', siteName: 'Kestrel Basin Water District', title: 'Kestrel Basin Water District', description: 'Public information and service guidance for a fictional water district demonstration website.' },
  twitter: { card: 'summary_large_image', images: [shareImage.url], title: 'Kestrel Basin Water District', description: 'Public information and service guidance for a fictional water district demonstration website.' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: SAMPLE_BAR_JS }} /></head><body><a className="skip-link" href="#main-content"><Localized en="Skip to main content" es="Saltar al contenido principal" /></a>
        <SampleBar /><SiteChrome />{children}<Footer /><BackToTop /><ThankYou />
        <DemoChat
    site="kestrel-basin"
    name="Kestrel Basin Water District"
    note="AI assistant for a fictional water district. It can make mistakes. For a main break or no water, call the 24-hour line."
    greeting="Hello. Ask about your bill, watering days, water quality or Board meetings, in English or Spanish."
    starters={['Can I water my lawn today?', 'My bill doubled. What now?', '¿Cómo inicio el servicio de agua?']}
    base={publicBasePath}
    pages={{
      '/services': 'the Services directory',
      '/services/pay-your-bill': 'the Pay your bill page',
      '/services/report-water-problem': 'the Report a problem page',
      '/services/outdoor-water-use': 'the Watering rules page',
      '/services/start-water-service': 'the Start service page',
      '/services/leak-adjustment': 'the Leak adjustment page',
      '/services/water-quality-records': 'the Water quality page',
      '/estimator': 'the Bill estimator',
      '/meetings': 'the Board meetings page',
      '/forms': 'the Forms library',
      '/contact': 'the Contact page',
    }}
    theme={{
      '--chat-main': '#12394a',
      '--chat-on-main': '#ffffff',
      '--chat-paper': '#ffffff',
      '--chat-card': '#e0eff5',
      '--chat-ink': '#1d2935',
      '--chat-line': '#9baeb9',
      '--chat-radius': '2px',
      '--chat-font': "'Overpass', Arial, sans-serif",
      '--chat-head-font': "'Overpass', Arial, sans-serif",
    }}
  /></body></html>;
}
