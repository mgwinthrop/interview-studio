// Escaping, links and page safety for the public status page (FQ-270 S0).
import test from 'node:test';
import assert from 'node:assert/strict';
import { CSP, cleanText, itemLink, issueUrl, renderJson, renderPage, telemetryUrl } from '../../../.factory/status/render.mjs';

const REPO = 'mgwinthrop/interview-studio';
const HOSTILE = [
  '<script>alert(1)</script>',
  '"><img src=x onerror=alert(1)>',
  "javascript:alert('x')",
  'Approve ‮gnp.exe‬ now',
];
const model = (over = {}) => ({ builtAt: new Date('2026-12-12T10:00:00Z'), repo: REPO, telemetryUrl: null, ...over });

test('hostile titles never appear unescaped', () => {
  for (const title of HOSTILE) {
    const html = itemLink({ repo: REPO, number: 7, title });
    const open = '<a href="https://github.com/mgwinthrop/interview-studio/issues/7">#7 ';
    assert.ok(html.startsWith(open) && html.endsWith('</a>'), html);
    const label = html.slice(open.length, -'</a>'.length);
    assert.doesNotMatch(label, /[<>"']/, `label is fully escaped: ${title}`);
    assert.doesNotMatch(label, /[‪-‮⁦-⁩]/, 'bidi controls are stripped');
  }
});

test('cleanText removes control characters and limits length', () => {
  assert.equal(cleanText('a\u0000b\nc‏d'), 'ab cd');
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

test('every href on the page is a GitHub URL, a same-site asset or the telemetry link', () => {
  const telemetry = 'https://grafana.example/d/factory';
  for (const html of [renderPage(model()), renderPage(model({ telemetryUrl: telemetry }))]) {
    for (const href of hrefs(html)) {
      assert.ok(
        href.startsWith('https://github.com/mgwinthrop/interview-studio') || href === 'assets/style.css' || href === telemetry,
        `unexpected href ${href}`,
      );
    }
  }
  assert.ok(hrefs(renderPage(model({ telemetryUrl: telemetry }))).includes(telemetry));
  assert.match(renderPage(model({ telemetryUrl: 'javascript:alert(1)' })), /telemetry is not set up/);
});

test('the page has the CSP meta tag, no inline script, no inline style and no handlers', () => {
  const html = renderPage(model());
  assert.ok(html.includes(`<meta http-equiv="Content-Security-Policy" content="${CSP.replace(/'/g, '&#39;')}">`));
  assert.match(CSP, /script-src 'self'/);
  for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    assert.match(attrs, /src="assets\/stale\.js"/);
    assert.equal(body.trim(), '', 'no inline script');
  }
  assert.doesNotMatch(html, /\sstyle=|<style/);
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
