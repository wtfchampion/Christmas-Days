// Procedural Web Audio API multi-track festive chiptune & cozy fireplace synth for Christmas Days

export type MusicTrackId =
  | 'auto'
  | 'jingle_bounce'
  | 'santa_classic'
  | 'snowflake_waltz'
  | 'deck_the_cabin';
export type PlayableTrackId = Exclude<MusicTrackId, 'auto'>;

interface SequencerStep {
  lead: number;
  leadSteps: number;
  bass: number;
  chord: number;
  hat: boolean;
  kick: boolean;
}

const N = {
  R: 0,
  G2: 98.0, A2: 110.0, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66,
};

// Compact musical phrase helper: each tuple is [leadFreq, eighthNoteSteps, bassFreq?, chordFreq?, kick?, hat?]
type NoteSpec = [
  lead: number,
  steps: number,
  bass?: number,
  chord?: number,
  kick?: boolean,
  hat?: boolean
];

function buildSequence(notes: NoteSpec[]): SequencerStep[] {
  const out: SequencerStep[] = [];
  for (const [lead, count, bass = 0, chord = 0, kick = false, hat = false] of notes) {
    const steps = Math.max(1, count);
    for (let i = 0; i < steps; i++) {
      const isHead = i === 0;
      const isQuarterPulse = i % 2 === 0;
      out.push({
        lead: isHead ? lead : N.R,
        leadSteps: isHead ? steps : 0,
        bass: isHead ? bass : N.R,
        chord: isHead ? chord : N.R,
        kick: isHead ? kick : false,
        hat: isHead ? hat : !isQuarterPulse,
      });
    }
  }
  return out;
}

// Track 1: Jingle Bells — Full Verse ("Dashing through the snow...") + Full Chorus (256 eighth-steps, ~58s!)
const TRACK_JINGLE_BOUNCE: SequencerStep[] = buildSequence([
  // Verse Part A: "Da-shing through the snow, in a one-horse o-pen sleigh,"
  [N.G4, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.D5, 2, N.G3, N.E4, true, false],
  [N.C5, 2, N.R, N.G4, false, true],
  [N.G4, 6, N.C3, N.E4, true, false],
  [N.G4, 1, N.R, N.R, false, true],
  [N.G4, 1, N.R, N.R, false, false],

  [N.G4, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.D5, 2, N.G3, N.E4, true, false],
  [N.C5, 2, N.R, N.G4, false, true],
  [N.A4, 8, N.F3, N.C5, true, false],

  // "O'er the fields we go, laugh-ing all the way!"
  [N.A4, 2, N.F3, N.C5, true, false],
  [N.F5, 2, N.R, N.A4, false, true],
  [N.E5, 2, N.D3, N.F4, true, false],
  [N.D5, 2, N.R, N.A4, false, true],
  [N.B4, 8, N.G3, N.D5, true, false],

  [N.G5, 2, N.G3, N.D5, true, false],
  [N.G5, 2, N.R, N.B4, false, true],
  [N.F5, 2, N.D3, N.B4, true, false],
  [N.D5, 2, N.R, N.G4, false, true],
  [N.E5, 6, N.C3, N.G4, true, false],
  [N.G4, 2, N.G3, N.E4, false, true],

  // Verse Part B: "Bells on bob-tails ring, ma-king spi-rits bright..."
  [N.G4, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.D5, 2, N.G3, N.E4, true, false],
  [N.C5, 2, N.R, N.G4, false, true],
  [N.G4, 8, N.C3, N.E4, true, false],

  [N.G4, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.D5, 2, N.G3, N.E4, true, false],
  [N.C5, 2, N.R, N.G4, false, true],
  [N.A4, 6, N.F3, N.C5, true, false],
  [N.A4, 2, N.F3, N.A4, false, true],

  // "What fun it is to ride and sing a sleigh-ing song to-night! Oh!"
  [N.A4, 2, N.F3, N.C5, true, false],
  [N.F5, 2, N.R, N.A4, false, true],
  [N.E5, 2, N.F3, N.C5, true, false],
  [N.D5, 2, N.R, N.A4, false, true],
  [N.G5, 2, N.G3, N.D5, true, false],
  [N.G5, 2, N.R, N.B4, false, true],
  [N.G5, 2, N.D3, N.B4, true, false],
  [N.G5, 2, N.R, N.G4, false, true],

  [N.A5, 2, N.F3, N.C5, true, false],
  [N.G5, 2, N.R, N.B4, false, true],
  [N.F5, 2, N.G3, N.D5, true, false],
  [N.D5, 2, N.R, N.B4, false, true],
  [N.C5, 4, N.C3, N.E4, true, false],
  [N.G5, 4, N.G3, N.B4, true, true],

  // Chorus A: "Jin-gle bells, jin-gle bells, jin-gle all the way!"
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.E5, 4, N.C3, N.G4, true, false],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.E5, 4, N.C3, N.G4, true, false],

  [N.E5, 2, N.C3, N.G4, true, false],
  [N.G5, 2, N.G3, N.E4, false, true],
  [N.C5, 3, N.C3, N.G4, true, false],
  [N.D5, 1, N.R, N.R, false, true],
  [N.E5, 8, N.C3, N.G4, true, false],

  // "Oh what fun it is to ride in a one-horse o-pen sleigh! Hey!"
  [N.F5, 2, N.F3, N.A4, true, false],
  [N.F5, 2, N.C3, N.C5, false, true],
  [N.F5, 3, N.F3, N.A4, true, false],
  [N.F5, 1, N.R, N.R, false, true],
  [N.F5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 1, N.R, N.R, false, true],
  [N.E5, 1, N.R, N.R, false, false],

  [N.E5, 2, N.D3, N.A4, true, false],
  [N.D5, 2, N.A3, N.Fs4, false, true],
  [N.D5, 2, N.D3, N.A4, true, false],
  [N.E5, 2, N.R, N.Fs4, false, true],
  [N.D5, 4, N.G3, N.B4, true, false],
  [N.G5, 4, N.G3, N.D5, true, true],

  // Chorus B: "Jin-gle bells, jin-gle bells, jin-gle all the way!"
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.E5, 4, N.C3, N.G4, true, false],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.E5, 4, N.C3, N.G4, true, false],

  [N.E5, 2, N.C3, N.G4, true, false],
  [N.G5, 2, N.G3, N.E4, false, true],
  [N.C5, 3, N.C3, N.G4, true, false],
  [N.D5, 1, N.R, N.R, false, true],
  [N.E5, 8, N.C3, N.G4, true, false],

  // "Oh what fun it is to ride in a one-horse o-pen sleigh!"
  [N.F5, 2, N.F3, N.A4, true, false],
  [N.F5, 2, N.C3, N.C5, false, true],
  [N.F5, 3, N.F3, N.A4, true, false],
  [N.F5, 1, N.R, N.R, false, true],
  [N.F5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 1, N.R, N.R, false, true],
  [N.E5, 1, N.R, N.R, false, false],

  [N.G5, 2, N.G3, N.B4, true, false],
  [N.G5, 2, N.D3, N.D5, false, true],
  [N.F5, 2, N.G3, N.B4, true, false],
  [N.D5, 2, N.G2, N.G4, false, true],
  [N.C5, 8, N.C3, N.E4, true, false],
]);

// Track 2: Santa Claus Medley ("Up on the Housetop" + "Jolly Old Saint Nicholas", 256 eighth-steps, ~60s!)
const TRACK_SANTA_CLASSIC: SequencerStep[] = buildSequence([
  // === Part 1: Up on the Housetop (16 bars) ===
  // "Up on the house-top rein-deer pause,"
  [N.G5, 2, N.C3, N.E4, true, false],
  [N.G5, 1, N.R, N.R, false, true],
  [N.A5, 1, N.R, N.R, false, false],
  [N.G5, 2, N.G3, N.C5, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.C5, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.G5, 4, N.C3, N.E4, true, false],

  // "Out jumps good old San-ta Claus!"
  [N.A5, 2, N.F3, N.C5, true, false],
  [N.A5, 1, N.R, N.R, false, true],
  [N.A5, 1, N.R, N.R, false, false],
  [N.G5, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.G5, 2, N.G3, N.D5, true, false],
  [N.F5, 2, N.D3, N.B4, false, true],
  [N.D5, 4, N.G3, N.B4, true, false],

  // "Down through the chim-ney with good Saint Nick,"
  [N.G5, 2, N.C3, N.E4, true, false],
  [N.G5, 1, N.R, N.R, false, true],
  [N.A5, 1, N.R, N.R, false, false],
  [N.G5, 2, N.G3, N.C5, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.C5, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.G5, 4, N.C3, N.E4, true, false],

  // "All for the lit-tle ones, Christ-mas joys!"
  [N.A5, 2, N.F3, N.C5, true, false],
  [N.A5, 1, N.R, N.R, false, true],
  [N.A5, 1, N.R, N.R, false, false],
  [N.G5, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.G5, 2, N.G3, N.B4, true, false],
  [N.B4, 2, N.G2, N.D4, false, true],
  [N.C5, 4, N.C3, N.E4, true, false],

  // Chorus: "Ho, ho, ho! Who wouldn't go! Ho, ho, ho! Who wouldn't go!"
  [N.F5, 2, N.F3, N.A4, true, false],
  [N.F5, 2, N.C3, N.C5, false, true],
  [N.F5, 4, N.F3, N.A4, true, false],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.E5, 4, N.C3, N.G4, true, false],

  [N.D5, 2, N.G3, N.B4, true, false],
  [N.D5, 2, N.D3, N.G4, false, true],
  [N.G5, 2, N.G3, N.D5, true, false],
  [N.G5, 2, N.R, N.B4, false, true],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.C5, 2, N.G3, N.E4, false, true],
  [N.G5, 4, N.G3, N.D5, true, false],

  // "Up on the house-top click, click, click, down through the chim-ney with good Saint Nick!"
  [N.G5, 2, N.C3, N.E4, true, false],
  [N.G5, 1, N.R, N.R, false, true],
  [N.A5, 1, N.R, N.R, false, false],
  [N.G5, 2, N.G3, N.C5, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.C5, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.G5, 4, N.C3, N.E4, true, false],

  [N.A5, 2, N.F3, N.C5, true, false],
  [N.A5, 1, N.R, N.R, false, true],
  [N.A5, 1, N.R, N.R, false, false],
  [N.G5, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.R, N.G4, false, true],
  [N.G5, 2, N.G3, N.B4, true, false],
  [N.D5, 2, N.G2, N.G4, false, true],
  [N.C5, 4, N.C3, N.E4, true, false],

  // === Part 2: Jolly Old Saint Nicholas (16 bars) ===
  // "Jol-ly old Saint Ni-cho-las, lean your ear this way!"
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.D5, 2, N.G3, N.B4, true, false],
  [N.D5, 2, N.D3, N.G4, false, true],
  [N.D5, 4, N.G3, N.B4, true, false],

  [N.C5, 2, N.A2, N.E4, true, false],
  [N.C5, 2, N.E3, N.A4, false, true],
  [N.C5, 2, N.A2, N.E4, true, false],
  [N.C5, 2, N.E3, N.A4, false, true],
  [N.E5, 8, N.E3, N.G4, true, false],

  // "Don't you tell a sin-gle soul what I'm going to say!"
  [N.A4, 2, N.F3, N.C5, true, false],
  [N.A4, 2, N.C3, N.A4, false, true],
  [N.A4, 2, N.F3, N.C5, true, false],
  [N.A4, 2, N.C3, N.A4, false, true],
  [N.G4, 2, N.C3, N.E4, true, false],
  [N.G4, 2, N.G3, N.C5, false, true],
  [N.C5, 4, N.C3, N.E4, true, false],

  [N.D5, 2, N.D3, N.A4, true, false],
  [N.D5, 2, N.A3, N.Fs4, false, true],
  [N.D5, 2, N.D3, N.A4, true, false],
  [N.D5, 2, N.A3, N.Fs4, false, true],
  [N.G5, 8, N.G3, N.B4, true, false],

  // "Christ-mas Eve is co-ming soon, now you dear old man,"
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.D5, 2, N.G3, N.B4, true, false],
  [N.D5, 2, N.D3, N.G4, false, true],
  [N.D5, 4, N.G3, N.B4, true, false],

  [N.C5, 2, N.A2, N.E4, true, false],
  [N.C5, 2, N.E3, N.A4, false, true],
  [N.C5, 2, N.A2, N.E4, true, false],
  [N.C5, 2, N.E3, N.A4, false, true],
  [N.E5, 8, N.E3, N.G4, true, false],

  // "Whis-per what you'll bring to me, tell me if you can!"
  [N.A4, 2, N.F3, N.C5, true, false],
  [N.A4, 2, N.C3, N.A4, false, true],
  [N.A4, 2, N.F3, N.C5, true, false],
  [N.A4, 2, N.C3, N.A4, false, true],
  [N.G4, 2, N.C3, N.E4, true, false],
  [N.G4, 2, N.G3, N.C5, false, true],
  [N.C5, 4, N.C3, N.E4, true, false],

  [N.D5, 2, N.G3, N.B4, true, false],
  [N.D5, 2, N.D3, N.G4, false, true],
  [N.C5, 2, N.G3, N.E4, true, false],
  [N.B4, 2, N.G2, N.D4, false, true],
  [N.C5, 8, N.C3, N.E4, true, false],
]);

// Track 3: We Wish You a Merry Christmas (3/4 Waltz — Full Chorus + Bridge + Chorus, 192 eighth-steps, ~42s!)
const TRACK_SNOWFLAKE_WALTZ: SequencerStep[] = buildSequence([
  // Pickup + Bars 1-4: "We wish you a mer-ry Christ-mas, we wish you a mer-ry Christ-mas"
  [N.G4, 2, N.G3, N.D4, false, true],
  [N.C5, 2, N.C3, N.E4, true, false],
  [N.C5, 1, N.R, N.R, false, true],
  [N.D5, 1, N.R, N.R, false, false],
  [N.C5, 1, N.G3, N.E4, false, true],
  [N.B4, 1, N.R, N.R, false, false],

  [N.A4, 2, N.F3, N.C5, true, false],
  [N.A4, 2, N.C3, N.A4, false, true],
  [N.A4, 2, N.F3, N.C5, false, true],

  [N.D5, 2, N.G3, N.B4, true, false],
  [N.D5, 1, N.R, N.R, false, true],
  [N.E5, 1, N.R, N.R, false, false],
  [N.D5, 1, N.D3, N.B4, false, true],
  [N.C5, 1, N.R, N.R, false, false],

  [N.B4, 2, N.G3, N.D4, true, false],
  [N.G4, 2, N.D3, N.B4, false, true],
  [N.G4, 2, N.G3, N.D4, false, true],

  // Bars 5-8: "We wish you a mer-ry Christ-mas and a hap-py New Year!"
  [N.E5, 2, N.E3, N.G4, true, false],
  [N.E5, 1, N.R, N.R, false, true],
  [N.F5, 1, N.R, N.R, false, false],
  [N.E5, 1, N.C3, N.G4, false, true],
  [N.D5, 1, N.R, N.R, false, false],

  [N.C5, 2, N.A2, N.E4, true, false],
  [N.A4, 2, N.E3, N.C5, false, true],
  [N.G4, 1, N.R, N.R, false, false],
  [N.G4, 1, N.R, N.R, false, true],

  [N.A4, 2, N.F3, N.C5, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],
  [N.B4, 2, N.G2, N.D4, false, true],

  [N.C5, 4, N.C3, N.E4, true, false],
  [N.G4, 2, N.G3, N.D4, false, true],

  // Bars 9-16: "Good ti-dings we bring to you and your kin; Good ti-dings for Christ-mas and a hap-py New Year!"
  [N.C5, 2, N.C3, N.E4, true, false],
  [N.C5, 2, N.G3, N.G4, false, true],
  [N.C5, 2, N.C3, N.E4, false, true],

  [N.B4, 4, N.G3, N.D4, true, false],
  [N.B4, 2, N.D3, N.G4, false, true],

  [N.C5, 2, N.F3, N.A4, true, false],
  [N.B4, 2, N.G3, N.D4, false, true],
  [N.A4, 2, N.D3, N.Fs4, false, true],

  [N.G4, 4, N.G3, N.B4, true, false],
  [N.D5, 2, N.D3, N.B4, false, true],

  [N.E5, 2, N.C3, N.G4, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],
  [N.C5, 2, N.C3, N.E4, false, true],

  [N.G5, 2, N.G3, N.B4, true, false],
  [N.G4, 2, N.D3, N.B4, false, true],
  [N.G4, 1, N.R, N.R, false, false],
  [N.G4, 1, N.R, N.R, false, true],

  [N.A4, 2, N.F3, N.C5, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],
  [N.B4, 2, N.G2, N.D4, false, true],

  [N.C5, 4, N.C3, N.E4, true, false],
  [N.G4, 2, N.G3, N.D4, false, true],

  // Verse 2 ("Oh bring us some fig-gy pud-ding...") + Grand Return Chorus
  [N.C5, 2, N.C3, N.E4, true, false],
  [N.C5, 1, N.R, N.R, false, true],
  [N.D5, 1, N.R, N.R, false, false],
  [N.C5, 1, N.G3, N.E4, false, true],
  [N.B4, 1, N.R, N.R, false, false],

  [N.A4, 2, N.F3, N.C5, true, false],
  [N.A4, 2, N.C3, N.A4, false, true],
  [N.A4, 2, N.F3, N.C5, false, true],

  [N.D5, 2, N.G3, N.B4, true, false],
  [N.D5, 1, N.R, N.R, false, true],
  [N.E5, 1, N.R, N.R, false, false],
  [N.D5, 1, N.D3, N.B4, false, true],
  [N.C5, 1, N.R, N.R, false, false],

  [N.B4, 2, N.G3, N.D4, true, false],
  [N.G4, 2, N.D3, N.B4, false, true],
  [N.G4, 2, N.G3, N.D4, false, true],

  [N.E5, 2, N.E3, N.G4, true, false],
  [N.E5, 1, N.R, N.R, false, true],
  [N.F5, 1, N.R, N.R, false, false],
  [N.E5, 1, N.C3, N.G4, false, true],
  [N.D5, 1, N.R, N.R, false, false],

  [N.C5, 2, N.A2, N.E4, true, false],
  [N.A4, 2, N.E3, N.C5, false, true],
  [N.G4, 1, N.R, N.R, false, false],
  [N.G4, 1, N.R, N.R, false, true],

  [N.A4, 2, N.F3, N.C5, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],
  [N.B4, 2, N.G2, N.D4, false, true],

  [N.C5, 6, N.C3, N.E4, true, false],
]);

// Track 4: Deck the Halls — Full 16-Bar AABA + Festive Encore (192 eighth-steps, ~45s!)
const TRACK_DECK_THE_CABIN: SequencerStep[] = buildSequence([
  // A1: "Deck the halls with boughs of hol-ly, Fa la la la la, la la la la!"
  [N.G5, 3, N.C3, N.E4, true, false],
  [N.F5, 1, N.R, N.R, false, true],
  [N.E5, 2, N.G3, N.C5, true, false],
  [N.D5, 2, N.G2, N.B4, false, true],

  [N.C5, 2, N.C3, N.E4, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.C5, 2, N.G3, N.E4, false, true],

  [N.D5, 1, N.G3, N.B4, true, false],
  [N.E5, 1, N.R, N.R, false, true],
  [N.F5, 1, N.F3, N.A4, false, false],
  [N.D5, 1, N.R, N.R, false, true],
  [N.E5, 3, N.C3, N.G4, true, false],
  [N.D5, 1, N.R, N.R, false, true],

  [N.C5, 2, N.G3, N.E4, true, false],
  [N.B4, 2, N.G2, N.D4, false, true],
  [N.C5, 4, N.C3, N.E4, true, false],

  // A2: "'Tis the sea-son to be jol-ly, Fa la la la la, la la la la!"
  [N.G5, 3, N.C3, N.E4, true, false],
  [N.F5, 1, N.R, N.R, false, true],
  [N.E5, 2, N.G3, N.C5, true, false],
  [N.D5, 2, N.G2, N.B4, false, true],

  [N.C5, 2, N.C3, N.E4, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.C5, 2, N.G3, N.E4, false, true],

  [N.D5, 1, N.G3, N.B4, true, false],
  [N.E5, 1, N.R, N.R, false, true],
  [N.F5, 1, N.F3, N.A4, false, false],
  [N.D5, 1, N.R, N.R, false, true],
  [N.E5, 3, N.C3, N.G4, true, false],
  [N.D5, 1, N.R, N.R, false, true],

  [N.C5, 2, N.G3, N.E4, true, false],
  [N.B4, 2, N.G2, N.D4, false, true],
  [N.C5, 4, N.C3, N.E4, true, false],

  // B: "Don we now our gay ap-pa-rel, Fa la la, fa la la, la la la!"
  [N.D5, 3, N.G3, N.B4, true, false],
  [N.E5, 1, N.R, N.R, false, true],
  [N.F5, 2, N.D3, N.A4, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],

  [N.E5, 3, N.C3, N.G4, true, false],
  [N.F5, 1, N.R, N.R, false, true],
  [N.G5, 2, N.C3, N.E4, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],

  [N.E5, 1, N.C3, N.G4, true, false],
  [N.Fs5, 1, N.D3, N.A4, false, true],
  [N.G5, 2, N.G3, N.B4, true, false],
  [N.A5, 1, N.D3, N.Fs4, false, true],
  [N.B5, 1, N.R, N.R, false, false],
  [N.C6, 2, N.C3, N.E4, true, true],

  [N.B5, 2, N.G3, N.D5, true, false],
  [N.A5, 2, N.D3, N.Fs4, false, true],
  [N.G5, 4, N.G3, N.B4, true, false],

  // A3: "Troll the an-cient Yule-tide ca-rol, Fa la la la la, la la la la!"
  [N.G5, 3, N.C3, N.E4, true, false],
  [N.F5, 1, N.R, N.R, false, true],
  [N.E5, 2, N.G3, N.C5, true, false],
  [N.D5, 2, N.G2, N.B4, false, true],

  [N.C5, 2, N.C3, N.E4, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],
  [N.E5, 2, N.C3, N.G4, true, false],
  [N.C5, 2, N.G3, N.E4, false, true],

  [N.D5, 1, N.G3, N.B4, true, false],
  [N.E5, 1, N.R, N.R, false, true],
  [N.F5, 1, N.F3, N.A4, false, false],
  [N.D5, 1, N.R, N.R, false, true],
  [N.E5, 3, N.C3, N.G4, true, false],
  [N.D5, 1, N.R, N.R, false, true],

  [N.C5, 2, N.G3, N.E4, true, false],
  [N.B4, 2, N.G2, N.D4, false, true],
  [N.C5, 4, N.C3, N.E4, true, false],

  // Festive High-Octave Encore B+A finale!
  [N.D5, 3, N.G3, N.B4, true, false],
  [N.E5, 1, N.R, N.R, false, true],
  [N.F5, 2, N.D3, N.A4, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],
  [N.E5, 3, N.C3, N.G4, true, false],
  [N.F5, 1, N.R, N.R, false, true],
  [N.G5, 2, N.C3, N.E4, true, false],
  [N.D5, 2, N.G3, N.B4, false, true],

  [N.G5, 3, N.C3, N.E4, true, false],
  [N.F5, 1, N.R, N.R, false, true],
  [N.E5, 2, N.G3, N.C5, true, false],
  [N.D5, 2, N.G2, N.B4, false, true],
  [N.C5, 2, N.C3, N.E4, true, false],
  [N.E5, 2, N.G3, N.C5, false, true],
  [N.G5, 2, N.C3, N.E4, true, false],
  [N.C6, 2, N.G3, N.E5, false, true],
  [N.D5, 2, N.G3, N.B4, true, false],
  [N.G5, 2, N.G2, N.D4, false, true],
  [N.C5, 4, N.C3, N.E4, true, false],
]);

const TRACKS: Record<PlayableTrackId, { label: string; steps: SequencerStep[]; stepMs: number }> = {
  jingle_bounce: {
    label: 'Jingle Bells (Full)',
    steps: TRACK_JINGLE_BOUNCE,
    stepMs: 225,
  },
  santa_classic: {
    label: 'Santa Claus Medley',
    steps: TRACK_SANTA_CLASSIC,
    stepMs: 235,
  },
  snowflake_waltz: {
    label: 'We Wish You a Merry Xmas',
    steps: TRACK_SNOWFLAKE_WALTZ,
    stepMs: 220,
  },
  deck_the_cabin: {
    label: 'Deck the Halls',
    steps: TRACK_DECK_THE_CABIN,
    stepMs: 235,
  },
};

const TRACK_ORDER: PlayableTrackId[] = [
  'jingle_bounce',
  'santa_classic',
  'snowflake_waltz',
  'deck_the_cabin',
];

class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private musicMasterGain: GainNode | null = null;
  private sfxMasterGain: GainNode | null = null;

  private muted = false;
  private musicEnabled = true;
  private musicDucked = false;
  private musicVolume = 0.7;
  private sfxVolume = 0.8;
  private trackMode: MusicTrackId = 'auto';
  private activeTrackIndex = 0;
  private loopsOnCurrentTrack = 0;

  private musicTimer: number | null = null;
  private reloadTimer: number | null = null;
  private cycleTimer: number | null = null;
  private stepIndex = 0;
  private hasPlayedStepSinceStart = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const mv = localStorage.getItem('cd_music_vol');
        const sv = localStorage.getItem('cd_sfx_vol');
        const tr = localStorage.getItem('cd_track');
        if (mv !== null) this.musicVolume = Math.max(0, Math.min(1, Number(mv)));
        if (sv !== null) this.sfxVolume = Math.max(0, Math.min(1, Number(sv)));
        if (
          tr === 'auto' ||
          tr === 'jingle_bounce' ||
          tr === 'santa_classic' ||
          tr === 'snowflake_waltz' ||
          tr === 'deck_the_cabin'
        ) {
          this.trackMode = tr;
        }
      } catch {
        // ignore storage errors
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicMasterGain = this.ctx.createGain();
      this.sfxMasterGain = this.ctx.createGain();
      this.musicMasterGain.connect(this.ctx.destination);
      this.sfxMasterGain.connect(this.ctx.destination);
      this.ctx.addEventListener('statechange', () => {
        if (this.ctx?.state === 'running') {
          this.syncGainNodes();
          if (!this.muted && this.musicEnabled && !this.hasPlayedStepSinceStart) {
            this.startMusic(true);
          }
        }
      });
      this.syncGainNodes();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private syncGainNodes(): void {
    if (!this.ctx || !this.musicMasterGain || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const targetMusic =
      this.muted || !this.musicEnabled || this.musicDucked
        ? 0.0001
        : Math.max(0.0001, this.musicVolume);
    const targetSfx = this.muted ? 0.0001 : Math.max(0.0001, this.sfxVolume);
    this.musicMasterGain.gain.setTargetAtTime(targetMusic, now, 0.03);
    this.sfxMasterGain.gain.setTargetAtTime(targetSfx, now, 0.02);
  }

  public setMusicDucked(ducked: boolean): void {
    this.musicDucked = ducked;
    this.syncGainNodes();
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          this.syncGainNodes();
          if (!this.muted && this.musicEnabled && (this.musicTimer === null || !this.hasPlayedStepSinceStart)) {
            this.startMusic(true);
          }
        })
        .catch(() => {});
    } else {
      this.syncGainNodes();
      if (!this.muted && this.musicEnabled && (this.musicTimer === null || !this.hasPlayedStepSinceStart)) {
        this.startMusic(true);
      }
    }
  }

  public cycleMusicRestart(onDone?: () => void): void {
    if (this.muted || !this.musicEnabled) return;
    if (this.cycleTimer !== null) {
      window.clearTimeout(this.cycleTimer);
      this.cycleTimer = null;
    }
    // Automatically toggle music off -> on cleanly right after boot/load
    this.musicEnabled = false;
    this.syncGainNodes();
    this.stopMusic();

    this.cycleTimer = window.setTimeout(() => {
      this.cycleTimer = null;
      if (this.muted) {
        onDone?.();
        return;
      }
      this.musicEnabled = true;
      this.hasPlayedStepSinceStart = false;
      this.unlock();
      this.syncGainNodes();
      this.startMusic(true);
      onDone?.();
    }, 60);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public getTrackMode(): MusicTrackId {
    return this.trackMode;
  }

  public setMusicVolume(v: number): void {
    this.musicVolume = Math.max(0, Math.min(1, v));
    if (this.musicVolume > 0 && !this.musicEnabled) {
      this.musicEnabled = true;
    }
    try {
      localStorage.setItem('cd_music_vol', String(this.musicVolume));
    } catch {
      // ignore
    }
    this.syncGainNodes();
    if (this.musicVolume > 0 && !this.muted && this.musicTimer === null) {
      this.startMusic(true);
    }
  }

  public setSfxVolume(v: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    try {
      localStorage.setItem('cd_sfx_vol', String(this.sfxVolume));
    } catch {
      // ignore
    }
    this.syncGainNodes();
  }

  public setTrackMode(mode: MusicTrackId): void {
    this.trackMode = mode;
    this.stepIndex = 0;
    this.loopsOnCurrentTrack = 0;
    try {
      localStorage.setItem('cd_track', mode);
    } catch {
      // ignore
    }
    if (!this.muted && this.musicEnabled) {
      this.startMusic(true);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.syncGainNodes();
    if (muted) {
      this.stopMusic();
    } else if (this.musicEnabled) {
      this.startMusic(true);
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.syncGainNodes();
    if (!enabled) {
      this.stopMusic();
    } else if (!this.muted) {
      this.startMusic(true);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.08,
    delay = 0,
    slideTo?: number,
    channel: 'music' | 'sfx' = 'sfx'
  ): void {
    if (this.muted || freq <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const dest = channel === 'music' ? this.musicMasterGain : this.sfxMasterGain;
    if (!dest) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playSleighShaker(): void {
    if (this.muted || !this.musicEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running' || !this.musicMasterGain) return;
    const len = Math.floor(ctx.sampleRate * 0.032);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5400;

    const gain = ctx.createGain();
    gain.gain.value = 0.022;
    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.musicMasterGain);
    src.start();
  }

  private playSoftKick(): void {
    this.playTone(130, 0.085, 'sine', 0.05, 0, 48, 'music');
  }

  public playSplashChime(): void {
    this.playTone(523.25, 0.18, 'triangle', 0.07, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.07, 0.1);
    this.playTone(783.99, 0.25, 'triangle', 0.08, 0.2);
    this.playTone(1046.5, 0.45, 'sine', 0.07, 0.32);
  }

  public playPickup(): void {
    this.playTone(440, 0.09, 'square', 0.045, 0, 660);
  }

  public playStokeFire(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'running' && this.sfxMasterGain) {
      const bufferSize = Math.floor(ctx.sampleRate * 0.24);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.24);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxMasterGain);
      noise.start();
    }
    this.playTone(392, 0.12, 'triangle', 0.07, 0.04);
    this.playTone(523.25, 0.16, 'triangle', 0.07, 0.1);
  }

  public playServeJoy(): void {
    this.playTone(659.25, 0.12, 'triangle', 0.07, 0);
    this.playTone(880, 0.18, 'triangle', 0.08, 0.08);
    this.playTone(1046.5, 0.22, 'sine', 0.06, 0.16);
  }

  public playGiftPlace(): void {
    this.playTone(523.25, 0.11, 'square', 0.035, 0);
    this.playTone(659.25, 0.11, 'square', 0.035, 0.07);
    this.playTone(783.99, 0.14, 'square', 0.035, 0.14);
    this.playTone(1046.5, 0.28, 'triangle', 0.06, 0.21);
  }

  public playBell(): void {
    this.playTone(1174.66, 0.28, 'sine', 0.07, 0);
    this.playTone(1567.98, 0.32, 'triangle', 0.045, 0.06);
  }

  public playDayComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', 0.08, idx * 0.1);
    });
  }

  public playGameOver(): void {
    this.playTone(392, 0.25, 'triangle', 0.06, 0);
    this.playTone(349.23, 0.25, 'triangle', 0.06, 0.18);
    this.playTone(311.13, 0.45, 'triangle', 0.06, 0.36);
  }

  public playPianoNote(freq: number, perfect = true, bassFreq = 0): void {
    if (this.muted || freq <= 0) return;
    // Rich upright acoustic piano voice (fundamental + warm octave + soft hammer overtone)
    this.playTone(freq, 0.48, 'triangle', perfect ? 0.115 : 0.085, 0, undefined, 'sfx');
    this.playTone(freq * 2, 0.24, 'sine', perfect ? 0.04 : 0.025, 0, undefined, 'sfx');
    if (perfect) {
      this.playTone(freq * 1.5, 0.32, 'sine', 0.03, 0.012, undefined, 'sfx');
    }
    if (bassFreq > 0) {
      this.playTone(bassFreq, 0.55, 'triangle', 0.052, 0, undefined, 'sfx');
      this.playTone(bassFreq * 1.5, 0.45, 'sine', 0.026, 0.02, undefined, 'sfx');
    }
  }

  public playPianoMistake(): void {
    if (this.muted) return;
    this.playTone(138.59, 0.09, 'triangle', 0.045, 0, 108, 'sfx');
  }

  private getCurrentTrack(): { label: string; steps: SequencerStep[]; stepMs: number } {
    if (this.trackMode === 'auto') {
      const id = TRACK_ORDER[this.activeTrackIndex % TRACK_ORDER.length];
      return TRACKS[id];
    }
    return TRACKS[this.trackMode];
  }

  public startMusic(forceReload = false): void {
    if (this.muted || !this.musicEnabled) return;
    if (forceReload) {
      this.stopMusic();
    } else if (this.musicTimer !== null) {
      return;
    }

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    this.stepIndex = 0;
    this.loopsOnCurrentTrack = 0;
    this.hasPlayedStepSinceStart = false;
    this.syncGainNodes();

    const scheduleNext = () => {
      if (this.muted || !this.musicEnabled) {
        this.musicTimer = null;
        return;
      }

      const activeCtx = this.ensureContext();
      if (activeCtx && activeCtx.state === 'suspended') {
        void activeCtx.resume().catch(() => {});
      }

      const track = this.getCurrentTrack();
      const idx = this.stepIndex % track.steps.length;
      const step = track.steps[idx];

      if (activeCtx && activeCtx.state === 'running') {
        this.hasPlayedStepSinceStart = true;
        const stepSec = track.stepMs / 1000;
        if (step.lead > 0) {
          const noteDur = Math.max(0.18, Math.min(1.6, step.leadSteps * stepSec * 0.94));
          this.playTone(step.lead, noteDur, 'triangle', 0.052, 0, undefined, 'music');
          this.playTone(step.lead * 2, Math.min(0.28, noteDur * 0.55), 'sine', 0.016, 0, undefined, 'music');
        }
        if (step.bass > 0) {
          this.playTone(step.bass, stepSec * 1.9, 'triangle', 0.044, 0, undefined, 'music');
        }
        if (step.chord > 0) {
          this.playTone(step.chord, stepSec * 1.7, 'sine', 0.024, 0, undefined, 'music');
        }
        if (step.hat) {
          this.playSleighShaker();
        }
        if (step.kick) {
          this.playSoftKick();
        }
        this.stepIndex += 1;
        if (this.stepIndex >= track.steps.length) {
          this.stepIndex = 0;
          this.loopsOnCurrentTrack += 1;
          if (this.trackMode === 'auto' && this.loopsOnCurrentTrack >= 1) {
            this.loopsOnCurrentTrack = 0;
            this.activeTrackIndex = (this.activeTrackIndex + 1) % TRACK_ORDER.length;
          }
        }
      }

      const swingDelta = idx % 2 === 0 ? 6 : -6;
      this.musicTimer = window.setTimeout(scheduleNext, track.stepMs + swingDelta);
    };

    this.musicTimer = window.setTimeout(scheduleNext, 80);

    // Double-load verification pass: guarantees playback immediately once AudioContext transitions to running
    if (this.reloadTimer === null) {
      this.reloadTimer = window.setTimeout(() => {
        this.reloadTimer = null;
        if (!this.muted && this.musicEnabled) {
          const c = this.ensureContext();
          if (c && c.state === 'suspended') {
            void c.resume().then(() => {
              this.stopMusic();
              this.startMusic(true);
            }).catch(() => {});
          } else if (this.musicTimer === null || !this.hasPlayedStepSinceStart) {
            this.startMusic(true);
          }
        }
      }, 260);
    }
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.reloadTimer !== null) {
      window.clearTimeout(this.reloadTimer);
      this.reloadTimer = null;
    }
  }
}

export const audioEngine = new ChristmasAudioEngine();
