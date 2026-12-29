/* Checks what a crawler actually receives. Run after `npm run build`: npm run test:seo */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { request } from 'node:http';
import { after, before, test } from 'node:test';

const PORT = 3211;
const BASE = `http://localhost:${PORT}`;
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://studiocannelle.xyz').replace(/\/+$/, '');
const INDEXED = ['/', '/work', '/services', '/studio', '/contact'];
const DRAFTS = process.env.NEXT_PUBLIC_LEGAL_REVIEWED === 'true' ? [] : ['/privacy', '/terms'];
let server;
const pages = new Map();

const get = async (path) => {
  const res = await fetch(BASE + path, { redirect: 'manual' });
  return { status: res.status, headers: res.headers, body: await res.text() };
};
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const meta = (html, key) => all(html, new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`, 'g'))[0];
const canonical = (html) => all(html, /<link rel="canonical" href="([^"]*)"/g);
const same = (a, b) => assert.equal(a.replace(/\/$/, ''), b.replace(/\/$/, ''));

before(async () => {
  server = spawn('node_modules/.bin/next', ['start', '-p', String(PORT)], { stdio: 'ignore' });
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(BASE + '/robots.txt');
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  for (const path of [...INDEXED, '/privacy', '/terms', '/thank-you']) pages.set(path, await get(path));
});
after(() => server.kill());

test('every page answers, in English, with one h1, a title and a description', () => {
  for (const [path, { status, body }] of pages) {
    assert.equal(status, 200, path);
    assert.match(body, /<html lang="en"/, path);
    assert.equal(all(body, /<h1[\s>]()/g).length, 1, `${path} h1 count`);
    assert.ok(all(body, /<title>([^<]+)<\/title>/g)[0], `${path} title`);
    assert.ok(meta(body, 'description'), `${path} description`);
  }
});

test('titles and descriptions are unique', () => {
  for (const read of [(h) => all(h, /<title>([^<]+)<\/title>/g)[0], (h) => meta(h, 'description')]) {
    const values = [...pages.values()].map((p) => read(p.body));
    assert.equal(new Set(values).size, values.length, values.join('\n'));
  }
});

test('canonical and social tags point at the production address', () => {
  for (const [path, { body }] of pages) {
    assert.equal(canonical(body).length, 1, path);
    same(canonical(body)[0], SITE + path);
    same(meta(body, 'og:url'), SITE + path);
    assert.ok(meta(body, 'og:image').startsWith(SITE + '/'), path);
    for (const key of ['og:title', 'og:description', 'og:type', 'og:site_name', 'og:image:alt', 'twitter:card', 'twitter:image:alt'])
      assert.ok(meta(body, key), `${path} ${key}`);
    assert.doesNotMatch(body, /localhost/, path);
  }
});

test('only the intended pages may be indexed', () => {
  for (const [path, { body, headers }] of pages) {
    const blocked = /noindex/.test(meta(body, 'robots') ?? '');
    assert.equal(blocked, !INDEXED.includes(path) && (DRAFTS.includes(path) || path === '/thank-you'), path);
    assert.equal(headers.get('x-robots-tag'), null, path);
  }
});

test('preview and staging hosts are told not to index', async () => {
  /* fetch will not set Host, so ask with node:http. */
  const robotsTag = (host) =>
    new Promise((done, fail) =>
      request({ port: PORT, path: '/', headers: { host } }, (res) => done(res.headers['x-robots-tag'] ?? null))
        .on('error', fail)
        .end()
    );
  for (const host of ['x-git-main.vercel.app', 'staging.studiocannelle.xyz'])
    assert.match((await robotsTag(host)) ?? '', /noindex/, host);
  for (const host of [new URL(SITE).host, 'www.studiocannelle.xyz'])
    assert.equal(await robotsTag(host), null, host);
});

test('the sitemap lists exactly the indexable pages', async () => {
  const { status, headers, body } = await get('/sitemap.xml');
  assert.equal(status, 200);
  assert.match(headers.get('content-type'), /xml/);
  const listed = all(body, /<loc>([^<]+)<\/loc>/g).map((u) => u.replace(/\/$/, ''));
  const expected = [...INDEXED, ...(DRAFTS.length ? [] : ['/privacy', '/terms'])];
  assert.deepEqual(listed.sort(), expected.map((p) => (SITE + p).replace(/\/$/, '')).sort());
});

test('robots.txt allows the site, closes the API and names the sitemap', async () => {
  const { status, body } = await get('/robots.txt');
  assert.equal(status, 200);
  assert.match(body, /^Allow: \/$/m);
  assert.match(body, /^Disallow: \/api\/$/m);
  assert.doesNotMatch(body, /^Disallow: \/$/m);
  assert.ok(body.includes(`Sitemap: ${SITE}/sitemap.xml`));
});

test('structured data parses and its references resolve', () => {
  for (const path of INDEXED) {
    const blocks = all(pages.get(path).body, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
    assert.equal(blocks.length, 1, path);
    const graph = JSON.parse(blocks[0])['@graph'];
    const ids = new Set(graph.map((n) => n['@id']).filter(Boolean));
    for (const node of graph) {
      assert.ok(node['@type'], path);
      for (const value of Object.values(node))
        if (value?.['@id'] && Object.keys(value).length === 1) assert.ok(ids.has(value['@id']), `${path} ${value['@id']}`);
    }
    assert.equal(graph.some((n) => n['@type'] === 'BreadcrumbList'), path !== '/', path);
  }
});

test('no internal link or asset is broken', async () => {
  const targets = new Set();
  for (const { body } of pages.values())
    for (const url of all(body, /(?:href|src|poster)="(\/[^"/][^"]*|\/)"/g)) targets.add(url.split('#')[0] || '/');
  for (const url of targets) assert.equal((await get(url)).status, 200, url);
});

test('unknown addresses are real 404s, and trailing slashes redirect permanently', async () => {
  for (const path of ['/nope', '/work/nope']) {
    const { status, body } = await get(path);
    assert.equal(status, 404, path);
    assert.match(meta(body, 'robots') ?? '', /noindex/);
  }
  const slash = await get('/work/');
  assert.equal(slash.status, 308);
  assert.equal(slash.headers.get('location'), '/work');
});

test('the only public email is the studio domain address', () => {
  for (const [path, { body }] of pages) {
    const addresses = all(body, /([\w.+-]+@[\w-]+\.[\w.]*[a-z])/g).filter((a) => !a.endsWith('example.com'));
    for (const address of addresses) assert.equal(address, 'contact@studiocannelle.xyz', path);
  }
  assert.ok(pages.get('/contact').body.includes('mailto:contact@studiocannelle.xyz'));
  assert.ok(pages.get('/').body.includes('"email":"contact@studiocannelle.xyz"'));
});
