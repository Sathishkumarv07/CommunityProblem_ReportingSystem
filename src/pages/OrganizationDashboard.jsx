import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useCivic } from '../context/CivicContext';
import { PROBLEM_CATEGORIES } from '../data/seedData';

export function OrganizationDashboard() {
  const [params, setParams] = useSearchParams();
  const { complaints, organizations, updateComplaint } = useCivic();
  const statusParam = params.get('status') || 'All';

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [assignModal, setAssignModal] = useState(null);
  const [assignForm, setAssignForm] = useState({
    status: 'In Progress',
    assignedTeam: 'Road Maintenance Unit — Zone B',
    remarks: '',
  });

  const stats = useMemo(() => {
    const total = complaints.length;
    const pending = complaints.filter(
      (c) => c.status === 'Pending' || c.status === 'Under Review'
    ).length;
    const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    return {
      total: 139 + total,
      pending: 16 + pending,
      inProgress: 31 + inProgress,
      resolved: 92 + resolved,
    };
  }, [complaints]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return complaints.filter((c) => {
      const matchStatus =
        statusParam === 'All' ||
        (statusParam === 'Pending'
          ? c.status === 'Pending' || c.status === 'Under Review'
          : c.status === statusParam);
      const matchCat = categoryFilter === 'All' || c.categoryId === categoryFilter;
      const matchQ =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q);
      return matchStatus && matchCat && matchQ;
    });
  }, [complaints, query, categoryFilter, statusParam]);

  const categoryBreakdown = useMemo(() => {
    const total = Math.max(complaints.length, 1);
    const groups = [
      {
        label: 'Damaged Roads',
        count: complaints.filter((c) => c.categoryId === 'roads').length,
        barClass: 'bg-light-primary',
        textClass: 'text-light-primary',
      },
      {
        label: 'Broken Streetlights',
        count: complaints.filter((c) => c.categoryId === 'streetlights').length,
        barClass: 'bg-light-secondary',
        textClass: 'text-light-secondary',
      },
      {
        label: 'Water & Drainage',
        count: complaints.filter((c) => c.categoryId === 'water' || c.categoryId === 'drainage')
          .length,
        barClass: 'bg-light-primary-container',
        textClass: 'text-light-primary',
      },
      {
        label: 'Waste & Public Safety',
        count: complaints.filter(
          (c) =>
            c.categoryId === 'waste' ||
            c.categoryId === 'safety' ||
            c.categoryId === 'pollution' ||
            c.categoryId === 'infrastructure' ||
            c.categoryId === 'traffic'
        ).length,
        barClass: 'bg-status-pending',
        textClass: 'text-status-pending',
      },
    ];
    return groups.map((g) => ({ ...g, pct: Math.round((g.count / total) * 100) }));
  }, [complaints]);

  const openAssignModal = (ticket) => {
    setAssignModal(ticket);
    setAssignForm({
      status: ticket.status === 'Pending' ? 'In Progress' : ticket.status,
      assignedTeam:
        ticket.assignedTeam === 'Unassigned'
          ? organizations.find((o) => o.id === ticket.orgId)?.activeTeams?.[0] ||
            'Rapid Maintenance Unit'
          : ticket.assignedTeam,
      remarks: '',
    });
  };

  const submitAssign = (e) => {
    e.preventDefault();
    if (!assignModal) return;
    updateComplaint(assignModal.id, {
      status: assignForm.status,
      assignedTeam: assignForm.assignedTeam,
      remarks: assignForm.remarks || `Assigned to ${assignForm.assignedTeam}.`,
    });
    setAssignModal(null);
  };

  return (
    <DashboardLayout
      portal="organization"
      headerTitle="Organization Management Dashboard"
      headerRight={
        <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-light-surface-container-low text-light-primary text-label-md">
          University Maintenance Unit
        </span>
      }
    >
      <div className="flex flex-col gap-8">
        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-2">
            <span className="text-label-md text-light-on-surface-variant">Total Received</span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {stats.total}
            </span>
          </article>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-2">
            <span className="text-label-md text-light-on-surface-variant">Pending Review</span>
            <span className="font-headline text-headline-lg text-status-pending tabular-nums">
              {stats.pending}
            </span>
          </article>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-2">
            <span className="text-label-md text-light-on-surface-variant">In Progress</span>
            <span className="font-headline text-headline-lg text-status-progress tabular-nums">
              {stats.inProgress}
            </span>
          </article>
          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-2">
            <span className="text-label-md text-light-on-surface-variant">Resolved</span>
            <span className="font-headline text-headline-lg text-status-resolved tabular-nums">
              {stats.resolved}
            </span>
          </article>
        </section>

        {/* Queue & Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
            <div className="p-5 border-b border-light-outline-variant/40 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Assigned Complaint Queue
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search tickets..."
                      className="rounded border border-light-outline-variant bg-light-surface pl-9 pr-3 py-1.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="All">All Categories</option>
                    {PROBLEM_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.shortName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {['All', 'Pending', 'In Progress', 'Resolved'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      st === 'All' ? setParams({}) : setParams({ status: st })
                    }
                    className={`px-3 py-1 rounded-full text-label-sm border transition-colors ${
                      statusParam === st
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-light-surface text-light-on-surface-variant border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    {st === 'All' ? 'All Tickets' : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
                  <tr>
                    <th className="px-5 py-3 text-label-md text-light-on-surface-variant">ID</th>
                    <th className="px-5 py-3 text-label-md text-light-on-surface-variant">Issue</th>
                    <th className="px-5 py-3 text-label-md text-light-on-surface-variant">
                      Assigned Team
                    </th>
                    <th className="px-5 py-3 text-label-md text-light-on-surface-variant">
                      Status
                    </th>
                    <th className="px-5 py-3 text-label-md text-light-on-surface-variant text-right">
                      Manage
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40">
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-light-on-surface-variant">
                        No complaints match this filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((t) => (
                      <tr key={t.id} className="hover:bg-light-surface-container-low/50">
                        <td className="px-5 py-4 font-mono text-mono-md text-light-primary tabular-nums whitespace-nowrap">
                          {t.id}
                        </td>
                        <td className="px-5 py-4">
                          <Link
                            to={`/complaints/${t.id}`}
                            className="text-body-md text-light-on-surface hover:text-light-primary font-medium"
                          >
                            {t.title}
                          </Link>
                          <div className="text-body-sm text-light-on-surface-variant">
                            {t.shortCategory}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-body-sm text-light-on-surface-variant">
                          {t.assignedTeam}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge status={t.status} />
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openAssignModal(t)}
                            className="text-label-md text-light-primary hover:underline mr-3"
                          >
                            {t.assignedTeam === 'Unassigned' ? 'Assign Team' : 'Quick Update'}
                          </button>
                          <Link
                            to={`/complaints/${t.id}`}
                            className="text-label-md text-light-secondary hover:underline"
                          >
                            Open
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card flex flex-col gap-5">
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Category Breakdown
            </h2>
            <div className="flex flex-col gap-4">
              {categoryBreakdown.map((item) => (
                <div key={item.label} className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-body-sm">
                    <span className="text-light-on-surface">{item.label}</span>
                    <span className={`font-mono tabular-nums ${item.textClass}`}>
                      {item.pct}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container-low overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${item.barClass}`}
                      style={{ width: `${Math.max(item.pct, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-light-outline-variant/40 flex flex-col gap-2">
              <span className="text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                Active Response Units
              </span>
              {organizations[0]?.activeTeams.map((team) => (
                <div
                  key={team}
                  className="px-3 py-2 rounded bg-light-surface-container-low text-body-sm text-light-on-surface flex items-center justify-between"
                >
                  <span>{team}</span>
                  <span className="w-2 h-2 rounded-full bg-status-resolved" />
                </div>
              ))}
            </div>
          </aside>
        </section>
      </div>

      {/* Quick Assign / Status Modal */}
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-light-inverse-surface/50"
            onClick={() => setAssignModal(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
              <div>
                <h2 className="font-headline text-title-md text-light-primary">
                  Dispatch &amp; Status Update
                </h2>
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  {assignModal.id}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAssignModal(null)}
                className="p-1 rounded hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={submitAssign} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">New Status</span>
                <select
                  value={assignForm.status}
                  onChange={(e) => setAssignForm((p) => ({ ...p, status: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  <option value="Under Review">Under Review</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Assigned Team</span>
                <input
                  type="text"
                  required
                  value={assignForm.assignedTeam}
                  onChange={(e) => setAssignForm((p) => ({ ...p, assignedTeam: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Field Remarks</span>
                <textarea
                  rows={3}
                  value={assignForm.remarks}
                  onChange={(e) => setAssignForm((p) => ({ ...p, remarks: e.target.value }))}
                  placeholder="Optional inspection note or ETA..."
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <div className="flex justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setAssignModal(null)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
                >
                  Save Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
