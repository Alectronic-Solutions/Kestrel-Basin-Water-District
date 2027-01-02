import sizes from '@/content/document-sizes.json';

const known: Record<string, string> = sizes;

/** File size of a document in public/documents, as written by scripts/make-documents.mjs. */
export const documentSize = (href: string) => known[href.slice(href.indexOf('/documents/') + 11)] ?? '40 KB';
