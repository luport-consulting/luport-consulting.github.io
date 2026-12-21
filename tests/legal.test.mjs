// Prüfungen für Impressum und Datenschutz (zentral für alle Luport-Seiten). Ohne Abhängigkeiten: `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const strip = (html) => html.replace(/<!--[\s\S]*?-->/g, ' ');
const textOf = (html) => strip(html).replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const flat = (html) => textOf(html).replace(/\s+([.,;:)])/g, '$1');
const hrefs = (html) => [...strip(html).matchAll(/\shref="([^"]*)"/g)].map((m) => m[1]);
const section = (html, id) => {
  const m = strip(html).match(new RegExp(`<section[^>]*\\sid="${id}"[\\s\\S]*?<\\/section>`));
  return m ? m[0] : '';
};
const MM_YT = 'https://www.youtube.com/@maxmarginexplains';
const SC_YT = 'https://www.youtube.com/@ShelvedCases';

const IMPRESSUM_DE = ['Impressum', 'Angaben gemäß § 5 DDG', 'Fabrizio La Verde', 'Leuschnerstraße 23', '67063 Ludwigshafen am Rhein', 'Deutschland',
  'Kontakt', 'E-Mail: contact@luport.de', 'Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV', 'Fabrizio La Verde, Anschrift wie oben',
  'Geltungsbereich', 'Dieses Impressum gilt für die Websites luport.de und ihre Subdomains (Games, KI, Studio, Beratung).',
  'Social-Media-Kanäle', 'Dieses Impressum gilt für:', 'YouTube: https://www.youtube.com/@maxmarginexplains', 'YouTube: https://www.youtube.com/@ShelvedCases',
  'Hinweis zu KI-Inhalten', 'Ein Teil unserer Inhalte, darunter Figuren, Stimmen, Bilder und Videos, wird mithilfe künstlicher Intelligenz erstellt oder bearbeitet. KI-generierte Inhalte sind auf der jeweiligen Plattform als solche gekennzeichnet. Dargestellte Figuren sind erfunden. Unsere Inhalte dienen der Information und Unterhaltung und sind keine Anlage-, Finanz- oder Rechtsberatung.',
  'Haftung für Links', 'Unsere Angebote enthalten Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich.',
  'Datenschutz', 'Unsere Datenschutzerklärung finden Sie unter https://luport.de/privacy.html'];
const IMPRESSUM_EN = ['Legal Notice', 'Information according to § 5 DDG (German Digital Services Act)', 'Leuschnerstraße 23', 'Germany',
  'Contact', 'Email: contact@luport.de', 'Responsible for content according to § 18 (2) MStV', 'Fabrizio La Verde, address as above',
  'Scope', 'This legal notice applies to the websites luport.de and its subdomains (games, AI, studio, consulting).',
  'Social media channels', 'This legal notice applies to:', 'YouTube: https://www.youtube.com/@maxmarginexplains', 'YouTube: https://www.youtube.com/@ShelvedCases',
  'Note on AI content', 'Some of our content, including characters, voices, images and videos, is created or edited with the help of artificial intelligence. AI-generated content is labeled as such on the respective platform. The characters shown are fictional. Our content is for information and entertainment only and is not investment, financial or legal advice.',
  'Liability for links', 'Our pages contain links to external third-party websites whose content we cannot control. The respective provider or operator is always responsible for the content of linked pages.',
  'Privacy', 'Our privacy policy is available at https://luport.de/privacy.html'];
const langText = (html, l) => textOf([...strip(html).matchAll(new RegExp(`<(h1|h2|p|li)[^>]*data-lang="${l}"[^>]*>[\\s\\S]*?<\\/\\1>`, 'g'))].map((m) => m[0]).join(' '));

test('Impressum DE: Wortlaut des Nutzers vom 21.12.2026', () => {
  const t = langText(read('impressum.html'), 'de');
  for (const s of IMPRESSUM_DE) assert.ok(t.includes(s), `DE: „${s}“ fehlt`);
});

test('Impressum EN: Wortlaut des Nutzers vom 21.12.2026', () => {
  const t = langText(read('impressum.html'), 'en');
  for (const s of IMPRESSUM_EN) assert.ok(t.includes(s), `EN: „${s}“ fehlt`);
});

test('Impressum: Social-Media-Abschnitt mit id, YouTube verlinkt, Instagram/Facebook nicht sichtbar', () => {
  const html = read('impressum.html');
  const s = section(html, 'social-media');
  assert.ok(s, 'Abschnitt id="social-media" fehlt');
  assert.ok(hrefs(s).includes(MM_YT), 'YouTube-Link fehlt');
  assert.ok(hrefs(s).includes(SC_YT), 'YouTube-Link Shelved Cases fehlt');
  assert.ok(hrefs(s).indexOf(SC_YT) > hrefs(s).indexOf(MM_YT), 'Shelved Cases nach Max Margin');
  const t = textOf(html);
  assert.ok(!/Instagram|Facebook/.test(t), 'Instagram/Facebook darf noch nicht sichtbar sein');
  assert.ok(/Instagram/.test(html), 'Instagram/Facebook als Kommentar vorbereiten');
});

test('Impressum: Datenschutz-Links zeigen auf privacy.html', () => {
  const h = hrefs(read('impressum.html'));
  assert.ok(h.includes('https://luport.de/privacy.html'));
  assert.ok(!h.some((x) => x.includes('datenschutz') || x.includes('privacy/')));
});

const SM_DE = 'Wir betreiben Auftritte auf YouTube (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland), Instagram und Facebook (Meta Platforms Ireland Limited, Merrion Road, Dublin 4, Irland) sowie ggf. weiteren Plattformen. Die Plattformen verarbeiten Daten der Besucherinnen und Besucher nach ihren eigenen Datenschutzbestimmungen. Wir erhalten nur zusammengefasste Statistiken (z. B. Aufrufe, Herkunftsländer), keine Daten einzelner Personen. Für Seiten-Statistiken bei Facebook und Instagram sind wir mit Meta gemeinsam verantwortlich (Art. 26 DSGVO; https://www.facebook.com/legal/terms/page_controller_addendum). Rechtsgrundlage: berechtigtes Interesse an der Darstellung unserer Inhalte (Art. 6 Abs. 1 lit. f DSGVO). Die aktuellen Kanäle sind im Impressum aufgeführt.';
const APP_DE = ['Wir nutzen eigene, interne Werkzeuge, die über die offiziellen Schnittstellen der Plattformen (z. B. YouTube Data API, YouTube Analytics API, Meta Graph API) ausschließlich eigene Inhalte auf unseren eigenen Konten veröffentlichen und deren Statistiken lesen. Diese Werkzeuge werden nicht von Dritten genutzt und verarbeiten keine personenbezogenen Daten anderer Personen; sie lesen weder Profile noch Nachrichten noch Kommentare Dritter.',
  'Datenlöschung: Unsere Werkzeuge speichern keine Nutzerdaten. Wer dennoch eine Löschung verlangen möchte, schreibt an contact@luport.de.'];

test('privacy.html: zentrale Erklärung mit allen bisherigen Abschnitten, Geltungsbereich inklusive Studio', () => {
  const html = read('privacy.html');
  const t = textOf(html);
  for (const s of ['1. Verantwortlicher', '2. Geltungsbereich', '3. Hosting bei GitHub Pages', '4. Keine Cookies, kein Tracking',
    '5. YouTube-Videos', '6. Externe Links', '7. Unsere Social-Media-Auftritte', '8. Eigene Veröffentlichungs-Werkzeuge (Apps und Schnittstellen)',
    '9. Kontaktaufnahme', '10. Deine Rechte', '11. Widerspruchsrecht',
    '1. Controller', '7. Our social media channels', '8. Our own publishing tools (apps and interfaces)', '11. Right to object'])
    assert.ok(t.includes(s), `Abschnitt „${s}“ fehlt`);
  assert.ok(t.includes('studio.luport.de'), 'Studio im Geltungsbereich');
  assert.ok(!hrefs(html).some((h) => h.includes('studio.luport.de/privacy')), 'kein Verweis auf eine Studio-Erklärung');
  assert.match(html, /<link rel="canonical" href="https:\/\/luport.de\/privacy.html">/);
  assert.ok(html.includes('href="css/detail-base.css"'));
});

test('privacy.html: Abschnitte #social-media und #meta-app im Wortlaut, Anker in beiden Sprachen sichtbar', () => {
  const html = read('privacy.html');
  const sm = section(html, 'social-media'), app = section(html, 'meta-app');
  assert.ok(sm && app, 'Abschnitte mit id fehlen');
  for (const s of [sm, app]) assert.doesNotMatch(s.slice(0, s.indexOf('>')), /data-lang/, 'Anker darf nicht an eine Sprache gebunden sein');
  assert.ok(flat(sm).includes(SM_DE));
  for (const a of APP_DE) assert.ok(flat(app).includes(a), a.slice(0, 40));
  assert.ok(hrefs(sm).includes('https://www.facebook.com/legal/terms/page_controller_addendum'));
  assert.ok(hrefs(sm).includes('impressum.html#social-media'));
  for (const s of [sm, app]) {
    const de = (s.match(/data-lang="de"/g) || []).length, en = (s.match(/data-lang="en"/g) || []).length;
    assert.ok(de > 0 && de === en, `DE ${de} / EN ${en}`);
  }
  assert.ok(textOf(app).includes('Data deletion: Our tools do not store any user data.'));
  assert.ok(textOf(sm).includes('joint controllers with Meta'));
});

test('alte Datenschutzseiten sind entfernt, keine Weiterleitung', () => {
  for (const p of ['datenschutz.html', 'privacy/index.html']) assert.ok(!existsSync(join(ROOT, p)), `${p} existiert noch`);
});

test('Kontakt-E-Mail ist contact@luport.de (Nutzer, 21.12.2026), die alte Adresse kommt nicht mehr vor', () => {
  for (const p of ['impressum.html', 'privacy.html', 'index.html']) for (const old of ['luport.games', 'luport.dev'].map((u) => u + '@gmail.com')) assert.ok(!read(p).includes(old), `${p}: alte Adresse ${old}`);
  assert.ok(read('privacy.html').includes('mailto:contact@luport.de'));
});

test('Startseite und Impressum verlinken den Datenschutz unter privacy.html', () => {
  for (const p of ['index.html', 'impressum.html']) {
    const h = hrefs(read(p));
    assert.ok(h.includes('privacy.html') || h.includes('https://luport.de/privacy.html'), p);
    assert.ok(!h.some((x) => /datenschutz|privacy\//.test(x)), p);
  }
});

test('keine Platzhalter in eckigen Klammern', () => {
  for (const p of ['impressum.html', 'privacy.html']) {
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
  for (const p of ['impressum.html', 'privacy.html']) {
    const html = readFileSync(join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), p), 'utf8');
    assert.match(html, /<div class="legal">/, `${p}: Container .legal fehlt`);
    const rule = (html.match(/\.legal\{[^}]*\}/) || [''])[0];
    for (const d of ['border:1px solid color-mix(in srgb,var(--neon) 75%,transparent)', 'border-radius:16px', 'background:#020306', 'padding:'])
      assert.ok(rule.includes(d), `${p}: ${d} fehlt`);
  }
});

test('Abschnitte in der Rechtskarte ohne Abstand und Trennlinie der Detailseiten', () => {
  for (const p of ['impressum.html', 'privacy.html']) assert.match(read(p), /\.legal section\{padding:0;border:0\}/);
});

test('lange Überschrift bricht auf dem Handy nicht mitten im Wort (kleinere h1, Silbentrennung)', () => {
  for (const p of ['impressum.html', 'privacy.html']) {
    const h = read(p);
    assert.match(h, /\.legal h1\{[^}]*hyphens:auto[^}]*overflow-wrap:normal/, p);
    assert.match(h, /\.legal h1\{font-size:1\.35rem\}\}\n<\/style>/, p);
  }
});
