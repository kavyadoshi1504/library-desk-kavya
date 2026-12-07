const TIME_ZONE = 'Asia/Kolkata';
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: TIME_ZONE });
export const formatDate = (iso: string) => date.format(new Date(iso));
export function formatMoney(amount: string | null, currency: string | null) {
  if (amount === null || currency === null) return '—';
  const [whole, fraction = ''] = amount.split('.');
  return `${currency} ${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${fraction.padEnd(2, '0')}`;
}
