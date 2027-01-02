import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Globe, Printer } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useCivic } from '../context/CivicContext';
import {
  formatDate,
  formatDateTime,
  getTimelineDotClass,
  getTimelineTextClass,
} from '../utils/formatters';

export function ComplaintDetailsPage() {
  const { id } = useParams();
  const { complaints, organizations, user, updateComplaint, showToast, switchRole } = useCivic();

  const complaint = complaints.find((c) => c.id === id) || complaints[0];

  const [status, setStatus] = useState(complaint.status);
  const [assignedTeam, setAssignedTeam] = useState(complaint.assignedTeam);
  const [organizationId, setOrganizationId] = useState(complaint.orgId);
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    setStatus(complaint.status);
    setAssignedTeam(complaint.assignedTeam);
    setOrganizationId(complaint.orgId);
    setRemarks('');
  }, [complaint.id, complaint.status, complaint.assignedTeam, complaint.orgId]);

  const canManage = user.role === 'organization' || user.role === 'admin';

  const handleSaveUpdate = (e) => {
    e.preventDefault();
    updateComplaint(complaint.id, {
      status,
      assignedTeam,
      organizationId,
      remarks: remarks || `Status updated to ${status}.`,
    });
    setRemarks('');
  };

  const handleCopyPublicLink = () => {
    const url = `${window.location.origin}/complaints/${complaint.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    showToast(`Tracking link copied for ${complaint.id}`, 'info');
  };

  return (
    <DashboardLayout
      portal={user.role}
      headerTitle={
        <Link
          to={user.role === 'organization' ? '/org/dashboard' : '/citizen/complaints'}
          className="inline-flex items-center gap-1.5 text-label-lg text-light-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Complaints</span>
        </Link>
      }
      headerRight={
        <div className="flex items-center gap-3">
          <StatusBadge status={complaint.status} />
          <div className="hidden sm:flex w-8 h-8 rounded-full bg-light-primary text-light-on-primary items-center justify-center font-headline text-label-md">
            {user.initials}
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-6 max-w-[1440px] mx-auto">
        {/* Title Bar */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Complaint Tracking
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Tracking Code:{' '}
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {complaint.id}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-label-md hover:bg-light-surface-container-low"
            >
              <Printer className="w-4 h-4" />
              <span>Print Summary</span>
            </button>
            <button
              type="button"
              onClick={handleCopyPublicLink}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-label-md hover:bg-light-surface-container-low"
            >
              <Globe className="w-4 h-4" />
              <span>Copy Tracking Link</span>
            </button>
          </div>
        </section>

        {/* 2-Column Tracking Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left 2/3 */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
              <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60">
                <h2 className="font-headline text-title-md text-light-primary">Complaint Record</h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Official details of the reported civic issue and field inspection evidence.
                </p>
              </div>

              <div className="p-5 sm:p-6 flex flex-col gap-5">
                {/* Metadata */}
                <div className="border border-light-outline-variant/60 rounded-md p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">
                      Submission Date
                    </span>
                    <span className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface font-mono text-mono-md text-light-on-surface tabular-nums">
                      {formatDate(complaint.date)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">
                      Tracking Code
                    </span>
                    <span className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface font-mono text-mono-md text-light-primary tabular-nums">
                      {complaint.id}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">
                      Dispatch Sequence
                    </span>
                    <span className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface font-mono text-mono-md text-light-on-surface tabular-nums">
                      {complaint.sequence}
                    </span>
                  </div>
                </div>

                {/* Category & Location */}
                <div className="border border-light-outline-variant/60 rounded-md p-4 flex flex-col gap-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-label-sm text-light-on-surface-variant">
                        Problem Category
                      </span>
                      <span className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface text-body-md text-light-on-surface">
                        {complaint.category}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-label-sm text-light-on-surface-variant">
                        Assigned Organization
                      </span>
                      <span className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface text-body-md text-light-on-surface">
                        {complaint.organizationName}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">
                      Exact Location
                    </span>
                    <span className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface text-body-md text-light-on-surface">
                      {complaint.location}
                    </span>
                  </div>
                </div>

                {/* Description & Photo */}
                <div className="border border-light-outline-variant/60 rounded-md p-4 flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">
                      Issue Title
                    </span>
                    <span className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface font-headline text-title-md text-light-on-surface">
                      {complaint.title}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="text-label-sm text-light-on-surface-variant">
                      Detailed Description
                    </span>
                    <p className="px-3 py-2.5 rounded border border-light-outline-variant/60 bg-light-surface text-body-md text-light-on-surface-variant">
                      {complaint.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-label-sm text-light-on-surface-variant">
                      Submitted Photo Evidence
                    </span>
                    <div className="rounded-md overflow-hidden border border-light-outline-variant/60">
                      <img
                        src={complaint.photoUrl || '/images/complaint_pothole.jpg'}
                        alt={complaint.title}
                        className="w-full h-64 object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>

            {/* Authorized Staff Action Panel */}
            <section className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden no-print">
              <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-light-primary">
                  Update Complaint Status (Authorized Staff)
                </h2>
                <span className="text-label-sm text-light-secondary">
                  {canManage ? `${user.name} • Active` : 'Read-Only Citizen View'}
                </span>
              </div>

              {canManage ? (
                <form onSubmit={handleSaveUpdate} className="p-6 flex flex-col gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md text-light-on-surface">New Status</span>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Under Review">Under Review</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-label-md text-light-on-surface">
                        Responsible Organization
                      </span>
                      <select
                        value={organizationId}
                        onChange={(e) => setOrganizationId(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      >
                        {organizations.map((org) => (
                          <option key={org.id} value={org.id}>
                            {org.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1.5 md:col-span-2">
                      <span className="text-label-md text-light-on-surface">Assigned Team</span>
                      <input
                        type="text"
                        value={assignedTeam}
                        onChange={(e) => setAssignedTeam(e.target.value)}
                        placeholder="e.g., Road Maintenance Unit — Zone B"
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 md:col-span-2">
                      <span className="text-label-md text-light-on-surface">
                        Resolution Remarks
                      </span>
                      <textarea
                        rows={3}
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        placeholder="Add field inspection findings or resolution notes..."
                        className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </label>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container text-label-lg shadow-sm"
                    >
                      Save Status Update
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-body-md text-light-on-surface-variant">
                    Latest field remark: <strong className="text-light-on-surface">{complaint.remarks}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchRole('organization')}
                    className="px-4 py-2 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low shrink-0"
                  >
                    Switch to Organization View
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* Right 1/3 */}
          <aside className="flex flex-col gap-6">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
              <div className="px-5 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60">
                <h2 className="font-headline text-title-md text-light-primary">Tracking Status</h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Live progress from receipt to verified resolution.
                </p>
              </div>
              <div className="p-5">
                <ol className="flex flex-col gap-5">
                  {complaint.timeline.map((step, idx) => (
                    <li key={`${step.timestamp}-${idx}`} className="flex items-start gap-3">
                      <span
                        className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${getTimelineDotClass(
                          step.tone
                        )}`}
                      />
                      <div className="flex flex-col gap-0.5">
                        <span className={`text-label-md ${getTimelineTextClass(step.tone)}`}>
                          {step.title}
                        </span>
                        {step.description && (
                          <span className="text-body-sm text-light-on-surface-variant">
                            {step.description}
                          </span>
                        )}
                        <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums">
                          {formatDateTime(step.timestamp)}
                        </span>
                      </div>
                    </li>
                  ))}
                  {complaint.status !== 'Resolved' && complaint.status !== 'Rejected' && (
                    <li className="flex items-start gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-status-pending mt-1.5 shrink-0" />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-label-md text-status-pending">
                          Pending Final Verification
                        </span>
                        <span className="text-body-sm text-light-on-surface-variant">
                          Field team will close ticket after verification check.
                        </span>
                      </div>
                    </li>
                  )}
                </ol>
              </div>
            </section>

            <section className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
              <div className="px-5 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60">
                <h2 className="font-headline text-title-md text-light-primary">
                  Reporting Citizen
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Information of the resident who filed this report.
                </p>
              </div>
              <div className="p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-headline text-title-md shrink-0">
                    {complaint.citizenInitials}
                  </div>
                  <div className="min-w-0">
                    <div className="font-headline text-title-md text-light-on-surface truncate">
                      {complaint.citizenName}
                    </div>
                    <div className="text-body-sm text-light-on-surface-variant truncate">
                      {complaint.citizenRole}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant/40">
                  <div>
                    <div className="text-label-sm text-light-on-surface-variant mb-1">
                      Phone Number
                    </div>
                    <div className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface font-mono text-mono-md text-light-on-surface tabular-nums">
                      {complaint.citizenPhone}
                    </div>
                  </div>
                  <div>
                    <div className="text-label-sm text-light-on-surface-variant mb-1">
                      Email Address
                    </div>
                    <div className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface text-body-md text-light-on-surface break-all">
                      {complaint.citizenEmail}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  );
}
