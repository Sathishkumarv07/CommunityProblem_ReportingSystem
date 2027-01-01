import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle, Search } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { useCivic } from '../context/CivicContext';
import { PROBLEM_CATEGORIES } from '../data/seedData';
import { formatDate } from '../utils/formatters';

const STATUS_OPTIONS = ['All', 'Pending', 'Under Review', 'In Progress', 'Resolved', 'Rejected'];

export function MyComplaintsPage() {
  const [params] = useSearchParams();
  const { complaints, user } = useCivic();
  const [query, setQuery] = useState(params.get('q') || '');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return complaints.filter((c) => {
      const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchesCat = categoryFilter === 'All' || c.categoryId === categoryFilter;
      const matchesQuery =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.organizationName.toLowerCase().includes(q);
      return matchesStatus && matchesCat && matchesQuery;
    });
  }, [complaints, query, statusFilter, categoryFilter]);

  return (
    <DashboardLayout
      portal={user.role}
      headerTitle="Complaint Registry & Tracking"
      headerRight={
        <Link
          to="/citizen/report"
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Report a Problem</span>
        </Link>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              All Tracked Complaints
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Search by tracking code, landmark, title, or assigned department.
            </p>
          </div>
          <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
            Showing {filtered.length} of {complaints.length} records
          </span>
        </div>

        {/* Filter Toolbar */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-4 shadow-card flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID (CMP-2027-0142), title, location, or organization..."
                className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-3.5 py-2 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface px-3.5 py-2 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            >
              <option value="All">All Categories</option>
              {PROBLEM_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.shortName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_OPTIONS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-full text-label-sm border transition-colors ${
                  statusFilter === st
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface text-light-on-surface-variant border-light-outline-variant hover:border-light-primary'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Results Table */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="p-10 text-center flex flex-col items-center gap-3">
              <p className="text-body-lg text-light-on-surface">
                No complaints match your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('All');
                  setCategoryFilter('All');
                }}
                className="px-4 py-2 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
                <tr>
                  <th className="px-5 py-3.5 text-label-md text-light-on-surface-variant">ID</th>
                  <th className="px-5 py-3.5 text-label-md text-light-on-surface-variant">Issue</th>
                  <th className="px-5 py-3.5 text-label-md text-light-on-surface-variant">
                    Category
                  </th>
                  <th className="px-5 py-3.5 text-label-md text-light-on-surface-variant">
                    Priority
                  </th>
                  <th className="px-5 py-3.5 text-label-md text-light-on-surface-variant">Date</th>
                  <th className="px-5 py-3.5 text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-label-md text-light-on-surface-variant text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-light-surface-container-low/50 transition-colors"
                  >
                    <td className="px-5 py-4 font-mono text-mono-md text-light-primary tabular-nums whitespace-nowrap">
                      {c.id}
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-body-md text-light-on-surface font-medium">
                        {c.title}
                      </div>
                      <div className="text-body-sm text-light-on-surface-variant">{c.location}</div>
                    </td>
                    <td className="px-5 py-4 text-body-md text-light-on-surface-variant whitespace-nowrap">
                      {c.shortCategory}
                    </td>
                    <td className="px-5 py-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-5 py-4 text-body-md text-light-on-surface-variant tabular-nums whitespace-nowrap">
                      {formatDate(c.date)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <Link
                        to={`/complaints/${c.id}`}
                        className="text-label-md text-light-primary hover:underline"
                      >
                        Track &amp; Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
