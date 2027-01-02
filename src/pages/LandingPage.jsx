import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Camera,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  MousePointerClick,
  PlusCircle,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Star,
  StarHalf,
  Verified,
  Wrench,
} from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { DynamicIcon } from '../components/IconHelper';
import { PROBLEM_CATEGORIES } from '../data/seedData';
import { useCivic } from '../context/CivicContext';

const SERVICE_CARDS = [
  {
    slug: 'citizen-reporting',
    title: 'Citizen Reporting',
    description:
      'Submit geotagged infrastructure complaints with photo evidence in under a minute and receive an instant tracking ID.',
    icon: Camera,
  },
  {
    slug: 'organization-portals',
    title: 'Organization Portals',
    description:
      'Give municipal departments, university estates, and industrial parks a single portal to review tickets and dispatch teams.',
    icon: MousePointerClick,
  },
  {
    slug: 'live-tracking',
    title: 'Live Ticket Tracking',
    description:
      'Monitor every complaint milestone from initial review and field crew assignment to verified closure with timestamped logs.',
    icon: Settings,
  },
  {
    slug: 'admin-analytics',
    title: 'Admin & SLA Analytics',
    description:
      'Oversee zone-wide complaint volume, response SLAs, and partner performance from a centralized governance dashboard.',
    icon: BarChart3,
  },
];

function RatingStars({ half = false }) {
  return (
    <div className="flex items-center gap-0.5 text-status-pending" aria-hidden="true">
      <Star className="w-4 h-4 fill-status-pending" />
      <Star className="w-4 h-4 fill-status-pending" />
      <Star className="w-4 h-4 fill-status-pending" />
      <Star className="w-4 h-4 fill-status-pending" />
      {half ? (
        <StarHalf className="w-4 h-4 fill-status-pending" />
      ) : (
        <Star className="w-4 h-4 fill-status-pending" />
      )}
    </div>
  );
}

export function LandingPage() {
  const { complaints, organizations, submitInquiry, showToast } = useCivic();
  const navigate = useNavigate();
  const carouselRef = useRef(null);

  const [lookupId, setLookupId] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  const resolvedCount = complaints.filter((c) => c.status === 'Resolved').length;
  const totalLiveReported = 4811 + complaints.length;
  const liveResolutionRate = (
    ((4398 + resolvedCount) / Math.max(totalLiveReported, 1)) *
    100
  ).toFixed(1);

  const handleLookup = (e) => {
    e.preventDefault();
    const cleaned = lookupId.trim().toUpperCase();
    if (!cleaned) {
      navigate('/citizen/complaints');
      return;
    }
    const found = complaints.find(
      (c) => c.id.toUpperCase() === cleaned || String(c.sequence) === cleaned
    );
    if (found) {
      navigate(`/complaints/${found.id}`);
    } else {
      showToast(`No exact match for "${cleaned}". Showing all complaints.`, 'info');
      navigate(`/citizen/complaints?q=${encodeURIComponent(lookupId.trim())}`);
    }
  };

  const scrollCategories = (dir) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  const handleInquirySubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      showToast('Please fill in your name, email, and message.', 'error');
      return;
    }
    submitInquiry(contactForm);
    setContactForm({ name: '', email: '', message: '' });
  };

  return (
    <PublicLayout>
      {/* Modern Split Hero + Quick Ticket Lookup */}
      <section
        id="home"
        className="relative overflow-hidden bg-light-surface-container-lowest border-b border-light-outline-variant/60"
      >
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <img src="/images/hero_bg.png" alt="" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-r from-light-surface-container-lowest/95 via-light-surface-container-lowest/85 to-light-surface-container-lowest/75" />
        </div>

        <div className="relative z-10 max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <span className="font-body text-label-sm text-light-secondary uppercase tracking-wider">
                Municipal &amp; Campus Grievance Redressal
              </span>
              <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-light-on-surface text-balance">
                Report Community Problems. Create Better Communities.
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                A centralized civic platform connecting citizens, universities, and municipal industries to report infrastructure issues, dispatch field teams, and verify every resolution transparently.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/citizen/report"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors duration-state-change shadow-sm"
              >
                <PlusCircle className="w-5 h-5" aria-hidden="true" />
                <span>Report a Problem</span>
              </Link>
              <button
                type="button"
                onClick={() =>
                  document.querySelector('#services')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest text-light-primary text-label-lg border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
              >
                <span>Explore Categories</span>
              </button>
            </div>

            {/* Quick Complaint Tracking Card */}
            <div
              id="track"
              className="bg-light-surface border border-light-outline-variant/60 rounded-md p-4 flex flex-col gap-2.5 shadow-card"
            >
              <span className="font-body text-label-md text-light-primary">
                Quick Ticket Status Lookup
              </span>
              <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search
                    className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={lookupId}
                    onChange={(e) => setLookupId(e.target.value)}
                    placeholder="Enter Tracking Code (e.g., CMP-2027-0142)"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-3.5 py-2.5 font-mono text-mono-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded bg-light-secondary text-light-on-secondary text-label-lg hover:bg-light-primary transition-colors duration-state-change shrink-0"
                >
                  Track Status
                </button>
              </form>
            </div>
          </div>

          {/* Right Visual + Live Performance Summary */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="rounded-lg overflow-hidden border border-light-outline-variant/60 shadow-md bg-light-surface-container-low">
              <img
                src="/images/hero_gov_portal.jpg"
                alt="3D isometric illustration of a government smart-city civic hall connected to municipal infrastructure resolution"
                className="w-full h-80 lg:h-[360px] object-cover"
              />
            </div>
            <div className="bg-light-surface-container-low border border-light-outline-variant/60 rounded-md p-4 grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Resolution Rate
                </span>
                <span className="font-headline text-title-lg text-light-secondary tabular-nums">
                  {liveResolutionRate}%
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Avg. Dispatch
                </span>
                <span className="font-headline text-title-lg text-light-primary tabular-nums">
                  18 hrs
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Active Partners
                </span>
                <span className="font-headline text-title-lg text-light-on-surface tabular-nums">
                  {32 + organizations.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Civic Transparency Metrics Strip */}
      <section className="py-16 lg:py-20 bg-light-surface">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col items-center gap-10">
          <h2 className="font-headline text-headline-lg text-light-on-surface text-center text-balance">
            More than {totalLiveReported.toLocaleString()}+ civic problems reported &amp; counting
          </h2>

          <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md px-6 py-8 shadow-card grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-center">
            <div className="flex flex-col items-center text-center gap-2">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-6 h-6 text-light-primary" aria-hidden="true" />
                <span className="font-headline text-title-md text-light-on-surface">
                  Issues Reported
                </span>
              </div>
              <RatingStars />
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {totalLiveReported.toLocaleString()}+
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Across 18 municipal zones
              </span>
            </div>

            <div className="flex flex-col items-center text-center gap-2">
              <div className="flex items-center gap-2">
                <Verified className="w-6 h-6 text-light-secondary" aria-hidden="true" />
                <span className="font-headline text-title-md text-light-on-surface">
                  Verified Closures
                </span>
              </div>
              <RatingStars half />
              <span className="font-headline text-headline-md text-light-secondary tabular-nums">
                {liveResolutionRate}%
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {(4398 + resolvedCount).toLocaleString()} resolved with proof
              </span>
            </div>

            <div className="flex flex-col items-center text-center gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-6 h-6 text-light-primary" aria-hidden="true" />
                <span className="font-headline text-title-md text-light-on-surface">
                  Partner Teams
                </span>
              </div>
              <RatingStars />
              <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                {32 + organizations.length}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Universities &amp; industries
              </span>
            </div>

            <div className="flex flex-col items-center text-center gap-2">
              <div className="flex items-center gap-2">
                <Clock className="w-6 h-6 text-light-secondary" aria-hidden="true" />
                <span className="font-headline text-title-md text-light-on-surface">
                  Avg. Response
                </span>
              </div>
              <RatingStars half />
              <span className="font-headline text-headline-md text-light-secondary tabular-nums">
                18 hrs
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Submission to team dispatch
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Civic Services (4-Column Dotted Divider Layout) + Problem Categories */}
      <section
        id="services"
        className="py-16 bg-light-surface-container-lowest border-y border-light-outline-variant/40"
      >
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col gap-16">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-body text-label-sm text-light-secondary uppercase tracking-wider">
              Civic Services
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Platform Services for Citizens &amp; Organizations
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              End-to-end digital tools built to report local issues, coordinate maintenance teams, and audit every resolution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-dotted divide-light-outline-variant">
            {SERVICE_CARDS.map((svc, idx) => {
              const Icon = svc.icon;
              const pad =
                idx === 0
                  ? 'pb-8 lg:pb-0 lg:pr-8'
                  : idx === SERVICE_CARDS.length - 1
                  ? 'pt-8 lg:pt-0 lg:pl-8'
                  : 'py-8 sm:pt-0 lg:py-0 lg:px-8';
              return (
                <article key={svc.slug} className={`${pad} flex flex-col justify-between gap-6`}>
                  <div className="flex flex-col gap-4">
                    <Icon className="w-8 h-8 text-light-primary" aria-hidden="true" />
                    <h3 className="font-headline text-title-lg text-light-on-surface">
                      {svc.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {svc.description}
                    </p>
                  </div>
                  <div>
                    <Link
                      to={`/services/${svc.slug}`}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-on-surface text-light-surface-container-lowest text-label-md hover:bg-light-primary transition-colors duration-state-change"
                    >
                      <span>Explore</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Problem Categories Carousel */}
          <div className="pt-8 border-t border-light-outline-variant/40 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-1 max-w-2xl">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                Problem Categories We Track
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-balance">
                Swipe left or right to explore all 10 civic problem categories and file a geotagged report directly.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollCategories(-1)}
                  aria-label="Previous categories"
                  className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary hover:text-light-primary flex items-center justify-center transition-colors duration-state-change"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCategories(1)}
                  aria-label="Next categories"
                  className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary hover:text-light-primary flex items-center justify-center transition-colors duration-state-change"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <Link
                to="/citizen/report"
                className="inline-flex items-center gap-1.5 text-label-lg text-light-primary hover:underline shrink-0"
              >
                <span>File a Complaint</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 scrollbar-thin"
          >
            {PROBLEM_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/citizen/report?category=${cat.id}`}
                className="w-72 sm:w-80 shrink-0 snap-start bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card hover:border-light-primary transition-colors duration-state-change flex flex-col gap-3"
              >
                <div
                  className={`w-10 h-10 rounded bg-light-surface-container-low flex items-center justify-center ${
                    cat.accent === 'secondary' ? 'text-light-secondary' : 'text-light-primary'
                  }`}
                >
                  <DynamicIcon name={cat.icon} className="w-5 h-5" />
                </div>
                <h4 className="font-headline text-title-lg text-light-on-surface">{cat.name}</h4>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {cat.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About CivicConnect & How It Works */}
      <section id="about" className="py-16 lg:py-20 bg-light-surface">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col gap-10">
          <div className="flex flex-col gap-3 max-w-3xl">
            <span className="font-body text-label-sm text-light-secondary uppercase tracking-wider">
              About CivicConnect
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Transparent Governance &amp; How It Works
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              CivicConnect bridges citizens, university estates, and municipal maintenance departments on one accountable platform—ensuring every reported road, water, sanitation, or lighting issue is tracked from submission to verified closure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-4">
              <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <Camera className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Submit Issue with Photo &amp; Location
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Log a problem in under 60 seconds and receive a unique tracking ID.
                </p>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-4">
              <div className="w-10 h-10 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center shrink-0">
                <Wrench className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Organization Review &amp; Dispatch
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Partner universities and industries assign field teams and post live remarks.
                </p>
              </div>
            </article>

            <article className="bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 shadow-card h-full flex flex-col gap-4">
              <div className="w-10 h-10 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Transparent Resolution Audit
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Every status change is timestamped in your complaint timeline.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Contact & Partner Onboarding */}
      <section
        id="contact"
        className="py-16 lg:py-20 bg-light-surface-container-lowest border-t border-light-outline-variant/40"
      >
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col gap-10">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-body text-label-sm text-light-secondary uppercase tracking-wider">
              Contact &amp; Civic Support
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Get in Touch or Partner With Us
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Reach our civic helpdesk for ticket assistance or onboard your municipal department, university estate, or industrial park.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 bg-light-surface border border-light-outline-variant/60 rounded-md p-6 sm:p-8 shadow-card flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    Partner With CivicConnect
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                    Municipal departments, university estates, and industrial parks can onboard maintenance teams to manage incoming civic tickets.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
                  <div className="bg-light-surface-container-low rounded-md p-5 flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-light-primary">
                      Helpdesk Email
                    </span>
                    <span className="font-body text-body-md text-light-on-surface font-semibold">
                      support@civicconnect.gov.in
                    </span>
                  </div>
                  <div className="bg-light-surface-container-low rounded-md p-5 flex flex-col gap-1.5">
                    <span className="font-body text-label-md text-light-primary">
                      Civic Helpline
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      +91 1800-260-4300
                    </span>
                  </div>
                </div>
              </div>

              <Link
                to="/register?role=organization"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-light-secondary text-light-on-secondary text-label-lg hover:bg-light-primary transition-colors duration-state-change shadow-sm"
              >
                <span>Register Your Organization</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md p-6 sm:p-8 shadow-card flex flex-col gap-5">
              <div className="flex flex-col gap-1">
                <h3 className="font-headline text-title-lg text-light-on-surface">
                  Send a Civic Inquiry
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Mon–Sat, 08:00 AM – 08:00 PM IST
                </p>
              </div>

              <form onSubmit={handleInquirySubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-name" className="text-label-md text-light-on-surface">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Enter your name"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-email" className="text-label-md text-light-on-surface">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                    placeholder="you@organization.org"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="contact-message" className="text-label-md text-light-on-surface">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    value={contactForm.message}
                    onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                    placeholder="How can our civic team help?"
                    className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary text-label-lg hover:bg-light-primary-container transition-colors duration-state-change shadow-sm"
                >
                  <span>Send Inquiry</span>
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
