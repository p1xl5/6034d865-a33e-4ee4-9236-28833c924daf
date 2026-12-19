# Hochplateau

Vier Steine, vier Seiten, keine Links dazwischen. Gebaut mit Astro.

```bash
npm install
npm run dev      # http://localhost:4321/6034d865-a33e-4ee4-9236-28833c924daf/ zeigt alle Steine (nur lokal)
npm run build
npm run karten   # erzeugt karten/karten.pdf und die einzelnen QR-Codes
```

Alle Texte, Farben und Adressen stehen in `src/steine.mjs`.

## Die 3D-Modelle

Jeder Stein ist aus seinen Fotos gerechnet. Das Ergebnis liegt in `src/assets/steine/<name>/modell/`
(Netz, Vorderseite, Rückseite, Rand). Wie er sich beim Scrollen dreht und woher das Licht kommt, steht
in `src/steine.mjs` unter `fahrt`. Die Originalfotos und das Rechenskript liegen in `vorlagen/`. Der
Ordner bleibt lokal und wird nicht mit hochgeladen.

Nach Änderungen am Modell, am Anfang der Fahrt oder an `karte` die Bilder neu erzeugen, während
`npm run dev` läuft, danach `npm run karten`: `node scripts/standbilder.mjs http://localhost:4321`

## Fotos ergänzen

Dateien nach `src/assets/steine/<name>/` legen, der Rest passiert beim Build:

- `stein.png` (freigestellt, transparenter Hintergrund) ersetzt das 3D-Modell.
- Alle anderen Bilder erscheinen als Fotostrecke unter der Bühne.
- `standbild.webp` nicht löschen, es wird für die Karten und ältere Browser gebraucht.

Handyfotos enthalten oft den Aufnahmeort. Vor dem Commit entfernen, denn das Original liegt sonst
öffentlich im Repo.

## Veröffentlichen

1. Repo auf „Public“ stellen (Settings → General → Danger Zone).
2. Settings → Pages → Source: „GitHub Actions“.
3. Auf `main` pushen.

Repo-Name, GitHub-Name und die `id` der Steine stecken in den QR-Codes. Nach dem Drucken nicht mehr
ändern.
