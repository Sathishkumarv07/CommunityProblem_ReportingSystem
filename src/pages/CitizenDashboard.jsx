import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Clock, PlusCircle, Wrench } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useCivic } from '../context/CivicContext';
import { formatDate } from '../utils/formatters';

export function CitizenDashboard() {
  const { complaints, user } = useCivic();

  const myComplaints =
    user.role === 'citizen'
      ? complaints.filter((c) => c.citizenEmail === user.email || c.citizenName === user.name)
      : complaints;

  const list = myComplaints.length > 0 ? myComplaints : complaints;

  const total = list.length;
  const pending = list.filter((c) => c.status === 'Pending' || c.status === 'Under Review').length;
  const inProgress = list.filter((c) => c.status === 'In Progress').length;
  const resolved = list.filter((c) => c.status === 'Resolved').length;

  return (
    <DashboardLayout
      portal="citizen"
      headerTitle="Citizen Dashboard"
      headerRight={
        <Link
          to="/citizen/report"
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-state-change shadow-sm text-label-lg"
        >
          <PlusCircle className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Report New Problem</span>
          <span className="sm:hidden">Report</span>
        </Link>
      }
    >
      <div className="flex flex-col gap-8">
        {/* Welcome bar */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Welcome back, {user.name}
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Track your submitted community issues and monitor live municipal dispatch updates.
            </p>
          </div>
          <span className="font-mono text-label-sm text-light-secondary bg-status-progress-bg px-3 py-1 rounded-full w-fit">
            {user.zone}
          </span>
        </section>

        {/* KPI Summary Cards */}
        <section
          aria-label="Complaint Statistics"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch"
        >
          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-label-md text-light-on-surface-variant">Total Complaints</span>
              <ClipboardList className="w-5 h-5 text-light-primary" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {total}
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-label-md text-light-on-surface-variant">
                Pending &amp; Review
              </span>
              <Clock className="w-5 h-5 text-status-pending" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {pending}
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-label-md text-light-on-surface-variant">In Progress</span>
              <Wrench className="w-5 h-5 text-status-progress" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {inProgress}
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-label-md text-light-on-surface-variant">
                Resolved Complaints
              </span>
              <CheckCircle2 className="w-5 h-5 text-status-resolved" aria-hidden="true" />
            </div>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {resolved}
            </span>
          </article>
        </section>

        {/* Recent Complaints Table */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Recent Complaints
            </h2>
            <Link
              to="/citizen/complaints"
              className="text-label-lg text-light-primary hover:underline"
            >
              View All Complaints
            </Link>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
                <tr>
                  <th scope="col" className="px-5 py-3.5 text-label-md text-light-on-surface-variant">
                    Complaint ID
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-label-md text-light-on-surface-variant">
                    Title
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-label-md text-light-on-surface-variant">
                    Category
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-label-md text-light-on-surface-variant">
                    Submission Date
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-label-md text-light-on-surface-variant">
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-5 py-3.5 text-label-md text-light-on-surface-variant text-right"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/40">
                {list.slice(0, 6).map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-light-surface-container-low/50 transition-colors duration-state-change"
                  >
                    <td className="px-5 py-4 font-mono text-mono-md text-light-primary tabular-nums whitespace-nowrap">
                      {c.id}
                    </td>
                    <td className="px-5 py-4 text-body-md text-light-on-surface">{c.title}</td>
                    <td className="px-5 py-4 text-body-md text-light-on-surface-variant whitespace-nowrap">
                      {c.shortCategory}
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
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
