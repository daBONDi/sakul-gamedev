// ===== SPLITTERWELTEN – die Level =====
// Jedes Level besteht aus "Teilen" (Abschnitten), die nebeneinander gesetzt werden.
// Jeder Teil ist 16 Zeilen hoch. Nicht angegebene Zeilen werden automatisch gefüllt:
//   Sci-Fi ('sf'): Zeile 0 = Decke (#), Zeilen 13-15 = Boden (#)
//   Märchen ('fa'): oben offen,          Zeilen 13-15 = Boden (#)
//
// Zeichen:
//   #  Wand / Boden            .  Luft
//   1  Start Kira             2  Start Bo
//   *  Splitter (sammeln)     +  Speicherpunkt
//   Z  Tor nach draußen (beide müssen rein)
//   ^  Gefahr (Laser / Dornen)
//   =  Sprungfeder / Sprungpilz
//   x  rissiger Stein (Bo kann ihn im Märchenland zerstampfen)
//   k  Kira-Wand (nur Kira kommt durch)   o  Bo-Wand (nur Bo kommt durch)
//   a-e Druckplatten:  A-E Türen (gehen auf, solange die Platte gedrückt ist)
//                      F-J Brücken (F gehört zu a, G zu b, H zu c, I zu d, J zu e)
//
// fill: [Zeichen, Spalte, vonZeile, bisZeile]  -> malt eine senkrechte Linie (z. B. Türen)
// tips: [Spalte, Zeile, 'Text']                 -> Schild im Level
// mov:  bewegliche Plattform {x, y, w, dx, dy, t, ph}  (dx/dy in Kästchen, t = Sekunden hin+zurück)

const LEVELS = [
  // ---------------------------------------------------------------- 1
  {
    name: 'Neon-Stadt', welt: 'sf',
    teile: [
      { w: 14, welt: 'sf', fill: [['#', 0, 1, 12]],
        rows: {
          9:  '..........*...',
          11: '.........###..',
          12: '..1.2...####..',
        },
        tips: [[1.4, 3, 'Kira: A / D laufen, W springen\nBo: ← / → laufen, ↑ springen']] },
      { w: 12, welt: 'sf', fill: [['A', 5, 1, 12]],
        rows: { 12: '..a..A..a.*.' },
        tips: [[0.3, 6, 'Platte drücken:\nDie Tür geht auf!']] },
      { w: 14, welt: 'sf',
        rows: {
          10: '......*.......',
          13: '###......#####',
          14: '###......#####',
          15: '###^^^^^^#####',
        },
        tips: [[0.4, 3, 'Kira: S = Schub-Dash'], [0.4, 5, 'Bo: ↓ = Schwerkraft drehen\n(läuft an der Decke!)']] },
      { w: 18, welt: 'sf', fill: [['B', 11, 11, 12]],
        rows: {
          1:  '...^^^^^^^^^^^^^..',
          8:  '..........*.......',
          9:  '............b.....',
          10: '......#########...',
          12: '.+................',
        },
        tips: [[0.3, 4, 'Zu hoch? Kira springt\nauf Bos Kopf!']] },
      { w: 12, welt: 'sf', fill: [['#', 11, 1, 12]],
        rows: {
          11: '...*...ZZ...',
          12: '.......ZZ...',
        },
        tips: [[0.5, 5, 'Beide ins Tor!']] },
    ],
  },
  // ---------------------------------------------------------------- 2
  {
    name: 'Flüsterwald', welt: 'fa',
    teile: [
      { w: 12, welt: 'fa',
        rows: { 12: '.1.2........' },
        tips: [[0.4, 4, 'Märchenwelt = neue Kräfte!\nKira: in der Luft W = Doppelsprung\n          S halten = Gleiten\nBo: in der Luft ↓ = Stampfen']] },
      { w: 16, welt: 'fa',
        rows: {
          7:  '.......*........',
          9:  '......####......',
          10: '......####......',
          11: '......####......',
          12: '......####......',
          13: '##xx########..##',
          14: '#.............##',
        },
        tips: [[0.2, 4, 'Bo: Stampf auf die\nrissigen Steine!']] },
      { w: 16, welt: 'fa',
        rows: {
          8:  '.......*........',
          12: '.+.........a....',
          13: '###FFFFFFFF#####',
          14: '###........#####',
          15: '###........#####',
        },
        tips: [[1, 3, 'Kira: Flieg rüber und\nstell dich auf die Platte!']] },
      { w: 20, welt: 'fa', fill: [['B', 10, 0, 12]],
        rows: {
          13: '####oo##########..##',
          14: '####..b.....*.....##',
        },
        tips: [[0.3, 6, 'Orange Wand:\nNur Bo fällt durch!']] },
      { w: 14, welt: 'fa',
        rows: {
          9:  '..........*...',
          10: '........####..',
          11: '...ZZ.........',
          12: '...ZZ.........',
        } },
    ],
  },
  // ---------------------------------------------------------------- 3
  {
    name: 'Raumstation Orbit', welt: 'sf',
    teile: [
      { w: 14, welt: 'sf', fill: [['#', 0, 1, 12]],
        rows: {
          5:  '........*.....',
          6:  '.......####...',
          12: '..1.2.=.......',
        },
        tips: [[1.3, 8.5, 'Sprungfeder!']] },
      { w: 18, welt: 'sf',
        rows: {
          1:  '..^^^^^^^^^^^^^^..',
          9:  '.........*........',
          13: '##..............##',
          14: '##..............##',
          15: '##^^^^^^^^^^^^^^##',
        },
        mov: [
          { x: 2, y: 12, w: 3, dx: 4, dy: 0, t: 4, ph: 0 },
          { x: 10, y: 12, w: 3, dx: 3, dy: 0, t: 4, ph: 0.5 },
        ],
        tips: [[0.2, 4, 'Schwebe-Plattformen!']] },
      { w: 20, welt: 'sf', fill: [['D', 14, 1, 12]],
        rows: {
          1:  '.......d...*..D.....',
          10: '.......*............',
          12: '.+..............d...',
          13: '#####.....##########',
          14: '#####.....##########',
          15: '#####^^^^^##########',
        },
        tips: [[0.3, 4, 'Bo: Decken-Platte!\nDann hält Kira\ndie andere Platte.']] },
      { w: 16, welt: 'sf', fill: [['#', 15, 1, 12]],
        rows: {
          4:  '...........ZZ...',
          5:  '...........ZZ...',
          6:  '..........######',
          12: '...*............',
        },
        mov: [{ x: 6, y: 12, w: 3, dx: 0, dy: -6, t: 5, ph: 0 }],
        tips: [[0.4, 8, 'Fahrstuhl!']] },
    ],
  },
  // ---------------------------------------------------------------- 4
  {
    name: 'Drachenburg', welt: 'fa',
    teile: [
      { w: 14, welt: 'fa',
        rows: { 12: '.1.2..........' },
        tips: [[0.5, 5, 'Die Drachenburg!\nVorsicht, Dornen!']] },
      { w: 22, welt: 'fa',
        rows: {
          7:  '..........*...........',
          13: '##^^^^^^^^^^^^^^^^^^##',
        },
        mov: [
          { x: 2, y: 11, w: 3, dx: 7, dy: 0, t: 5, ph: 0 },
          { x: 12, y: 11, w: 3, dx: 5, dy: 0, t: 5, ph: 0.5 },
        ] },
      { w: 24, welt: 'fa', fill: [['A', 18, 0, 8]],
        rows: {
          8:  '.........+........A.....',
          9:  '......####xx########..##',
          10: '....######..########..##',
          11: '..########xx########..##',
          12: '##########....*.......##',
          13: '##########...a......==##',
        },
        tips: [[11.2, 3, 'Bo: Stampf dich\nganz nach unten!']] },
      { w: 22, welt: 'fa',
        rows: {
          6:  '.........*............',
          8:  '...............b......',
          9:  '####GGGGGGGGGG########',
          10: '####..........########',
          11: '####..........########',
          12: '####..........########',
          13: '####..........########',
          14: '####..........########',
          15: '####^^^^^^^^^^########',
        },
        tips: [[0.2, 3, 'Kira: Gleite rüber!\n(S gedrückt halten)']] },
      { w: 16, welt: 'fa',
        rows: {
          5:  '..........*.....',
          7:  '............ZZ..',
          8:  '............ZZ..',
          9:  '################',
          10: '################',
          11: '################',
          12: '################',
        } },
    ],
  },
  // ---------------------------------------------------------------- 5
  {
    name: 'Der Riss', welt: 'mix',
    teile: [
      { w: 14, welt: 'sf', fill: [['#', 0, 1, 12]],
        rows: { 12: '..1.2.........' },
        tips: [[1.3, 4, 'Der Riss! Hier wechselt die Welt\n– und eure Kräfte gleich mit!']] },
      { w: 16, welt: 'fa',
        rows: {
          7:  '.......*........',
          9:  '......###.......',
          10: '......###.......',
          11: '......###.......',
          12: '......###.......',
          13: '###oo#######..##',
          14: '###...........##',
        } },
      { w: 18, welt: 'sf',
        rows: {
          1:  '........c.........',
          12: '.+................',
          13: '##HHHHHHHHHHHHHH##',
          14: '##..............##',
          15: '##^^^^^^^^^^^^^^##',
        },
        tips: [[3, 5, 'Bo: Die Decken-Platte\nbaut eine Brücke!']] },
      { w: 18, welt: 'fa', fill: [['E', 10, 0, 12]],
        rows: {
          2:  '...*..............',
          4:  '...e..............',
          5:  '..####............',
          9:  '.....###..........',
          12: '.............e....',
        },
        tips: [[11.3, 3, 'Kira oben drückt,\nBo unten drückt.']] },
      { w: 18, welt: 'sf',
        rows: {
          1:  '..^^^^^^^^^^^^^^..',
          9:  '.........*........',
          12: '+.................',
          13: '##..............##',
          14: '##..............##',
          15: '##^^^^^^^^^^^^^^##',
        },
        mov: [
          { x: 2, y: 12, w: 3, dx: 3, dy: 0, t: 4, ph: 0 },
          { x: 8, y: 12, w: 3, dx: 2, dy: 0, t: 4, ph: 0.5 },
          { x: 13, y: 12, w: 3, dx: 0, dy: -2, t: 3, ph: 0 },
        ] },
      { w: 14, welt: 'fa',
        rows: {
          10: '......*.......',
          11: '..........ZZ..',
          12: '..........ZZ..',
        },
        tips: [[0.5, 5, 'Das Tor nach Hause!']] },
    ],
  },
];

if (typeof module !== 'undefined') module.exports = LEVELS;
