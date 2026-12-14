#!/usr/bin/env node
// Static site build, standard library only. No dependencies, no install step.
//
//   node build.mjs          write the pages from src/ to their public paths
//   node build.mjs --check  build in memory and fail if any file on disk differs
//
// A page is src/pages/<name>.html: front matter (key: value lines between ---
// lines), then the page body. Partials in src/partials/ are included with
// {{> name}}; a language partial (name.en.html, name.da.html) is picked by the
// page's lang. The output is committed, so the existing deploy (copy the repo)
// keeps working without a build step on the host.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SITE = 'https://vaerksted.ai';
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const FONTS = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600&display=swap';
// Protokol shows in the nav, the tools row and the footer only while this is true. One switch, one commit.
const PROTOKOL_LIVE = true;
// Sindre AI publishes the Maskin code, so "Sindre AI" and the sindre-ai repo URL are allowed; a bare mention of the retired name is not.
const REMOVED = /\b(saga|hugin|rask|syntheticpractitioner)\b|\bsindre\b(?![\s-]+ai\b)/i;
const BANNED = /på et tidligt stadie|før udgivelse|early-stage|in the forge|i smedjen/i;

const cssHash = createHash('sha256').update(read('assets/site.css')).digest('hex').slice(0, 8);
const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function parse(file) {
  const m = read(`src/pages/${file}`).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const fm = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) fm[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { fm, body: m[2] };
}

function include(text, lang, vars) {
  return text.replace(/\{\{> ([\w-]+)\}\}/g, (_, name) => {
    const p = existsSync(join(ROOT, `src/partials/${name}.${lang}.html`)) ? `${name}.${lang}.html` : `${name}.html`;
    return include(read(`src/partials/${p}`).replace(/\n$/, ''), lang, vars);
  }).replace(/\{\{([A-Z_]+)\}\}/g, (all, k) => (k in vars ? vars[k] : all));
}

function render(file) {
  const { fm, body } = parse(file);
  const lang = fm.lang;
  const url = fm.out === 'index.html' ? '/' : '/' + fm.out.replace(/index\.html$/, '');
  const isError = fm.noindex === 'true';
  const mailPath = isError ? '404' : encodeURIComponent(url.slice(1));
  const twin = fm.twin || (lang === 'en' ? '/da/' : '/');
  const en = lang === 'en' ? url : twin;
  const da = lang === 'da' ? url : twin;
  const image = `${SITE}/${fm.ogimage || 'og-image.png?v=2'}`;

  const jsonld = [...body.matchAll(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g)].map((m) => '  ' + m[0]);
  const bodyHtml = body.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '\n');

  // FAQPage JSON-LD is generated from the visible FAQ, so the two cannot disagree.
  const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
  const faq = [...bodyHtml.matchAll(/<details>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g)]
    .map((m) => ({ '@type': 'Question', name: text(m[1]), acceptedAnswer: { '@type': 'Answer', text: text(m[2]) } }));
  const extra = [];
  if (faq.length) extra.push({ '@type': 'FAQPage', inLanguage: lang, mainEntity: faq });
  if (fm.crumbs) extra.push({ '@type': 'BreadcrumbList', itemListElement: fm.crumbs.split(';').map((c, i) => {
    const [name, path] = c.split('|');
    return { '@type': 'ListItem', position: i + 1, name, item: SITE + path };
  }) });
  if (extra.length) jsonld.push('  <script type="application/ld+json">\n' + JSON.stringify({ '@context': 'https://schema.org', '@graph': extra }, null, 2) + '\n  </script>');

  const canonicalTags = isError ? '' : [
    `  <link rel="canonical" href="${SITE}${url}">`,
    ...(fm.pair === 'true' ? [
      `  <link rel="alternate" hreflang="en" href="${SITE}${en}">`,
      `  <link rel="alternate" hreflang="da" href="${SITE}${da}">`,
      `  <link rel="alternate" hreflang="x-default" href="${SITE}${en}">`] : []),
  ].join('\n');

  const vars = {
    LANG: lang, TITLE: fm.title, DESCRIPTION: escAttr(fm.description), ROBOTS: isError ? 'noindex, follow'
      : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1',
    CANONICAL_TAGS: canonicalTags,
    OGTYPE: fm.ogtype || 'website', OGTITLE: escAttr(fm.ogtitle || fm.title), OGDESCRIPTION: escAttr(fm.ogdescription || fm.description),
    OGURL: isError ? '' : `  <meta property="og:url" content="${SITE}${url}">\n`, OGIMAGE: image, OGALT: escAttr(fm.ogalt || (lang === 'da' ? 'Værksted-ordmærke i en gylden runering' : 'Værksted wordmark inside a gold rune ring')),
    OGLOCALE: lang === 'da' ? 'da_DK' : 'en_DK', OGLOCALE_ALT: lang === 'da' ? 'en_DK' : 'da_DK',
    FONTS: FONTS,
    CSSHASH: cssHash, JSONLD: jsonld.join('\n'), PAGETYPE: fm.type || 'other',
    PATH: mailPath, TWIN: twin,
    BACK: fm.back === 'cases' ? '<p class="back"><a class="textlink" href="' + (lang === 'da' ? '/da/cases/' : '/cases/') + '">' + (lang === 'da' ? 'Tilbage til cases' : 'Back to cases') + '</a></p>' : '',
  };
  const indented = bodyHtml.trim().replace(/^(?=.)/gm, '      ');
  const html = [
    '{{> head}}', '<body>', '  <div class="container">', '', '{{> header}}', '', '    <main>', indented, '    </main>', '',
    '{{> footer}}', '', '  </div>', '</body>', '</html>', '',
  ].join('\n');
  const built = include(html, lang, vars).replace(/[ \t]*<!--protokol-->([\s\S]*?)<!--\/protokol-->/g, (_, inner) => PROTOKOL_LIVE ? inner : '');
  return { out: fm.out, html: built, url, updated: fm.updated, sitemap: !isError };
}

const pages = readdirSync(join(ROOT, 'src/pages')).filter((f) => f.endsWith('.html')).sort().map(render);

// sitemap.xml: one entry per indexable page, so a page cannot be missing from it
const order = ['/', '/advisory/', '/training/', '/da/', '/da/ai-raadgivning/', '/da/ai-kursus/', '/da/ai-forordningen/', '/da/ai-implementering/', '/da/ai-stress/', '/cases/', '/cases/maskin/', '/cases/skjald/', '/da/cases/', '/da/cases/maskin/', '/da/cases/skjald/'];
const listed = pages.filter((p) => p.sitemap).sort((a, b) => order.indexOf(a.url) - order.indexOf(b.url));
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  listed.map((p) => `  <url>\n    <loc>${SITE}${p.url}</loc>\n    <lastmod>${p.updated}</lastmod>\n  </url>\n`).join('') + '</urlset>\n';

const files = [...pages.map((p) => [p.out, p.html]), ['sitemap.xml', sitemap]];

// Checks that run on every build
const problems = [];
for (const [out, html] of files) {
  if (/\{\{[A-Z_>]/.test(html)) problems.push(`${out}: unresolved placeholder`);
  if (out.endsWith('.html')) {
    if (REMOVED.test(html)) problems.push(`${out}: mentions a removed product`);
    if (BANNED.test(html)) problems.push(`${out}: status wording that is not allowed`);
    if (/[–—]/.test(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, ''))) problems.push(`${out}: dash character in visible text or meta`);
    if (!/<h1[ >]/.test(html)) problems.push(`${out}: no h1`);
    const btn = html.match(/<button class="menu-btn"[^>]*aria-controls="([\w-]+)"/);
    if (!btn || !/aria-expanded="false"/.test(html) || !html.includes(`id="${btn[1]}"`)) problems.push(`${out}: menu button missing or not wired to its panel`);
  }
}
const urls = new Set(listed.map((p) => p.url));
for (const p of pages) for (const [, href] of p.html.matchAll(/href="(\/[^"#?]*)/g)) {
  if (/\.[a-z0-9]+$/.test(href)) continue;
  if (!urls.has(href) && href !== '/404') problems.push(`${p.out}: links to ${href}, which is not a page`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

if (process.argv.includes('--check')) {
  const stale = files.filter(([out, html]) => !existsSync(join(ROOT, out)) || read(out) !== html).map(([out]) => out);
  if (stale.length) { console.error('Out of date, run: node build.mjs\n' + stale.join('\n')); process.exit(1); }
  console.log(`ok: ${files.length} files match src/`);
} else {
  for (const [out, html] of files) {
    mkdirSync(dirname(join(ROOT, out)), { recursive: true });
    writeFileSync(join(ROOT, out), html);
  }
  console.log(`wrote ${files.length} files`);
}
