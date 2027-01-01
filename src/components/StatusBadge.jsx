import React from 'react';
import { getStatusBadgeClass } from '../utils/formatters';

export function StatusBadge({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-label-sm whitespace-nowrap ${getStatusBadgeClass(
        status
      )} ${className}`}
    >
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const isCritical = priority?.includes('Critical');
  const isUrgent = priority?.includes('Urgent');
  const cls = isCritical
    ? 'bg-light-error-container text-light-on-error-container'
    : isUrgent
    ? 'bg-status-pending-bg text-on-status-pending-bg'
    : 'bg-light-surface-container-low text-light-on-surface-variant';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-label-sm whitespace-nowrap ${cls}`}>
      {priority?.split(' (')[0] || 'Standard'}
    </span>
  );
}
