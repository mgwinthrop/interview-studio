#!/usr/bin/env node
// The factory's `architecture` gate (deep level). Each rule pins a boundary that the charter
// already treats as load-bearing, so a change that moves it fails a check, not just a review.
//
// Usage:
//   node .factory/scripts/architecture.mjs              # scan the repository
//   node .factory/scripts/architecture.mjs --self-test  # prove every rule catches a violation
//
// Exit 0 when clean, 1 on a violation. Test files are not scanned: these are production
// boundaries. To move a boundary, change the allowlist here in an owner-requested PR.
// This file is load-bearing (.factory/**): an agent may not loosen it on its own.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SOURCE_EXT = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const SKIP_DIRS = new Set(["node_modules", ".next", ".next-e2e", "dist", "public", "__tests__", "tests", "e2e", "test-results", "playwright-report"]);
const isTestFile = (rel) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(rel);

const allowedIn = (patterns) => (rel) => patterns.some((p) => (p instanceof RegExp ? p.test(rel) : rel === p));

// Import specifiers: `from "x"`, `import("x")`, `require("x")`, bare `import "x"`.
const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|^\s*import\s+)["']([^"']+)["']/gm;
const specifiers = (text) => [...text.matchAll(SPECIFIER)].map((m) => m[1]);

const RULES = [
  {
    id: "prisma-client-boundary",
    why: "Only the persistence layer talks to the database (charter: prisma/**, persistence.ts are load-bearing).",
    applies: (rel) => rel.startsWith("apps/backend/src/"),
    matches: (text) => specifiers(text).some((s) => s === "@prisma/client" || s.startsWith("@prisma/client/")),
    allowed: allowedIn([
      "apps/backend/src/db.ts",
      "apps/backend/src/persistence.ts",
      "apps/backend/src/interviewerStore.ts",
      "apps/backend/src/usage.ts",
    ]),
  },
  {
    id: "websocket-server-boundary",
    why: "The WebSocket protocol is served from one place (charter: wsServer.ts is load-bearing).",
    applies: (rel) => rel.startsWith("apps/backend/src/"),
    matches: (text) => /\bWebSocketServer\b/.test(text),
    allowed: allowedIn(["apps/backend/src/wsServer.ts"]),
  },
  {
    id: "client-socket-boundary",
    why: "The browser opens its socket in one place (charter: socket adapter is load-bearing).",
    applies: (rel) => rel.startsWith("apps/frontend/"),
    matches: (text) => /\bnew\s+WebSocket\s*\(/.test(text),
    allowed: allowedIn(["apps/frontend/app/hooks/useWebSocket.ts", /^apps\/frontend\/app\/session\/adapters\/socket[^/]*$/]),
  },
  {
    id: "client-microphone-boundary",
    why: "Microphone access stays in the voice and mic-check code (charter: useVAD.ts and mic adapter are load-bearing).",
    applies: (rel) => rel.startsWith("apps/frontend/"),
    matches: (text) => /\bgetUserMedia\b/.test(text),
    allowed: allowedIn([
      "apps/frontend/hooks/useVAD.ts",
      "apps/frontend/app/mic-check/page.tsx",
      /^apps\/frontend\/app\/session\/adapters\/mic[^/]*$/,
    ]),
  },
  {
    id: "no-cross-app-imports",
    why: "The two apps are independent npm projects; one must never import the other's source.",
    applies: (rel) => rel.startsWith("apps/backend/") || rel.startsWith("apps/frontend/"),
    matches: (text, rel) => {
      const app = rel.split("/").slice(0, 2).join("/");
      return specifiers(text).some((s) => {
        if (/(^|\/)apps\/(backend|frontend)\//.test(s)) return !s.includes(app + "/");
        if (!s.startsWith(".")) return false;
        const target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), s));
        // Shared factory tooling (e.g. .factory/eslint/) is the one allowed import outside an app.
        if (target.startsWith(".factory/")) return false;
        return !(target + "/").startsWith(app + "/");
      });
    },
    allowed: () => false,
  },
];

function check(files) {
  const violations = [];
  for (const { rel, text } of files) {
    for (const rule of RULES) {
      if (rule.applies(rel) && !rule.allowed(rel) && rule.matches(text, rel)) violations.push({ rule, rel });
    }
  }
  return violations;
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name) && !entry.name.startsWith(".")) yield* walk(path.join(dir, entry.name));
    } else if (SOURCE_EXT.test(entry.name)) {
      yield path.join(dir, entry.name);
    }
  }
}

function scanRepo() {
  const files = [];
  for (const app of ["apps/backend", "apps/frontend"]) {
    for (const abs of walk(path.join(ROOT, app))) {
      const rel = path.relative(ROOT, abs).split(path.sep).join("/");
      if (!isTestFile(rel)) files.push({ rel, text: fs.readFileSync(abs, "utf8") });
    }
  }
  return files;
}

// Each rule must flag its bad example and pass its good one, so a rule that silently stopped
// matching cannot keep reporting PASS.
const SELF_TEST = [
  ["prisma-client-boundary", "apps/backend/src/reportRoutes.ts", 'import { PrismaClient } from "@prisma/client";', true],
  ["prisma-client-boundary", "apps/backend/src/persistence.ts", 'import { PrismaClient } from "@prisma/client";', false],
  ["websocket-server-boundary", "apps/backend/src/app.ts", "const wss = new WebSocketServer({ noServer: true });", true],
  ["websocket-server-boundary", "apps/backend/src/wsServer.ts", "const wss = new WebSocketServer({ noServer: true });", false],
  ["client-socket-boundary", "apps/frontend/app/report/page.tsx", "const ws = new WebSocket(url);", true],
  ["client-socket-boundary", "apps/frontend/app/session/adapters/socket.ts", "const ws = new WebSocket(url);", false],
  ["client-microphone-boundary", "apps/frontend/app/dashboard/page.tsx", "navigator.mediaDevices.getUserMedia({ audio: true });", true],
  ["client-microphone-boundary", "apps/frontend/hooks/useVAD.ts", "navigator.mediaDevices.getUserMedia({ audio: true });", false],
  ["no-cross-app-imports", "apps/frontend/app/lib/calls.ts", 'import { MAX } from "../../../backend/src/callsRoutes";', true],
  ["no-cross-app-imports", "apps/backend/src/app.ts", 'import x from "../../frontend/app/lib/ui";', true],
  ["no-cross-app-imports", "apps/frontend/app/lib/calls.ts", 'import { ui } from "./ui";\nimport x from "next/link";', false],
  ["no-cross-app-imports", "apps/backend/eslint.config.mjs", 'import { r } from "../../.factory/eslint/test-quality.mjs";', false],
];

function selfTest() {
  let failures = 0;
  for (const [id, rel, text, shouldFlag] of SELF_TEST) {
    const flagged = check([{ rel, text }]).some((v) => v.rule.id === id);
    if (flagged !== shouldFlag) {
      failures++;
      console.error(`self-test FAIL ${id}: ${rel} expected ${shouldFlag ? "a violation" : "no violation"}`);
    }
  }
  const covered = new Set(SELF_TEST.map(([id]) => id));
  for (const rule of RULES) {
    if (!covered.has(rule.id)) {
      failures++;
      console.error(`self-test FAIL ${rule.id}: no self-test case`);
    }
  }
  return failures;
}

if (process.argv.includes("--self-test")) {
  const failures = selfTest();
  console.log(failures ? `architecture self-test: ${failures} failure(s)` : `architecture self-test: ${SELF_TEST.length} cases passed`);
  process.exit(failures ? 1 : 0);
}

// The gate always self-tests first, so a broken rule fails instead of passing quietly.
if (selfTest() > 0) {
  console.error("architecture: self-test failed; the rules cannot be trusted");
  process.exit(1);
}
const files = scanRepo();
if (files.length === 0) {
  console.error("architecture: no source files found; refusing to pass on an empty scan");
  process.exit(1);
}
const violations = check(files);
for (const { rule, rel } of violations) console.error(`architecture: ${rule.id}: ${rel}\n  ${rule.why}`);
console.log(`architecture: ${RULES.length} rules, ${files.length} files, ${violations.length} violation(s)`);
process.exit(violations.length ? 1 : 0);
