export function formatPlaytime(seconds: number): string {
  if (!seconds || seconds < 5) return '0 mins';
  if (seconds < 60) return `${seconds} secs`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'}`;
  const hours = seconds / 3600;
  return `${hours.toFixed(1)} hrs`;
}

export function formatLastPlayed(iso?: string): string {
  if (!iso) return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Never';
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();
  if (sameDay) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();
  if (isYesterday) return 'Yesterday';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export function formatPrice(price: number): string {
  return `$${price.toFixed(2)}`;
}

export function resolveAssetUrl(path?: string): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path;
  const clean = path.replace(/^(?:\.\/|\/)+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}
