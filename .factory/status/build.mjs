// Builds the factory status page (FQ-270) into FACTORY_OUT_DIR. Run by
// .github/workflows/factory-status.yml. No npm dependencies.
//
// S0 (#271): the page shell only. Later slices add records and GitHub data; a view
// without data renders as pending, and a build that cannot write its output exits 1.

import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { renderJson, renderPage } from './render.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ASSETS = ['style.css', 'stale.js'];

/**
 * @param {Record<string, string|undefined>} env
 * @param {{now?: () => Date, log?: (line: string) => void}} [deps]
 * @returns {Promise<number>} exit code
 */
export async function main(env, deps = {}) {
  const now = deps.now ?? (() => new Date());
  const log = deps.log ?? ((line) => console.log(line));
  const outDir = env.FACTORY_OUT_DIR || '_site';
  const model = {
    builtAt: now(),
    repo: env.GITHUB_REPOSITORY || 'mgwinthrop/interview-studio',
    telemetryUrl: env.FACTORY_TELEMETRY_URL || null,
  };

  try {
    await mkdir(join(outDir, 'assets'), { recursive: true });
    await writeFile(join(outDir, 'index.html'), renderPage(model));
    await writeFile(join(outDir, 'status.json'), renderJson(model));
    for (const name of ASSETS) {
      await copyFile(join(HERE, 'assets', name), join(outDir, 'assets', name));
    }
  } catch (err) {
    log(`factory-status: could not write the site: ${err.code ?? err.name}`);
    return 1;
  }
  log(`factory-status: built ${outDir} at ${model.builtAt.toISOString()}`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.env);
}
