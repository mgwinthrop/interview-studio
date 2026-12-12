// Escaping, links and page safety for the public status page (FQ-270 S0).
import test from 'node:test';
import assert from 'node:assert/strict';
import { CSP, cleanText, itemLink, issueUrl, renderJson, renderPage, telemetryUrl } from '../../../.factory/status/render.mjs';

const REPO = 'mgwinthrop/interview-studio';
const HOSTILE = [
  '<script>alert(1)</script>',
  '"><img src=x onerror=alert(1)>',
  "javascript:alert('x')",
  'Approve \u202egnp.exe\u202c now',
];
const model = (over = {}) => ({ builtAt: new Date('2026-12-12T10:00:00Z'), repo: REPO, telemetryUrl: null, ...over });

test('hostile titles never appear unescaped', () => {
  for (const title of HOSTILE) {
    const html = itemLink({ repo: REPO, number: 7, title });
    const open = '<a href="https://github.com/mgwinthrop/interview-studio/issues/7">#7 ';
    assert.ok(html.startsWith(open) && html.endsWith('</a>'), html);
    const label = html.slice(open.length, -'</a>'.length);
    assert.doesNotMatch(label, /[<>"']/, `label is fully escaped: ${title}`);
    assert.doesNotMatch(label, /[\u202a-\u202e\u2066-\u2069]/, 'bidi controls are stripped');
  }
});

test('cleanText removes control characters and limits length', () => {
  assert.equal(cleanText('a\u0000b\nc\u200fd'), 'ab cd');
  assert.equal(cleanText('x'.repeat(500)).length, 120);
});

test('links are built only from numbers and checked patterns', () => {
  assert.equal(issueUrl(REPO, 12), 'https://github.com/mgwinthrop/interview-studio/issues/12');
  assert.equal(issueUrl(REPO, -1), null);
  assert.equal(issueUrl(REPO, '12'), null);
  assert.equal(issueUrl('evil.com/x"', 12), null);
  assert.equal(telemetryUrl('javascript:alert(1)'), null);
  assert.equal(telemetryUrl('http://plain.example'), null);
  assert.equal(itemLink({ repo: REPO, number: 0, title: 'x' }), '#? x');
});

function hrefs(html) {
  return [...html.matchAll(/\shref="([^"]*)"/g)].map((m) => m[1]);
}

test('every href on the page is one of the expected links', () => {
  const telemetry = 'https://grafana.example/d/factory';
  const allowed = new Set([
    'assets/style.css',
    'https://github.com/mgwinthrop/interview-studio',
    'https://github.com/mgwinthrop/interview-studio/tree/main/docs/factory',
    telemetry,
  ]);
  for (const html of [renderPage(model()), renderPage(model({ telemetryUrl: telemetry }))]) {
    for (const href of hrefs(html)) assert.ok(allowed.has(href), `unexpected href ${href}`);
    assert.doesNotMatch(html, /\son[a-z]+=/i, 'no event handler attributes');
  }
  assert.ok(hrefs(renderPage(model({ telemetryUrl: telemetry }))).some((href) => href === telemetry));
  assert.match(renderPage(model({ telemetryUrl: 'javascript:alert(1)' })), /telemetry is not set up/);
});

test('the page has the CSP meta tag, no inline script, no inline style and no handlers', () => {
  const html = renderPage(model());
  // Pinned to the spec (03-design.md), not to the CSP constant, so a weakened policy fails.
  const SPEC_CSP = "default-src 'none'; style-src 'self'; script-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'";
  assert.equal(CSP, SPEC_CSP);
  assert.ok(html.includes(`<meta http-equiv="Content-Security-Policy" content="${SPEC_CSP.replace(/'/g, '&#39;')}">`));
  assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('<link'), 'CSP comes before the assets');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
  assert.equal(scripts.length, (html.match(/<script\b/gi) ?? []).length, 'every script tag is closed');
  for (const [, attrs, body] of scripts) {
    assert.match(attrs, /src="assets\/stale\.js"/);
    assert.equal(body.trim(), '', 'no inline script');
  }
  assert.doesNotMatch(html, /\sstyle=|<style/i);
  assert.doesNotMatch(html, /\son[a-z]+=/i);
  assert.match(html, /<meta name="factory-built-at" content="2026-12-12T10:00:00.000Z">/);
  assert.match(html, /id="stale-banner"[^>]*hidden/);
});

test('every view renders as pending, and status.json says the same', () => {
  const html = renderPage(model());
  assert.equal((html.match(/Coming in a later update\./g) ?? []).length, 5);
  const json = JSON.parse(renderJson(model()));
  assert.deepEqual(Object.values(json.views).map((v) => v.status), Array(5).fill('pending'));
});
