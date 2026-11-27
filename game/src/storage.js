// The best score, kept in localStorage when the browser allows it.

const KEY = 'wishbone-run.best';

export function loadBest() {
  try { return Number(localStorage.getItem(KEY)) || 0; } catch { return 0; }
}

export function saveBest(score) {
  try { if (score > loadBest()) localStorage.setItem(KEY, String(score)); } catch { /* private mode */ }
}
