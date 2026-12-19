// Druckbogen mit einer QR-Karte pro Stein: karten/karten.pdf (A4, 4 Karten zu 90 × 130 mm).
// Dazu jeder QR-Code einzeln als SVG.   npm run karten
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import QRCode from 'qrcode';
import { chromium } from 'playwright';
import { SITE, BASE } from '../site.mjs';
import { steine } from '../src/steine.mjs';
import { pflaster } from './pflaster.mjs';

mkdirSync('karten', { recursive: true });
const b64 = (p) => readFileSync(p).toString('base64');
const marcellus = b64('node_modules/@fontsource/marcellus/files/marcellus-latin-400-normal.woff2');
const albert = b64('node_modules/@fontsource-variable/albert-sans/files/albert-sans-latin-wght-normal.woff2');

// Was außer dem Stein noch auf der Karte ist
const beiwerk = {
  julia: '<div class="fenster"></div>',
  kevin: '<svg class="strahl" viewBox="0 0 90 130"><path d="M0 49 60 41" stroke="#fff" stroke-width=".45"/></svg>',
};

const karten = await Promise.all(steine.map(async (s) => {
  const url = `${SITE}${BASE}/${s.id}/`;
  writeFileSync(`karten/qr-${s.ordner}.svg`, await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 4 }));
  // Auf der Karte trägt der Code ihre Farben: dunkle Punkte auf hellem Feld
  const { grund, text } = s.farben;
  const hell = parseInt(grund.slice(1, 3), 16) > 128;
  const qr = pflaster(url, hell ? text : grund, hell ? null : text, s.karte.muster);
  return `<article style="background:${grund};color:${text}">
    ${beiwerk[s.ordner] ?? ''}<img src="data:image/webp;base64,${b64(`scripts/karten/${s.ordner}.webp`)}" alt="">
    ${s.ordner === 'petra' ? `<div class="verlauf" style="background:linear-gradient(to top,${grund} 72%,transparent)"></div>` : ''}
    <p class="fuer">Für ${s.anrede ?? s.name}</p>
    <h1>${s.modell}</h1>
    <p class="satz">${s.karte.satz}</p><p class="weg">Zur Bedienungsanleitung</p>
    <div class="qr"${hell ? ' style="width:27mm;height:27mm"' : ''}>${qr}</div></article>`;
}));

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${marcellus})}
@font-face{font-family:A;font-weight:100 900;src:url(data:font/woff2;base64,${albert})}
@page{size:A4;margin:0}*{margin:0;box-sizing:border-box}
body{width:210mm;height:297mm;display:grid;grid-template-columns:90mm 90mm;gap:6mm;place-content:center;
 font:400 10.5pt/1.4 A;-webkit-print-color-adjust:exact}
article{position:relative;width:90mm;height:130mm;overflow:hidden}
article>*{position:absolute}
img,.strahl{left:0;top:0;width:90mm;height:130mm}
.verlauf{left:0;right:0;bottom:0;height:66mm}
.fenster{left:20mm;top:15mm;width:50mm;height:60mm;border-radius:21mm;background:#e8f0f3}
.fuer{left:7mm;top:7mm;font:400 13pt/1 M}
h1{left:6.6mm;bottom:38.5mm;font:400 37pt/1 M;letter-spacing:-.035em;white-space:nowrap}
.satz{left:7mm;top:97mm;width:42mm;white-space:pre-line}
.weg{left:7mm;bottom:6.4mm;font-size:8.5pt}
.qr{right:7mm;bottom:7mm;width:30mm;height:30mm}
.qr svg{display:block;width:100%;height:100%}
</style>${karten.join('')}`;

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const page = await browser.newPage();
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: 'karten/karten.pdf', preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log('karten/karten.pdf');
for (const s of steine) console.log(`${s.name.padEnd(8)}${SITE}${BASE}/${s.id}/`);
