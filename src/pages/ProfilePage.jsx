import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useCivic } from '../context/CivicContext';

export function ProfilePage() {
  const { user, updateProfile, resetDemoData, draft } = useCivic();
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    zone: user.zone,
    notificationsEnabled: user.notificationsEnabled ?? true,
    smsAlerts: user.smsAlerts ?? true,
  });

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile(form);
  };

  return (
    <DashboardLayout portal={user.role} headerTitle="Profile & Settings">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
          <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-title-md">
              {user.initials}
            </div>
            <div>
              <h1 className="font-headline text-title-lg text-light-on-surface">{user.name}</h1>
              <span className="text-body-sm text-light-secondary">{user.roleLabel}</span>
            </div>
          </div>

          <form onSubmit={handleSave} className="p-6 flex flex-col gap-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Full Name / Unit</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Email Address</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Phone Number</span>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Primary Municipal Zone</span>
                <input
                  type="text"
                  value={form.zone}
                  onChange={(e) => setForm((p) => ({ ...p, zone: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-light-outline-variant/40 flex flex-col gap-3">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <div className="text-label-md text-light-on-surface">
                    Email Status Notifications
                  </div>
                  <div className="text-body-sm text-light-on-surface-variant">
                    Receive updates when a field team is assigned or closes a ticket.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={form.notificationsEnabled}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, notificationsEnabled: e.target.checked }))
                  }
                  className="w-4 h-4 accent-light-primary"
                />
              </label>
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <div className="text-label-md text-light-on-surface">Urgent SMS Alerts</div>
                  <div className="text-body-sm text-light-on-surface-variant">
                    Instant alerts for critical safety escalations in your zone.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={form.smsAlerts}
                  onChange={(e) => setForm((p) => ({ ...p, smsAlerts: e.target.checked }))}
                  className="w-4 h-4 accent-light-primary"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant text-label-md text-light-error hover:bg-light-error-container/30"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Demo Data</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container"
              >
                <Save className="w-4 h-4" />
                <span>Save Preferences</span>
              </button>
            </div>
          </form>
        </section>

        {draft && (
          <div className="bg-light-surface-container-low border border-light-outline-variant/60 rounded-md p-4 text-body-sm text-light-on-surface">
            You have a saved complaint draft{draft.title ? `: "${draft.title}"` : ''}. Resume it anytime on the Report a Problem page.
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
