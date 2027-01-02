import { labels } from '@/content/labels';
import type { Bilingual } from '@/content/types';
import { Localized } from './localized';

/** A short label in both languages. Takes plain English from content/labels.ts, or its own pair. */
export function Label({ of }: { of: string | Bilingual }) {
  if (typeof of !== 'string') return <Localized en={of.en} es={of.es} />;
  return labels[of] && labels[of] !== of ? <Localized en={of} es={labels[of]} /> : <>{of}</>;
}
