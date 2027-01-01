import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  Clock,
  Download,
  Hourglass,
  Plus,
  Search,
  SlidersHorizontal,
  Users,
  Verified,
  X,
} from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { useCivic } from '../context/CivicContext';
import { PROBLEM_CATEGORIES, TREND_SERIES } from '../data/seedData';
import { downloadTextFile, generateCsv } from '../utils/formatters';

function buildAreaChartPath(values, width, height, paddingX, paddingTop, paddingBottom, maxVal) {
  const usableW = width - paddingX * 2;
  const usableH = height - paddingTop - paddingBottom;
  const pts = values.map((v, i) => ({
    x: paddingX + (usableW * i) / Math.max(values.length - 1, 1),
    y: paddingTop + usableH - (v / maxVal) * usableH,
  }));
  const line = pts
    .map((p, i) => {
      if (i === 0) return `M${p.x},${p.y}`;
      const prev = pts[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `C${cx},${prev.y} ${cx},${p.y} ${p.x},${p.y}`;
    })
    .join(' ');
  const bottomY = height - paddingBottom;
  const area = `${line} L${pts[pts.length - 1].x},${bottomY} L${pts[0].x},${bottomY} Z`;
  return { line, area, pts };
}

export function AdminDashboard() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const {
    complaints,
    organizations,
    activity,
    slaConfig,
    addOrganization,
    updateSlaConfig,
    showToast,
  } = useCivic();

  const [range, setRange] = useState('7d');
  const [slaOpen, setSlaOpen] = useState(false);
  const [slaForm, setSlaForm] = useState(slaConfig);
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [orgForm, setOrgForm] = useState({
    name: '',
    sector: 'University Campus',
    zone: '',
    contactEmail: '',
  });
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  useEffect(() => {
    const tab = params.get('tab');
    if (tab) {
      const target = document.getElementById(tab);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [params]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;
  const pendingCount = complaints.filter(
    (c) => c.status === 'Pending' || c.status === 'Under Review'
  ).length;
  const totalLive = 4811 + complaints.length;
  const resolvedLive = 4398 + resolvedCount;
  const pendingLive = 308 + pendingCount;
  const resolutionRate = ((resolvedLive / Math.max(totalLive, 1)) * 100).toFixed(1);

  const series = TREND_SERIES[range];
  const chartMax = Math.ceil((Math.max(...series.submitted) * 1.15) / 100) * 100;
  const subChart = useMemo(
    () => buildAreaChartPath(series.submitted, 640, 210, 48, 20, 30, chartMax),
    [series, chartMax]
  );
  const resChart = useMemo(
    () => buildAreaChartPath(series.resolved, 640, 210, 48, 20, 30, chartMax),
    [series, chartMax]
  );

  const handleExportCsv = () => {
    const csv = generateCsv(complaints);
    downloadTextFile(`civicconnect-report-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    showToast(`Exported ${complaints.length} complaints to CSV`);
  };

  const handleSaveSla = (e) => {
    e.preventDefault();
    updateSlaConfig({
      standardHours: Number(slaForm.standardHours) || 48,
      urgentHours: Number(slaForm.urgentHours) || 12,
      criticalHours: Number(slaForm.criticalHours) || 4,
    });
    setSlaOpen(false);
  };

  const handleAddOrg = (e) => {
    e.preventDefault();
    if (!orgForm.name.trim()) return;
    addOrganization(orgForm);
    setOrgForm({ name: '', sector: 'University Campus', zone: '', contactEmail: '' });
    setOrgModalOpen(false);
  };

  const cmdResults = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    const matchedComplaints = complaints
      .filter(
        (c) =>
          !q ||
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q)
      )
      .slice(0, 5);
    const matchedOrgs = organizations
      .filter((o) => !q || o.name.toLowerCase().includes(q) || o.sector.toLowerCase().includes(q))
      .slice(0, 3);
    return { matchedComplaints, matchedOrgs };
  }, [cmdQuery, complaints, organizations]);

  const categoryTotals = useMemo(
    () => [
      {
        label: 'Roads & Potholes',
        count: 1639 + complaints.filter((c) => c.categoryId === 'roads').length,
        dot: 'bg-light-primary',
      },
      {
        label: 'Water & Drainage',
        count:
          1238 +
          complaints.filter((c) => c.categoryId === 'water' || c.categoryId === 'drainage').length,
        dot: 'bg-light-secondary',
      },
      {
        label: 'Garbage Accumulation',
        count: 1119 + complaints.filter((c) => c.categoryId === 'waste').length,
        dot: 'bg-status-pending',
      },
      {
        label: 'Streetlights & Facilities',
        count:
          815 +
          complaints.filter(
            (c) =>
              c.categoryId === 'streetlights' ||
              c.categoryId === 'infrastructure' ||
              c.categoryId === 'traffic' ||
              c.categoryId === 'pollution' ||
              c.categoryId === 'safety'
          ).length,
        dot: 'bg-status-review',
      },
    ],
    [complaints]
  );

  return (
    <DashboardLayout
      portal="admin"
      headerTitle="Governance Control Center"
      showCommandSearch
      onOpenCommandSearch={() => setCmdOpen(true)}
      headerRight={
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-status-resolved-bg text-on-status-resolved-bg text-label-sm">
            System Healthy
          </span>
          <div className="w-8 h-8 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center font-headline text-label-md">
            SA
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        {/* Title & Actions */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-label-sm text-light-on-surface-variant uppercase tracking-wider">
              Overview
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Admin Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSlaForm(slaConfig);
                setSlaOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-label-lg hover:bg-light-surface-container-low transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Configure SLA</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV Report</span>
            </button>
          </div>
        </section>

        {/* 6 KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-5 shadow-card flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded bg-status-progress-bg text-on-status-progress-bg flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-light-on-surface-variant uppercase">
                  Total Citizens
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    2,410
                  </span>
                  <span className="text-label-sm text-status-resolved tabular-nums">+12%</span>
                </div>
                <span className="text-body-sm text-light-on-surface-variant">342 new this week</span>
              </div>
            </div>
            <div className="flex items-end gap-1 h-9" aria-hidden="true">
              <span className="w-1.5 h-3 rounded-sm bg-light-secondary/40" />
              <span className="w-1.5 h-5 rounded-sm bg-light-secondary/60" />
              <span className="w-1.5 h-4 rounded-sm bg-light-secondary/50" />
              <span className="w-1.5 h-7 rounded-sm bg-light-secondary/80" />
              <span className="w-1.5 h-6 rounded-sm bg-light-secondary/70" />
              <span className="w-1.5 h-9 rounded-sm bg-light-secondary" />
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-5 shadow-card flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded bg-status-review-bg text-on-status-review-bg flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-light-on-surface-variant uppercase">
                  Avg Resolution
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    18.4 hrs
                  </span>
                  <span className="text-label-sm text-status-resolved tabular-nums">-14%</span>
                </div>
                <span className="text-body-sm text-light-on-surface-variant">
                  Target: &lt; {slaConfig.standardHours}h standard
                </span>
              </div>
            </div>
            <div className="flex items-end gap-1 h-9" aria-hidden="true">
              <span className="w-1.5 h-4 rounded-sm bg-light-primary/40" />
              <span className="w-1.5 h-5 rounded-sm bg-light-primary/50" />
              <span className="w-1.5 h-6 rounded-sm bg-light-primary/60" />
              <span className="w-1.5 h-7 rounded-sm bg-light-primary/80" />
              <span className="w-1.5 h-8 rounded-sm bg-light-primary/90" />
              <span className="w-1.5 h-9 rounded-sm bg-light-primary" />
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-5 shadow-card flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded bg-status-pending-bg text-on-status-pending-bg flex items-center justify-center shrink-0">
                <ClipboardList className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-light-on-surface-variant uppercase">
                  Total Complaints
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {totalLive.toLocaleString()}
                  </span>
                  <span className="text-label-sm text-status-pending tabular-nums">+8%</span>
                </div>
                <span className="text-body-sm text-light-on-surface-variant">
                  {complaints.length} active demo records
                </span>
              </div>
            </div>
            <div className="flex items-end gap-1 h-9" aria-hidden="true">
              <span className="w-1.5 h-8 rounded-sm bg-status-pending/90" />
              <span className="w-1.5 h-6 rounded-sm bg-status-pending/70" />
              <span className="w-1.5 h-7 rounded-sm bg-status-pending/80" />
              <span className="w-1.5 h-5 rounded-sm bg-status-pending/60" />
              <span className="w-1.5 h-4 rounded-sm bg-status-pending/50" />
              <span className="w-1.5 h-6 rounded-sm bg-status-pending/70" />
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-5 shadow-card flex flex-col justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded bg-status-resolved-bg text-on-status-resolved-bg flex items-center justify-center shrink-0">
                <Verified className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-light-on-surface-variant uppercase">
                  Resolution Rate
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {resolutionRate}%
                  </span>
                  <span className="text-label-sm text-status-resolved tabular-nums">+4.2%</span>
                </div>
                <span className="text-body-sm text-light-on-surface-variant">
                  {resolvedLive.toLocaleString()} verified closures
                </span>
              </div>
            </div>
            <div className="w-full h-1.5 rounded-full bg-light-surface-container-low overflow-hidden">
              <div
                className="h-full rounded-full bg-status-resolved"
                style={{ width: `${resolutionRate}%` }}
              />
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-5 shadow-card flex flex-col justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded bg-light-error-container text-light-on-error-container flex items-center justify-center shrink-0">
                <Hourglass className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-light-on-surface-variant uppercase">
                  Pending Review
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {pendingLive}
                  </span>
                  <span className="text-label-sm text-status-resolved tabular-nums">-6%</span>
                </div>
                <span className="text-body-sm text-light-on-surface-variant">
                  Urgent SLA: under {slaConfig.urgentHours} hrs
                </span>
              </div>
            </div>
            <div className="w-full h-1.5 rounded-full bg-light-surface-container-low overflow-hidden">
              <div className="h-full w-2/5 rounded-full bg-light-error" />
            </div>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-5 shadow-card flex flex-col justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-label-sm text-light-on-surface-variant uppercase">
                  Partner Organizations
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                    {32 + organizations.length}
                  </span>
                  <span className="text-label-sm text-light-primary tabular-nums">
                    +{organizations.length} live
                  </span>
                </div>
                <span className="text-body-sm text-light-on-surface-variant">
                  Universities &amp; municipal industries
                </span>
              </div>
            </div>
            <div className="w-full h-1.5 rounded-full bg-light-surface-container-low overflow-hidden">
              <div className="h-full w-4/5 rounded-full bg-light-primary" />
            </div>
          </article>
        </section>

        {/* Chart + Recent Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card flex flex-col justify-between gap-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  Civic Complaint Trends
                </h2>
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                    {series.totalLabel}
                  </span>
                  <span className="text-label-md text-status-resolved tabular-nums">
                    {series.deltaLabel}
                  </span>
                </div>
                <span className="text-body-sm text-light-on-surface-variant">
                  Submitted tickets vs. verified field closures
                </span>
              </div>

              <div className="inline-flex items-center rounded border border-light-outline-variant/60 bg-light-surface p-1 gap-1 self-start">
                {[
                  { id: '7d', label: '7 days' },
                  { id: '30d', label: '30 days' },
                  { id: '90d', label: '90 days' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRange(opt.id)}
                    className={`px-3 py-1 rounded text-label-sm transition-colors ${
                      range === opt.id
                        ? 'bg-light-surface-container-lowest shadow-sm text-light-on-surface'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 640 210"
                className="w-full min-w-[460px] h-52 overflow-visible"
                role="img"
                aria-label="Complaint submissions and resolutions trend chart"
              >
                <defs>
                  <linearGradient id="civicAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#006A61" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#006A61" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const y = 20 + 160 * t;
                  const val = Math.round(chartMax * (1 - t));
                  return (
                    <g key={t}>
                      <line
                        x1="48"
                        y1={y}
                        x2="592"
                        y2={y}
                        stroke="#C4C5D5"
                        strokeOpacity="0.5"
                        strokeDasharray="3 3"
                      />
                      <text
                        x="38"
                        y={y + 4}
                        textAnchor="end"
                        className="fill-light-on-surface-variant font-mono"
                        fontSize="11"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}
                <path d={subChart.area} fill="url(#civicAreaGrad)" />
                <path
                  d={subChart.line}
                  fill="none"
                  stroke="#006A61"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d={resChart.line}
                  fill="none"
                  stroke="#00288E"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  strokeLinecap="round"
                />
                {subChart.pts.map((p, i) => (
                  <g key={series.labels[i]}>
                    <circle cx={p.x} cy={p.y} r="3.5" fill="#006A61" />
                    <text
                      x={p.x}
                      y="202"
                      textAnchor="middle"
                      className="fill-light-on-surface-variant"
                      fontSize="12"
                    >
                      {series.labels[i]}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-light-outline-variant/40">
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 bg-light-secondary inline-block" />
                <span className="text-body-sm text-light-on-surface-variant">
                  Submitted Complaints
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-0.5 bg-light-primary inline-block" />
                <span className="text-body-sm text-light-on-surface-variant">
                  Verified Resolutions
                </span>
              </div>
            </div>
          </div>

          <div
            id="users"
            className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-primary">Recent Activity</h2>
              <span className="text-label-sm text-light-secondary">Live Audit</span>
            </div>
            <ul className="divide-y divide-light-outline-variant/40 flex-1 max-h-80 overflow-y-auto">
              {activity.map((item) => (
                <li key={item.id} className="px-5 py-3.5 flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-headline text-label-sm shrink-0 ${item.colorClass}`}
                  >
                    {item.initials}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <p className="text-body-md text-light-on-surface truncate">{item.text}</p>
                    <span className="text-body-sm text-light-on-surface-variant">{item.time}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Bottom Row: Organizations + Category Volume */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <div
            id="orgs"
            className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden flex flex-col"
          >
            <div className="px-5 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-title-md text-light-primary">
                  Registered Organizations
                </h2>
                <span className="text-body-sm text-light-on-surface-variant">
                  Active municipal departments, universities, and industrial partners
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOrgModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-light-on-primary text-label-md hover:bg-light-primary-container"
              >
                <Plus className="w-4 h-4" />
                <span>Add Organization</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[540px]">
                <thead className="bg-light-surface border-b border-light-outline-variant/60">
                  <tr>
                    <th className="px-5 py-3 text-label-md text-light-on-surface-variant">
                      Organization
                    </th>
                    <th className="px-5 py-3 text-label-md text-light-on-surface-variant">
                      Sector
                    </th>
                    <th className="px-5 py-3 text-label-md text-light-on-surface-variant text-right">
                      Tickets
                    </th>
                    <th className="px-5 py-3 text-label-md text-light-on-surface-variant">
                      SLA Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/40">
                  {organizations.map((org) => {
                    const liveTickets =
                      org.baseTickets + complaints.filter((c) => c.orgId === org.id).length;
                    const badgeClass =
                      org.slaRate >= 92
                        ? 'bg-status-resolved-bg text-on-status-resolved-bg'
                        : org.slaRate >= 85
                        ? 'bg-status-progress-bg text-on-status-progress-bg'
                        : 'bg-status-pending-bg text-on-status-pending-bg';
                    const badgeLabel =
                      org.slaRate >= 92
                        ? `On Track (${org.slaRate}%)`
                        : org.slaRate >= 85
                        ? `Active (${org.slaRate}%)`
                        : `Needs Review (${org.slaRate}%)`;
                    return (
                      <tr key={org.id} className="hover:bg-light-surface-container-low/50">
                        <td className="px-5 py-3.5 text-body-md text-light-on-surface font-medium">
                          {org.name}
                        </td>
                        <td className="px-5 py-3.5 text-body-md text-light-on-surface-variant">
                          {org.sector}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-mono-md tabular-nums">
                          {liveTickets}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex px-2.5 py-0.5 rounded-full text-label-sm ${badgeClass}`}
                          >
                            {badgeLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div
            id="categories"
            className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden flex flex-col"
          >
            <div className="px-5 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-primary">Category Volume</h2>
              <span className="font-mono text-label-md text-light-on-surface-variant tabular-nums">
                {totalLive.toLocaleString()} total
              </span>
            </div>
            <div className="p-5 flex flex-col gap-5">
              <div className="w-full h-3 rounded-full bg-light-surface-container-low overflow-hidden flex">
                <div className="h-full w-1/3 bg-light-primary" />
                <div className="h-full w-1/4 bg-light-secondary" />
                <div className="h-full w-1/4 bg-status-pending" />
                <div className="h-full w-1/6 bg-status-review" />
              </div>
              <ul className="grid grid-cols-1 gap-3">
                {categoryTotals.map((cat) => (
                  <li key={cat.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${cat.dot}`} />
                      <span className="text-body-md text-light-on-surface">{cat.label}</span>
                    </div>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      {cat.count.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                to="/citizen/complaints"
                className="mt-auto text-center px-4 py-2 rounded border border-light-outline-variant text-label-md text-light-primary hover:bg-light-surface-container-low"
              >
                Inspect All Complaints
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Configure SLA Modal */}
      {slaOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-light-inverse-surface/50"
            onClick={() => setSlaOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-primary">
                Configure SLA Thresholds
              </h2>
              <button
                type="button"
                onClick={() => setSlaOpen(false)}
                className="p-1 rounded hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveSla} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">
                  Critical Safety SLA (hours)
                </span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={slaForm.criticalHours}
                  onChange={(e) => setSlaForm((p) => ({ ...p, criticalHours: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Urgent SLA (hours)</span>
                <input
                  type="number"
                  min={2}
                  max={72}
                  value={slaForm.urgentHours}
                  onChange={(e) => setSlaForm((p) => ({ ...p, urgentHours: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Standard SLA (hours)</span>
                <input
                  type="number"
                  min={12}
                  max={168}
                  value={slaForm.standardHours}
                  onChange={(e) => setSlaForm((p) => ({ ...p, standardHours: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 font-mono text-mono-md"
                />
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSlaOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md"
                >
                  Save SLA Config
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Organization Modal */}
      {orgModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-light-inverse-surface/50"
            onClick={() => setOrgModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-xl overflow-hidden">
            <div className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-primary">
                Onboard Partner Organization
              </h2>
              <button
                type="button"
                onClick={() => setOrgModalOpen(false)}
                className="p-1 rounded hover:bg-light-surface-container"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddOrg} className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Organization Name *</span>
                <input
                  type="text"
                  required
                  value={orgForm.name}
                  onChange={(e) => setOrgForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g., Horizon Civic Labs"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Sector</span>
                <select
                  value={orgForm.sector}
                  onChange={(e) => setOrgForm((p) => ({ ...p, sector: e.target.value }))}
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                >
                  <option>University Campus</option>
                  <option>Industrial Zone</option>
                  <option>Public Works</option>
                  <option>Sanitation &amp; Power</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Assigned Zone</span>
                <input
                  type="text"
                  value={orgForm.zone}
                  onChange={(e) => setOrgForm((p) => ({ ...p, zone: e.target.value }))}
                  placeholder="e.g., West Corridor Zone 6"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-label-md text-light-on-surface">Contact Email</span>
                <input
                  type="email"
                  value={orgForm.contactEmail}
                  onChange={(e) => setOrgForm((p) => ({ ...p, contactEmail: e.target.value }))}
                  placeholder="civic@organization.edu.in"
                  className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md"
                />
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOrgModalOpen(false)}
                  className="px-4 py-2 rounded border border-light-outline-variant text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-light-primary text-light-on-primary text-label-md"
                >
                  Add Organization
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Command Search Modal (Cmd+K) */}
      {cmdOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
          <div
            className="fixed inset-0 bg-light-inverse-surface/50"
            onClick={() => setCmdOpen(false)}
          />
          <div className="relative z-10 w-full max-w-xl bg-light-surface-container-lowest rounded-md border border-light-outline-variant shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-light-outline-variant/60">
              <Search className="w-4 h-4 text-light-on-surface-variant" />
              <input
                type="text"
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to complaint ID, title, or partner organization..."
                className="flex-1 bg-transparent text-body-md text-light-on-surface focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="text-label-sm text-light-on-surface-variant px-1.5 py-0.5 border border-light-outline-variant rounded"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-light-outline-variant/40">
              <div className="p-2">
                <div className="px-2 py-1 text-label-sm text-light-on-surface-variant uppercase">
                  Complaints
                </div>
                {cmdResults.matchedComplaints.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCmdOpen(false);
                      navigate(`/complaints/${c.id}`);
                    }}
                    className="w-full text-left px-3 py-2 rounded hover:bg-light-surface-container-low flex items-center justify-between gap-3"
                  >
                    <span className="truncate text-body-md text-light-on-surface">{c.title}</span>
                    <span className="font-mono text-label-sm text-light-primary shrink-0">
                      {c.id}
                    </span>
                  </button>
                ))}
              </div>
              <div className="p-2">
                <div className="px-2 py-1 text-label-sm text-light-on-surface-variant uppercase">
                  Organizations
                </div>
                {cmdResults.matchedOrgs.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setCmdOpen(false);
                      document.getElementById('orgs')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full text-left px-3 py-2 rounded hover:bg-light-surface-container-low flex items-center justify-between gap-3"
                  >
                    <span className="truncate text-body-md text-light-on-surface">{o.name}</span>
                    <span className="text-label-sm text-light-on-surface-variant shrink-0">
                      {o.sector}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
