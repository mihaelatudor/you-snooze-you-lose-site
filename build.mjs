// Builds the static site into docs/ (GitHub Pages serves main /docs). Run: npm run build
import { mkdirSync, readFileSync, writeFileSync, rmSync, cpSync } from 'node:fs';
import { marked } from 'marked';

// Shows a "draft" banner on every page. Set to false after the lawyer review.
const IS_DRAFT = true;
const OUT = 'docs';
const PAGES = ['privacy', 'terms', 'support', 'delete-account'];

const LANGS = {
  en: {
    prefix: '',
    other: 'ro',
    switchLabel: 'Română',
    nav: { privacy: 'Privacy', terms: 'Terms', support: 'Support', 'delete-account': 'Delete account' },
    tagline: 'The alarm that charges you for every snooze. Stop it, and you save.',
    draft: 'Draft. These texts are not in effect yet. A lawyer reviews them before launch.',
    home: 'Home',
  },
  ro: {
    prefix: 'ro/',
    other: 'en',
    switchLabel: 'English',
    nav: { privacy: 'Confidențialitate', terms: 'Termeni', support: 'Asistență', 'delete-account': 'Șterge contul' },
    tagline: 'Alarma care te costă la fiecare snooze. Oprește-o și economisești.',
    draft: 'Ciornă. Aceste texte nu sunt încă în vigoare. Un avocat le verifică înainte de lansare.',
    home: 'Acasă',
  },
};

function escapeHtml(text) {
  return text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
}

// On a phone, CSS shows each table row as a card. Each cell then needs its column name, so it is
// copied from the header into a data-label attribute.
function labelTableCells(html) {
  return html.replace(/<table>[\s\S]*?<\/table>/g, (table) => {
    const labels = [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((match) =>
      escapeHtml(match[1].replace(/<[^>]+>/g, '').trim()),
    );
    return table.replace(/<tr>([\s\S]*?)<\/tr>/g, (row, cells) => {
      let column = 0;
      const labelled = cells.replace(/<td([^>]*)>/g, (_cell, attributes) => {
        const label = labels[column] ?? '';
        column += 1;
        return `<td${attributes} data-label="${label}">`;
      });
      return `<tr>${labelled}</tr>`;
    });
  });
}

// Links in the markdown are relative to a page folder (../terms/), so every page lives one level down.
function layout({ lang, title, body, page, root }) {
  const strings = LANGS[lang];
  const otherPrefix = LANGS[strings.other].prefix;
  const switchHref = `${root}${otherPrefix}${page ? `${page}/` : ''}`;
  const nav = PAGES.map(
    (slug) =>
      `<a href="${root}${strings.prefix}${slug}/"${slug === page ? ' aria-current="page"' : ''}>${strings.nav[slug]}</a>`,
  ).join('');
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="color-scheme" content="light dark">
<link rel="icon" type="image/png" href="${root}assets/icon.png">
<link rel="stylesheet" href="${root}assets/site.css">
</head>
<body>
<header class="top">
  <a class="brand" href="${root}${strings.prefix}"><img src="${root}assets/cheeky.png" alt="" width="40" height="40"><span>You Snooze, You Lose!</span></a>
  <a class="lang" href="${switchHref}" hreflang="${strings.other}">${strings.switchLabel}</a>
</header>
<nav class="tabs" aria-label="${strings.home}">${nav}</nav>
${IS_DRAFT ? `<p class="draft" role="note">${strings.draft}</p>` : ''}
<main>
${body}
</main>
<footer>© [COMPANY LEGAL NAME] · <a href="${root}${strings.prefix}support/">${strings.nav.support}</a></footer>
</body>
</html>
`;
}

function homeBody(lang) {
  const strings = LANGS[lang];
  const cards = PAGES.map((slug) => `<a class="card" href="${slug}/">${strings.nav[slug]}<span aria-hidden="true">→</span></a>`).join('\n');
  return `<section class="hero">
<img src="${lang === 'en' ? '' : '../'}assets/cheeky.png" alt="" width="160" height="160">
<h1>You Snooze, You Lose!</h1>
<p>${strings.tagline}</p>
</section>
<div class="cards">
${cards}
</div>`;
}

function write(path, html) {
  mkdirSync(path, { recursive: true });
  writeFileSync(`${path}/index.html`, html);
}

rmSync(OUT, { recursive: true, force: true });
cpSync('assets', `${OUT}/assets`, { recursive: true });
writeFileSync(`${OUT}/.nojekyll`, '');

for (const lang of Object.keys(LANGS)) {
  const { prefix } = LANGS[lang];
  const homeRoot = lang === 'en' ? '' : '../';
  write(`${OUT}/${prefix}`, layout({ lang, title: 'You Snooze, You Lose!', body: homeBody(lang), page: '', root: homeRoot }));
  for (const page of PAGES) {
    const markdown = readFileSync(`content/${lang}/${page}.md`, 'utf8');
    const title = markdown.match(/^# (.+)$/m)?.[1] ?? 'You Snooze, You Lose!';
    const root = lang === 'en' ? '../' : '../../';
    write(`${OUT}/${prefix}${page}`, layout({ lang, title, body: labelTableCells(marked.parse(markdown)), page, root }));
  }
}
console.log('Built site into docs/');
