/** "2026-12-22" or "2026-12-18 4:30 p.m." as people write it: "December 22, 2026", "22 de diciembre de 2026". */
export function longDate(value: string, locale: 'en' | 'es' = 'en') {
  const [day, ...time] = value.split(' ');
  const text = new Date(`${day}T00:00:00Z`).toLocaleDateString(locale === 'es' ? 'es-US' : 'en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
  return time.length ? `${text}, ${time.join(' ')}` : text;
}
