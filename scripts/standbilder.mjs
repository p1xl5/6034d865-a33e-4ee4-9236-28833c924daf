// Erzeugt aus den 3D-Modellen die Standbilder (für Browser ohne WebGL und Kevins Lichtstrahl)
// und die Bilder für die gedruckten Karten (scripts/karten/).
// Nur nötig, wenn das Modell, der Anfang von "fahrt" oder "karte" in src/steine.mjs geändert wurde.
// Voraussetzung: npm run dev läuft.
//   node scripts/standbilder.mjs http://localhost:4321
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { BASE } from '../site.mjs';
import { steine } from '../src/steine.mjs';

const url = process.argv[2] ?? 'http://localhost:4321';
mkdirSync('scripts/karten', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });

async function bild(s, ansicht, breite, hoehe, dichte, ziel) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: dichte });
  await page.goto(`${url}${BASE}/`);
  const png = await page.evaluate(async ({ s, basis, ansicht, breite, hoehe }) => {
    const { zeichner } = await import(`${basis}/src/scripts/stein.ts`);
    const c = document.createElement('canvas');
    c.style.cssText = `display:block;position:fixed;inset:0;width:${breite}px;height:${hoehe}px`;
    document.body.append(c);
    const m = (d) => `${basis}/src/assets/steine/${s.ordner}/modell/${d}`;
    const male = await zeichner(c, { netz: m('modell.bin'), vorne: m('vorne.webp'), hinten: m('hinten.webp'), rand: m('rand.webp') }, s.farben);
    male({ drehX: 0, drehZ: 0, zielX: 0, zielY: 0, zielZ: 0, umgebung: 0.5, ...ansicht });
    return c.toDataURL('image/png').split(',')[1];
  }, { s, basis: BASE, ansicht, breite, hoehe });
  await sharp(Buffer.from(png, 'base64')).webp({ quality: 86 }).toFile(ziel);
  await page.close();
}

// Nach einer Änderung lädt der Dev-Server die Seite einmal neu, dann hilft ein zweiter Versuch
const sicher = (...a) => bild(...a).catch(() => bild(...a));
for (const s of steine) {
  await sicher(s, { ...s.fahrt[0][1], zoom: 1.05, x: 0, y: 0 }, 1200, 1200, 1, `src/assets/steine/${s.ordner}/standbild.webp`);
  await sicher(s, s.karte.ansicht, 900, 1300, 2, `scripts/karten/${s.ordner}.webp`);
  console.log(s.ordner);
}
await browser.close();
