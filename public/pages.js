function getServiceIcon(title) {
  const name = typeof title === 'string' ? title.toLowerCase().trim().replace(/\s+/g, ' ') : '';
  const icons = {
    research: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.25" stroke="currentColor" stroke-width="1.7"/>
        <path d="m15.2 15.2 5.3 5.3M7.5 10.5h6M10.5 7.5v6"
          stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`,

    data: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 20V4M4 20h16" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
        <rect x="7" y="13" width="3" height="7" rx="1" fill="currentColor"/>
        <rect x="12" y="9" width="3" height="11" rx="1" fill="currentColor"/>
        <rect x="17" y="5" width="3" height="15" rx="1" fill="currentColor"/>
      </svg>`,

    editing: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"
          stroke="currentColor" stroke-width="1.7"/>
        <path d="M14 3v6h6M8 12h8M8 16h5M8 19h8"
          stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`,

    proposal: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
          stroke="currentColor" stroke-width="1.7"/>
        <path d="M15 3v5h5M8 12h8M8 16h6M8 8h4"
          stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`,

    profile: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="9" cy="8" r="4" stroke="currentColor" stroke-width="1.7"/>
        <path d="M3 20c.4-4 2.4-6 6-6 2.1 0 3.7.7 4.7 2M15.5 17l1.8 1.8 3.7-4.3"
          stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="18" cy="16" r="5" stroke="currentColor" stroke-width="1.7"/>
      </svg>`,

    presentation: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3" y="4" width="18" height="13" rx="2"
          stroke="currentColor" stroke-width="1.7"/>
        <path d="M8 21h8M12 17v4M7 9h10M7 12h6"
          stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`,

    fallback: `
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9"
          stroke="currentColor" stroke-width="1.7"/>
        <path d="M12 7v10M7 12h10"
          stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>
      </svg>`
  };

  if (/research guidance|research support|study guidance/.test(name)) return icons.research;
  if (/data analysis|data & analytics|analytics|statistical/.test(name)) return icons.data;
  if (/academic editing|editing|proofreading/.test(name)) return icons.editing;
  if (/research proposal|proposal support|proposal/.test(name)) return icons.proposal;
  if (/cv|sop|curriculum vitae|statement of purpose|profile review/.test(name)) return icons.profile;
  if (/presentation design|presentation|slides|slide design/.test(name)) return icons.presentation;
  return icons.fallback;
}
