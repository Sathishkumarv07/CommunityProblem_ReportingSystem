import React from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { useCivic } from '../context/CivicContext';

export function Toast() {
  const { toast } = useCivic();
  if (!toast) return null;

  const isInfo = toast.tone === 'info';
  const isError = toast.tone === 'error';
  const cls = isError
    ? 'bg-light-error text-light-on-error border-light-error'
    : isInfo
    ? 'bg-light-inverse-surface text-light-inverse-on-surface border-light-inverse-surface'
    : 'bg-status-resolved text-on-status-resolved border-status-resolved';

  const Icon = isError ? AlertCircle : isInfo ? Info : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-md border shadow-lg text-body-md transition-all duration-surface-enter ${cls}`}
    >
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{toast.message}</span>
    </div>
  );
}
