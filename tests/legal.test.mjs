// Prüfungen für Impressum und Datenschutz (zentral für alle Luport-Seiten). Ohne Abhängigkeiten: `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const strip = (html) => html.replace(/<!--[\s\S]*?-->/g, ' ');
const textOf = (html) => strip(html).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const hrefs = (html) => [...strip(html).matchAll(/\shref="([^"]*)"/g)].map((m) => m[1]);
const section = (html, id) => {
  const m = strip(html).match(new RegExp(`<section[^>]*\\sid="${id}"[\\s\\S]*?<\\/section>`));
  return m ? m[0] : '';
};
const MM_YT = 'https://www.youtube.com/@maxmarginexplains';

test('Impressum: gilt auch für die Social-Media-Auftritte „Max Margin“ (DE und EN), mit Link zum Kanal', () => {
  const html = read('impressum.html');
  const s = section(html, 'social-media');
  assert.ok(s, 'Abschnitt id="social-media" fehlt');
  const t = textOf(s);
  assert.ok(t.includes('Dieses Impressum gilt auch für die Social-Media-Auftritte „Max Margin“'));
  assert.ok(t.includes('This notice also covers the “Max Margin” social media channels'));
  assert.ok(hrefs(s).includes(MM_YT), 'YouTube-Link fehlt');
});

test('Impressum: KI-Hinweis zu Max Margin (DE und EN)', () => {
  const t = textOf(read('impressum.html'));
  assert.ok(t.includes('„Max Margin“ ist eine erfundene, KI-animierte Figur.'));
  assert.ok(t.includes('keine Anlage-, Finanz- oder Rechtsberatung'));
  assert.ok(t.includes('Max Margin is a fictional, AI-animated host.'));
});

test('Impressum: bisherige Pflichtangaben bleiben unverändert', () => {
  const t = textOf(read('impressum.html'));
  for (const s of ['Angaben gemäß § 5 DDG', 'Fabrizio La Verde', 'Leuschnerstraße 23', '67063 Ludwigshafen am Rhein',
    'luport.games@gmail.com', 'Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV', 'Haftungshinweis'])
    assert.ok(t.includes(s), `„${s}“ fehlt`);
});

test('Datenschutz: bisherige Abschnitte bleiben, Luport Studio verweist auf die eigene Erklärung', () => {
  const html = read('datenschutz.html');
  const t = textOf(html);
  for (const s of ['1. Verantwortlicher', '3. Hosting bei GitHub Pages', '4. Keine Cookies, kein Tracking',
    '5. YouTube-Videos', '7. Kontaktaufnahme', '8. Deine Rechte', '9. Widerspruchsrecht'])
    assert.ok(t.includes(s), `bestehender Abschnitt „${s}“ fehlt`);
  const links = hrefs(html).filter((h) => h === 'https://studio.luport.de/privacy/');
  assert.equal(links.length, 2, 'Verweis auf die Studio-Datenschutzerklärung fehlt (DE und EN)');
});

test('keine Platzhalter in eckigen Klammern', () => {
  for (const p of ['impressum.html', 'datenschutz.html']) {
    const m = textOf(read(p)).match(/\[[^\]]*\]/);
    assert.equal(m, null, `${p}: Platzhalter ${m && m[0]}`);
  }
});

test('jedes data-lang-Element im Social-Media-Abschnitt hat ein Gegenstück', () => {
  for (const p of ['impressum.html']) {
    const s = section(read(p), 'social-media');
    const de = (s.match(/data-lang="de"/g) || []).length, en = (s.match(/data-lang="en"/g) || []).length;
    assert.ok(de > 0 && de === en, `${p}: DE ${de} / EN ${en}`);
  }
});

test('Rechtsseiten zeigen den Inhalt in einer Karte mit Rahmen wie die Viewer-Box (Border, Radius 16px, Hintergrund, Innenabstand)', () => {
  for (const p of ['impressum.html', 'datenschutz.html']) {
    const html = readFileSync(join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), p), 'utf8');
    assert.match(html, /<div class="legal">/, `${p}: Container .legal fehlt`);
    const rule = (html.match(/\.legal\{[^}]*\}/) || [''])[0];
    for (const d of ['border:1px solid color-mix(in srgb,var(--neon) 75%,transparent)', 'border-radius:16px', 'background:#020306', 'padding:'])
      assert.ok(rule.includes(d), `${p}: ${d} fehlt`);
  }
});
