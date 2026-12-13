// check-prerender.mjs — verifies the PRERENDERED static build contract.
//
// The e2e suite runs against the dev server (live SSR). This script guards the
// other half: that `ng build --prerender` actually emits per-route HTML with
// real content, correct titles, and the robots/sitemap assets — the thing that
// makes /services & friends crawlable on GitHub Pages instead of 404-ing.
//
// Run:  pnpm test:prerender   (builds with --prerender, then checks)
import { execSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const browser = join(root, 'dist', 'it-consultant', 'browser');

// ── build ────────────────────────────────────────────────────────────────────
console.log('>> building with --prerender');
execSync('pnpm exec ng build --prerender', { cwd: root, stdio: 'inherit' });

// ── checks ───────────────────────────────────────────────────────────────────
const failures = [];
const ok = (name, cond, detail = '') => {
  if (cond) console.log(`  ok   ${name}`);
  else { console.log(`  FAIL ${name}${detail ? ' — ' + detail : ''}`); failures.push(name); }
};

// Each route must ship prerendered HTML: file + title + non-empty h1 + SSG marker.
const routes = [
  { dir: '',            title: 'Start — ME Digital' },
  { dir: 'services',    title: 'Leistungen — ME Digital' },
  { dir: 'about',       title: 'Über uns — ME Digital' },
  { dir: 'contact',     title: 'Kontakt — ME Digital' },
  { dir: 'impressum',   title: 'Impressum — ME Digital' },
  { dir: 'datenschutz', title: 'Datenschutzerklärung — ME Digital' },
];

for (const r of routes) {
  const file = join(browser, r.dir, 'index.html');
  const label = `/${r.dir || '(home)'}`;
  if (!existsSync(file)) { ok(`${label} exists`, false, 'missing index.html'); continue; }
  const html = readFileSync(file, 'utf8');
  ok(`${label} title`, html.includes(`<title>${r.title}</title>`));
  ok(`${label} has h1`, /<h1[^>]*>\s*\S/.test(html));
  ok(`${label} SSG marker`, html.includes('ng-server-context="ssg"'));
}

// Route-specific content spot-checks (stable, not over-fitted).
const home = readFileSync(join(browser, 'index.html'), 'utf8');
ok('home has stat counters', html_has(home, 'stat__value'));
ok('home has nav + footer', html_has(home, 'app-nav') && html_has(home, 'app-footer'));

// SEO head assets must survive into the prerendered output.
ok('home preloads the LCP font', html_has(home, 'rel="preload"') && html_has(home, 'SpaceGrotesk-latin-wght-normal.woff2'));
const ld = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
ok('home has JSON-LD', Boolean(ld));
if (ld) {
  let parsed = null;
  try { parsed = JSON.parse(ld[1]); } catch { /* invalid JSON — report below */ }
  ok('JSON-LD is valid JSON', parsed !== null);
  ok('JSON-LD is ProfessionalService with NAP',
    parsed?.['@type'] === 'ProfessionalService' && parsed?.address?.streetAddress === 'Madenstr. 29'
    && parsed?.telephone === '+49 711 12893038');
}

const services = readFileSync(join(browser, 'services', 'index.html'), 'utf8');
ok('services has service cards', (services.match(/class="service"/g) ?? []).length >= 1);

const contact = readFileSync(join(browser, 'contact', 'index.html'), 'utf8');
ok('contact has a form', html_has(contact, '<form'));

// Crawler assets.
const robots = readFileSync(join(browser, 'robots.txt'), 'utf8');
ok('robots.txt allows all', robots.includes('User-agent: *') && robots.includes('Allow: /'));
ok('robots.txt points at sitemap', robots.includes('Sitemap: https://me-digital.io/sitemap.xml'));

const sitemap = readFileSync(join(browser, 'sitemap.xml'), 'utf8');
const locs = (sitemap.match(/<loc>/g) ?? []).length;
ok('sitemap has 6 URLs', locs === 6, `found ${locs}`);

// ── result ───────────────────────────────────────────────────────────────────
function html_has(haystack, needle) { return haystack.includes(needle); }

if (failures.length) {
  console.error(`\n>> ${failures.length} check(s) FAILED`);
  process.exit(1);
}
console.log('\n>> prerender contract: all checks passed');
