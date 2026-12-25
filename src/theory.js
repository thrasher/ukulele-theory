export const Semitones = {
  sharps:    ['A', 'A#', 'B',  'C',  'C#', 'D', 'D#', 'E',  'F',  'F#', 'G', 'G#'],
  sharpsalt: ['A', 'A#', 'B',  'B#', 'C#', 'D', 'D#', 'E',  'E#', 'F#', 'G', 'G#'],
  flats:     ['A', 'Bb', 'B',  'C',  'Db', 'D', 'Eb', 'E',  'F',  'Gb', 'G', 'Ab'],
  flatsalt:  ['A', 'Bb', 'Cb', 'C',  'Db', 'D', 'Eb', 'Fb', 'F',  'Gb', 'G', 'Ab'],
};

export const Accidental = {
  flat:    { unicode: '\u266D', simple: 'b', semitone: -1 },
  natural: { unicode: '\u266E', simple: '',  semitone: 0 },
  sharp:   { unicode: '\u266F', simple: '#', semitone: 1 },
};

export const Tunings = {
  High_G: 'G4 C4 E4 A4',     // modern American ukulele, G4 = 391.995 Hz
  Low_G: 'G3 C4 E4 A4',
  Hawaiian: 'A4 D4 F#4 B4',  // historical Hawaiian soprano-esque
  Baritone: 'D3 G3 B3 E4',   // matches top-4 guitar strings
  note_octaves(tuningName) {
    return Tunings[tuningName].split(' ');
  },
  notes(tuningName) {
    return Tunings[tuningName].split(' ').map((e) => e.slice(0, -1));
  },
  fretboard(tuningName) {
    return Tunings[tuningName].split(' ').map((e) => ({
      letter: e.slice(0, -1),
      octave: parseInt(e.slice(-1), 10),
    }));
  },
};

const SHARP_KEYS = new Set(['C', 'G', 'D', 'A', 'E', 'B', 'A#', 'C#', 'D#', 'F#', 'G#']);
const DEGREE_TO_SEMITONE = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 };

/**
 * Given a note name (e.g. 'C#' or 'Bb'), return its semitone index (0-11, where A=0), or -1 if unknown.
 */
export function getSemitoneIndex(note) {
  for (const key of Object.keys(Semitones)) {
    const tone = Semitones[key].indexOf(note);
    if (tone >= 0) {
      return tone;
    }
  }
  return -1;
}

/**
 * Given an open string note and target note, return the lowest fret number (0-11) producing that note.
 */
export function getFret(stringNote, targetNote) {
  const step = getSemitoneIndex(stringNote);
  const offset = getSemitoneIndex(targetNote);
  if (step < 0 || offset < 0) {
    return -1;
  }
  return offset - step < 0 ? 12 + (offset - step) : offset - step;
}

/**
 * Given a starting note, calculate the note name `semitones` half-steps above it.
 */
export function getNote(tonic, semitones) {
  const stringIdx = getSemitoneIndex(tonic);
  return Semitones.sharps[((stringIdx + semitones) % 12 + 12) % 12];
}

/**
 * Convert a scales definition object (like scales.json) into a map of scale name -> semitone offsets.
 */
export function parseScaleSpellings(scalesData) {
  const semitoneSpelling = {};

  for (const [scaleName, def] of Object.entries(scalesData)) {
    const tokens = def.spelling.trim().split(/\s+/);
    const semitones = tokens.map((token) => {
      const numMatch = token.match(/\d+/);
      const accMatch = token.match(/\D+/);
      const num = parseInt(numMatch[0], 10);
      const acc = accMatch ? accMatch[0] : null;

      let semi = DEGREE_TO_SEMITONE[num > 8 ? (num % 8) + 1 : num];
      if (acc === '#') {
        semi += 1;
      } else if (acc === 'b') {
        semi -= 1;
      }
      return ((semi % 12) + 12) % 12;
    });

    semitoneSpelling[scaleName] = semitones;
  }

  return semitoneSpelling;
}

/**
 * Return the array of note names in `name` chord/scale for the given `key`.
 */
export function getScale(key, name = 'Major', semitoneSpelling = {}) {
  let set = Semitones.flats;
  if (key === 'B#' || key === 'E#') {
    set = Semitones.sharpsalt;
  } else if (key === 'Cb' || key === 'Fb') {
    set = Semitones.flatsalt;
  } else if (SHARP_KEYS.has(key)) {
    set = Semitones.sharps;
  }

  const toneOffset = set.indexOf(key);
  const tones = set.slice(toneOffset, 12).concat(set.slice(0, toneOffset));
  const spelling = semitoneSpelling[name];

  return spelling.map((offset) => tones[offset]);
}

/**
 * Compute open-position ukulele chord fingering as [[4, fret0], [3, fret1], [2, fret2], [1, fret3]].
 */
export function getFingering(tonic, scaleName, tuning, semitoneSpelling) {
  const tuningIdx = tuning.map((n) => getSemitoneIndex(n));
  const scaleIdx = getScale(tonic, scaleName, semitoneSpelling).map((n) => getSemitoneIndex(n));

  const fretIdx = tuningIdx.map((stringSemi) => {
    let minDist = 11;
    for (let j = 0; j < scaleIdx.length; j++) {
      let dist = scaleIdx[j] - stringSemi;
      if (dist < 0) {
        dist += 12;
      }
      if (dist < minDist) {
        minDist = dist;
      }
    }
    return minDist;
  });

  // Reverse string numbering from 4 down to 1 for ChordBox rendering
  return fretIdx.map((fret, i) => [tuningIdx.length - i, fret]);
}
