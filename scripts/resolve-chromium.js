/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const os = require('os');
const path = require('path');

/**
 * Resolves an installed Playwright Chromium executable path.
 * Returns undefined when Playwright's default executable already exists on disk;
 * otherwise falls back to any cached Chromium build in ~/.cache/ms-playwright.
 */
function resolveChromiumExecutable(chromium) {
  try {
    const defaultPath = chromium.executablePath();
    if (defaultPath && fs.existsSync(defaultPath)) {
      return undefined;
    }
  } catch {
    // Ignore executablePath lookup errors and scan cache
  }

  const cacheDir = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (!fs.existsSync(cacheDir)) return undefined;

  const entries = fs.readdirSync(cacheDir).sort().reverse();
  const candidates = [
    { prefix: 'chromium_headless_shell-', rel: ['chrome-headless-shell-linux64', 'chrome-headless-shell'] },
    { prefix: 'chromium-', rel: ['chrome-linux64', 'chrome'] },
  ];

  for (const { prefix, rel } of candidates) {
    for (const dir of entries) {
      if (!dir.startsWith(prefix)) continue;
      const candidatePath = path.join(cacheDir, dir, ...rel);
      if (fs.existsSync(candidatePath)) {
        return candidatePath;
      }
    }
  }

  return undefined;
}

module.exports = { resolveChromiumExecutable };
