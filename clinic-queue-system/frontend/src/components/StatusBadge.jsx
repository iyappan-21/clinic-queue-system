import React from 'react';
import { formatStatusLabel } from '../utils/formatters';

export default function StatusBadge({ status }) {
  const styles = {
    WAITING: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    IN_CONSULTATION: 'bg-teal-50 text-teal-700 ring-teal-600/20',
    DONE: 'bg-slate-100 text-slate-600 ring-slate-500/20'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        styles[status] || 'bg-slate-100 text-slate-600 ring-slate-500/20'
      }`}
    >
      {formatStatusLabel(status)}
    </span>
  );
}
