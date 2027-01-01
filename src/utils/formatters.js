export function formatDate(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-GB', { month: 'short' });
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  return `${formatDate(isoString)}, ${time}`;
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'Pending':
      return 'bg-status-pending-bg text-on-status-pending-bg';
    case 'Under Review':
      return 'bg-status-review-bg text-on-status-review-bg';
    case 'In Progress':
      return 'bg-status-progress-bg text-on-status-progress-bg';
    case 'Resolved':
      return 'bg-status-resolved-bg text-on-status-resolved-bg';
    case 'Rejected':
      return 'bg-status-rejected-bg text-on-status-rejected-bg';
    default:
      return 'bg-light-surface-container-low text-light-on-surface';
  }
}

export function getTimelineDotClass(tone) {
  switch (tone) {
    case 'pending':
      return 'bg-status-pending';
    case 'review':
      return 'bg-status-review';
    case 'progress':
      return 'bg-status-progress';
    case 'resolved':
      return 'bg-status-resolved';
    case 'rejected':
      return 'bg-status-rejected';
    default:
      return 'bg-light-primary';
  }
}

export function getTimelineTextClass(tone) {
  switch (tone) {
    case 'pending':
      return 'text-status-pending';
    case 'progress':
      return 'text-light-secondary';
    case 'resolved':
      return 'text-status-resolved';
    case 'rejected':
      return 'text-status-rejected';
    default:
      return 'text-light-on-surface';
  }
}

export function generateCsv(complaints) {
  const headers = [
    'Complaint ID',
    'Title',
    'Category',
    'Status',
    'Priority',
    'Zone',
    'Location',
    'Organization',
    'Assigned Team',
    'Citizen',
    'Submitted Date',
    'Remarks',
  ];
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const rows = complaints.map((c) =>
    [
      c.id,
      c.title,
      c.category,
      c.status,
      c.priority,
      c.zone,
      c.location,
      c.organizationName,
      c.assignedTeam,
      c.citizenName,
      formatDate(c.date),
      c.remarks,
    ]
      .map(escape)
      .join(',')
  );
  return [headers.map(escape).join(','), ...rows].join('\n');
}

export function downloadTextFile(filename, content, mimeType = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
