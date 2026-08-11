'use strict';

// Browser sanity check: logs into the Odoo web UI and screenshots the result,
// so a human can visually confirm credentials work before any UI-driven step.
// (The config scripts in this folder use JSON-RPC instead and don't need a
// browser at all — this one is only for verifying interactive login / for any
// future step that genuinely requires clicking through the Odoo UI, e.g. the
// pipeline filter-button UI check.)
//
// Usage:
//   ODOO_URL=https://plenty-planet.odoo.com ODOO_LOGIN=... ODOO_PASSWORD=... \
//     node scripts/verify-login.js
//
// Requires Playwright (`npm install playwright` or run where it's already
// available, e.g. NODE_PATH pointing at a global install).
//
// Sandboxed dev-container note: if this runs behind a local TLS-inspecting
// HTTP proxy (HTTPS_PROXY pointing at 127.0.0.1), Chromium's "Encrypted
// Client Hello" (ECH) GREASE extension makes such proxies hang for ~6s and
// then reset the connection — curl/Node's fetch are unaffected because they
// don't send ECH. The fix is environment-level, not something this script
// can do per-run: import the proxy's CA into the NSS store Chromium reads
// (~/.pki/nssdb) and disable ECH via a Chromium enterprise policy, e.g.:
//   certutil -d sql:$HOME/.pki/nssdb -A -t "CT,C,C" -n "<name>" -i <ca.crt>
//   echo '{"EncryptedClientHelloEnabled": false}' > \
//     /etc/chromium/policies/managed/proxy.json
// This is irrelevant on a normal machine or CI runner with direct internet
// access; it only matters when reproducing this from behind a similar
// TLS-inspecting proxy.

const { chromium } = require('playwright');

async function main() {
  const url = (process.env.ODOO_URL || '').replace(/\/+$/, '');
  const login = process.env.ODOO_LOGIN;
  const password = process.env.ODOO_PASSWORD;
  if (!url || !login || !password) {
    throw new Error('Set ODOO_URL, ODOO_LOGIN and ODOO_PASSWORD in the environment first.');
  }

  const launchOpts = { headless: true };
  if (process.env.PLAYWRIGHT_CHROMIUM_PATH) launchOpts.executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;
  if (process.env.HTTPS_PROXY) launchOpts.proxy = { server: process.env.HTTPS_PROXY };

  const browser = await chromium.launch(launchOpts);
  const page = await browser.newPage();

  await page.goto(`${url}/web/login`, { waitUntil: 'domcontentloaded' });
  await page.fill('input[name="login"]', login);
  await page.fill('input[name="password"]', password);
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }).catch(() => {}),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForTimeout(1500);

  const errorBanner = await page.locator('text=Wrong login/password').count();
  const shotPath = 'login-check.png';
  await page.screenshot({ path: shotPath, fullPage: true });

  if (errorBanner > 0) {
    console.error(`Login FAILED for ${login} — see ${shotPath}`);
    process.exitCode = 1;
  } else {
    console.log(`Login looks OK for ${login} (still on ${page.url()}) — see ${shotPath}`);
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
