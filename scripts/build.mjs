import { cp, mkdir, rm, access, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { basename, dirname, extname, join, relative } from 'node:path';

// GitHub Pages serves the repository root. Generate content-addressed asset
// names in assets/, rewrite each page's references, then copy the same public
// files to dist for local/static builds. Earlier asset versions are retained so a
// cached HTML document still has its styles.
//
// Pages:
//   index.html     — the shelf: pick a design as a book (self-contained, no build)
//   gravity/index.html — Gravity design (the default design; sources stay at the root as gravity.css / gravity.js)
//   teamwork/index.html — Teamwork design (the previous portfolio; /orbit/ redirects here)
//   particle/index.html, shard/index.html, 386/index.html and 98/index.html are self-contained and need no build
const pages = [
  { html: 'gravity/index.html', sources: ['gravity.css', 'gravity.js'] },
  { html: 'teamwork/index.html', sources: ['teamwork/portfolio.css', 'teamwork/navigation.js', 'teamwork/hero.css', 'teamwork/hero-motion.js', 'teamwork/cursor-build.css', 'teamwork/cursor-build.js'] },
];

await mkdir('assets', { recursive: true });
for (const page of pages) {
  let html = await readFile(page.html, 'utf8');
  const toRoot = relative(dirname(page.html), '.') || '.';
  for (const file of page.sources) {
    const content = await readFile(file);
    const hash = createHash('sha256').update(content).digest('hex').slice(0, 12);
    const extension = extname(file);
    const stem = basename(file, extension);
    const output = 'assets/' + stem + '.' + hash + extension;
    await writeFile(output, content);
    const ref = (toRoot === '.' ? './' : toRoot + '/') + output;
    const previous = new RegExp('(^|/)assets/' + stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\.[0-9a-f]{12}' + extension.replace('.', '\\.') + '$');
    let found = false;
    html = html.replace(/\b(href|src)="([^"]+)"/g, (match, attribute, url) => {
      const clean = url.split('?')[0];
      const isSource = clean === './' + basename(file) || clean === basename(file);
      if (!isSource && !previous.test(clean)) return match;
      found = true;
      return attribute + '="' + ref + '"';
    });
    if (!found) throw new Error('Missing HTML reference for ' + file + ' in ' + page.html);
  }
  await writeFile(page.html, html);
}

const publicFiles = ['index.html', 'gravity/index.html', 'nocss', 'styles.css', 'script.js', 'assets', 'itpt-demo', 'chronote-demo', 'christmas', 'teamwork/index.html', 'orbit/index.html', 'particle', 'library', 'shard', '386', '98', 'v1/index.html', 'v3/index.html'];
for (const file of publicFiles) await access(file);
await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
for (const file of publicFiles) await cp(file, join('dist', file), { recursive: true });
console.log('Static portfolio built (Gravity, Teamwork, Particle, Shard, 386, 98). Versioned assets and legacy cached-page assets included.');
