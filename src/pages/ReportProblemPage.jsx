import React, { useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CloudUpload,
  FileText,
  MapPin,
  Save,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useCivic } from '../context/CivicContext';
import { PROBLEM_CATEGORIES } from '../data/seedData';
import { formatDate } from '../utils/formatters';

export function ReportProblemPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { user, draft, nextTrackingId, addComplaint, saveDraft, clearDraft, showToast, slaConfig } =
    useCivic();

  const initialCategory = params.get('category') || draft?.categoryId || 'roads';

  const [form, setForm] = useState({
    categoryId: PROBLEM_CATEGORIES.some((c) => c.id === initialCategory)
      ? initialCategory
      : 'roads',
    priority: draft?.priority || `Standard (${slaConfig.standardHours}h SLA)`,
    zone: draft?.zone || user.zone || '',
    location: draft?.location || '',
    title: draft?.title || '',
    description: draft?.description || '',
    photoUrl: draft?.photoUrl || '',
    photoName: draft?.photoName || '',
  });
  const [charterOpen, setCharterOpen] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('Only JPG, PNG, or WEBP images are supported.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Image must be 5 MB or smaller.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        photoUrl: String(reader.result || ''),
        photoName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.location.trim() || !form.description.trim()) {
      showToast('Please provide a title, exact location, and description.', 'error');
      return;
    }
    const created = addComplaint({
      ...form,
      zone: form.zone.trim() || 'Pune — Central Zone',
    });
    navigate(`/complaints/${created.id}`);
  };

  const handleSaveDraft = () => {
    saveDraft(form);
  };

  return (
    <DashboardLayout
      portal={user.role}
      headerTitle={
        <Link
          to="/citizen/dashboard"
          className="inline-flex items-center gap-1.5 text-label-lg text-light-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      }
      headerRight={
        <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-label-md">
          {user.initials}
        </div>
      }
    >
      <div className="flex flex-col gap-6 max-w-[1440px] mx-auto">
        {/* Page Title Bar */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Complaint Form
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Draft Reference Code:{' '}
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {nextTrackingId}
              </span>
              {draft?.savedAt && (
                <span className="ml-2 text-body-sm text-light-secondary">
                  • Draft restored
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setCharterOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-label-md hover:bg-light-surface-container-low"
            >
              <FileText className="w-4 h-4" />
              <span>Civic Charter</span>
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-label-md hover:bg-light-surface-container-low"
            >
              <Save className="w-4 h-4" />
              <span>Save Draft</span>
            </button>
          </div>
        </section>

        {/* 2-Column Government Form Grid */}
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left 2/3 */}
          <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
            <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex flex-col gap-0.5">
              <h2 className="font-headline text-title-md text-light-primary">
                Complaint Registration
              </h2>
              <p className="text-body-sm text-light-on-surface-variant">
                Official details of the community infrastructure or facility issue submitted for municipal review.
              </p>
            </div>

            <div className="p-5 sm:p-6 flex flex-col gap-5">
              {/* Sub-card 1: Metadata Strip */}
              <div className="border border-light-outline-variant/60 rounded-md p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-light-surface-container-lowest">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-light-on-surface">Filing Date</span>
                  <input
                    type="text"
                    value={formatDate(new Date().toISOString())}
                    readOnly
                    className="w-full rounded border border-light-outline-variant/80 bg-light-surface px-3 py-2 font-mono text-mono-md text-light-on-surface tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-light-on-surface">Tracking Code</span>
                  <input
                    type="text"
                    value={nextTrackingId}
                    readOnly
                    className="w-full rounded border border-light-outline-variant/80 bg-light-surface px-3 py-2 font-mono text-mono-md text-light-primary tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-light-on-surface">Priority Level</span>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option>{`Standard (${slaConfig.standardHours}h SLA)`}</option>
                    <option>{`Urgent (${slaConfig.urgentHours}h SLA)`}</option>
                    <option>{`Critical Safety (${slaConfig.criticalHours}h SLA)`}</option>
                  </select>
                </label>
              </div>

              {/* Sub-card 2: Category & Location */}
              <div className="border border-light-outline-variant/60 rounded-md p-4 grid grid-cols-1 md:grid-cols-2 gap-4 bg-light-surface-container-lowest">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-light-on-surface">Problem Category</span>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    {PROBLEM_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-light-on-surface">
                    City / Municipal Zone
                  </span>
                  <input
                    type="text"
                    value={form.zone}
                    onChange={(e) => setForm((p) => ({ ...p, zone: e.target.value }))}
                    placeholder="e.g., Pune — Shivajinagar Zone 4"
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5 md:col-span-2">
                  <span className="text-label-md text-light-on-surface">
                    Exact Location / Landmark *
                  </span>
                  <div className="relative">
                    <MapPin
                      className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      required
                      value={form.location}
                      onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                      placeholder="Street name, campus gate number, or nearest civic landmark"
                      className="w-full rounded border border-light-outline-variant bg-light-surface pl-10 pr-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </div>
                </label>
              </div>

              {/* Sub-card 3: Description & Evidence */}
              <div className="border border-light-outline-variant/60 rounded-md p-4 flex flex-col gap-4 bg-light-surface-container-lowest">
                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-light-on-surface">Complaint Title *</span>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g., Deep pothole near Sector 4 main crosswalk"
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-label-md text-light-on-surface">
                    Detailed Description *
                  </span>
                  <textarea
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Describe severity, public safety impact, and how long the issue has persisted..."
                    className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <div className="flex flex-col gap-1.5">
                  <span className="text-label-md text-light-on-surface">
                    Upload Evidence Photograph (JPG, PNG, WEBP — Max 5 MB)
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />

                  {form.photoUrl ? (
                    <div className="relative rounded-md overflow-hidden border border-light-outline-variant/60 bg-light-surface">
                      <img
                        src={form.photoUrl}
                        alt="Uploaded evidence preview"
                        className="w-full h-56 object-cover"
                      />
                      <div className="p-3 flex items-center justify-between gap-2 bg-light-surface-container-low border-t border-light-outline-variant/40">
                        <span className="text-body-sm text-light-on-surface truncate">
                          {form.photoName || 'Evidence photograph attached'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, photoUrl: '', photoName: '' }))}
                          className="inline-flex items-center gap-1 text-label-sm text-light-error hover:underline shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setDragging(true);
                      }}
                      onDragLeave={() => setDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setDragging(false);
                        handleFile(e.dataTransfer.files?.[0]);
                      }}
                      className={`border-2 border-dashed rounded-md p-6 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer transition-colors ${
                        dragging
                          ? 'border-light-primary bg-light-surface-container'
                          : 'border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-primary'
                      }`}
                    >
                      <CloudUpload className="w-7 h-7 text-light-primary" aria-hidden="true" />
                      <p className="text-body-md text-light-on-surface">
                        Drag and drop an inspection photo here, or click to browse
                      </p>
                      <p className="text-body-sm text-light-on-surface-variant">
                        Accepted formats: JPG, JPEG, PNG, WEBP up to 5 MB
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                {draft ? (
                  <button
                    type="button"
                    onClick={() => {
                      clearDraft();
                      setForm({
                        categoryId: 'roads',
                        priority: `Standard (${slaConfig.standardHours}h SLA)`,
                        zone: user.zone || '',
                        location: '',
                        title: '',
                        description: '',
                        photoUrl: '',
                        photoName: '',
                      });
                    }}
                    className="text-label-md text-light-error hover:underline"
                  >
                    Discard Draft
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-3">
                  <Link
                    to="/citizen/dashboard"
                    className="px-5 py-2.5 rounded border border-light-outline-variant text-light-on-surface text-label-lg hover:bg-light-surface-container-low"
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors duration-state-change shadow-sm"
                  >
                    <Send className="w-4 h-4" />
                    <span>Submit Official Complaint</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right 1/3 */}
          <aside className="flex flex-col gap-6">
            <section className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
              <div className="px-5 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60">
                <h2 className="font-headline text-title-md text-light-primary">
                  Processing Workflow
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  How your grievance is tracked from submission to verified resolution.
                </p>
              </div>
              <div className="p-5 flex flex-col gap-4">
                <div className="flex items-start gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-light-primary mt-1.5 shrink-0" />
                  <div>
                    <div className="text-label-md text-light-on-surface">
                      1. Instant Receipt &amp; ID
                    </div>
                    <div className="text-body-sm text-light-on-surface-variant">
                      Generates a verifiable tracking code immediately.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-light-secondary mt-1.5 shrink-0" />
                  <div>
                    <div className="text-label-md text-light-on-surface">
                      2. Department Dispatch
                    </div>
                    <div className="text-body-sm text-light-on-surface-variant">
                      Routed to municipal or campus maintenance within {slaConfig.urgentHours} hrs.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-status-resolved mt-1.5 shrink-0" />
                  <div>
                    <div className="text-label-md text-light-on-surface">
                      3. Verified Resolution
                    </div>
                    <div className="text-body-sm text-light-on-surface-variant">
                      Field remarks and closure status published to your portal.
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
              <div className="px-5 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60">
                <h2 className="font-headline text-title-md text-light-primary">
                  Reporting Citizen
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Verified account details attached to this submission.
                </p>
              </div>
              <div className="p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-headline text-title-md shrink-0">
                    {user.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="font-headline text-title-md text-light-on-surface truncate">
                      {user.name}
                    </div>
                    <span className="inline-flex w-fit px-2 py-0.5 rounded-full bg-status-resolved-bg text-on-status-resolved-bg text-label-sm">
                      Verified Account
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-3 pt-2 border-t border-light-outline-variant/40">
                  <div>
                    <div className="text-label-sm text-light-on-surface-variant mb-1">
                      Phone Number
                    </div>
                    <div className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface font-mono text-mono-md text-light-on-surface tabular-nums">
                      {user.phone}
                    </div>
                  </div>
                  <div>
                    <div className="text-label-sm text-light-on-surface-variant mb-1">
                      Email Address
                    </div>
                    <div className="px-3 py-2 rounded border border-light-outline-variant/60 bg-light-surface text-body-md text-light-on-surface break-all">
                      {user.email}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </form>
      </div>

      {/* Civic Charter Modal */}
      {charterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-light-inverse-surface/50"
            onClick={() => setCharterOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-light-primary">
                Civic Service Charter (SLA Targets)
              </h2>
              <button
                type="button"
                onClick={() => setCharterOpen(false)}
                className="p-1 rounded hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-4 text-body-md text-light-on-surface-variant">
              <p>
                Every grievance submitted through CivicConnect is assigned an enforceable Service Level Agreement based on public safety impact:
              </p>
              <ul className="space-y-2.5">
                <li className="p-3 rounded bg-light-error-container/40 text-light-on-surface">
                  <strong>Critical Safety ({slaConfig.criticalHours}h SLA):</strong> Open manholes, exposed wires, burst water mains.
                </li>
                <li className="p-3 rounded bg-status-pending-bg/60 text-light-on-surface">
                  <strong>Urgent ({slaConfig.urgentHours}h SLA):</strong> Major potholes, overflowing waste hubs, traffic signal failures.
                </li>
                <li className="p-3 rounded bg-light-surface-container-low text-light-on-surface">
                  <strong>Standard ({slaConfig.standardHours}h SLA):</strong> Streetlights, park benches, routine drainage &amp; facility repairs.
                </li>
              </ul>
              <button
                type="button"
                onClick={() => setCharterOpen(false)}
                className="self-end px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-lg"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
