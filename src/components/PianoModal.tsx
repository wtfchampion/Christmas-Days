import React, { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Music, RotateCcw, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../game/audio';

type PianoKey = 'W' | 'A' | 'S' | 'D';
type SongId = 'jingle_bells' | 'silent_night';

interface RawNoteSpec {
  key: PianoKey;
  noteName: string;
  freq: number;
  bass: number;
  beats: number;
  lyric: string;
}

interface ScheduledNote extends RawNoteSpec {
  idx: number;
  beatAt: number;
}

interface SongConfig {
  id: SongId;
  title: string;
  bpm: number;
  notes: RawNoteSpec[];
}

// Authentic rhythm & pitch frequencies + left-hand bass roots (Hz)
const SONGS: Record<SongId, SongConfig> = {
  jingle_bells: {
    id: 'jingle_bells',
    title: 'Jingle Bells (Full Chorus)',
    bpm: 112,
    notes: [
      // Bar 1-2: "Jin-gle bells, jin-gle bells,"
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 1, lyric: 'Jin-' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 1, lyric: 'gle' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 196.0, beats: 2, lyric: 'bells,' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 1, lyric: 'jin-' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 1, lyric: 'gle' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 196.0, beats: 2, lyric: 'bells,' },
      // Bar 3-4: "Jin-gle all the way!"
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 1, lyric: 'jin-' },
      { key: 'D', noteName: 'G5', freq: 783.99, bass: 0, beats: 1, lyric: 'gle' },
      { key: 'A', noteName: 'C5', freq: 523.25, bass: 130.81, beats: 1.5, lyric: 'all' },
      { key: 'W', noteName: 'D5', freq: 587.33, bass: 0, beats: 0.5, lyric: 'the' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 3, lyric: 'way!' },
      // Bar 5-6: "Oh what fun it is to ride..."
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 174.61, beats: 1, lyric: 'Oh' },
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 0, beats: 1, lyric: 'what' },
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 174.61, beats: 1.5, lyric: 'fun' },
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 0, beats: 0.5, lyric: 'it' },
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 130.81, beats: 1, lyric: 'is' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 1, lyric: 'to' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 1, lyric: 'ride' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 0.5, lyric: 'in' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 0.5, lyric: 'a' },
      // Bar 7-8: "one horse o-pen sleigh! Hey!"
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 196.0, beats: 1, lyric: 'one' },
      { key: 'W', noteName: 'D5', freq: 587.33, bass: 0, beats: 1, lyric: 'horse' },
      { key: 'W', noteName: 'D5', freq: 587.33, bass: 146.83, beats: 1, lyric: 'o-' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 1, lyric: 'pen' },
      { key: 'W', noteName: 'D5', freq: 587.33, bass: 196.0, beats: 2, lyric: 'sleigh,' },
      { key: 'D', noteName: 'G5', freq: 783.99, bass: 196.0, beats: 2, lyric: 'hey!' },
      // Bar 9-12: Repeat Chorus
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 1, lyric: 'Jin-' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 1, lyric: 'gle' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 196.0, beats: 2, lyric: 'bells,' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 1, lyric: 'jin-' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 1, lyric: 'gle' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 196.0, beats: 2, lyric: 'bells,' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 1, lyric: 'jin-' },
      { key: 'D', noteName: 'G5', freq: 783.99, bass: 0, beats: 1, lyric: 'gle' },
      { key: 'A', noteName: 'C5', freq: 523.25, bass: 130.81, beats: 1.5, lyric: 'all' },
      { key: 'W', noteName: 'D5', freq: 587.33, bass: 0, beats: 0.5, lyric: 'the' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 3, lyric: 'way!' },
      // Bar 13-16: "Oh what fun it is to ride in a one-horse o-pen sleigh!"
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 174.61, beats: 1, lyric: 'Oh' },
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 0, beats: 1, lyric: 'what' },
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 174.61, beats: 1.5, lyric: 'fun' },
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 0, beats: 0.5, lyric: 'it' },
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 130.81, beats: 1, lyric: 'is' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 1, lyric: 'to' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 130.81, beats: 1, lyric: 'ride' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 0.5, lyric: 'in' },
      { key: 'S', noteName: 'E5', freq: 659.25, bass: 0, beats: 0.5, lyric: 'a' },
      { key: 'D', noteName: 'G5', freq: 783.99, bass: 196.0, beats: 1, lyric: 'one-' },
      { key: 'D', noteName: 'G5', freq: 783.99, bass: 0, beats: 1, lyric: 'horse' },
      { key: 'W', noteName: 'F5', freq: 698.46, bass: 196.0, beats: 1, lyric: 'o-' },
      { key: 'S', noteName: 'D5', freq: 587.33, bass: 0, beats: 1, lyric: 'pen' },
      { key: 'A', noteName: 'C5', freq: 523.25, bass: 130.81, beats: 2, lyric: 'sleigh!' },
    ],
  },
  silent_night: {
    id: 'silent_night',
    title: 'Silent Night (3/4 Waltz)',
    bpm: 88,
    notes: [
      { key: 'A', noteName: 'G4', freq: 392.0, bass: 130.81, beats: 1.5, lyric: 'Si-' },
      { key: 'W', noteName: 'A4', freq: 440.0, bass: 0, beats: 0.5, lyric: 'lent' },
      { key: 'A', noteName: 'G4', freq: 392.0, bass: 196.0, beats: 1, lyric: 'night,' },
      { key: 'S', noteName: 'E4', freq: 329.63, bass: 130.81, beats: 3, lyric: 'night...' },
      { key: 'A', noteName: 'G4', freq: 392.0, bass: 130.81, beats: 1.5, lyric: 'Ho-' },
      { key: 'W', noteName: 'A4', freq: 440.0, bass: 0, beats: 0.5, lyric: 'ly' },
      { key: 'A', noteName: 'G4', freq: 392.0, bass: 196.0, beats: 1, lyric: 'night,' },
      { key: 'S', noteName: 'E4', freq: 329.63, bass: 130.81, beats: 3, lyric: 'night...' },
      { key: 'D', noteName: 'D5', freq: 587.33, bass: 196.0, beats: 2, lyric: 'All' },
      { key: 'D', noteName: 'D5', freq: 587.33, bass: 0, beats: 1, lyric: 'is' },
      { key: 'W', noteName: 'B4', freq: 493.88, bass: 196.0, beats: 3, lyric: 'calm,' },
      { key: 'D', noteName: 'C5', freq: 523.25, bass: 130.81, beats: 2, lyric: 'all' },
      { key: 'D', noteName: 'C5', freq: 523.25, bass: 0, beats: 1, lyric: 'is' },
      { key: 'A', noteName: 'G4', freq: 392.0, bass: 130.81, beats: 3, lyric: 'bright!' },
      { key: 'W', noteName: 'A4', freq: 440.0, bass: 174.61, beats: 2, lyric: 'Round' },
      { key: 'W', noteName: 'A4', freq: 440.0, bass: 0, beats: 1, lyric: 'yon' },
      { key: 'D', noteName: 'C5', freq: 523.25, bass: 174.61, beats: 1.5, lyric: 'vir-' },
      { key: 'W', noteName: 'B4', freq: 493.88, bass: 0, beats: 0.5, lyric: 'gin,' },
      { key: 'W', noteName: 'A4', freq: 440.0, bass: 174.61, beats: 1, lyric: 'mo-' },
      { key: 'A', noteName: 'G4', freq: 392.0, bass: 130.81, beats: 1.5, lyric: 'ther' },
      { key: 'W', noteName: 'A4', freq: 440.0, bass: 0, beats: 0.5, lyric: 'and' },
      { key: 'A', noteName: 'G4', freq: 392.0, bass: 196.0, beats: 1, lyric: 'child,' },
      { key: 'S', noteName: 'E4', freq: 329.63, bass: 130.81, beats: 3, lyric: 'child...' },
      { key: 'D', noteName: 'D5', freq: 587.33, bass: 196.0, beats: 2, lyric: 'Sleep' },
      { key: 'D', noteName: 'D5', freq: 587.33, bass: 0, beats: 1, lyric: 'in' },
      { key: 'D', noteName: 'F5', freq: 698.46, bass: 196.0, beats: 1.5, lyric: 'hea-' },
      { key: 'D', noteName: 'D5', freq: 587.33, bass: 0, beats: 0.5, lyric: 'ven-' },
      { key: 'W', noteName: 'B4', freq: 493.88, bass: 196.0, beats: 1, lyric: 'ly' },
      { key: 'D', noteName: 'C5', freq: 523.25, bass: 130.81, beats: 2.5, lyric: 'peace,' },
      { key: 'D', noteName: 'C5', freq: 523.25, bass: 130.81, beats: 1.5, lyric: 'sleep' },
      { key: 'A', noteName: 'G4', freq: 392.0, bass: 196.0, beats: 1, lyric: 'in' },
      { key: 'S', noteName: 'E4', freq: 329.63, bass: 130.81, beats: 1, lyric: 'hea-' },
      { key: 'A', noteName: 'G4', freq: 392.0, bass: 196.0, beats: 1.5, lyric: 'ven-' },
      { key: 'W', noteName: 'F4', freq: 349.23, bass: 196.0, beats: 0.5, lyric: 'ly' },
      { key: 'W', noteName: 'D4', freq: 293.66, bass: 196.0, beats: 1, lyric: 'peace.' },
      { key: 'A', noteName: 'C4', freq: 261.63, bass: 130.81, beats: 3, lyric: 'Amen' },
    ],
  },
};

const KEY_STYLES: Record<PianoKey, { accent: string; bg: string; border: string }> = {
  A: { accent: '#FEF08A', bg: '#78350F', border: '#FACC15' },
  W: { accent: '#BAE6FD', bg: '#1E3A8A', border: '#38BDF8' },
  S: { accent: '#BBF7D0', bg: '#14532D', border: '#4ADE80' },
  D: { accent: '#FECACA', bg: '#7F1D1D', border: '#F87171' },
};

const PX_PER_BEAT = 76;
const HIT_LINE_X = 96;
const LEAD_IN_BEATS = 0.95;
const HIT_WINDOW_BEATS = 0.68;
const PERFECT_WINDOW_BEATS = 0.25;
const MISS_AFTER_BEATS = 0.58;

function buildTimeline(notes: RawNoteSpec[]): ScheduledNote[] {
  let cursorBeat = LEAD_IN_BEATS;
  return notes.map((n, idx) => {
    const scheduled: ScheduledNote = { ...n, idx, beatAt: cursorBeat };
    cursorBeat += n.beats;
    return scheduled;
  });
}

// Isolated pure tile list so wrong-key presses, combo flashes & hit-zone glows cause zero tile repaints
const NoteTrackTiles = memo<{
  timeline: ScheduledNote[];
  noteIndex: number;
  missedSet: ReadonlySet<number>;
}>(({ timeline, noteIndex, missedSet }) => {
  return (
    <>
      {timeline.map((n) => {
        const passed = n.idx < noteIndex;
        const missed = missedSet.has(n.idx);
        const isNext = n.idx === noteIndex;
        const st = KEY_STYLES[n.key];
        const sustainW = Math.max(36, Math.round(n.beats * PX_PER_BEAT - 8));
        return (
          <div
            key={n.idx}
            className="absolute top-2.5 bottom-2.5 flex items-center"
            style={{ left: n.beatAt * PX_PER_BEAT - 18 }}
          >
            <div
              className="h-3 rounded-r-full opacity-45"
              style={{
                width: sustainW,
                backgroundColor: passed ? (missed ? '#991B1B' : '#16A34A') : st.border,
                marginLeft: 18,
              }}
            />
            <div
              className={`absolute left-0 flex h-12 w-9 flex-col items-center justify-center rounded-lg border-2 font-extrabold ${
                passed ? 'opacity-25' : ''
              }`}
              style={{
                backgroundColor: passed ? (missed ? '#450A0A' : '#14532D') : st.bg,
                borderColor: isNext ? '#FEF08A' : st.border,
                color: st.accent,
              }}
            >
              <span className="text-base leading-none">{n.key}</span>
              <span className="mt-0.5 text-[9px] font-medium opacity-90">{n.noteName}</span>
            </div>
          </div>
        );
      })}
    </>
  );
});

interface PianoModalProps {
  onComplete: (bonusScore: number, zeroMistakes: boolean) => void;
  onClose: () => void;
}

const PianoModalInner: React.FC<PianoModalProps> = ({ onComplete, onClose }) => {
  const [songId, setSongId] = useState<SongId>('jingle_bells');
  const [noteIndex, setNoteIndex] = useState(0);
  const [missedVersion, setMissedVersion] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const [zoneTone, setZoneTone] = useState<'wait' | 'hit' | 'perfect'>('wait');
  const [activeKeyFlash, setActiveKeyFlash] = useState<{ key: PianoKey; ok: boolean } | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'gold' | 'green' | 'red' | 'amber' }>({
    text: 'Tap W / A / S / D as each note reaches the gold Beat Line!',
    tone: 'amber',
  });

  const song = SONGS[songId];
  const msPerBeat = 60000 / song.bpm;
  const timeline = useMemo(() => buildTimeline(song.notes), [song]);

  // Direct DOM refs for locked 60fps scrolling with zero rewind stutters
  const stripRef = useRef<HTMLDivElement | null>(null);
  const songStartMsRef = useRef<number>(performance.now());
  const noteIndexRef = useRef(0);
  const scoreRef = useRef(0);
  const mistakesRef = useRef(0);
  const comboRef = useRef(0);
  const finishedRef = useRef(false);
  const zoneToneRef = useRef<'wait' | 'hit' | 'perfect'>('wait');
  const missedSetRef = useRef<Set<number>>(new Set());
  const flashTimerRef = useRef<number | null>(null);
  const autoCompleteTimerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearTimers = useCallback(() => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    if (autoCompleteTimerRef.current !== null) {
      window.clearTimeout(autoCompleteTimerRef.current);
      autoCompleteTimerRef.current = null;
    }
  }, []);

  const flashKey = useCallback((key: PianoKey, ok: boolean) => {
    setActiveKeyFlash({ key, ok });
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      flashTimerRef.current = null;
      setActiveKeyFlash(null);
    }, 120);
  }, []);

  const finishSong = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setFinished(true);
    setNoteIndex(timeline.length);

    window.setTimeout(() => audioEngine.playPianoNote(523.25, true, 130.81), 120);
    window.setTimeout(() => audioEngine.playPianoNote(659.25, true, 0), 230);
    window.setTimeout(() => audioEngine.playPianoNote(783.99, true, 130.81), 340);

    const zeroMistakes = mistakesRef.current === 0;
    const totalBonus = scoreRef.current + (zeroMistakes ? 250 : 0);
    autoCompleteTimerRef.current = window.setTimeout(() => {
      autoCompleteTimerRef.current = null;
      onCompleteRef.current(totalBonus, zeroMistakes);
    }, 1150);
  }, [timeline.length]);

  const startSong = useCallback(
    (nextSongId: SongId = songId) => {
      clearTimers();
      audioEngine.unlock();
      const nextCfg = SONGS[nextSongId];
      missedSetRef.current = new Set();
      setMissedVersion((v) => v + 1);
      setSongId(nextSongId);
      setNoteIndex(0);
      setScore(0);
      setCombo(0);
      setMistakes(0);
      setFinished(false);
      setZoneTone('wait');
      zoneToneRef.current = 'wait';
      noteIndexRef.current = 0;
      scoreRef.current = 0;
      mistakesRef.current = 0;
      comboRef.current = 0;
      finishedRef.current = false;
      setActiveKeyFlash(null);
      setFeedback({
        text: `${nextCfg.title} — tap W / A / S / D on the gold Beat Line!`,
        tone: 'amber',
      });
      songStartMsRef.current = performance.now();
      if (stripRef.current) {
        stripRef.current.style.transform = `translate3d(${HIT_LINE_X}px, 0, 0)`;
      }
    },
    [clearTimers, songId]
  );

  const registerWrongPress = useCallback(
    (pressed: PianoKey, reason: string) => {
      audioEngine.playPianoMistake();
      const nextMistakes = mistakesRef.current + 1;
      mistakesRef.current = nextMistakes;
      setMistakes(nextMistakes);
      comboRef.current = 0;
      setCombo(0);
      flashKey(pressed, false);
      setFeedback({ text: reason, tone: 'red' });
    },
    [flashKey]
  );

  const advancePastMissedNote = useCallback(
    (target: ScheduledNote) => {
      audioEngine.playPianoMistake();
      missedSetRef.current.add(target.idx);
      setMissedVersion((v) => v + 1);
      const nextMistakes = mistakesRef.current + 1;
      mistakesRef.current = nextMistakes;
      setMistakes(nextMistakes);
      comboRef.current = 0;
      setCombo(0);
      setFeedback({
        text: `Missed "${target.lyric}" (${target.key}) — keep going!`,
        tone: 'red',
      });

      const nextIdx = target.idx + 1;
      if (nextIdx >= timeline.length) {
        finishSong();
      } else {
        noteIndexRef.current = nextIdx;
        setNoteIndex(nextIdx);
      }
    },
    [finishSong, timeline.length]
  );

  const handleKeyAttempt = useCallback(
    (pressed: PianoKey) => {
      if (finishedRef.current) return;
      const idx = noteIndexRef.current;
      const target = timeline[idx];
      if (!target) return;

      const currentBeat = (performance.now() - songStartMsRef.current) / msPerBeat;
      const beatDiff = target.beatAt - currentBeat;

      if (pressed !== target.key) {
        registerWrongPress(pressed, `Wrong key (${pressed})! Tap ${target.key} (${target.noteName}).`);
        return;
      }

      if (beatDiff > HIT_WINDOW_BEATS) {
        registerWrongPress(pressed, `Slightly early! Wait for "${target.lyric}" on the Beat Line.`);
        return;
      }

      const isPerfect = Math.abs(beatDiff) <= PERFECT_WINDOW_BEATS;
      audioEngine.playPianoNote(target.freq, isPerfect, target.bass);
      flashKey(pressed, true);

      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);

      const earned = (isPerfect ? 120 : 85) + Math.min(60, nextCombo * 5);
      const nextScore = scoreRef.current + earned;
      scoreRef.current = nextScore;
      setScore(nextScore);

      setFeedback({
        text: isPerfect
          ? `Perfect ${target.noteName}! "${target.lyric}" +${earned}`
          : `On Beat! "${target.lyric}" +${earned}`,
        tone: isPerfect ? 'gold' : 'green',
      });

      const nextIdx = idx + 1;
      if (nextIdx >= timeline.length) {
        finishSong();
      } else {
        noteIndexRef.current = nextIdx;
        setNoteIndex(nextIdx);
      }
    },
    [finishSong, flashKey, msPerBeat, registerWrongPress, timeline]
  );

  // Position track immediately before first paint so there is zero frame-1 jump
  useLayoutEffect(() => {
    audioEngine.unlock();
    songStartMsRef.current = performance.now();
    if (stripRef.current) {
      stripRef.current.style.transform = `translate3d(${HIT_LINE_X}px, 0, 0)`;
    }
    return clearTimers;
  }, [clearTimers]);

  // Continuous 60fps forward scroll loop (never rewinds or teleports backwards!)
  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      if (!finishedRef.current) {
        const currentBeat = (now - songStartMsRef.current) / msPerBeat;
        if (stripRef.current) {
          const tx = HIT_LINE_X - currentBeat * PX_PER_BEAT;
          stripRef.current.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;
        }

        const target = timeline[noteIndexRef.current];
        if (target) {
          const diff = target.beatAt - currentBeat;
          if (diff < -MISS_AFTER_BEATS) {
            advancePastMissedNote(target);
          } else {
            const nextTone: 'wait' | 'hit' | 'perfect' =
              Math.abs(diff) <= PERFECT_WINDOW_BEATS
                ? 'perfect'
                : diff <= HIT_WINDOW_BEATS
                ? 'hit'
                : 'wait';
            if (nextTone !== zoneToneRef.current) {
              zoneToneRef.current = nextTone;
              setZoneTone(nextTone);
            }
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [advancePastMissedNote, msPerBeat, timeline]);

  // Stable WASD + Escape keyboard capture
  const handleKeyAttemptRef = useRef(handleKeyAttempt);
  handleKeyAttemptRef.current = handleKeyAttempt;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      const map: Record<string, PianoKey | undefined> = {
        KeyW: 'W',
        KeyA: 'A',
        KeyS: 'S',
        KeyD: 'D',
      };
      const mapped = map[e.code];
      if (mapped) {
        e.preventDefault();
        e.stopPropagation();
        handleKeyAttemptRef.current(mapped);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  const currentNote = timeline[noteIndex] ?? timeline[timeline.length - 1];
  const inPerfect = zoneTone === 'perfect';
  const inHit = zoneTone === 'hit' || zoneTone === 'perfect';
  const trackWidthPx =
    (timeline[timeline.length - 1]?.beatAt ?? 20) * PX_PER_BEAT + 420;
  const missedSnapshot = useMemo(() => new Set(missedSetRef.current), [missedVersion]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090F1E]/90 p-3 sm:p-4">
      <div className="w-full max-w-2xl rounded-xl border-2 border-[#C8894B] bg-[#22130E] text-[#FFF8EC] shadow-2xl overflow-hidden">
        {/* Top Wooden Piano Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5B3522] bg-[#331C14] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5A301D] border border-[#C8894B]/60 text-[#FACC15]">
              <Music className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold tracking-tight text-[#FFF8EC]">
                Upright Cabin Piano — {song.title}
              </h2>
              <p className="text-xs text-[#E7C9A9]">
                Hit <span className="font-bold text-[#FACC15]">W / A / S / D</span> as notes cross the gold Beat Line!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => startSong(songId)}
              className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#7C4D33] bg-[#43251A] px-3 text-xs font-semibold text-[#FDE68A] hover:bg-[#573123] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#7C4D33] bg-[#3B2017] px-3 text-xs font-semibold text-[#F5D9B8] hover:bg-[#4F2B1F] whitespace-nowrap cursor-pointer"
            >
              <X className="h-4 w-4" />
              Stand Up
            </button>
          </div>
        </div>

        <div className="p-4 space-y-3.5">
          {/* Carol Song Selector + Live Counters */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {(['jingle_bells', 'silent_night'] as SongId[]).map((sid) => (
                <button
                  key={sid}
                  type="button"
                  onClick={() => startSong(sid)}
                  className={`px-2.5 py-1.5 rounded-md border text-xs font-bold cursor-pointer whitespace-nowrap ${
                    songId === sid
                      ? 'border-[#FACC15] bg-[#6E4014] text-[#FEF08A]'
                      : 'border-[#5B3522] bg-[#2B1812] text-[#C7A17E] hover:bg-[#3B2117]'
                  }`}
                >
                  {SONGS[sid].title}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
              <span className="rounded border border-[#4E2D1E] bg-[#2B1812] px-2.5 py-1 text-[#FFF8EC]">
                {Math.min(noteIndex + (finished ? 0 : 1), timeline.length)} / {timeline.length}
              </span>
              <span className="rounded border border-[#4E2D1E] bg-[#2B1812] px-2.5 py-1 text-[#FACC15]">
                Score {score}
              </span>
              <span className="rounded border border-[#4E2D1E] bg-[#2B1812] px-2.5 py-1 text-[#4ADE80]">
                x{combo}
              </span>
              <span
                className={`rounded border border-[#4E2D1E] bg-[#2B1812] px-2.5 py-1 ${
                  mistakes === 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'
                }`}
              >
                Miss {mistakes}
              </span>
            </div>
          </div>

          {!finished ? (
            <>
              {/* Real-Time GPU Scrolling Rhythm Timeline */}
              <div className="rounded-xl border border-[#5B3522] bg-[#160C09] p-3 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#FDE68A]">
                    Now: <span className="text-[#FFF8EC]">{currentNote.key}</span> ({currentNote.noteName}) · &ldquo;{currentNote.lyric}&rdquo;
                  </span>
                  <span
                    className={`font-bold ${
                      inPerfect
                        ? 'text-[#FACC15]'
                        : inHit
                        ? 'text-[#4ADE80]'
                        : 'text-[#C7A17E]'
                    }`}
                  >
                    {inPerfect ? 'HIT NOW — PERFECT!' : inHit ? 'HIT ZONE!' : 'FOLLOW THE RHYTHM'}
                  </span>
                </div>

                {/* Scrolling Note Highway */}
                <div className="relative h-20 w-full overflow-hidden rounded-lg border border-[#4E2D1E] bg-[#0F0705]">
                  <div
                    className={`absolute inset-y-0 border-x ${
                      inPerfect
                        ? 'bg-[#FACC15]/25 border-[#FACC15]'
                        : inHit
                        ? 'bg-[#22C55E]/20 border-[#4ADE80]/70'
                        : 'bg-[#FACC15]/10 border-[#FACC15]/30'
                    }`}
                    style={{
                      left: HIT_LINE_X - 24,
                      width: 48,
                    }}
                  />
                  <div
                    className="absolute inset-y-0 w-1 bg-[#FEF08A] z-10"
                    style={{ left: HIT_LINE_X - 1 }}
                  />

                  <div
                    ref={stripRef}
                    className="absolute inset-y-0 left-0 will-change-transform"
                    style={{ width: trackWidthPx, transform: `translate3d(${HIT_LINE_X}px, 0, 0)` }}
                  >
                    <NoteTrackTiles
                      timeline={timeline}
                      noteIndex={noteIndex}
                      missedSet={missedSnapshot}
                    />
                  </div>
                </div>

                {/* Live Feedback Strip */}
                <div
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                    feedback.tone === 'gold'
                      ? 'bg-[#713F12]/75 text-[#FEF08A]'
                      : feedback.tone === 'green'
                      ? 'bg-[#14532D]/75 text-[#BBF7D0]'
                      : feedback.tone === 'red'
                      ? 'bg-[#7F1D1D]/80 text-[#FECACA]'
                      : 'bg-[#2B1812] text-[#E7C9A9]'
                  }`}
                >
                  {feedback.text}
                </div>
              </div>

              {/* Big Key Prompt + Tactile Piano Keys */}
              <div className="grid grid-cols-5 gap-2.5 items-stretch">
                <div
                  className={`col-span-1 flex flex-col items-center justify-center rounded-xl border-2 p-2 ${
                    inPerfect
                      ? 'border-[#FACC15] bg-[#784A12] text-[#FEF08A]'
                      : inHit
                      ? 'border-[#4ADE80] bg-[#14532D] text-[#BBF7D0]'
                      : 'border-[#5B3522] bg-[#2B1812] text-[#FFF8EC]'
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-wider opacity-80">Next</span>
                  <span className="text-2xl font-extrabold leading-tight">{currentNote.key}</span>
                  <span className="text-[11px] font-semibold opacity-85">{currentNote.noteName}</span>
                </div>

                <div className="col-span-4 grid grid-cols-4 gap-2">
                  {(['A', 'W', 'S', 'D'] as PianoKey[]).map((k) => {
                    const isTarget = currentNote.key === k;
                    const flash = activeKeyFlash?.key === k ? activeKeyFlash : null;
                    const st = KEY_STYLES[k];
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleKeyAttempt(k)}
                        className={`flex min-h-[72px] flex-col items-center justify-center rounded-xl border-2 cursor-pointer select-none ${
                          flash
                            ? flash.ok
                              ? 'border-[#4ADE80] bg-[#166534] text-white'
                              : 'border-[#EF4444] bg-[#991B1B] text-white'
                            : isTarget
                            ? 'border-[#FACC15] bg-[#4C2F18] text-[#FEF08A]'
                            : 'border-[#5B3522] bg-[#FAF4E8] text-[#22130E] hover:bg-[#FFFDF8]'
                        }`}
                      >
                        <span className="text-xl font-extrabold leading-none">{k}</span>
                        <span className="mt-1 text-[10px] font-bold opacity-80">
                          {isTarget ? currentNote.noteName : k === 'A' ? 'Low' : k === 'W' ? 'Step' : k === 'S' ? 'Mid' : 'High'}
                        </span>
                        <span
                          className="mt-1 h-1 w-6 rounded-full"
                          style={{ backgroundColor: st.border }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-[#C8894B] bg-[#2D1A12] p-6 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#784A12] text-[#FACC15]">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#FEF08A]">
                  {mistakes === 0 ? 'Flawless Christmas Performance!' : `${song.title} Complete!`}
                </h3>
                <p className="mt-1 text-sm text-[#E7C9A9]">
                  {mistakes === 0
                    ? `Everyone cheered — zero mistakes! Entering Final Family Photo mode...`
                    : `Wonderful performance (${score} pts)! Entering Final Family Photo mode...`}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    clearTimers();
                    const zeroMistakes = mistakesRef.current === 0;
                    onCompleteRef.current(scoreRef.current + (zeroMistakes ? 250 : 0), zeroMistakes);
                  }}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#D97706] px-5 text-sm font-bold text-[#FFF8EC] hover:bg-[#B45309] whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Take Family Photo Now
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const PianoModal = memo(PianoModalInner);
