// Scroll-Regie: Der Scrollweg ist ein Tag auf dem Hochplateau. Das Licht zieht einmal
// um den Stein, dabei dreht er sich von der Vorder- zur Rückseite.
import { zeichner, type Ansicht, type Modell } from './stein';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);

// 0.00–0.16  Auftakt mit Modellname
// 0.22–0.42  Szene 1: Vorderseite, Licht von der Seite
// 0.46–0.66  Szene 2: ganz nah heran
// 0.70–0.94  Szene 3: Rückseite im letzten Licht
const FENSTER: [number, number][] = [[-1, 0.16], [0.22, 0.42], [0.46, 0.66], [0.7, 2]];

type Bild = [number, Ansicht];
const GRUND: Ansicht = {
  drehY: 0, drehX: 0, drehZ: 0, zoom: 1, zielX: 0, zielY: 0, zielZ: 0, x: 0, y: 0, lichtAz: -60, lichtEl: 30, umgebung: 0.5,
};

/** Fehlende Werte gelten vom vorigen Bild weiter. Versatz x zählt nur quer, y nur hoch. */
function regie(fahrt: [number, Partial<Ansicht>][], hoch: boolean): Bild[] {
  let letzte = GRUND;
  return fahrt.map(([p, teil]) => {
    letzte = { ...letzte, ...teil };
    const auftakt = p === 0; // Platz für den großen Namen lassen
    return [p, {
      ...letzte,
      zoom: letzte.zoom * (auftakt ? (hoch ? 0.92 : 0.8) : 1),
      x: hoch ? 0 : letzte.x,
      y: hoch ? (auftakt ? 0.2 : letzte.y) : auftakt ? 0.24 : 0,
    }];
  });
}

function ansicht(bilder: Bild[], p: number): Ansicht {
  let i = 0;
  while (i < bilder.length - 2 && p > bilder[i + 1][0]) i++;
  const [pa, a] = bilder[i], [pb, c] = bilder[i + 1];
  const t = smooth(range(p, pa, pb));
  const aus = {} as Ansicht;
  for (const k of Object.keys(a) as (keyof Ansicht)[]) aus[k] = a[k] + (c[k] - a[k]) * t;
  return aus;
}

const buehne = document.querySelector<HTMLElement>('[data-buehne]');
if (buehne) {
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
  const texte = [...buehne.querySelectorAll<HTMLElement>('[data-szene]')];
  const marke = buehne.querySelector<HTMLElement>('.marke');
  const canvas = buehne.querySelector('canvas');
  const bild = buehne.querySelector<HTMLElement>('[data-standbild]');
  const daten = JSON.parse(buehne.dataset.buehne!) as {
    modell: Modell; farben: { grund: string; licht: string }; fahrt: [number, Partial<Ansicht>][];
  };
  let male: ((a: Ansicht) => void) | null = null;

  let bilder: Bild[] = [];
  let weich = -1, neu = true;
  const messen = () => {
    bilder = regie(daten.fahrt, innerWidth / innerHeight < 1);
    neu = true;
  };
  messen();
  addEventListener('resize', messen);
  if (canvas) {
    zeichner(canvas, daten.modell, daten.farben).then((m) => {
      if (!m) return;
      male = m;
      neu = true;
      buehne.classList.add('hat-webgl');
    });
  }
  canvas?.addEventListener('webglcontextlost', () => buehne.classList.remove('hat-webgl'));

  const schritt = () => {
    requestAnimationFrame(schritt);
    const r = buehne.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const ziel = clamp(-r.top / Math.max(1, r.height - innerHeight));
    const vorher = weich;
    weich = weich < 0 || ruhig.matches ? ziel : weich + (ziel - weich) * 0.14;
    if (Math.abs(ziel - weich) < 0.0002) weich = ziel;
    if (weich === vorher && !neu) return;
    neu = false;

    const a = ansicht(bilder, weich);
    male?.(a);
    if (bild) {
      // Standbild oder eigenes Foto: gleiche Kamera, nur flach
      bild.style.transform = `translate3d(${a.x * 50}%, ${-a.y * 50}%, 0) scale(${a.zoom})`;
    }
    if (marke) {
      const o = 1 - range(weich, 0.11, 0.16);
      marke.style.opacity = String(o);
      marke.style.visibility = o > 0 ? 'visible' : 'hidden'; // unsichtbar heißt auch nicht antippbar
    }
    texte.forEach((el, i) => {
      const [an, ab] = FENSTER[i];
      const ein = smooth(range(weich, an, an + 0.05)), aus = smooth(range(weich, ab - 0.05, ab));
      const o = ein * (1 - aus);
      el.style.opacity = String(o);
      el.style.visibility = o < 0.01 ? 'hidden' : 'visible';
      el.style.transform = `translate3d(0, ${(1 - ein) * 28 - aus * 28}px, 0)`;
    });
  };
  requestAnimationFrame(schritt);
}

// Letzte Zeile genau auf Seitenbreite bringen
document.querySelectorAll<HTMLElement>('[data-passend]').forEach((el) => {
  const eltern = el.parentElement!;
  const passen = () => {
    el.style.fontSize = '100px';
    const cs = getComputedStyle(eltern);
    const platz = eltern.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    el.style.fontSize = `${(100 * platz) / el.offsetWidth}px`;
  };
  passen();
  document.fonts.ready.then(passen);
  new ResizeObserver(passen).observe(eltern);
});

// Lichtstrahl-Versuch: der Strahl wächst mit dem Scrollen
const versuch = document.querySelector<HTMLElement>('[data-versuch]');
if (versuch) {
  const strahl = versuch.querySelector<HTMLElement>('[data-strahl]')!;
  const zeichnen = () => {
    const r = versuch.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) {
      strahl.style.transform = `scaleX(${smooth(range(innerHeight - r.top, r.height * 0.5, innerHeight * 0.95))})`;
    }
    requestAnimationFrame(zeichnen);
  };
  zeichnen();
}
