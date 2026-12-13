// Guards the status page workflow against trigger and permission creep (FQ-270 S0).
// Reads the file as text; no YAML library.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const yml = readFileSync(new URL('../../../.github/workflows/factory-status.yml', import.meta.url), 'utf8');
const lines = yml.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));

/** Keys directly under a top-level block such as `on:` or `permissions:`. */
function childrenOf(block) {
  const start = lines.indexOf(`${block}:`);
  assert.notEqual(start, -1, `top-level "${block}:" block is missing`);
  const out = [];
  for (const line of lines.slice(start + 1)) {
    if (!line.startsWith(' ')) break;
    const m = line.match(/^ {2}([a-z_-]+):\s*(.*)$/);
    if (m) out.push([m[1], m[2]]);
  }
  return out;
}

test('triggers are only schedule and workflow_dispatch', () => {
  assert.deepEqual(childrenOf('on').map(([k]) => k).sort(), ['schedule', 'workflow_dispatch']);
  assert.doesNotMatch(yml, /pull_request/);
});

test('permissions are exactly the five the spec allows', () => {
  assert.deepEqual(Object.fromEntries(childrenOf('permissions')), {
    contents: 'read',
    issues: 'read',
    'pull-requests': 'read',
    pages: 'write',
    'id-token': 'write',
  });
  assert.equal((yml.match(/^ +permissions:/gm) ?? []).length, 0, 'no job-level permissions');
});

test('a deployment is never cancelled halfway', () => {
  assert.deepEqual(Object.fromEntries(childrenOf('concurrency')), {
    group: 'pages',
    'cancel-in-progress': 'false',
  });
});

test('only the generated _site folder is uploaded', () => {
  const uploads = yml.match(/upload-pages-artifact@v\d+\n\s+with:\n\s+path: (\S+)/g) ?? [];
  assert.equal(uploads.length, 1);
  assert.match(uploads[0], /path: _site$/);
  assert.match(yml, /FACTORY_OUT_DIR: _site/);
});

test('no secrets are used', () => {
  assert.doesNotMatch(yml, /secrets\./);
});
