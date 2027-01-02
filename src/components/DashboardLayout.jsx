import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  Settings,
  Tags,
  User,
  Users,
  X,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';

const ROLE_NAV = {
  citizen: {
    portalLabel: 'Citizen Portal',
    items: [
      { label: 'Dashboard', to: '/citizen/dashboard', icon: LayoutDashboard },
      { label: 'Report a Problem', to: '/citizen/report', icon: PlusCircle },
      { label: 'My Complaints', to: '/citizen/complaints', icon: ListTodo },
      { label: 'Profile & Settings', to: '/profile', icon: User },
    ],
  },
  organization: {
    portalLabel: 'Organization Hub',
    items: [
      { label: 'Overview Queue', to: '/org/dashboard', icon: LayoutDashboard },
      { label: 'Pending Review', to: '/org/dashboard?status=Pending', icon: Clock },
      { label: 'Completed Cases', to: '/org/dashboard?status=Resolved', icon: CheckCircle2 },
      { label: 'Account Settings', to: '/profile', icon: Settings },
    ],
  },
  admin: {
    portalLabel: 'System Admin',
    items: [
      { label: 'System Overview', to: '/admin/dashboard', icon: BarChart3 },
      { label: 'Users & Access', to: '/admin/dashboard?tab=users', icon: Users },
      { label: 'Organizations', to: '/admin/dashboard?tab=orgs', icon: Building2 },
      { label: 'Categories', to: '/admin/dashboard?tab=categories', icon: Tags },
      { label: 'All Complaints', to: '/citizen/complaints', icon: ListTodo },
    ],
  },
};

export function DashboardLayout({
  portal = 'citizen',
  headerTitle,
  headerRight,
  showCommandSearch = false,
  onOpenCommandSearch,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, activity, switchRole } = useCivic();

  const config = ROLE_NAV[portal] || ROLE_NAV.citizen;

  const isNavActive = (to) => {
    const [path, search] = to.split('?');
    if (search) {
      return location.pathname === path && location.search === `?${search}`;
    }
    return location.pathname === path && !location.search;
  };

  const handleRoleSwitch = (nextRole) => {
    switchRole(nextRole);
    setDrawerOpen(false);
    if (nextRole === 'citizen') navigate('/citizen/dashboard');
    if (nextRole === 'organization') navigate('/org/dashboard');
    if (nextRole === 'admin') navigate('/admin/dashboard');
  };

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-5">
      <div className="flex flex-col gap-7">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 px-1">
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
                {config.portalLabel}
              </span>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setDrawerOpen(false)}
            className="lg:hidden p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container-low"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label={`${config.portalLabel} Navigation`} className="flex flex-col gap-1.5">
          {config.items.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded transition-colors duration-state-change ${
                  active
                    ? 'bg-light-surface-container-low text-light-primary font-semibold'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="text-label-lg">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Quick Portal Switcher */}
        <div className="px-2 pt-4 border-t border-light-outline-variant/40 flex flex-col gap-2">
          <span className="text-label-sm text-light-on-surface-variant uppercase tracking-wider">
            Switch Portal View
          </span>
          <div className="flex flex-col gap-1">
            {[
              { key: 'citizen', label: 'Citizen' },
              { key: 'organization', label: 'Organization' },
              { key: 'admin', label: 'Admin' },
            ].map((role) => (
              <button
                key={role.key}
                type="button"
                onClick={() => handleRoleSwitch(role.key)}
                className={`text-left px-2.5 py-1.5 rounded text-label-md transition-colors duration-state-change ${
                  user.role === role.key
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                {role.label} Portal
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-light-outline-variant/40 flex items-center justify-between gap-2 px-1">
        <Link to="/profile" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-label-sm shrink-0">
            {user.initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-body text-label-md text-light-on-surface truncate">
              {user.name}
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant truncate">
              {user.roleLabel}
            </span>
          </div>
        </Link>
        <Link
          to="/"
          aria-label="Exit to home"
          title="Exit to landing page"
          className="p-2 rounded text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-error shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant/60 sticky top-0 h-screen overflow-y-auto no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-light-inverse-surface/40 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-light-surface-container-lowest h-full shadow-xl z-10 overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-light-surface-container-lowest border-b border-light-outline-variant/60 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="truncate font-headline text-title-lg text-light-on-surface">
              {headerTitle}
            </div>
          </div>

          {showCommandSearch && (
            <button
              type="button"
              onClick={onOpenCommandSearch}
              className="hidden md:flex items-center justify-between flex-1 max-w-md mx-4 px-3 py-1.5 rounded border border-light-outline-variant/80 bg-light-surface text-body-md text-light-on-surface-variant hover:border-light-primary transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-4 h-4 shrink-0" />
                <span className="truncate">Search complaints, organizations, or IDs...</span>
              </span>
              <span className="px-1.5 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant/60 font-mono text-label-sm">
                ⌘K
              </span>
            </button>
          )}

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative w-10 h-10 rounded border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container-low transition-colors"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-light-secondary" />
              </button>
              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] z-20 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-md shadow-lg overflow-hidden">
                    <div className="px-4 py-3 bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
                      <span className="font-headline text-title-md text-light-primary">
                        Live Updates
                      </span>
                      <span className="text-label-sm text-light-secondary">Recent</span>
                    </div>
                    <ul className="divide-y divide-light-outline-variant/40 max-h-72 overflow-y-auto">
                      {activity.slice(0, 5).map((item) => (
                        <li key={item.id} className="px-4 py-3 flex items-center gap-3">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center font-headline text-label-sm shrink-0 ${item.colorClass}`}
                          >
                            {item.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="text-body-sm text-light-on-surface truncate">{item.text}</p>
                            <span className="text-body-sm text-light-on-surface-variant">
                              {item.time}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </div>

            {headerRight}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:px-10 max-w-[1520px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
