import { describe, it, expect } from 'vitest';
import scales from '../src/scales.json';
import {
  Tunings,
  getSemitoneIndex,
  getNote,
  getFret,
  parseScaleSpellings,
  getScale,
  getFingering,
} from '../src/theory.js';

const semitoneSpelling = parseScaleSpellings(scales);

describe('Tunings', () => {
  it('parses High_G notes and fretboard definitions', () => {
    expect(Tunings.notes('High_G')).toEqual(['G', 'C', 'E', 'A']);
    expect(Tunings.fretboard('High_G')).toEqual([
      { letter: 'G', octave: 4 },
      { letter: 'C', octave: 4 },
      { letter: 'E', octave: 4 },
      { letter: 'A', octave: 4 },
    ]);
  });

  it('handles accidentals in Hawaiian tuning', () => {
    expect(Tunings.notes('Hawaiian')).toEqual(['A', 'D', 'F#', 'B']);
    expect(Tunings.fretboard('Hawaiian')).toEqual([
      { letter: 'A', octave: 4 },
      { letter: 'D', octave: 4 },
      { letter: 'F#', octave: 4 },
      { letter: 'B', octave: 4 },
    ]);
  });
});

describe('semitone and note helpers', () => {
  it('resolves semitone indices across sharps and flats', () => {
    expect(getSemitoneIndex('A')).toBe(0);
    expect(getSemitoneIndex('A#')).toBe(1);
    expect(getSemitoneIndex('Bb')).toBe(1);
    expect(getSemitoneIndex('C')).toBe(3);
    expect(getSemitoneIndex('G')).toBe(10);
    expect(getSemitoneIndex('H')).toBe(-1);
  });

  it('calculates frets on a string', () => {
    expect(getFret('G', 'C')).toBe(5);
    expect(getFret('A', 'C')).toBe(3);
    expect(getFret('C', 'C')).toBe(0);
  });

  it('transposes notes by semitone offset', () => {
    expect(getNote('A', 3)).toBe('C');
    expect(getNote('G', 2)).toBe('A');
    expect(getNote('E', 1)).toBe('F');
  });
});

describe('scale and chord spelling calculations', () => {
  it('parses Major, Minor, and Dominant 7th spellings to semitone offsets', () => {
    expect(semitoneSpelling.Major).toEqual([0, 4, 7]);
    expect(semitoneSpelling.Minor).toEqual([0, 3, 7]);
    expect(semitoneSpelling['Dominant 7th']).toEqual([0, 4, 7, 10]);
    expect(semitoneSpelling['Add 9th']).toEqual([0, 4, 7, 2]);
  });

  it('builds chord notes for sharp, flat, and enharmonic keys', () => {
    expect(getScale('C', 'Major', semitoneSpelling)).toEqual(['C', 'E', 'G']);
    expect(getScale('Bb', 'Major', semitoneSpelling)).toEqual(['Bb', 'D', 'F']);
    expect(getScale('A', 'Minor', semitoneSpelling)).toEqual(['A', 'C', 'E']);
    expect(getScale('B#', 'Major', semitoneSpelling)).toEqual(['B#', 'E', 'G']);
  });
});

describe('ukulele High_G chord fingerings', () => {
  const highG = Tunings.notes('High_G');

  it('computes C Major as 0-0-0-3', () => {
    expect(getFingering('C', 'Major', highG, semitoneSpelling)).toEqual([
      [4, 0],
      [3, 0],
      [2, 0],
      [1, 3],
    ]);
  });

  it('computes A Minor as 2-0-0-0', () => {
    expect(getFingering('A', 'Minor', highG, semitoneSpelling)).toEqual([
      [4, 2],
      [3, 0],
      [2, 0],
      [1, 0],
    ]);
  });

  it('computes F Major as 2-0-1-0', () => {
    expect(getFingering('F', 'Major', highG, semitoneSpelling)).toEqual([
      [4, 2],
      [3, 0],
      [2, 1],
      [1, 0],
    ]);
  });

  it('computes G Major as 0-2-3-2', () => {
    expect(getFingering('G', 'Major', highG, semitoneSpelling)).toEqual([
      [4, 0],
      [3, 2],
      [2, 3],
      [1, 2],
    ]);
  });
});
