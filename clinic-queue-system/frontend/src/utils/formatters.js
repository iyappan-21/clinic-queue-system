export function formatTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

export function formatShortDate(dateString) {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString([], {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function formatStatusLabel(status) {
  switch (status) {
    case 'WAITING':
      return 'Waiting';
    case 'IN_CONSULTATION':
      return 'In Consultation';
    case 'DONE':
      return 'Done';
    default:
      return status;
  }
}
