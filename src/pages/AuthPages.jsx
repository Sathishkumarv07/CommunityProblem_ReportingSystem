import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Building2, ShieldCheck, User } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useCivic } from '../context/CivicContext';

export function LoginPage() {
  const { loginUser, showToast } = useCivic();
  const navigate = useNavigate();
  const [role, setRole] = useState('citizen');
  const [email, setEmail] = useState('ananya.sharma@civicconnect.in');
  const [password, setPassword] = useState('••••••••');

  const routeByRole = (r) => {
    if (r === 'organization') return navigate('/org/dashboard');
    if (r === 'admin') return navigate('/admin/dashboard');
    return navigate('/citizen/dashboard');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      showToast('Please enter your email address.', 'error');
      return;
    }
    loginUser({ email, role });
    routeByRole(role);
  };

  const quickDemo = (demoRole, demoEmail) => {
    loginUser({ email: demoEmail, role: demoRole });
    routeByRole(demoRole);
  };

  return (
    <PublicLayout>
      <section className="py-12 sm:py-16 px-4 sm:px-6 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
          <div className="px-6 py-5 bg-light-surface-container-low border-b border-light-outline-variant/60">
            <h1 className="font-headline text-headline-md text-light-primary">
              Sign In to CivicConnect
            </h1>
            <p className="text-body-sm text-light-on-surface-variant">
              Access your Citizen, Organization, or System Admin portal.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-role" className="text-label-md text-light-on-surface">
                Portal Role
              </label>
              <select
                id="login-role"
                value={role}
                onChange={(e) => {
                  const next = e.target.value;
                  setRole(next);
                  setEmail(
                    next === 'admin'
                      ? 'admin@civicconnect.gov.in'
                      : next === 'organization'
                      ? 'estates@metrotech.edu.in'
                      : 'ananya.sharma@civicconnect.in'
                  );
                }}
                className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              >
                <option value="citizen">Citizen</option>
                <option value="organization">University / Industry Organization</option>
                <option value="admin">Municipal System Admin</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="text-label-md text-light-on-surface">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-pass" className="text-label-md text-light-on-surface">
                Password
              </label>
              <input
                id="login-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              />
            </div>
            <button
              type="submit"
              className="mt-1 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors shadow-sm"
            >
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-center text-body-sm text-light-on-surface-variant">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-light-primary font-semibold hover:underline">
                Register now
              </Link>
            </p>
          </form>
        </div>

        {/* One-Click Demo Access */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-label-sm text-light-secondary uppercase tracking-wider">
              Instant Demo Access
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Explore Each Role Portal in One Click
            </h2>
            <p className="text-body-sm text-light-on-surface-variant">
              Changes made in one portal (like submitting a complaint or updating a status) persist and reflect live across all others.
            </p>
          </div>

          <button
            type="button"
            onClick={() => quickDemo('citizen', 'ananya.sharma@civicconnect.in')}
            className="text-left bg-light-surface-container-lowest border border-light-outline-variant/60 hover:border-light-primary rounded-md p-5 shadow-card flex items-start gap-4 transition-colors"
          >
            <div className="w-10 h-10 rounded bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="font-headline text-title-md text-light-on-surface">
                Citizen Portal — Ananya Sharma
              </div>
              <p className="text-body-sm text-light-on-surface-variant">
                File geotagged complaints, upload evidence photos, and track live ticket progress.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => quickDemo('organization', 'estates@metrotech.edu.in')}
            className="text-left bg-light-surface-container-lowest border border-light-outline-variant/60 hover:border-light-secondary rounded-md p-5 shadow-card flex items-start gap-4 transition-colors"
          >
            <div className="w-10 h-10 rounded bg-status-progress-bg text-on-status-progress-bg flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="font-headline text-title-md text-light-on-surface">
                Organization Hub — Metro Tech University
              </div>
              <p className="text-body-sm text-light-on-surface-variant">
                Review assigned complaints, dispatch maintenance units, and post field remarks.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => quickDemo('admin', 'admin@civicconnect.gov.in')}
            className="text-left bg-light-surface-container-lowest border border-light-outline-variant/60 hover:border-light-primary rounded-md p-5 shadow-card flex items-start gap-4 transition-colors"
          >
            <div className="w-10 h-10 rounded bg-status-review-bg text-on-status-review-bg flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="font-headline text-title-md text-light-on-surface">
                Admin Control Center — Municipal HQ
              </div>
              <p className="text-body-sm text-light-on-surface-variant">
                Monitor analytics, configure SLA targets, onboard organizations, and export CSV reports.
              </p>
            </div>
          </button>
        </div>
      </section>
    </PublicLayout>
  );
}

export function RegisterPage() {
  const [params] = useSearchParams();
  const initialRole = params.get('role') === 'organization' ? 'organization' : 'citizen';
  const { registerUser, showToast } = useCivic();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    role: initialRole,
    name: '',
    organizationName: '',
    email: '',
    phone: '',
    zone: 'Pune — Shivajinagar Zone 4',
    password: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email.trim() || (!form.name.trim() && !form.organizationName.trim())) {
      showToast('Please complete all required registration fields.', 'error');
      return;
    }
    registerUser(form);
    navigate(form.role === 'organization' ? '/org/dashboard' : '/citizen/dashboard');
  };

  return (
    <PublicLayout>
      <section className="py-12 sm:py-16 px-4 sm:px-6 max-w-2xl mx-auto">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-card overflow-hidden">
          <div className="px-6 py-5 bg-light-surface-container-low border-b border-light-outline-variant/60">
            <h1 className="font-headline text-headline-md text-light-primary">
              Create CivicConnect Account
            </h1>
            <p className="text-body-sm text-light-on-surface-variant">
              Register as a Citizen to report issues or onboard your University / Industry team.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'citizen', label: 'Citizen Account', icon: User },
                { key: 'organization', label: 'Organization Partner', icon: Building2 },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = form.role === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, role: opt.key }))}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded border text-label-md transition-colors ${
                      active
                        ? 'bg-light-surface-container-low border-light-primary text-light-primary'
                        : 'bg-light-surface border-light-outline-variant text-light-on-surface-variant'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {form.role === 'organization' ? (
              <div className="flex flex-col gap-1.5">
                <label className="text-label-md text-light-on-surface">Organization Name</label>
                <input
                  type="text"
                  required
                  value={form.organizationName}
                  onChange={(e) => setForm((p) => ({ ...p, organizationName: e.target.value }))}
                  placeholder="e.g., Green Valley Institute of Technology"
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <label className="text-label-md text-light-on-surface">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Enter your full name"
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-label-md text-light-on-surface">Email Address</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="name@example.in"
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-label-md text-light-on-surface">Phone Number</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  placeholder="+91 98000 00000"
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-mono text-mono-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-label-md text-light-on-surface">City / Municipal Zone</label>
                <input
                  type="text"
                  value={form.zone}
                  onChange={(e) => setForm((p) => ({ ...p, zone: e.target.value }))}
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-label-md text-light-on-surface">Password</label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Create a password"
                  className="w-full rounded border border-light-outline-variant bg-light-surface px-3.5 py-2.5 text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors shadow-sm"
            >
              <span>
                {form.role === 'organization' ? 'Register Organization' : 'Create Citizen Account'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-center text-body-sm text-light-on-surface-variant">
              Already registered?{' '}
              <Link to="/login" className="text-light-primary font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </form>
        </div>
      </section>
    </PublicLayout>
  );
}
