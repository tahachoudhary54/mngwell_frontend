import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import nextConfig from '../next.config.mjs';
import {
  PLANS_CONFIG,
  INDIA_RENEWAL_GUIDES,
  REMINDER_DAY_OPTIONS,
  createSampleDocuments,
} from '../src/lib/mngwellData.js';

const ROOT = process.cwd();
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

describe('plan configuration', () => {
  test('Free plan enforces 5 files per folder and 2 folders, no WhatsApp or family folders', () => {
    const free = PLANS_CONFIG.free;
    assert.equal(free.folderFileLimit, 5);
    assert.equal(free.folderCountLimit, 2);
    assert.equal(free.whatsappAllowed, false);
    assert.equal(free.familyFoldersAllowed, false);
    assert.equal(free.relationshipGraphAllowed, true);
  });

  test('Premium plan allows WhatsApp, family folders and leaves caps open', () => {
    const premium = PLANS_CONFIG.premium;
    assert.equal(premium.folderFileLimit, null);
    assert.equal(premium.folderCountLimit, null);
    assert.equal(premium.whatsappAllowed, true);
    assert.equal(premium.familyFoldersAllowed, true);
  });

  test('reminder options match the supported 30, 7 and 2 day schedule', () => {
    assert.deepEqual(
      REMINDER_DAY_OPTIONS.map((o) => o.days),
      [30, 7, 2]
    );
  });
});

describe('renewal guides and sample data', () => {
  test('India renewal guides have all required fields and official links', () => {
    assert.equal(INDIA_RENEWAL_GUIDES.length, 5);
    const ids = INDIA_RENEWAL_GUIDES.map((g) => g.id).sort();
    assert.deepEqual(ids, ['aadhaar-update', 'driving-licence', 'passport', 'puc-renewal', 'vehicle-insurance']);
    for (const guide of INDIA_RENEWAL_GUIDES) {
      assert.ok(guide.title);
      assert.ok(guide.authority);
      assert.match(guide.officialUrl, /^https:\/\//);
      assert.ok(guide.lastUpdated);
      assert.ok(Array.isArray(guide.steps) && guide.steps.length > 0);
    }
  });

  test('sample documents include mismatch, expiry and reminder scenarios', () => {
    const docs = createSampleDocuments();
    assert.equal(docs.length, 5);
    const names = new Set(
      docs.map((d) => d.extractedFields.fullName).filter(Boolean)
    );
    assert.ok(names.size > 1, 'expected a name mismatch sample');
    const today = new Date().toISOString().slice(0, 10);
    assert.ok(docs.some((d) => d.expiryDate < today), 'expected an expired sample');
    for (const doc of docs) {
      assert.ok(doc.reminders.days.length > 0);
      assert.equal(typeof doc.confirmed, 'boolean');
    }
  });
});

describe('frontend route and flow wiring', () => {
  test('all expected app routes have a page file', () => {
    const routes = [
      '',
      'about',
      'features',
      'how-it-works',
      'faq',
      'contact',
      'login',
      'signup',
      'verify-email',
      'documents',
      'dashboard',
      'admin',
      'admin/login',
      'auth/google/callback',
    ];
    for (const route of routes) {
      const file = route ? `src/app/${route}/page.js` : 'src/app/page.js';
      assert.ok(existsSync(path.join(ROOT, file)), `missing page: ${file}`);
    }
  });

  test('legacy redirects are configured in next.config.mjs', async () => {
    const redirects = await nextConfig.redirects();
    assert.deepEqual(
      redirects.find((r) => r.source === '/documents'),
      { source: '/documents', destination: '/features#document-management', permanent: true }
    );
    assert.deepEqual(
      redirects.find((r) => r.source === '/about'),
      { source: '/about', destination: '/#about-mngwell', permanent: true }
    );
  });

  test('public navigation links to existing routes', () => {
    const navbar = read('src/components/layout/SiteNavbar.js');
    for (const href of ['/features', '/how-it-works', '/faq', '/contact']) {
      assert.ok(navbar.includes(`"${href}"`) || navbar.includes(`'${href}'`), `navbar missing ${href}`);
    }
  });

  test('auth pages call the expected backend endpoints', () => {
    assert.match(read('src/app/login/page.js'), /\/api\/auth\/login/);
    assert.match(read('src/app/login/page.js'), /\/api\/auth\/google/);
    assert.match(read('src/app/signup/page.js'), /\/api\/auth\/signup/);
    const verify = read('src/app/verify-email/page.js');
    assert.match(verify, /\/api\/auth\/verify-email/);
    assert.match(verify, /\/api\/auth\/resend-verification/);
    assert.match(read('src/app/contact/page.js'), /\/api\/support/);
  });

  test('dashboard calls the core workspace endpoints', () => {
    const dashboard = read('src/components/dashboard/MngWellDashboard.js');
    for (const endpoint of [
      '/api/auth/me',
      '/api/folders',
      '/api/documents',
      '/api/plans',
      '/api/plans/invoices',
      '/api/notifications',
    ]) {
      assert.ok(dashboard.includes(endpoint), `dashboard missing ${endpoint}`);
    }
  });
});
