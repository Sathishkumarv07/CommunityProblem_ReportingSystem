import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export function PublicLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      window.setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navClass = (active) =>
    `font-body text-label-lg transition-colors duration-state-change ${
      active ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-primary'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Official Civic Utility Strip */}
      <div className="bg-light-inverse-surface text-light-inverse-on-surface border-b border-light-outline-variant/20 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <span className="font-body text-label-sm text-light-inverse-on-surface/90">
            SIH26043 • Smart-City Governance &amp; Public Grievance Redressal Portal
          </span>
          <div className="flex items-center gap-4 sm:gap-6">
            <span className="font-mono text-label-sm text-light-inverse-on-surface/90 tabular-nums">
              Helpline: +91 1800-260-4300
            </span>
            <span className="hidden sm:inline font-body text-label-sm text-light-inverse-on-surface/90">
              support@civicconnect.gov.in
            </span>
          </div>
        </div>
      </div>

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest/95 backdrop-blur border-b border-light-outline-variant/60 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img
              src="/images/civic_logo.png"
              alt="CivicConnect logo"
              className="w-9 h-9 rounded object-cover shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-headline text-title-md text-light-on-surface leading-none font-semibold">
                CivicConnect
              </span>
              <span className="font-body text-label-sm text-light-secondary">
                Community Reporting
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
            <button
              type="button"
              onClick={() => handleSectionLink('#home')}
              className={navClass(location.pathname === '/')}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#services')}
              className={navClass(location.pathname.startsWith('/services'))}
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#about')}
              className={navClass(false)}
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#contact')}
              className={navClass(false)}
            >
              Contact
            </button>
            <Link to="/citizen/complaints" className={navClass(location.pathname === '/citizen/complaints')}>
              Track Ticket
            </Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded border border-light-outline-variant text-light-primary text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors duration-state-change shadow-sm"
            >
              Register
            </Link>
          </div>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-light-outline-variant/60 bg-light-surface-container-lowest px-4 py-4 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleSectionLink('#home')}
              className="text-left py-2 text-label-lg text-light-on-surface"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#services')}
              className="text-left py-2 text-label-lg text-light-on-surface"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#about')}
              className="text-left py-2 text-label-lg text-light-on-surface"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#contact')}
              className="text-left py-2 text-label-lg text-light-on-surface"
            >
              Contact
            </button>
            <Link
              to="/citizen/complaints"
              onClick={() => setMobileOpen(false)}
              className="py-2 text-label-lg text-light-on-surface"
            >
              Track Ticket
            </Link>
            <div className="flex gap-3 pt-2 border-t border-light-outline-variant/40">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2 rounded border border-light-outline-variant text-light-primary text-label-lg"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-4 py-2 rounded bg-light-primary text-light-on-primary text-label-lg"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Inverse Dark Footer */}
      <footer className="bg-light-inverse-surface text-light-inverse-on-surface pt-16 pb-10 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col gap-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="flex flex-col gap-4">
              <Link to="/" className="flex items-center gap-3">
                <img
                  src="/images/civic_logo.png"
                  alt="CivicConnect logo"
                  className="w-9 h-9 rounded object-cover shrink-0"
                />
                <span className="font-headline text-title-lg text-light-inverse-on-surface">
                  CivicConnect
                </span>
              </Link>
              <p className="font-body text-body-md text-light-inverse-on-surface/80 max-w-prose">
                Centralized community problem reporting connecting citizens, universities, and municipal industries for faster, transparent local resolution.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-headline text-title-md text-light-inverse-on-surface">Platform</h3>
              <nav aria-label="Footer Platform Links" className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSectionLink('#home')}
                  className="text-left font-body text-body-md text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionLink('#about')}
                  className="text-left font-body text-body-md text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface"
                >
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => handleSectionLink('#services')}
                  className="text-left font-body text-body-md text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface"
                >
                  Problem Categories
                </button>
                <Link
                  to="/brand"
                  className="font-body text-body-md text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface"
                >
                  Logo &amp; Brand Identity
                </Link>
              </nav>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-headline text-title-md text-light-inverse-on-surface">Portals</h3>
              <nav aria-label="Footer Portal Links" className="flex flex-col gap-2.5">
                <Link
                  to="/citizen/dashboard"
                  className="font-body text-body-md text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface"
                >
                  Citizen Dashboard
                </Link>
                <Link
                  to="/citizen/report"
                  className="font-body text-body-md text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface"
                >
                  Report a Problem
                </Link>
                <Link
                  to="/org/dashboard"
                  className="font-body text-body-md text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface"
                >
                  Organization Hub
                </Link>
                <Link
                  to="/admin/dashboard"
                  className="font-body text-body-md text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface"
                >
                  Admin Control Center
                </Link>
              </nav>
            </div>

            <div className="flex flex-col gap-3">
              <h3 className="font-headline text-title-md text-light-inverse-on-surface">Civic Support</h3>
              <div className="flex flex-col gap-2.5">
                <p className="font-body text-body-md text-light-inverse-on-surface/80">
                  support@civicconnect.gov.in
                </p>
                <p className="font-mono text-mono-md text-light-inverse-on-surface/80 tabular-nums">
                  +91 1800-260-4300
                </p>
                <p className="font-body text-body-sm text-light-inverse-on-surface/70">
                  Mon–Sat, 08:00 AM – 08:00 PM IST
                </p>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-light-inverse-on-surface/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="font-body text-body-sm text-light-inverse-on-surface/80">
              SIH26043 • CivicConnect — Community Problem Reporting System
            </p>
            <p className="font-body text-body-sm text-light-inverse-on-surface/80">
              Smart-City Governance &amp; Public Transparency Platform
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
