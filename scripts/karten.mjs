// Druckbogen mit einer QR-Karte pro Stein: karten/karten.pdf (A4, 4 Karten zu 90 × 130 mm).
// Dazu jeder QR-Code einzeln als SVG.   npm run karten
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import QRCode from 'qrcode';
import { chromium } from 'playwright';
import { SITE, BASE } from '../site.mjs';
import { steine } from '../src/steine.mjs';

mkdirSync('karten', { recursive: true });
const b64 = (p) => readFileSync(p).toString('base64');
const schrift = b64('node_modules/@fontsource/marcellus/files/marcellus-latin-400-normal.woff2');

const karten = await Promise.all(steine.map(async (s) => {
  const url = `${SITE}${BASE}/${s.id}/`;
  const qr = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 4 });
  writeFileSync(`karten/qr-${s.ordner}.svg`, qr);
  const bild = b64(`src/assets/steine/${s.ordner}/standbild.webp`);
  return `<article style="background:${s.farben.grund};color:${s.farben.text}">
    <img src="data:image/webp;base64,${bild}" alt="">
    <h1>${s.modell}</h1><p>Für ${s.anrede ?? s.name}</p><div class="qr">${qr}</div></article>`;
}));

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:M;src:url(data:font/woff2;base64,${schrift})}
@page{size:A4;margin:0}*{margin:0;box-sizing:border-box}
body{width:210mm;height:297mm;display:grid;grid-template-columns:90mm 90mm;gap:6mm;place-content:center;
 font-family:M;-webkit-print-color-adjust:exact}
article{position:relative;width:90mm;height:130mm;overflow:hidden}
img{position:absolute;left:4mm;top:-6mm;width:82mm}
h1{position:absolute;left:7mm;bottom:42mm;font-weight:400;font-size:38pt;line-height:1;letter-spacing:-.035em;white-space:nowrap}
p{position:absolute;left:7.5mm;bottom:8mm;font-size:13pt}
.qr{position:absolute;right:7mm;bottom:7mm;width:29mm;height:29mm;background:#fff}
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
