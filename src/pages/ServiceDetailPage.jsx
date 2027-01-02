import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, PlusCircle } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { DynamicIcon } from '../components/IconHelper';
import { SERVICES_CONTENT } from '../data/seedData';

export function ServiceDetailPage() {
  const { slug } = useParams();
  const service = SERVICES_CONTENT[slug] || SERVICES_CONTENT['citizen-reporting'];

  return (
    <PublicLayout>
      {/* Service Hero */}
      <section className="bg-light-surface-container-lowest border-b border-light-outline-variant/60">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 py-16 flex flex-col gap-8">
          <div className="flex items-center gap-2 text-label-md text-light-on-surface-variant flex-wrap">
            <Link to="/" className="hover:text-light-primary">
              Home
            </Link>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
            <Link to="/#services" className="hover:text-light-primary">
              Services
            </Link>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
            <span className="text-light-primary">{service.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <span className="font-body text-label-sm text-light-secondary uppercase tracking-wider">
                Civic Service {service.number}
              </span>
              <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
                {service.title}
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                {service.summary}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={service.primaryCta.to}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors duration-state-change shadow-sm"
                >
                  <PlusCircle className="w-5 h-5" aria-hidden="true" />
                  <span>{service.primaryCta.label}</span>
                </Link>
                <Link
                  to={service.secondaryCta.to}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-primary text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  <span>{service.secondaryCta.label}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 bg-light-surface border border-light-outline-variant/60 rounded-md p-6 flex flex-col gap-4 shadow-card">
              <div className="flex items-center justify-between border-b border-light-outline-variant/40 pb-3">
                <span className="font-headline text-title-md text-light-on-surface">
                  Service Highlights
                </span>
                <span className="px-2.5 py-1 rounded-full bg-status-resolved-bg text-on-status-resolved-bg text-label-sm">
                  {service.badge}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-light-surface-container-low rounded-md p-4 flex flex-col gap-1">
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {service.metricA.label}
                  </span>
                  <span className="font-headline text-headline-md text-light-primary tabular-nums">
                    {service.metricA.value}
                  </span>
                </div>
                <div className="bg-light-surface-container-low rounded-md p-4 flex flex-col gap-1">
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {service.metricB.label}
                  </span>
                  <span className="font-headline text-headline-md text-light-secondary">
                    {service.metricB.value}
                  </span>
                </div>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">{service.note}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Capabilities */}
      <section className="py-16 bg-light-surface">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col gap-10">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-body text-label-sm text-light-secondary uppercase tracking-wider">
              Core Capabilities
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              {service.sectionTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {service.capabilities.map((cap, idx) => (
              <article
                key={cap.title}
                className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-3"
              >
                <div
                  className={`w-10 h-10 rounded bg-light-surface-container-low flex items-center justify-center ${
                    idx % 2 === 1 ? 'text-light-secondary' : 'text-light-primary'
                  }`}
                >
                  <DynamicIcon name={cap.icon} className="w-5 h-5" />
                </div>
                <h3 className="font-headline text-title-md text-light-on-surface">{cap.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {cap.description}
                </p>
              </article>
            ))}
          </div>

          {/* Service switcher */}
          <div className="pt-8 border-t border-light-outline-variant/40 flex flex-wrap gap-3">
            {Object.values(SERVICES_CONTENT).map((item) => (
              <Link
                key={item.slug}
                to={`/services/${item.slug}`}
                className={`px-4 py-2 rounded border text-label-md transition-colors duration-state-change ${
                  item.slug === service.slug
                    ? 'bg-light-primary text-light-on-primary border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                {item.number}. {item.title}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
