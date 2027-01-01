import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_USERS,
  INITIAL_ACTIVITY,
  INITIAL_COMPLAINTS,
  INITIAL_ORGANIZATIONS,
  INITIAL_SLA_CONFIG,
  PROBLEM_CATEGORIES,
} from '../data/seedData';

const STORAGE_KEY = 'civicconnect_sih26043_v1';

const CivicContext = createContext(null);

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function CivicProvider({ children }) {
  const initial = useMemo(() => loadPersistedState(), []);

  const [complaints, setComplaints] = useState(initial?.complaints ?? INITIAL_COMPLAINTS);
  const [organizations, setOrganizations] = useState(initial?.organizations ?? INITIAL_ORGANIZATIONS);
  const [activity, setActivity] = useState(initial?.activity ?? INITIAL_ACTIVITY);
  const [user, setUser] = useState(initial?.user ?? DEMO_USERS.citizen);
  const [slaConfig, setSlaConfig] = useState(initial?.slaConfig ?? INITIAL_SLA_CONFIG);
  const [draft, setDraft] = useState(initial?.draft ?? null);
  const [inquiries, setInquiries] = useState(initial?.inquiries ?? []);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ complaints, organizations, activity, user, slaConfig, draft, inquiries })
      );
    } catch {
      // Ignore quota errors (e.g. large uploaded image data URLs)
    }
  }, [complaints, organizations, activity, user, slaConfig, draft, inquiries]);

  const showToast = (message, tone = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3400);
  };

  const nextSequence = useMemo(() => {
    const maxSeq = complaints.reduce((max, c) => Math.max(max, c.sequence || 0), 142);
    return maxSeq + 1;
  }, [complaints]);

  const nextTrackingId = `CMP-2027-${String(nextSequence).padStart(4, '0')}`;

  const pushActivity = (initials, colorClass, text) => {
    setActivity((prev) => [
      { id: `act-${Date.now()}`, initials, colorClass, text, time: 'Just now' },
      ...prev.slice(0, 14),
    ]);
  };

  const switchRole = (roleKey) => {
    const target = DEMO_USERS[roleKey];
    if (!target) return;
    setUser(target);
    showToast(`Switched portal view to ${target.roleLabel} (${target.name})`, 'info');
  };

  const loginUser = ({ email, role }) => {
    const preset = DEMO_USERS[role] || DEMO_USERS.citizen;
    const logged = {
      ...preset,
      email: email?.trim() || preset.email,
    };
    setUser(logged);
    showToast(`Welcome back, ${logged.name}`);
    return logged;
  };

  const registerUser = ({ name, email, phone, zone, role, organizationName }) => {
    const displayName = name?.trim() || organizationName?.trim() || 'New Member';
    const initials = displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');

    let orgId;
    if (role === 'organization' && organizationName?.trim()) {
      orgId = `org-${Date.now()}`;
      setOrganizations((prev) => [
        {
          id: orgId,
          name: organizationName.trim(),
          department: 'Maintenance & Operations',
          sector: 'Partner Organization',
          zone: zone || 'Municipal Zone',
          contactEmail: email,
          phone: phone || '+91 20 2550 0000',
          slaRate: 100,
          activeTeams: ['General Response Unit'],
          baseTickets: 0,
        },
        ...prev,
      ]);
      pushActivity(initials || 'OR', 'bg-status-pending text-on-status-pending', `${organizationName.trim()} joined portal`);
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: role === 'organization' && organizationName?.trim() ? organizationName.trim() : displayName,
      initials: initials || 'CC',
      role,
      roleLabel: role === 'organization' ? 'Organization Staff' : 'Citizen',
      subtitle: role === 'organization' ? 'Registered Partner' : 'Verified Citizen',
      orgId,
      email,
      phone: phone || '+91 98000 00000',
      zone: zone || 'Pune — Central Zone',
      verified: true,
      notificationsEnabled: true,
      smsAlerts: false,
    };
    setUser(newUser);
    showToast(`Account created for ${newUser.name}`);
    return newUser;
  };

  const updateProfile = (patch) => {
    setUser((prev) => ({ ...prev, ...patch }));
    showToast('Profile settings saved');
  };

  const addComplaint = (payload) => {
    const categoryObj =
      PROBLEM_CATEGORIES.find((c) => c.id === payload.categoryId) || PROBLEM_CATEGORIES[0];
    const targetOrg =
      organizations.find((o) => o.id === categoryObj.defaultOrgId) || organizations[0];
    const nowIso = new Date().toISOString();
    const id = nextTrackingId;

    const newComplaint = {
      id,
      sequence: nextSequence,
      title: payload.title.trim(),
      categoryId: categoryObj.id,
      category: categoryObj.name,
      shortCategory: categoryObj.shortName,
      description: payload.description.trim(),
      zone: payload.zone.trim(),
      location: payload.location.trim(),
      priority: payload.priority,
      status: 'Pending',
      date: nowIso,
      orgId: targetOrg.id,
      organizationName: targetOrg.name,
      assignedTeam: 'Unassigned',
      citizenName: user.name,
      citizenInitials: user.initials,
      citizenRole: user.subtitle || 'Verified Citizen',
      citizenEmail: user.email,
      citizenPhone: user.phone,
      photoUrl: payload.photoUrl || '/images/complaint_pothole.jpg',
      remarks: 'Awaiting initial department triage and crew dispatch.',
      timeline: [
        {
          title: 'Complaint Received',
          description: `Registered via Citizen Portal under ${categoryObj.shortName}.`,
          timestamp: nowIso,
          tone: 'primary',
        },
        {
          title: `Routed to ${targetOrg.name}`,
          description: `Assigned automatically to ${targetOrg.department}.`,
          timestamp: nowIso,
          tone: 'pending',
        },
      ],
    };

    setComplaints((prev) => [newComplaint, ...prev]);
    setDraft(null);
    pushActivity(
      user.initials,
      'bg-light-secondary text-light-on-secondary',
      `${user.name.split(' ')[0]} filed ${id}`
    );
    showToast(`Complaint ${id} submitted successfully`);
    return newComplaint;
  };

  const updateComplaint = (id, { status, assignedTeam, organizationId, remarks }) => {
    const nowIso = new Date().toISOString();
    const toneMap = {
      Pending: 'pending',
      'Under Review': 'review',
      'In Progress': 'progress',
      Resolved: 'resolved',
      Rejected: 'rejected',
    };

    setComplaints((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const orgObj = organizations.find((o) => o.id === organizationId);
        const nextOrgName = orgObj ? orgObj.name : item.organizationName;
        const nextOrgId = orgObj ? orgObj.id : item.orgId;
        const nextStatus = status || item.status;
        const nextTeam = assignedTeam?.trim() || item.assignedTeam;
        const nextRemarks = remarks?.trim() || item.remarks;

        return {
          ...item,
          status: nextStatus,
          assignedTeam: nextTeam,
          orgId: nextOrgId,
          organizationName: nextOrgName,
          remarks: nextRemarks,
          timeline: [
            ...item.timeline,
            {
              title: `${nextStatus} — ${nextTeam}`,
              description: nextRemarks || `Status updated by ${user.name}.`,
              timestamp: nowIso,
              tone: toneMap[nextStatus] || 'primary',
            },
          ],
        };
      })
    );

    pushActivity(
      user.initials,
      status === 'Resolved'
        ? 'bg-status-resolved text-on-status-resolved'
        : 'bg-light-primary text-light-on-primary',
      `${user.name.split(' ')[0]} updated ${id} to ${status}`
    );
    showToast(`${id} updated to ${status}`);
  };

  const addOrganization = ({ name, sector, zone, department, contactEmail, phone }) => {
    const org = {
      id: `org-${Date.now()}`,
      name: name.trim(),
      sector: sector.trim() || 'Municipal Partner',
      zone: zone.trim() || 'Central Zone',
      department: department?.trim() || 'Civic Operations Unit',
      contactEmail: contactEmail?.trim() || 'contact@partner.org',
      phone: phone?.trim() || '+91 20 2550 0000',
      slaRate: 95,
      activeTeams: ['Field Dispatch Team 1'],
      baseTickets: 0,
    };
    setOrganizations((prev) => [org, ...prev]);
    const initials = org.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
    pushActivity(initials || 'OR', 'bg-status-pending text-on-status-pending', `${org.name} joined portal`);
    showToast(`${org.name} added to partner directory`);
    return org;
  };

  const saveDraft = (draftData) => {
    setDraft({ ...draftData, savedAt: new Date().toISOString() });
    showToast('Complaint draft saved locally', 'info');
  };

  const clearDraft = () => setDraft(null);

  const updateSlaConfig = (next) => {
    setSlaConfig(next);
    showToast('SLA thresholds updated');
  };

  const submitInquiry = ({ name, email, message }) => {
    setInquiries((prev) => [
      { id: `inq-${Date.now()}`, name, email, message, createdAt: new Date().toISOString() },
      ...prev,
    ]);
    showToast('Inquiry received! Our civic helpdesk will respond shortly.');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setComplaints(INITIAL_COMPLAINTS);
    setOrganizations(INITIAL_ORGANIZATIONS);
    setActivity(INITIAL_ACTIVITY);
    setSlaConfig(INITIAL_SLA_CONFIG);
    setDraft(null);
    setUser(DEMO_USERS.citizen);
    showToast('Demo data reset to defaults', 'info');
  };

  return (
    <CivicContext.Provider
      value={{
        complaints,
        organizations,
        activity,
        user,
        slaConfig,
        draft,
        inquiries,
        nextTrackingId,
        toast,
        showToast,
        switchRole,
        loginUser,
        registerUser,
        updateProfile,
        addComplaint,
        updateComplaint,
        addOrganization,
        saveDraft,
        clearDraft,
        updateSlaConfig,
        submitInquiry,
        resetDemoData,
      }}
    >
      {children}
    </CivicContext.Provider>
  );
}

export function useCivic() {
  const ctx = useContext(CivicContext);
  if (!ctx) {
    throw new Error('useCivic must be used inside CivicProvider');
  }
  return ctx;
}
