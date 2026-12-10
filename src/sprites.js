// Pixel-art sprites, one character per pixel ('.' is transparent).
// Each sprite has its own small palette.

// A small, muted palette so the sprites look designed rather than toy-like:
// the site's blue, steel grey, bone white.
const ACCENT = '#4d8dff'
const ACCENT_DARK = '#2b4f9e'
const STEEL = '#8b93b8'
const STEEL_DARK = '#4a4f6e'
const BONE = '#e9e6f2'
const DARK = '#14121f'
const LED = '#7dffb0'
const WOOD = '#6b4a3a'

export const SPRITES = {
  // The logo: a padlock whose shackle has popped open.
  lock: {
    palette: { k: BONE, b: ACCENT, d: ACCENT_DARK, h: DARK, r: STEEL },
    rows: [
      '....kkkkk.....',
      '...kk...kk....',
      '...k.....k....',
      '...k.....k..r.',
      '...k.....k....',
      '...k.......r..',
      '...k..........',
      '.bbbbbbbbbbb..',
      '.bbbbbbbbbbd..',
      '.bbbbhhhbbbd..',
      '.bbbbhhhbbbd..',
      '.bbbbbhbbbbd..',
      '.bbbbbhbbbbd..',
      '.bbbbbbbbbbd..',
      '..dddddddddd..',
    ],
  },
  // A beetle seen from above, in two walking frames (tripod gait).
  bug: {
    palette: { a: STEEL, h: '#1a2548', e: '#3ee6d2', p: ACCENT_DARK, q: ACCENT, s: '#2f56b8', l: '#101a3a', w: '#a9c8ff', k: '#7a83a8' },
    rows: [
      '...a.....a...',
      '....a...a....',
      '.....hhh.....',
      '.k..heheh....',
      '.k..hhhhh....',
      '..kppppppp...',
      '...pqqpqqpkk.',
      '..sssslssss.k',
      '..swsslssssk.',
      '.ksssslssss..',
      'k.sssslssss..',
      '.kkssslsss...',
      '....sslss.kk.',
      '.....sss....k',
    ],
  },
  bugStep: {
    palette: { a: STEEL, h: '#1a2548', e: '#3ee6d2', p: ACCENT_DARK, q: ACCENT, s: '#2f56b8', l: '#101a3a', w: '#a9c8ff', k: '#7a83a8' },
    rows: [
      '...a.....a...',
      '....a...a....',
      '.....hhh.....',
      '....heheh..k.',
      '....hhhhh..k.',
      '...pppppppk..',
      '.kkpqqpqqp...',
      'k.sssslssss..',
      '.kswsslssss..',
      '..sssslssssk.',
      '..sssslssss.k',
      '...ssslssskk.',
      '.kk.sslss....',
      'k....sss.....',
    ],
  },
  key: {
    palette: { y: STEEL, d: STEEL_DARK },
    rows: [
      '.yyy........',
      'y...y.......',
      'y...yyyyyyyy',
      'y...y...d.dd',
      '.yyy....d..d',
    ],
  },
  coin: {
    palette: { y: STEEL, w: BONE, d: STEEL_DARK },
    rows: [
      '..yyyy..',
      '.yywwyy.',
      'yywyyyyd',
      'yywyyyyd',
      'yywyyyyd',
      'yyyyyyyd',
      '.yyyyyd.',
      '..dddd..',
    ],
  },
  floppy: {
    palette: { c: STEEL_DARK, s: STEEL, h: DARK, w: BONE, k: STEEL_DARK },
    rows: [
      'ccsssssscc',
      'ccsshhsscc',
      'ccsshhsscc',
      'ccsssssscc',
      'cccccccccc',
      'cwwwwwwwwc',
      'cwkkkkkkwc',
      'cwwwwwwwwc',
      'cwkkkkkwwc',
      'cwwwwwwwwc',
    ],
  },
  cartridge: {
    palette: { g: STEEL_DARK, w: BONE, r: ACCENT, k: DARK },
    rows: [
      '.gggggggg.',
      'gggggggggg',
      'gwwwwwwwwg',
      'gwrrrrrrwg',
      'gwrkkkkrwg',
      'gwrrrrrrwg',
      'gwwwwwwwwg',
      'gggggggggg',
      'gkgkgkgkgg',
      'gggggggggg',
    ],
  },
  guitar: {
    palette: { k: DARK, s: STEEL, n: WOOD, o: ACCENT_DARK, y: ACCENT, h: BONE },
    rows: [
      '..........ss',
      '.........ssk',
      '........nk..',
      '.......nn...',
      '......nn....',
      '..oo.nn.....',
      '.oyyon......',
      'oyyyyoo.....',
      'oyyhyyo.....',
      'oyyyyyo.....',
      '.oyyyo......',
      '..ooo.......',
    ],
  },
  football: {
    palette: { w: BONE, k: STEEL_DARK },
    rows: [
      '...wwww...',
      '.wwkkwwww.',
      '.wkkkwwkw.',
      'wwwkwwkkkw',
      'wkwwwwwkww',
      'wkkwwkwwww',
      'wwwwkkkwkw',
      '.wkwwkwwk.',
      '.wwwwwwww.',
      '...wwww...',
    ],
  },
  server: {
    palette: { g: STEEL_DARK, k: DARK, l: LED, y: ACCENT },
    rows: [
      'gggggggggg',
      'gkkkkkkkkg',
      'gklkykkkkg',
      'gkkkkkkkkg',
      'gggggggggg',
      'gkkkkkkkkg',
      'gklkkkkkkg',
      'gkkkkkkkkg',
      'gggggggggg',
      'gkkkkkkkkg',
      'gkykkkkkkg',
      'gggggggggg',
    ],
  },
  screwdriver: {
    palette: { r: ACCENT, d: ACCENT_DARK, s: STEEL },
    rows: [
      'rr..........',
      'rrr.........',
      '.rrrr.......',
      '..rdrr......',
      '..rrdr......',
      '....rrs.....',
      '......s.....',
      '.......s....',
      '........s...',
      '.........s..',
      '..........s.',
      '...........s',
    ],
  },
  // Stand-in for the photo until there is one.
  player: {
    palette: { g: STEEL_DARK, k: DARK },
    rows: [
      '....gggg....',
      '...gggggg...',
      '...gggggg...',
      '...gggggg...',
      '....gggg....',
      '.....gg.....',
      '..gggggggg..',
      '.gggggggggg.',
      'gggggggggggg',
      'gggggggggggg',
      'gggggggggggg',
    ],
  },
  splat: {
    palette: { r: ACCENT, d: ACCENT_DARK },
    rows: [
      'r...d...r..',
      '..r.rrr.d..',
      '.d.rrdrr..r',
      '..rrrdrrr..',
      'r.rrdrdrr.d',
      '..rrrrrr...',
      '.d..rr..r..',
      '...r...d...',
    ],
  },
}
