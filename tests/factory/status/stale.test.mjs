// The stale banner (FQ-270 S0). stale.js is a browser script, so it runs in a vm sandbox.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync(new URL('../../../.factory/status/assets/stale.js', import.meta.url), 'utf8');
const BUILT = '2026-12-12T10:00:00.000Z';
const at = (h, m) => Date.parse(BUILT) + (h * 60 + m) * 60_000;

function load(document) {
  const sandbox = { Date, isNaN, document };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(code, sandbox);
  return sandbox;
}

test('isStale: 1h59m is fresh, 2h01m is stale', () => {
  const { factoryIsStale } = load(undefined);
  assert.equal(factoryIsStale(BUILT, at(1, 59)), false);
  assert.equal(factoryIsStale(BUILT, at(2, 1)), true);
});

test('isStale: a missing or malformed time counts as stale', () => {
  const { factoryIsStale } = load(undefined);
  assert.equal(factoryIsStale(null, at(0, 1)), true);
  assert.equal(factoryIsStale('', at(0, 1)), true);
  assert.equal(factoryIsStale('not a date', at(0, 1)), true);
});

function fakeDocument(builtAt) {
  const banner = { hidden: true };
  return {
    banner,
    querySelector: () => (builtAt === null ? null : { getAttribute: () => builtAt }),
    getElementById: (id) => (id === 'stale-banner' ? banner : null),
  };
}

test('on load, the banner shows for an old page and stays hidden for a new one', () => {
  const old = fakeDocument('2000-01-01T00:00:00.000Z');
  load(old);
  assert.equal(old.banner.hidden, false);

  const fresh = fakeDocument(new Date().toISOString());
  load(fresh);
  assert.equal(fresh.banner.hidden, true);

  const missing = fakeDocument(null);
  load(missing);
  assert.equal(missing.banner.hidden, false);
});
