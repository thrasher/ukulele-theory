import './styles.css';
import scales from './scales.json';
import {
  Semitones,
  Tunings,
  parseScaleSpellings,
  getFingering,
  getNote,
} from './theory.js';

const semitoneSpelling = parseScaleSpellings(scales);

function createSectionElement() {
  return window.$('<div>').addClass('section');
}

function createChordElement(chordStruct, notes) {
  const $ = window.$;
  const chordbox = $('<div>').addClass('chord');
  const chordcanvas = $('<div>');
  const chordname = $('<div>').addClass('chordname');

  chordbox.append(chordname);
  chordbox.append(chordcanvas);
  chordname.append(chordStruct.name);

  const paper = window.Raphael(chordcanvas[0], 110, 150);
  const stringCount = 4;
  const chord = new window.ChordBox(paper, 5, 10, 100, 116, stringCount);
  chord.setNumFrets(5);
  chord.setChord(
    chordStruct.chord,
    chordStruct.position,
    chordStruct.bars,
    chordStruct.position_text,
    notes,
  );
  chord.draw();

  return chordbox;
}

function buildChords() {
  const container = window.$('#container');
  const tuning = Tunings.notes('High_G');

  Semitones.flats.forEach((note) => {
    const section = createSectionElement();
    for (const scaleName of Object.keys(scales)) {
      const chord = getFingering(note, scaleName, tuning, semitoneSpelling);
      const struct = {
        name: `${note} ${scales[scaleName].abbr}`,
        chord,
      };
      const notes = [
        getNote(tuning[0], chord[0][1]),
        getNote(tuning[1], chord[1][1]),
        getNote(tuning[2], chord[2][1]),
        getNote(tuning[3], chord[3][1]),
      ];
      section.append(createChordElement(struct, notes));
    }
    container.append(section);
  });
}

window.$(() => {
  buildChords();
});
