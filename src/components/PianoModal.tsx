import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Music, RotateCcw, Sparkles, X } from 'lucide-react';
import { audioEngine } from '../game/audio';

type PianoKey = 'W' | 'A' | 'S' | 'D';

interface MelodyNote {
  key: PianoKey;
  noteName: string;
  freq: number;
  lyric: string;
}

const KEY_INFO: Record<PianoKey, { noteName: string; freq: number; color: string; bg: string; border: string; keySlot: number }> = {
  A: { noteName: 'C5', freq: 523.25, color: '#FEF08A', bg: '#78350F', border: '#FACC15', keySlot: 0 },
  W: { noteName: 'D5', freq: 587.33, color: '#BAE6FD', bg: '#1E3A8A', border: '#38BDF8', keySlot: 1 },
  S: { noteName: 'E5', freq: 659.25, color: '#BBF7D0', bg: '#14532D', border: '#4ADE80', keySlot: 2 },
  D: { noteName: 'G5', freq: 783.99, color: '#FECACA', bg: '#7F1D1D', border: '#F87171', keySlot: 4 },
};

const MELODY: MelodyNote[] = [
  { key: 'S', noteName: 'E5', freq: 659.25, lyric: 'Jin-' },
  { key: 'S', noteName: 'E5', freq: 659.25, lyric: 'gle' },
  { key: 'S', noteName: 'E5', freq: 659.25, lyric: 'bells,' },
  { key: 'S', noteName: 'E5', freq: 659.25, lyric: 'jin-' },
  { key: 'S', noteName: 'E5', freq: 659.25, lyric: 'gle' },
  { key: 'S', noteName: 'E5', freq: 659.25, lyric: 'bells,' },
  { key: 'S', noteName: 'E5', freq: 659.25, lyric: 'jin-' },
  { key: 'D', noteName: 'G5', freq: 783.99, lyric: 'gle' },
  { key: 'A', noteName: 'C5', freq: 523.25, lyric: 'all' },
  { key: 'W', noteName: 'D5', freq: 587.33, lyric: 'the' },
  { key: 'S', noteName: 'E5', freq: 659.25, lyric: 'way!' },
  { key: 'D', noteName: 'G5', freq: 783.99, lyric: 'Warm' },
  { key: 'D', noteName: 'G5', freq: 783.99, lyric: 'and' },
  { key: 'S', noteName: 'E5', freq: 659.25, lyric: 'bright' },
  { key: 'W', noteName: 'D5', freq: 587.33, lyric: 'to-' },
  { key: 'A', noteName: 'C5', freq: 523.25, lyric: 'night!' },
];

const BEAT_DURATION_MS = 1650;
const SWEET_SPOT_START = 0.36;
const PERFECT_START = 0.58;
const PERFECT_END = 0.88;

interface PianoModalProps {
  onComplete: (bonusScore: number, zeroMistakes: boolean) => void;
  onClose: () => void;
}

export const PianoModal: React.FC<PianoModalProps> = ({ onComplete, onClose }) => {
  const [noteIndex, setNoteIndex] = useState(0);
  const [beatProgress, setBeatProgress] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [activeKeyFlash, setActiveKeyFlash] = useState<{ key: PianoKey; ok: boolean } | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; tone: 'gold' | 'green' | 'red' | 'amber' }>({
    text: 'Watch the beat bar & press the glowing key on time!',
    tone: 'amber',
  });
  const [finished, setFinished] = useState(false);

  const beatStartRef = useRef<number>(performance.now());
  const noteIndexRef = useRef(0);
  const scoreRef = useRef(0);
  const mistakesRef = useRef(0);
  const comboRef = useRef(0);
  const finishedRef = useRef(false);

  noteIndexRef.current = noteIndex;
  scoreRef.current = score;
  mistakesRef.current = mistakes;
  comboRef.current = combo;
  finishedRef.current = finished;

  const resetSong = useCallback(() => {
    setNoteIndex(0);
    setBeatProgress(0);
    setScore(0);
    setCombo(0);
    setMistakes(0);
    setFinished(false);
    setActiveKeyFlash(null);
    setFeedback({ text: 'Fresh start! Hit each W / A / S / D note on the beat.', tone: 'amber' });
    beatStartRef.current = performance.now();
  }, []);

  const registerMistake = useCallback((pressed: PianoKey | null, reason: string) => {
    audioEngine.playPianoMistake();
    const nextMistakes = mistakesRef.current + 1;
    mistakesRef.current = nextMistakes;
    setMistakes(nextMistakes);
    comboRef.current = 0;
    setCombo(0);
    if (pressed) {
      setActiveKeyFlash({ key: pressed, ok: false });
    }
    setFeedback({ text: reason, tone: 'red' });
    // Reset current note beat slightly so player gets a clean follow-up beat on the same note
    beatStartRef.current = performance.now() - BEAT_DURATION_MS * 0.14;
    setBeatProgress(0.14);
  }, []);

  const handleKeyAttempt = useCallback(
    (pressed: PianoKey) => {
      if (finishedRef.current) return;
      const idx = noteIndexRef.current;
      const target = MELODY[idx];
      if (!target) return;

      const elapsed = performance.now() - beatStartRef.current;
      const prog = Math.max(0, Math.min(1, elapsed / BEAT_DURATION_MS));

      if (pressed !== target.key) {
        registerMistake(pressed, `Wrong key (${pressed})! Press ${target.key} cleanly.`);
        return;
      }

      if (prog < SWEET_SPOT_START) {
        registerMistake(pressed, `Too early! Wait for the Beat Zone, then press ${target.key}.`);
        return;
      }

      const isPerfect = prog >= PERFECT_START && prog <= PERFECT_END;
      audioEngine.playPianoNote(target.freq, isPerfect);
      setActiveKeyFlash({ key: pressed, ok: true });

      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);

      const earned = (isPerfect ? 150 : 100) + Math.min(60, nextCombo * 8);
      const nextScore = scoreRef.current + earned;
      scoreRef.current = nextScore;
      setScore(nextScore);

      setFeedback({
        text: isPerfect ? `Perfect! +${earned}` : `On Beat! +${earned}`,
        tone: isPerfect ? 'gold' : 'green',
      });

      const nextIdx = idx + 1;
      if (nextIdx >= MELODY.length) {
        finishedRef.current = true;
        setFinished(true);
        setNoteIndex(MELODY.length);
        setBeatProgress(1);
        setTimeout(() => {
          audioEngine.playPianoNote(523.25, true);
        }, 120);
        setTimeout(() => {
          audioEngine.playPianoNote(659.25, true);
        }, 230);
        setTimeout(() => {
          audioEngine.playPianoNote(783.99, true);
        }, 340);
      } else {
        noteIndexRef.current = nextIdx;
        setNoteIndex(nextIdx);
        beatStartRef.current = performance.now();
        setBeatProgress(0);
      }
    },
    [registerMistake]
  );

  // Beat timer loop
  useEffect(() => {
    let raf = 0;
    const tick = (now: number) => {
      if (!finishedRef.current) {
        const prog = (now - beatStartRef.current) / BEAT_DURATION_MS;
        if (prog >= 1) {
          const target = MELODY[noteIndexRef.current];
          registerMistake(null, `Missed beat! Stay ready for ${target?.key ?? 'W'}.`);
        } else {
          setBeatProgress(prog);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    beatStartRef.current = performance.now();
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [registerMistake]);

  // Clear flash briefly
  useEffect(() => {
    if (!activeKeyFlash) return;
    const id = window.setTimeout(() => setActiveKeyFlash(null), 190);
    return () => window.clearTimeout(id);
  }, [activeKeyFlash]);

  // Keyboard bindings (WASD + Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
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
        handleKeyAttempt(mapped);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [handleKeyAttempt, onClose]);

  const currentNote = MELODY[noteIndex] ?? MELODY[MELODY.length - 1];
  const inSweetSpot = beatProgress >= SWEET_SPOT_START && beatProgress <= 1;
  const inPerfectZone = beatProgress >= PERFECT_START && beatProgress <= PERFECT_END;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090F1E]/78 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-xl border-2 border-[#C8894B] bg-[#22130E] text-[#FFF8EC] shadow-2xl overflow-hidden">
        {/* Top wooden piano header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#5B3522] bg-[#331C14] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5A301D] border border-[#C8894B]/60 text-[#FACC15]">
              <Music className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight text-[#FFF8EC]">
                Upright Cabin Piano — Holiday Carol
              </h2>
              <p className="text-xs text-[#E7C9A9]">
                Press <span className="font-bold text-[#FACC15]">W / A / S / D</span> when the marker enters the Beat Zone — no wrong keys!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetSong}
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#7C4D33] bg-[#43251A] px-3 text-xs font-semibold text-[#FDE68A] hover:bg-[#573123] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restart
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#7C4D33] bg-[#3B2017] px-3 text-xs font-semibold text-[#F5D9B8] hover:bg-[#4F2B1F] whitespace-nowrap cursor-pointer"
            >
              <X className="h-4 w-4" />
              Stand Up
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Stats strip */}
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="rounded-lg border border-[#4E2D1E] bg-[#2B1812] py-2 px-2">
              <div className="text-[11px] uppercase tracking-wider text-[#C7A17E]">Note</div>
              <div className="text-sm font-bold text-[#FFF8EC] tabular-nums">
                {Math.min(noteIndex + (finished ? 0 : 1), MELODY.length)} / {MELODY.length}
              </div>
            </div>
            <div className="rounded-lg border border-[#4E2D1E] bg-[#2B1812] py-2 px-2">
              <div className="text-[11px] uppercase tracking-wider text-[#C7A17E]">Score</div>
              <div className="text-sm font-bold text-[#FACC15] tabular-nums">{score}</div>
            </div>
            <div className="rounded-lg border border-[#4E2D1E] bg-[#2B1812] py-2 px-2">
              <div className="text-[11px] uppercase tracking-wider text-[#C7A17E]">Combo</div>
              <div className="text-sm font-bold text-[#4ADE80] tabular-nums">x{combo}</div>
            </div>
            <div className="rounded-lg border border-[#4E2D1E] bg-[#2B1812] py-2 px-2">
              <div className="text-[11px] uppercase tracking-wider text-[#C7A17E]">Mistakes</div>
              <div className={`text-sm font-bold tabular-nums ${mistakes === 0 ? 'text-[#4ADE80]' : 'text-[#F87171]'}`}>
                {mistakes}
              </div>
            </div>
          </div>

          {!finished ? (
            <>
              {/* Melody sheet preview */}
              <div className="rounded-lg border border-[#4E2D1E] bg-[#1A0F0B] px-3 py-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#C7A17E]">
                  <span>Sheet Music Cue</span>
                  <span>Upcoming Notes</span>
                </div>
                <div className="flex items-center gap-1.5 overflow-hidden">
                  {MELODY.map((item, idx) => {
                    const isDone = idx < noteIndex;
                    const isCurrent = idx === noteIndex;
                    return (
                      <div
                        key={idx}
                        className={`flex h-9 min-w-[32px] flex-1 flex-col items-center justify-center rounded border text-xs font-bold transition-transform ${
                          isCurrent
                            ? 'scale-105 border-[#FACC15] bg-[#5C3A16] text-[#FEF08A] shadow-md'
                            : isDone
                            ? 'border-[#2D5E3C] bg-[#163120] text-[#86EFAC] opacity-80'
                            : 'border-[#3E2419] bg-[#281610] text-[#C7A17E]'
                        }`}
                      >
                        <span>{item.key}</span>
                        <span className="text-[9px] font-normal opacity-80">{item.lyric}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Big Key Prompt + Timing Bar */}
              <div className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-[#5B3522] bg-[#2A1711] p-4">
                <div className="flex flex-col items-center justify-center shrink-0">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#E7C9A9] mb-1.5">
                    Press Key
                  </div>
                  <div
                    className={`flex h-20 w-20 flex-col items-center justify-center rounded-xl border-2 font-extrabold transition-all ${
                      inPerfectZone
                        ? 'scale-105 border-[#FACC15] bg-[#784A12] text-[#FEF08A] shadow-[0_0_24px_rgba(250,204,21,0.45)]'
                        : inSweetSpot
                        ? 'border-[#4ADE80] bg-[#14532D] text-[#BBF7D0]'
                        : 'border-[#8D5839] bg-[#3B2117] text-[#FFF8EC]'
                    }`}
                  >
                    <span className="text-3xl leading-none">{currentNote.key}</span>
                    <span className="mt-1 text-[11px] font-medium opacity-85">{currentNote.noteName}</span>
                  </div>
                </div>

                <div className="w-full space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#FDE68A]">
                      Lyric: &ldquo;{currentNote.lyric}&rdquo;
                    </span>
                    <span
                      className={`font-bold ${
                        inPerfectZone
                          ? 'text-[#FACC15]'
                          : inSweetSpot
                          ? 'text-[#4ADE80]'
                          : 'text-[#E7C9A9]'
                      }`}
                    >
                      {inPerfectZone ? 'HIT NOW — PERFECT!' : inSweetSpot ? 'HIT ZONE!' : 'WAIT FOR ZONE...'}
                    </span>
                  </div>

                  {/* Beat Track */}
                  <div className="relative h-8 w-full overflow-hidden rounded-lg border border-[#5B3522] bg-[#160C09]">
                    {/* Sweet spot zone */}
                    <div
                      className="absolute inset-y-0 bg-[#22C55E]/22 border-x border-[#4ADE80]/50"
                      style={{
                        left: `${SWEET_SPOT_START * 100}%`,
                        width: `${(1 - SWEET_SPOT_START) * 100}%`,
                      }}
                    />
                    {/* Perfect sweet spot */}
                    <div
                      className="absolute inset-y-0 bg-[#FACC15]/28 border-x border-[#FACC15]/75"
                      style={{
                        left: `${PERFECT_START * 100}%`,
                        width: `${(PERFECT_END - PERFECT_START) * 100}%`,
                      }}
                    />
                    {/* Center target line */}
                    <div
                      className="absolute inset-y-0 w-0.5 bg-[#FEF08A]"
                      style={{ left: `${((PERFECT_START + PERFECT_END) / 2) * 100}%` }}
                    />
                    {/* Moving beat cursor */}
                    <div
                      className="absolute top-1 bottom-1 w-3 -ml-1.5 rounded bg-[#FFF8EC] shadow-[0_0_10px_rgba(255,248,236,0.9)]"
                      style={{ left: `${Math.min(98, Math.max(2, beatProgress * 100))}%` }}
                    />
                  </div>

                  {/* Feedback strip */}
                  <div
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                      feedback.tone === 'gold'
                        ? 'bg-[#713F12]/70 text-[#FEF08A]'
                        : feedback.tone === 'green'
                        ? 'bg-[#14532D]/70 text-[#BBF7D0]'
                        : feedback.tone === 'red'
                        ? 'bg-[#7F1D1D]/80 text-[#FECACA]'
                        : 'bg-[#382017] text-[#E7C9A9]'
                    }`}
                  >
                    {feedback.text}
                  </div>
                </div>
              </div>

              {/* Piano Keys + Tactile WASD Buttons */}
              <div className="space-y-3">
                <div className="grid grid-cols-4 gap-2.5">
                  {(['A', 'W', 'S', 'D'] as PianoKey[]).map((k) => {
                    const info = KEY_INFO[k];
                    const isTarget = currentNote.key === k;
                    const flash = activeKeyFlash?.key === k ? activeKeyFlash : null;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => handleKeyAttempt(k)}
                        className={`flex min-h-[76px] flex-col items-center justify-center rounded-xl border-2 transition-all cursor-pointer select-none ${
                          flash
                            ? flash.ok
                              ? 'scale-95 border-[#4ADE80] bg-[#166534] text-white'
                              : 'scale-95 border-[#EF4444] bg-[#991B1B] text-white'
                            : isTarget
                            ? 'border-[#FACC15] bg-[#4C2F18] text-[#FEF08A] shadow-[0_0_16px_rgba(250,204,21,0.3)]'
                            : 'border-[#5B3522] bg-[#FAF4E8] text-[#22130E] hover:bg-[#FFFDF8]'
                        }`}
                      >
                        <span className="text-xl font-extrabold leading-none">{k}</span>
                        <span className="mt-1 text-[11px] font-semibold opacity-80">{info.noteName}</span>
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
                  {mistakes === 0 ? 'Flawless Christmas Performance!' : 'Warm Holiday Carol Played!'}
                </h3>
                <p className="mt-1 text-sm text-[#E7C9A9]">
                  {mistakes === 0
                    ? 'Every guest in the cabin cheered — zero mistakes on the rhythm melody!'
                    : `You finished the carol with ${mistakes} mistake${mistakes === 1 ? '' : 's'} and earned a warm ovation!`}
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={resetSong}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#8C5738] bg-[#43251A] px-4 text-sm font-semibold text-[#FDE68A] hover:bg-[#573123] whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Replay Carol
                </button>
                <button
                  type="button"
                  onClick={() => onComplete(score + (mistakes === 0 ? 200 : 0), mistakes === 0)}
                  className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#D97706] px-5 text-sm font-bold text-[#FFF8EC] hover:bg-[#B45309] whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  Celebrate &amp; Finish
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
