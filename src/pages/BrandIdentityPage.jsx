import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Copy } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useCivic } from '../context/CivicContext';

const PALETTE = [
  {
    name: 'Civic Navy (Primary)',
    desc: 'Primary actions, links, and active governance states',
    hex: '#00288E',
    swatchClass: 'bg-light-primary',
  },
  {
    name: 'Municipal Teal (Secondary)',
    desc: 'Network nodes, verified status, and field dispatch accents',
    hex: '#006A61',
    swatchClass: 'bg-light-secondary',
  },
  {
    name: 'Portal Slate (Inverse)',
    desc: 'Official utility strips, emblem backdrop, and footers',
    hex: '#213145',
    swatchClass: 'bg-light-inverse-surface',
  },
  {
    name: 'Civic Ice (Surface Low)',
    desc: 'Card containers, stat strips, and subtle section fills',
    hex: '#EFF4FF',
    swatchClass: 'bg-light-surface-container-low border border-light-outline-variant',
  },
];

export function BrandIdentityPage() {
  const { showToast } = useCivic();

  const copyHex = (hex) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    showToast(`Copied ${hex} to clipboard`, 'info');
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="bg-light-surface-container-lowest border-b border-light-outline-variant/60">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 py-16 flex flex-col gap-8">
          <div className="flex items-center gap-2 text-label-md text-light-on-surface-variant">
            <Link to="/" className="hover:text-light-primary">
              Home
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-light-primary">Logo &amp; Brand Identity</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <span className="font-body text-label-sm text-light-secondary uppercase tracking-wider">
                Official Civic Emblem
              </span>
              <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
                CivicConnect Logo &amp; Brand Identity
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose">
                Our emblem pairs a geotagged location pin with connected civic nodes inside a deep navy crest—representing citizens, municipal departments, and field teams working together on one transparent platform.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors shadow-sm"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Portal</span>
                </Link>
                <a
                  href="#lockups"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest text-light-primary text-label-lg border border-light-outline-variant hover:bg-light-surface-container-low transition-colors"
                >
                  View Lockups
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-light-surface-container-low border border-light-outline-variant/60 rounded-lg p-8 flex flex-col items-center gap-6 shadow-card">
                <div className="w-40 h-40 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 flex items-center justify-center p-6 shadow-sm">
                  <img
                    src="/images/civic_logo.png"
                    alt="Official CivicConnect Emblem"
                    className="w-28 h-28 rounded object-contain"
                  />
                </div>
                <div className="w-full grid grid-cols-3 gap-4 pt-4 border-t border-light-outline-variant/60 text-center">
                  <div>
                    <div className="text-label-sm text-light-on-surface-variant">Clear Space</div>
                    <div className="font-mono text-mono-md text-light-primary tabular-nums">
                      0.5x Height
                    </div>
                  </div>
                  <div>
                    <div className="text-label-sm text-light-on-surface-variant">Min Size</div>
                    <div className="font-mono text-mono-md text-light-primary tabular-nums">
                      24 x 24 px
                    </div>
                  </div>
                  <div>
                    <div className="text-label-sm text-light-on-surface-variant">Corner Radius</div>
                    <div className="font-mono text-mono-md text-light-primary tabular-nums">
                      8 px
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lockups */}
      <section id="lockups" className="py-14 bg-light-surface">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-label-sm text-light-secondary uppercase tracking-wider">
              Signature Lockups
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Approved Logo &amp; Wordmark Pairings
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 flex flex-col gap-5 shadow-card">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded p-6 flex items-center justify-center">
                <div className="flex items-center gap-3">
                  <img src="/images/civic_logo.png" alt="" className="w-12 h-12 rounded" />
                  <div className="flex flex-col">
                    <span className="font-headline text-title-lg text-light-on-surface leading-none">
                      CivicConnect
                    </span>
                    <span className="text-label-sm text-light-secondary">Community Reporting</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Primary Light Lockup
                </h3>
                <p className="text-body-md text-light-on-surface-variant">
                  Default signature for top navigation headers, citizen forms, and printable receipts.
                </p>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 flex flex-col gap-5 shadow-card">
              <div className="bg-light-surface-container-low border border-light-outline-variant/60 rounded p-6 flex items-center justify-center">
                <div className="flex items-center gap-3">
                  <img src="/images/civic_logo.png" alt="" className="w-12 h-12 rounded" />
                  <div className="flex flex-col">
                    <span className="font-headline text-title-lg text-light-primary leading-none">
                      CivicConnect
                    </span>
                    <span className="text-label-sm text-light-secondary">Municipal Portal</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Tinted Surface Lockup
                </h3>
                <p className="text-body-md text-light-on-surface-variant">
                  Used inside service overview cards, sidebars, and partner onboarding panels.
                </p>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 flex flex-col gap-5 shadow-card">
              <div className="bg-light-inverse-surface rounded p-6 flex items-center justify-center">
                <div className="flex items-center gap-3">
                  <img src="/images/civic_logo.png" alt="" className="w-12 h-12 rounded" />
                  <div className="flex flex-col">
                    <span className="font-headline text-title-lg text-light-inverse-on-surface leading-none">
                      CivicConnect
                    </span>
                    <span className="text-label-sm text-light-inverse-on-surface/80">
                      Community Reporting
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Inverse Footer Lockup
                </h3>
                <p className="text-body-md text-light-on-surface-variant">
                  High-contrast wordmark paired with the rounded emblem on dark navy footers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Palette & Typography */}
      <section className="py-14 bg-light-surface-container-lowest border-y border-light-outline-variant/60">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-label-sm text-light-secondary uppercase tracking-wider">
                Color System
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Core Civic Palette
              </h2>
            </div>

            <div className="flex flex-col gap-3">
              {PALETTE.map((c) => (
                <div
                  key={c.hex}
                  className="flex items-center justify-between gap-4 p-3.5 rounded-md border border-light-outline-variant/60 bg-light-surface"
                >
                  <div className="flex items-center gap-3.5">
                    <span className={`w-10 h-10 rounded shrink-0 ${c.swatchClass}`} />
                    <div>
                      <div className="font-headline text-title-md text-light-on-surface">
                        {c.name}
                      </div>
                      <div className="text-body-sm text-light-on-surface-variant">{c.desc}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyHex(c.hex)}
                    className="inline-flex items-center gap-1.5 font-mono text-mono-md text-light-on-surface-variant hover:text-light-primary tabular-nums"
                  >
                    <span>{c.hex}</span>
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-label-sm text-light-secondary uppercase tracking-wider">
                Typography
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Institutional Type Scale
              </h2>
            </div>
            <div className="border border-light-outline-variant/60 rounded-md divide-y divide-light-outline-variant/40 bg-light-surface">
              <div className="p-4">
                <div className="text-label-sm text-light-on-surface-variant mb-1">
                  Display / Headlines — Red Hat Text
                </div>
                <div className="font-headline text-headline-lg text-light-on-surface">
                  Transparent Civic Resolution
                </div>
              </div>
              <div className="p-4">
                <div className="text-label-sm text-light-on-surface-variant mb-1">
                  Body &amp; Forms — Radio Canada Big
                </div>
                <div className="font-body text-body-lg text-light-on-surface">
                  Clear, accessible legibility for citizens, field engineers, and municipal staff.
                </div>
              </div>
              <div className="p-4">
                <div className="text-label-sm text-light-on-surface-variant mb-1">
                  Tracking IDs &amp; Metrics — Fira Code
                </div>
                <div className="font-mono text-mono-md text-light-primary tabular-nums">
                  CMP-2027-0142 • 01 Jan 2027 • 91.4% SLA
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
