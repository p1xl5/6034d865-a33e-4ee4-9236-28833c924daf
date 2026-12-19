// Erzeugt die Standbilder der 3D-Modelle (für Browser ohne WebGL und den Lichtversuch).
// Nur nötig, wenn das Modell oder der Anfang von "fahrt" in src/steine.mjs geändert wurde. Voraussetzung: npm run dev läuft.
//   node scripts/standbilder.mjs http://localhost:4321
import { chromium } from 'playwright';
import sharp from 'sharp';
import { BASE } from '../site.mjs';
import { steine } from '../src/steine.mjs';

const url = process.argv[2] ?? 'http://localhost:4321';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 1200 } });
for (const s of steine) {
  await page.goto(`${url}${BASE}/`);
  const png = await page.evaluate(async ({ s, pfad, basis, ansicht }) => {
    const { zeichner } = await import(pfad);
    const c = document.createElement('canvas');
    c.style.cssText = 'display:block;position:fixed;inset:0;width:1200px;height:1200px';
    document.body.append(c);
    const m = (d) => `${basis}/src/assets/steine/${s.ordner}/modell/${d}`;
    const male = await zeichner(c, { netz: m('modell.bin'), vorne: m('vorne.webp'), hinten: m('hinten.webp'), rand: m('rand.webp') }, s.farben);
    male({ drehX: 0, drehZ: 0, zielX: 0, zielY: 0, zielZ: 0, umgebung: 0.5, ...s.fahrt[0][1], zoom: 1.05, x: 0, y: 0, ...ansicht });
    return c.toDataURL('image/png').split(',')[1];
  }, { s, pfad: `${BASE}/src/scripts/stein.ts`, basis: BASE, ansicht: {} });
  await sharp(Buffer.from(png, 'base64')).webp({ quality: 84 }).toFile(`src/assets/steine/${s.ordner}/standbild.webp`);
  console.log(s.ordner);
}
await browser.close();
