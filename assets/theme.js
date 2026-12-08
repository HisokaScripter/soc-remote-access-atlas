// Apply the preference before the page paints. Local storage can be unavailable
// when the offline atlas is opened from disk or browser storage is restricted.
(() => {
  'use strict';
  const key = 'soc-fieldguide.theme.v1';
  const root = document.documentElement;
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
  const valid = value => value === 'dark' || value === 'light' ? value : null;
  let choice = null;
  try { choice = valid(localStorage.getItem(key)); } catch { /* in-memory preference */ }

  function apply() {
    const dark = choice ? choice === 'dark' : prefersDark.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    for (const control of document.querySelectorAll('[data-theme-toggle]')) {
      control.setAttribute('aria-checked', String(dark));
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#101b1e' : '#fafbf8';
  }

  apply();
  document.addEventListener('DOMContentLoaded', apply, { once: true });
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !event.target.closest('[data-theme-toggle]')) return;
    choice = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(key, choice); } catch { /* current page still updates */ }
    apply();
  });
  const syncSystem = () => { if (!choice) apply(); };
  if (prefersDark.addEventListener) prefersDark.addEventListener('change', syncSystem);
  else prefersDark.addListener(syncSystem);
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    choice = valid(event.newValue);
    apply();
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try { choice = valid(localStorage.getItem(key)); } catch { /* current preference remains */ }
    apply();
  });
})();
