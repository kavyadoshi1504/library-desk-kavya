const TIME_ZONE = 'Asia/Kolkata';
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: TIME_ZONE });
export const formatDate = (iso: string) => date.format(new Date(iso));
const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: TIME_ZONE });
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
const number = new Intl.NumberFormat('en-IN');
export const formatNumber = (n: number) => number.format(n);
export function formatMoney(amount: string | null, currency: string | null) {
  if (amount === null || currency === null) return '—';
  const [whole, fraction = ''] = amount.split('.');
  return `${currency} ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${fraction.padEnd(2, '0')}`;
}
