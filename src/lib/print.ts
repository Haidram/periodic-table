/**
 * Chart printing, shared by every page that has a "Print" button.
 *
 * Printing is only allowed through those buttons. Ctrl+P / Cmd+P is blocked site-wide (see
 * Layout.astro), and on pages with a print button a browser-menu print gives a one-line notice
 * (global.css, `html[data-print-guard]`).
 *
 * printChart() adds `.print-chart` to <html>: global.css then hides everything except elements
 * marked `data-print-keep` (and their ancestors). The page prints with the light theme (paper is
 * white) and the viewer's theme comes back afterwards. No @page size is set, so the print dialog
 * keeps its Portrait / Landscape option.
 */

const root = document.documentElement;
let printing = false;
let theme: string | undefined;
let cleanup: (() => void) | undefined;

function restore() {
  if (!printing) return;
  printing = false;
  root.classList.remove('print-chart');
  if (theme) root.dataset.theme = theme;
  theme = undefined;
  cleanup?.();
  cleanup = undefined;
}

window.addEventListener('afterprint', restore);
matchMedia('print').addEventListener('change', (e) => {
  if (!e.matches) restore();
});

/** Print the page's `data-print-keep` elements. `after` runs once printing ends. */
export function printChart(after?: () => void) {
  printing = true;
  cleanup = after;
  theme = root.dataset.theme;
  root.dataset.theme = 'light';
  root.classList.add('print-chart');
  window.print();
}

/** Mark this page as one whose content prints only through its print button. */
export function guardPrint() {
  root.dataset.printGuard = '';
}
