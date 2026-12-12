// Renders the factory status page (FQ-270). The page is public, so every string that
// comes from GitHub or settings passes through cleanText then escapeHtml, here and only
// here, and every link is built from numbers or checked patterns, never from title text.

/** Content Security Policy for the page. Pages cannot set headers, so it is a meta tag. */
export const CSP =
  "default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; " +
  "base-uri 'none'; form-action 'none'";

const MAX_TEXT = 120;
// Control characters, and bidirectional marks and overrides that can disguise text.
const UNSAFE_CHARS = /[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
const REPO_PATTERN = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/;

/** Removes control and bidirectional characters and limits length. */
export function cleanText(s) {
  const text = String(s ?? '').replace(/\s+/g, ' ').replace(UNSAFE_CHARS, '').trim();
  return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT - 1)}…` : text;
}

/** Escapes text for HTML element content and quoted attribute values. */
export function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const text = (s) => escapeHtml(cleanText(s));
const isPositiveInt = (n) => Number.isInteger(n) && n > 0;

/** @returns {string|null} */
export function repoUrl(repo) {
  return REPO_PATTERN.test(repo ?? '') ? `https://github.com/${repo}` : null;
}

/** @returns {string|null} */
export function issueUrl(repo, n) {
  const base = repoUrl(repo);
  return base && isPositiveInt(n) ? `${base}/issues/${n}` : null;
}

/** The telemetry link, accepted only as an https URL. */
export function telemetryUrl(value) {
  try {
    const url = new URL(String(value ?? ''));
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

/** One linked issue, "#n title", for later views. The link comes from the number only. */
export function itemLink({ repo, number, title }) {
  const href = issueUrl(repo, number);
  const label = `#${isPositiveInt(number) ? number : '?'} ${text(title)}`;
  return href ? `<a href="${escapeHtml(href)}">${label}</a>` : label;
}

/** Views in page order. A view with no data yet renders as pending. */
export const VIEWS = [
  { id: 'waiting', title: 'Waiting on you' },
  { id: 'shipped', title: 'User-facing changes shipped per week' },
  { id: 'flow', title: 'Flow' },
  { id: 'runs', title: 'Run outcomes' },
  { id: 'stuck', title: 'Stuck' },
];

function section(view) {
  return `<section id="${view.id}"><h2>${text(view.title)}</h2>` +
    '<p class="muted">Coming in a later update.</p></section>';
}

/**
 * @param {{builtAt: Date, repo: string, telemetryUrl: string|null}} model
 * @returns {string}
 */
export function renderPage(model) {
  const built = model.builtAt.toISOString();
  const repo = repoUrl(model.repo);
  const telemetry = telemetryUrl(model.telemetryUrl);
  const footer = [
    telemetry
      ? `Cost and usage: <a href="${escapeHtml(telemetry)}">telemetry dashboard</a>`
      : 'Cost and usage: telemetry is not set up',
    repo ? `<a href="${escapeHtml(`${repo}/tree/main/docs/factory`)}">How the factory works</a>` : '',
  ].filter(Boolean).join(' · ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${escapeHtml(CSP)}">
<meta name="referrer" content="no-referrer">
<meta name="factory-built-at" content="${escapeHtml(built)}">
<title>Factory status</title>
<link rel="stylesheet" href="assets/style.css">
<script src="assets/stale.js" defer></script>
</head>
<body>
<main>
<div id="stale-banner" class="banner" hidden>This page has not refreshed for over 2 hours. The numbers below may be out of date.</div>
<header>
<h1>Factory status</h1>
<p>${repo ? `<a href="${escapeHtml(repo)}">${text(model.repo)}</a>` : text(model.repo)} · Updated <time datetime="${escapeHtml(built)}">${escapeHtml(built.slice(0, 16).replace('T', ' '))} UTC</time> · Read-only</p>
</header>
${VIEWS.map(section).join('\n')}
<footer>${footer}</footer>
</main>
</body>
</html>
`;
}

/** The same data as the page, for checking. */
export function renderJson(model) {
  return `${JSON.stringify({
    builtAt: model.builtAt.toISOString(),
    repo: model.repo,
    views: Object.fromEntries(VIEWS.map((v) => [v.id, { status: 'pending' }])),
  }, null, 2)}\n`;
}
