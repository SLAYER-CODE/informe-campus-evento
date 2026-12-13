const dateFormatter = new Intl.DateTimeFormat('es-PE', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

export function formatDate(date) {
  if (!date) return 'Sin fecha';
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 'Sin fecha';
  return dateFormatter.format(parsed);
}

export function formatTime(time) {
  if (!time) return '';
  const [hours, minutes] = time.split(':');
  const value = Number(hours);
  if (!Number.isFinite(value)) return time;
  const suffix = value >= 12 ? 'p. m.' : 'a. m.';
  const hour12 = value % 12 === 0 ? 12 : value % 12;
  return `${hour12}:${minutes ?? '00'} ${suffix}`;
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function truncate(text = '', max = 120) {
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}
