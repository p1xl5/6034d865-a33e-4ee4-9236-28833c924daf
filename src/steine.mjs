// Alle Texte und Einstellungen. Jeder Stein ist ein Eintrag.
//
// id      Die geheime Adresse. Nach dem Drucken der QR-Karten nicht mehr ändern.
// ordner  Fotos kommen nach src/assets/steine/<ordner>/ (siehe README).
// fahrt   Kamera und Licht entlang des Scrollwegs (0 bis 1), Werte siehe Ansicht in src/scripts/stein.ts
// anrede  Wie Timo die Person nennt (Gruß, Seitentitel, Karte). Ohne Angabe gilt der Name.
// karte   Satz und Ansicht des Steins auf der gedruckten QR-Karte
// farben  grund = Seitenfarbe, text = Schrift, licht = Farbe der Sonne

const ALTER = 'rund 250 Millionen Jahre';

export const steine = [
  {
    id: '9e1ac693-48cc-442f-b63e-09b95bbd4401',
    ordner: 'petra',
    name: 'Petra',
    anrede: 'Mama',
    modell: 'Petra II',
    farben: { grund: '#6b2318', text: '#fbe3d2', licht: '#fff1e8' },
    fahrt: [
      [0, { drehY: -32, drehX: 16, drehZ: 4, zoom: 1, lichtAz: -56, lichtEl: 36, umgebung: 0.55 }],
      [0.22, { drehY: 10, drehX: 8, drehZ: 0, zoom: 1.05, x: 0.32, y: 0.24, lichtAz: -50, lichtEl: 40 }],
      [0.4, { drehY: -22, drehX: 6, lichtAz: -20, lichtEl: 45 }],
      // Die Perle an der rechten Flanke
      [0.5, { drehY: -80, drehX: 4, zoom: 3.1, zielX: 0.92, zielY: 0.45, zielZ: 0.12, x: -0.42, lichtAz: -42, lichtEl: 34 }],
      [0.64, { drehY: -92, drehX: 2, zoom: 3.4, lichtAz: 24, lichtEl: 40 }],
      [0.78, { drehY: -196, drehX: 8, zoom: 1.05, zielX: 0, zielY: 0, zielZ: 0, x: 0.32, lichtAz: 48, lichtEl: 30, umgebung: 0.45 }],
      [1, { drehY: -216, drehX: 12, lichtAz: 66, lichtEl: 22, umgebung: 0.4 }],
    ],
    karte: {
      muster: 7, // QR-Schreibweise, die sich im Test am besten lesen ließ
      satz: 'Ein Stein mit Perle.',
      ansicht: { drehY: -86, drehX: 6, drehZ: 0, zoom: 2.7, zielX: 0.92, zielY: 0.45, zielZ: 0.06, x: 0.36, y: 0.36, lichtAz: -30, lichtEl: 36, umgebung: 0.5 },
    },
    auftakt: 'Griechisch pétra, der Fels. Sie heißen seit jeher wie das Produkt.',
    szenen: [
      { titel: 'Aufgehoben', text: 'Und nicht wieder hingelegt. Strenger wird bei uns nicht ausgewählt.' },
      { titel: 'Mit Perle', text: 'Quarz, in Sandstein gefasst. Die Fassung ist etwas größer ausgefallen.' },
      { titel: 'Auch hinten Stein', text: 'An der Rückseite wurde nicht gespart.' },
    ],
    kapitel: [
      {
        titel: 'Namensrecht',
        absaetze: [
          'Streng genommen hätte der Stein den älteren Anspruch auf den Namen, und zwar um rund 250 Millionen Jahre. Er hat ihn nie geltend gemacht. Um Verwechslungen in der Familie zu vermeiden, führen wir ihn als Petra II. Sie bleiben Petra I und behalten das letzte Wort.',
          'Im Alltag sind beide leicht zu unterscheiden. Petra II antwortet nicht, wenn man sie etwas fragt. Möchte im Haushalt jemand wissen, wo etwas liegt, ist weiterhin Petra I zuständig.',
        ],
      },
      {
        titel: 'Auf Kur',
        absaetze: [
          'Dobel ist seit 1984 heilklimatischer Kurort. Der Stein war von Anfang an dabei und hat keine Anwendung versäumt. Eine Besserung ist nicht eingetreten. Er war allerdings auch nicht krank.',
        ],
      },
    ],
    daten: [
      ['Gehäuse', 'Buntsandstein, massiv'],
      ['Innenleben', 'ebenfalls Buntsandstein'],
      ['Maße', '14,5 × 16 × 5 cm'],
      ['Steinbesatz', '1 Perle, Quarz'],
      ['Lackierung', 'Eisenoxid. Beim Auto heißt das Rost.'],
      ['Alter', `${ALTER}, gepflegter Zustand`],
      ['Höhe ab Werk', 'rund 700 m'],
      ['Betriebsgeräusch', 'keines'],
      ['Stromverbrauch', '0 Watt, auch im Stand-by'],
      ['Auflage', '1, Petra I nicht mitgezählt'],
    ],
    pflege: 'Abstauben genügt. Gießen schadet nicht, bringt aber auch nichts.',
  },
  {
    id: '3596a3ad-b2c8-4c44-9410-51929f3ad5c4',
    ordner: 'stefan',
    name: 'Stefan',
    anrede: 'Papa',
    modell: 'Abgewandt',
    farben: { grund: '#07080b', text: '#d9dde3', licht: '#f3f5ff' },
    fahrt: [
      [0, { drehY: -26, drehX: 10, drehZ: 8, zoom: 1, lichtAz: -62, lichtEl: 26, umgebung: 0.25 }],
      [0.22, { drehY: -8, drehX: 6, drehZ: 2, zoom: 1.05, x: 0.32, y: 0.24, lichtAz: -44, lichtEl: 34 }],
      [0.4, { drehY: 14, drehX: 4, lichtAz: -8, lichtEl: 42 }],
      [0.5, { drehY: 24, drehX: 2, zoom: 2.2, zielX: -0.2, zielY: -0.25, x: -0.62, lichtAz: 58, lichtEl: 24, umgebung: 0.2 }],
      [0.64, { drehY: 36, zoom: 2.3, lichtAz: 72, lichtEl: 18 }],
      // Rückseite mit der Rinne, dann wandert das Licht dahinter, bis nur eine Sichel bleibt
      [0.78, { drehY: 172, drehX: 4, drehZ: 0, zoom: 1.05, zielX: 0, zielY: 0, x: 0.32, lichtAz: 78, lichtEl: 14, umgebung: 0.08 }],
      [1, { drehY: 196, drehX: 6, lichtAz: 126, lichtEl: 12, umgebung: 0.03 }],
    ],
    karte: {
      muster: 3, // QR-Schreibweise, die sich im Test am besten lesen ließ
      satz: 'Rückseite siehe Stein.',
      ansicht: { drehY: 186, drehX: 5, drehZ: 0, zoom: 0.8, x: 0.12, y: 0.33, lichtAz: 108, lichtEl: 14, umgebung: 0.1 },
    },
    auftakt: 'Sie sehen ihn immer nur von einer Seite.',
    szenen: [
      { titel: 'Die beleuchtete Seite', text: 'Wird gern gezeigt. Zur anderen kommen wir noch.' },
      { titel: 'Kein Zifferblatt', text: 'Er ist 250 Millionen Jahre alt und war noch nie zu spät.' },
      { titel: 'Die andere Seite', text: 'Liegt im Schatten und ist vollkommen in Ordnung.' },
    ],
    kapitel: [
      {
        titel: 'Ohne Krone',
        absaetze: [
          'Stefan kommt vom griechischen stéphanos, Kranz oder Krone. An dieser Referenz werden Sie eine Krone vergeblich suchen. Es gibt nichts aufzuziehen und nichts zu stellen. Bei der Umstellung auf Sommerzeit bleibt der Stein einfach liegen.',
          'Zwei Tage nach Heiligabend ist Stephanstag. Der heilige Stephanus gilt als Schutzpatron der Steinmetze. Wie es dazu kam, möchten wir an Weihnachten nicht vertiefen.',
        ],
      },
      {
        titel: 'Gebundene Rotation',
        absaetze: [
          'Es gibt Himmelskörper, die uns stets dieselbe Seite zuwenden. Dieser Stein hält es genauso, solange ihn niemand anfasst. Was hinten vor sich geht, bringen Sie durch Umdrehen in Erfahrung. Danach ist allerdings die Vorderseite hinten.',
        ],
      },
    ],
    daten: [
      ['Gehäuse', 'Buntsandstein, 15 × 10 × 5 cm'],
      ['Werk', 'keines'],
      ['Gangreserve', 'unbegrenzt, da kein Gang'],
      ['Zifferblatt', 'ohne, beidseitig'],
      ['Schwärzung', 'einseitig, je nach Lage'],
      ['Wasserdicht', 'ja, sinkt aber'],
      ['Armband', 'nicht vorgesehen'],
      ['Mitbewohner', 'Moos, rückseitig'],
      ['Alter', ALTER],
      ['Auflage', '1'],
    ],
    pflege: 'Gelegentlich wenden, damit die andere Seite auch etwas davon hat.',
  },
  {
    id: 'b0a76a86-c90e-4b82-b92c-e5304829db0c',
    ordner: 'julia',
    name: 'Julia',
    modell: 'Fensterplatz',
    farben: { grund: '#b9c9d3', text: '#14242f', licht: '#fffaf4' },
    fahrt: [
      [0, { drehY: 40, drehX: 12, drehZ: -4, zoom: 1, lichtAz: -14, lichtEl: 40, umgebung: 0.55 }],
      [0.22, { drehY: 14, drehX: 8, drehZ: 0, zoom: 1.05, x: 0.32, y: 0.24, lichtAz: -40, lichtEl: 44 }],
      [0.4, { drehY: 30, drehX: 10, lichtAz: 0, lichtEl: 50 }],
      // Von der Seite: die Stufe wird zum Sitz mit Lehne
      [0.5, { drehY: 74, drehX: 12, drehZ: 0, zoom: 1.75, zielX: -0.1, zielY: 0.3, zielZ: 0.1, x: -0.42, lichtAz: 46, lichtEl: 48 }],
      [0.64, { drehY: 86, drehX: 8, zoom: 1.85, lichtAz: 62, lichtEl: 40 }],
      [0.78, { drehY: 188, drehX: 6, zoom: 1.05, zielX: 0, zielY: 0, zielZ: 0, x: 0.32, lichtAz: 66, lichtEl: 28, umgebung: 0.45 }],
      [1, { drehY: 214, drehX: 8, lichtAz: 84, lichtEl: 18, umgebung: 0.36 }],
    ],
    karte: {
      muster: 7, // QR-Schreibweise, die sich im Test am besten lesen ließ
      satz: 'Erste Reihe,\nmit Rückenlehne.',
      ansicht: { drehY: 62, drehX: 10, drehZ: 0, zoom: 0.66, x: 0, y: 0.32, lichtAz: 30, lichtEl: 46, umgebung: 0.6 },
    },
    auftakt: 'Seit 250 Millionen Jahren in erster Reihe auf dem Hochplateau.',
    szenen: [
      { titel: 'Über dem Nebel', text: 'Das Rheintal lag oft darunter. Der Stein lag darüber und hat nichts gesagt.' },
      { titel: 'Mit Rückenlehne', text: 'Der Sitz ist ab Werk eingelassen. Geeignet für Fahrgäste bis etwa 5 cm.' },
      { titel: 'Die Seite zum Nachbarn', text: 'Hier lag der andere Stein. Zum Verhältnis der beiden gleich mehr.' },
    ],
    kapitel: [
      {
        titel: 'Der Nachbarstein',
        absaetze: [
          'Neben diesem Stein lag ein zweiter. Über Jahrmillionen ging es darum, wer am Fenster liegt, wer angefangen hat und wer auf wessen Seite herübergerutscht ist. Der Nachbarstein behauptet bis heute, er sei dran gewesen.',
          'Ihr Bruder kann diese Argumentation gut nachvollziehen. Mitgenommen hat er trotzdem den hier.',
        ],
      },
      {
        titel: 'Zwei Termine',
        absaetze: [
          'Der julianische Kalender geht derzeit 13 Tage nach. Weihnachten fällt dort auf unseren 7. Januar. Sie tragen diesen Kalender praktisch im Namen und dürfen sich deshalb an beiden Terminen beschenken lassen. Es ist beide Male derselbe Stein.',
        ],
      },
    ],
    daten: [
      ['Lage', 'Hochplateau, Fenster'],
      ['Maße', '12,5 × 7 × 4,5 cm, passt ins Handgepäck'],
      ['Beinfreiheit', 'entfällt, keine Beine'],
      ['Rückenlehne', 'vorhanden, nicht verstellbar'],
      ['Polster', 'Moos und Flechte'],
      ['Aussicht', 'nicht im Lieferumfang'],
      ['Flugfähigkeit', 'kurz'],
      ['Alter', ALTER],
      ['Auflage', '1, Nachbarstein nicht enthalten'],
    ],
    pflege: 'Ans Fenster stellen. Ein Platz am Gang ist möglich, wird aber bemerkt.',
  },
  {
    id: '2a984731-3e31-4ec2-aea3-3530026f5a8b',
    ordner: 'kevin',
    name: 'Kevin',
    modell: 'Langspieler',
    farben: { grund: '#0d1f1a', text: '#dbe8df', licht: '#ffffff' },
    fahrt: [
      [0, { drehY: -30, drehX: 14, drehZ: 6, zoom: 1, lichtAz: -64, lichtEl: 30, umgebung: 0.5 }],
      [0.22, { drehY: -10, drehX: 8, drehZ: 2, zoom: 1.05, x: 0.32, y: 0.24, lichtAz: -48, lichtEl: 36 }],
      [0.4, { drehY: 10, drehX: 4, lichtAz: -10, lichtEl: 44 }],
      // Nah an die hellen Kiesel
      [0.5, { drehY: 16, drehX: 0, zoom: 2.4, zielX: 0.1, zielY: 0.2, x: -0.5, lichtAz: 50, lichtEl: 26, umgebung: 0.4 }],
      [0.64, { drehY: -6, zoom: 2.5, lichtAz: 40, lichtEl: 34 }],
      [0.78, { drehY: -170, drehX: 6, drehZ: 0, zoom: 1.05, zielX: 0, zielY: 0, x: 0.32, lichtAz: 70, lichtEl: 18, umgebung: 0.25 }],
      [1, { drehY: -196, drehX: 8, lichtAz: 84, lichtEl: 14, umgebung: 0.2 }],
    ],
    karte: {
      muster: 7, // QR-Schreibweise, die sich im Test am besten lesen ließ
      satz: 'Seite A liegt oben.\nMeistens.',
      ansicht: { drehY: -26, drehX: 10, drehZ: 4, zoom: 0.81, x: 0.26, y: 0.335, lichtAz: -62, lichtEl: 28, umgebung: 0.35 },
    },
    auftakt: 'Zwei Seiten, 17 Zentimeter. Das längste Modell der Reihe.',
    szenen: [
      { titel: 'Seite A', text: 'Läuft ohne Strom, Nadel und Abonnement.' },
      { titel: 'Kiesel, serienmäßig', text: 'Andere Hersteller verlangen für Steinbesatz einen Aufpreis.' },
      { titel: 'Seite B', text: 'Etwas dunkler abgemischt. Kenner drehen ohnehin zuerst um.' },
    ],
    // Zeigt den Lichtstrahl über dem ersten Kapitel.
    versuch: true,
    kapitel: [
      {
        titel: 'Weißes Licht',
        absaetze: [
          'Wir haben einen Strahl weißes Licht auf den Stein gerichtet. Bei Glas wären hinten Farben herausgekommen. Der Stein hat das Licht lieber behalten, und es steht ihm ausgezeichnet. Die Vorführung dauerte 43 Minuten, einmal Umdrehen inbegriffen.',
        ],
      },
      {
        titel: 'Der andere Kevin',
        absaetze: [
          'Der heilige Kevin von Glendalough hielt der Legende nach einer Amsel die Hand hin, bis sie darin fertig gebrütet hatte. Der Name gilt bei unseren gefiederten Freunden seitdem als erste Adresse.',
          'Auch auf diesem Stein dürften schon Amseln gesessen haben. Bewertungen liegen uns nicht vor, aber es kamen immer wieder welche.',
        ],
      },
    ],
    daten: [
      ['Format', '17 × 12 × 5 cm'],
      ['Seiten', '2, beide gleich hochwertig'],
      ['Umdrehungen', 'nach Wunsch, von Hand'],
      ['Klang', 'beim Abstellen satt'],
      ['Steinbesatz', 'Quarz, unregelmäßig gefasst'],
      ['Leuchtmasse', 'nein, nur Masse'],
      ['Begrünung', 'vorhanden, ohne Aufpreis'],
      ['Alter', ALTER],
      ['Auflage', '1, keine Nachpressung'],
    ],
    pflege: 'Nicht werfen. Falls doch: Die Garantie deckt den Stein, nicht das Fenster.',
  },
];
