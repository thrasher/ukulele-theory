import './fretboard.css';
import { Tunings } from './theory.js';

let api = null;

function loadFretboard() {
  const $fretboard = window.$('.my-fretboard-js');
  $fretboard.fretboard({
    numFrets: 8,
    tuning: Tunings.fretboard('High_G').reverse(),
    notesClickedCallback() {
      if (api) {
        api.getClickedNotes();
      }
    },
  });

  api = $fretboard.data('api');
  if (api) {
    api.setRoot('C#/Db');
  }
}

window.$(() => {
  loadFretboard();
});
