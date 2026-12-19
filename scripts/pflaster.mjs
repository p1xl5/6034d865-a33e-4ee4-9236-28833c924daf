// Zeichnet einen QR-Code aus kleinen, unregelmäßig behauenen Steinen.
import QRCode from 'qrcode';

/** Wiederholbarer Zufall, damit jede Karte bei jedem Lauf gleich aussieht */
function zufall(text) {
  let a = [...text].reduce((h, z) => Math.imul(h ^ z.charCodeAt(0), 16777619), 2166136261);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rechteck mit gebrochenen Ecken und leicht krummen Kanten */
function behauen(w, x, y, b, h, ecke, krumm, teile = 1) {
  const p = [];
  const seite = (x0, y0, x1, y1) => {
    const l = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / l, uy = (y1 - y0) / l;
    const a = ecke * (0.5 + w()), e = l - ecke * (0.5 + w());
    for (let i = 0; i <= teile; i++) {
      const s = a + ((e - a) * i) / teile, n = (w() - 0.5) * 2 * krumm;
      p.push(`${(x0 + ux * s - uy * n).toFixed(2)} ${(y0 + uy * s + ux * n).toFixed(2)}`);
    }
  };
  seite(x, y, x + b, y);
  seite(x + b, y, x + b, y + h);
  seite(x + b, y + h, x, y + h);
  seite(x, y + h, x, y);
  return `M${p.join('L')}Z`;
}

// Wie stark behauen wird. Die drei Eckrahmen nur dezent: Daran richten sich Scanner aus, ab etwa 0.4
// scheitern die ersten. Nach Änderungen immer mit dem Handy testen.
const punkt = 0.28, bruch = 0.25, kante = 0.03;

/**
 * dunkel = Steine, hell = Feld dahinter (null, wenn die Karte selbst hell genug ist)
 * muster = 0 bis 7, gleichwertige Schreibweisen desselben Codes (ohne Angabe automatisch)
 */
export function pflaster(url, dunkel, hell, muster) {
  const { size, data } = QRCode.create(url, { errorCorrectionLevel: 'M', maskPattern: muster }).modules;
  const w = zufall(url), rand = hell ? 3.6 : 0;
  const ecken = [[0, 0], [size - 7, 0], [0, size - 7]];
  const inEcke = (x, y) => ecken.some(([a, b]) => x >= a && x < a + 7 && y >= b && y < b + 7);
  const da = (x, y) => x >= 0 && y >= 0 && x < size && y < size && !!data[y * size + x];
  let d = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!da(x, y) || inEcke(x, y)) continue;
      // Nachbarn wachsen zusammen, nur freie Ecken sind abgeschlagen. Fugen würden das Scannen stören.
      const p = [];
      for (const [sx, sy, quer] of [[-1, -1, 1], [1, -1, 0], [1, 1, 1], [-1, 1, 0]]) {
        const ex = x + 0.5 + sx * 0.505, ey = y + 0.5 + sy * 0.505;
        if (da(x + sx, y) || da(x, y + sy) || da(x + sx, y + sy)) {
          p.push([ex, ey]);
          continue;
        }
        const a = [ex - sx * (punkt * (0.5 + w())), ey], b = [ex, ey - sy * (punkt * (0.5 + w()))];
        p.push(...(quer ? [b, a] : [a, b]));
      }
      d += `M${p.map((q) => q.map((n) => n.toFixed(2)).join(' ')).join('L')}Z`;
    }
  }
  let rahmen = '';
  for (const [x, y] of ecken) {
    rahmen += behauen(w, x, y, 7, 7, bruch, kante, 4) + behauen(w, x + 1, y + 1, 5, 5, bruch * 0.5, kante, 3);
    rahmen += behauen(w, x + 1.95, y + 1.95, 3.1, 3.1, bruch * 0.6, kante * 0.7, 2);
  }
  const g = size + 2 * rand;
  const feld = hell ? `<path fill="${hell}" d="${behauen(w, -rand, -rand, g, g, 1.5, 0.3, 9)}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" overflow="visible" viewBox="${-rand} ${-rand} ${g} ${g}">${feld}` +
    `<path fill="${dunkel}" d="${d}"/><path fill="${dunkel}" fill-rule="evenodd" d="${rahmen}"/></svg>`;
}
