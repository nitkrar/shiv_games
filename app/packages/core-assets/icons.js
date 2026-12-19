const paths = {
  settings: '<path d="M4 7h5m4 0h7M4 17h9m4 0h3"/><circle cx="11" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
  play: '<path d="M9 6.5a1 1 0 0 0-1.5.9v9.2a1 1 0 0 0 1.5.9l7.5-4.6a1 1 0 0 0 0-1.8z" fill="currentColor" stroke="none"/>',
  heart: '<path d="M12 20s-8-4.8-8-10a4.3 4.3 0 0 1 8-2.2A4.3 4.3 0 0 1 20 10c0 5.2-8 10-8 10Z"/>',
  shield: '<path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  back: '<path d="m12 5-7 7 7 7M5 12h14"/>',
  speaker: '<path d="M4 9.5v5h3.5l5 4v-13l-5 4z"/><path d="M16 9a4 4 0 0 1 0 6m2.5-8.5a7.5 7.5 0 0 1 0 11"/>',
  restart: '<path d="M20 8V3m0 5h-5m5 0a8 8 0 1 0 .3 7"/>',
}

export const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`

export function logo() {
  return '<svg viewBox="0 0 46 46" aria-hidden="true"><rect width="46" height="46" rx="15" fill="#f9dfaa"/><path d="M23 12c4-7 10-4 10 2 7-1 10 6 4 10 4 6-1 11-7 8-2 7-9 8-12 1-7 3-12-3-8-8-6-4-3-11 4-10-1-7 6-10 9-3Z" fill="#eaa052"/><circle cx="23" cy="22" r="5.8" fill="#fff5d5"/><path d="M21 22q2 2 4 0" fill="none" stroke="#a26335" stroke-width="1.2" stroke-linecap="round"/></svg>'
}

export const scene = (markup) => `<svg class="scene" viewBox="0 0 460 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${markup}</svg>`
