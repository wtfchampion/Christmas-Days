import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  ExternalLink,
  Flame,
  Gift,
  ListChecks,
  LogOut,
  Maximize2,
  Monitor,
  Music,
  Package,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ItemPixelIcon } from './components/ItemPixelIcon';
import type { MusicTrackId } from './game/audio';
import type { ChristmasGameEngine } from './game/ChristmasGameEngine';
import type {
  HudSnapshot,
  PlacedFurniture,
  PostcardFilter,
  SnowmanHat,
  SnowmanNose,
  SnowmanScarf,
} from './game/types';

const GAME_CANVAS_W = 1120;
const GAME_CANVAS_H = 630;

const LazyFuseBoxModal = React.lazy(() =>
  import('./components/FuseBoxModal').then((m) => ({ default: m.FuseBoxModal }))
);
const LazyPianoModal = React.lazy(() =>
  import('./components/PianoModal').then((m) => ({ default: m.PianoModal }))
);

type DisplayMode = 'borderless' | 'fullscreen' | 'windowed';

interface DesktopBridge {
  isDesktop?: boolean;
  getDisplayMode?: () => Promise<DisplayMode>;
  setDisplayMode?: (mode: DisplayMode) => Promise<DisplayMode>;
  quitApp?: () => Promise<void>;
}

declare global {
  interface Window {
    desktopBridge?: DesktopBridge;
  }
}

const INITIAL_HUD: HudSnapshot = {
  state: 'SPLASH',
  mode: 'festive',
  warmth: 35,
  fireplaceLit: false,
  stockingsHung: false,
  windowsDecorated: false,
  lightTheme: 'warm_gold',
  powerOut: false,
  treeMessed: false,
  brokenLight: false,
  activeEvent: 'none',
  positiveOpportunity: 'none',
  sleighDiscovered: false,
  albumChallenge: null,
  albumCompleted: false,
  albumMatched: false,
  albumModalOpen: false,
  customSnowman: {
    x: 68,
    y: 216,
    rollProgress: 0,
    built: false,
    hat: 'none',
    nose: 'carrot',
    scarf: 'classic',
    unlockedHats: ['none'],
    unlockedNoses: ['carrot'],
    unlockedScarfs: ['none', 'classic'],
  },
  snowmanModalOpen: false,
  postcardFilter: 'warm_memory',
  postcardCaption: 'Warm Wishes from Our Cozy Cabin!',
  secretCrateFound: false,
  cratesOutside: 7,
  totalCrates: 7,
  unpackedDockItems: [],
  placedCount: 2,
  selectedUid: null,
  draggingLabel: null,
  carryingLabel: 'Empty Hands',
  carryingKind: 'none',
  playerInside: true,
  nearbyPrompt: null,
  checklist: {
    furnitureMoved: false,
    treePlaced: false,
    stockingsHung: false,
    lightsChosen: true,
    windowsDecorated: false,
    fireplaceLit: false,
    giftsUnderTree: false,
    tableAndChairsPlaced: false,
  },
  readyForParty: false,
  guestsArrived: 0,
  totalGuests: 10,
  giftsOpened: false,
  hasPianoPlaced: false,
  pianoModalOpen: false,
  pianoCompleted: false,
  score: 0,
  muted: false,
  musicOn: true,
  fusePuzzleOpen: false,
};

const CREATOR_LINKS = {
  telegram: 'https://t.me/Champ_Studio',
  github: 'https://github.com/wtfchampion',
};

interface PlayerTaskItem {
  id: string;
  title: string;
  detail: string;
  done: boolean;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ChristmasGameEngine | null>(null);
  const audioRef = useRef<typeof import('./game/audio')['audioEngine'] | null>(null);

  const [booting, setBooting] = useState<boolean>(true);
  const [bootProgress, setBootProgress] = useState<number>(10);
  const [bootStage, setBootStage] = useState<string>('Opening Cabin Doors...');

  const [hud, setHud] = useState<HudSnapshot>({ ...INITIAL_HUD, state: 'TITLE_MENU' });
  const [studioLogoSrc, setStudioLogoSrc] = useState<string>('./logo.png');
  const [gameLogoSrc, setGameLogoSrc] = useState<string>('./game-logo.png');
  const [tasksOpen, setTasksOpen] = useState<boolean>(true);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [capturedPostcardUrl, setCapturedPostcardUrl] = useState<string | null>(null);
  const [exitedScreen, setExitedScreen] = useState<boolean>(false);

  // Settings state (Borderless by default!)
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [musicVolume, setMusicVolume] = useState<number>(65);
  const [sfxVolume, setSfxVolume] = useState<number>(80);
  const [trackMode, setTrackMode] = useState<MusicTrackId>('auto');
  const [displayMode, setDisplayMode] = useState<DisplayMode>(() => {
    try {
      const saved = localStorage.getItem('cd_display_mode');
      if (saved === 'borderless' || saved === 'fullscreen' || saved === 'windowed') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'borderless';
  });
  const isDesktop = Boolean(window.desktopBridge?.isDesktop);

  useEffect(() => {
    let cancelled = false;
    let engine: ChristmasGameEngine | null = null;
    let firstGestureHandler: (() => void) | null = null;

    const nextFrame = () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const preloadImageSafe = (src: string, timeoutMs: number) =>
      new Promise<void>((resolve) => {
        const timer = window.setTimeout(resolve, timeoutMs);
        const img = new Image();
        img.onload = () => {
          window.clearTimeout(timer);
          if (typeof img.decode === 'function') {
            void img.decode().catch(() => {}).finally(resolve);
          } else {
            resolve();
          }
        };
        img.onerror = () => {
          window.clearTimeout(timer);
          resolve();
        };
        img.src = src;
      });

    const bootGame = async () => {
      // Let browser paint the Loading Screen first before parsing heavy game modules
      await nextFrame();
      if (cancelled) return;

      setBootProgress(24);
      setBootStage('Loading Game Engine & Holiday Audio...');

      const [{ ChristmasGameEngine }, { audioEngine }] = await Promise.all([
        import('./game/ChristmasGameEngine'),
        import('./game/audio'),
      ]);
      if (cancelled) return;

      audioRef.current = audioEngine;
      setMusicVolume(Math.round(audioEngine.getMusicVolume() * 100));
      setSfxVolume(Math.round(audioEngine.getSfxVolume() * 100));
      setTrackMode(audioEngine.getTrackMode());

      firstGestureHandler = () => {
        audioEngine.unlock();
      };
      window.addEventListener('pointerdown', firstGestureHandler, { passive: true });
      window.addEventListener('keydown', firstGestureHandler, { passive: true });

      setBootProgress(58);
      setBootStage('Building Cozy Cabin & Snowy Yard...');
      await nextFrame();
      if (cancelled) return;

      const canvas = canvasRef.current;
      if (canvas) {
        engine = new ChristmasGameEngine(
          canvas,
          (snapshot) => {
            setHud(snapshot);
          },
          { startAtTitle: true }
        );
        engineRef.current = engine;
        engine.warmUp();
        engine.startLoop();
      }

      setBootProgress(82);
      setBootStage('Decorating Title & Preparing Piano...');

      // Preload title banner (with fast cap) and pre-warm lazy modal chunks cleanly
      await Promise.all([
        preloadImageSafe('./game-logo.png', 1200),
        import('./components/PianoModal').catch(() => {}),
        import('./components/FuseBoxModal').catch(() => {}),
      ]);
      if (cancelled) return;

      if (window.desktopBridge?.setDisplayMode) {
        void window.desktopBridge.setDisplayMode(displayMode).catch(() => {});
      }

      setBootProgress(100);
      setBootStage('Welcome Home!');
      window.setTimeout(() => {
        if (!cancelled) {
          setBooting(false);
          engineRef.current?.autoRestartMusicAfterLoad();
        }
      }, 160);
    };

    void bootGame();

    return () => {
      cancelled = true;
      if (firstGestureHandler) {
        window.removeEventListener('pointerdown', firstGestureHandler);
        window.removeEventListener('keydown', firstGestureHandler);
      }
      engine?.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleDisplayModeChange = async (nextMode: DisplayMode) => {
    setDisplayMode(nextMode);
    try {
      localStorage.setItem('cd_display_mode', nextMode);
    } catch {
      // ignore
    }
    if (window.desktopBridge?.setDisplayMode) {
      try {
        await window.desktopBridge.setDisplayMode(nextMode);
      } catch {
        // ignore
      }
      return;
    }
    if (nextMode === 'fullscreen') {
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen?.().catch(() => {});
      }
    } else if (document.fullscreenElement) {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleMusicVolumeChange = (val: number) => {
    setMusicVolume(val);
    audioRef.current?.unlock();
    audioRef.current?.setMusicVolume(val / 100);
  };

  const handleSfxVolumeChange = (val: number) => {
    setSfxVolume(val);
    audioRef.current?.unlock();
    audioRef.current?.setSfxVolume(val / 100);
    audioRef.current?.playPickup();
  };

  const handleTrackChange = (id: MusicTrackId) => {
    setTrackMode(id);
    audioRef.current?.unlock();
    audioRef.current?.setTrackMode(id);
  };

  const handlePianoComplete = useCallback((bonusScore: number, zeroMistakes: boolean) => {
    engineRef.current?.completePianoConcert(bonusScore, zeroMistakes);
  }, []);

  const handlePianoClose = useCallback(() => {
    engineRef.current?.closePianoModal();
  }, []);

  const handleExitGame = async () => {
    setSettingsOpen(false);
    if (window.desktopBridge?.quitApp) {
      try {
        await window.desktopBridge.quitApp();
        return;
      } catch {
        // fallback to graceful exit screen
      }
    }
    audioRef.current?.stopMusic();
    setExitedScreen(true);
  };

  useEffect(() => {
    if (hud.state === 'PLAYING' || hud.state === 'TITLE_MENU') {
      setCapturedPostcardUrl(null);
    }
  }, [hud.state]);

  const handleSnapPostcard = () => {
    const url = engineRef.current?.snapPostcardPhoto();
    if (url) {
      setCapturedPostcardUrl(url);
    }
  };

  const handleDownloadPostcard = () => {
    if (!capturedPostcardUrl) return;
    const link = document.createElement('a');
    link.href = capturedPostcardUrl;
    link.download = 'Christmas-Days-Postcard.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleStudioLogoError = () => {
    if (studioLogoSrc !== './assets/aistudio/logo_white_transparent_1024x1024_b626ecd1.png') {
      setStudioLogoSrc('./assets/aistudio/logo_white_transparent_1024x1024_b626ecd1.png');
    }
  };

  const handleGameLogoError = () => {
    if (gameLogoSrc !== './assets/aistudio/Christmas_Days_Pixel_Festive_Logo_75ca5c55.png') {
      setGameLogoSrc('./assets/aistudio/Christmas_Days_Pixel_Festive_Logo_75ca5c55.png');
    }
  };

  // Group unpacked inventory items by type so each item displays on its own clean row
  const groupedInventory = useMemo(() => {
    const map = new Map<string, { first: PlacedFurniture; count: number }>();
    for (const item of hud.unpackedDockItems) {
      const existing = map.get(item.type);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(item.type, { first: item, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [hud.unpackedDockItems]);

  const tasks: PlayerTaskItem[] = [
    {
      id: 'crates',
      title: 'Bring & Open All Crates',
      detail:
        'Walk outside into the snow, click a red crate (or press Space near it) to pick it up, then bring EVERY outdoor crate inside and press Space to unpack all items into your Inventory.',
      done: hud.cratesOutside === 0 && hud.carryingKind !== 'crate',
    },
    {
      id: 'place_all',
      title:
        hud.unpackedDockItems.length > 0
          ? `Place All Items (${hud.unpackedDockItems.length} left)`
          : 'Place All Decor Items',
      detail:
        'Use every item from your bottom-right Inventory to fully furnish the cabin! Guests will only arrive once all crates are opened and 0 items remain in your Inventory.',
      done:
        hud.cratesOutside === 0 &&
        hud.carryingKind !== 'crate' &&
        hud.unpackedDockItems.length === 0,
    },
    {
      id: 'tree',
      title: 'Place Christmas Tree',
      detail:
        'Unpack the Tree & Rug Box, then click Christmas Tree in your bottom-right Inventory list and click anywhere inside the wooden cabin to place it.',
      done: hud.checklist.treePlaced,
    },
    {
      id: 'table_chairs',
      title: 'Arrange Table & Chairs',
      detail:
        'Unpack the Dining Table Box and Living Room Box. Place the Holiday Table plus chairs or sofa anywhere inside. Drag any placed item to move it or press R / Scroll to rotate.',
      done: hud.checklist.tableAndChairsPlaced,
    },
    {
      id: 'gifts',
      title: 'Put Gifts Under Tree',
      detail:
        'Open the Gifts & Decor Box, select Holiday Gifts from your Inventory, and set them down near your Christmas Tree.',
      done: hud.checklist.giftsUnderTree,
    },
    {
      id: 'fireplace',
      title: 'Light the Fireplace',
      detail:
        'Go to the covered Firewood Rack outside on the porch (left of the front door), click it or press Space to grab Firewood Logs, then walk to the brick fireplace inside and press Space!',
      done: hud.checklist.fireplaceLit,
    },
    {
      id: 'stockings',
      title: 'Hang Stockings',
      detail:
        'With empty hands, walk up to the brick fireplace mantle inside the cabin and press Space or click it to hang the Christmas stockings.',
      done: hud.checklist.stockingsHung,
    },
    {
      id: 'windows',
      title: 'Decorate Windows',
      detail:
        'Walk to either snowy back-wall window inside the cabin and press Space or click the window to hang red-and-white checkered curtains and a wreath.',
      done: hud.checklist.windowsDecorated,
    },
    {
      id: 'snowman',
      title: 'Custom Snowman (Bonus)',
      detail:
        'Roll the snowball in the snowy yard by walking against it or pressing E, then pick up scattered hats, candy-cane nose & extra-long scarf and press E near the snowman to style it!',
      done: hud.customSnowman.built,
    },
  ];

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="relative w-screen h-screen bg-[#120507] flex items-center justify-center overflow-hidden select-none">
      {/* High-Resolution 1120x630 Pixel-Art Canvas */}
      <div className="relative w-full h-full flex items-center justify-center bg-[#120507]">
        <canvas
          ref={canvasRef}
          width={GAME_CANVAS_W}
          height={GAME_CANVAS_H}
          className="pixel-canvas w-full h-full object-contain cursor-crosshair"
        />
      </div>

      {/* 1. INSTANT IN-GAME LOADING SCREEN (Paints immediately while async engine loads) */}
      {(booting || hud.state === 'SPLASH') && (
        <div
          onClick={() => !booting && engineRef.current?.skipSplash()}
          className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#140507] px-6 overflow-hidden"
        >
          <div className="absolute inset-4 border-2 border-[#991B1B]/60 pointer-events-none" />
          <div className="absolute top-4 left-4 right-4 h-2 candy-trim pointer-events-none opacity-90" />
          <div className="absolute bottom-4 left-4 right-4 h-2 candy-trim pointer-events-none opacity-90" />

          <div className="relative flex flex-col items-center text-center gap-5 max-w-md w-full">
            <div
              aria-hidden="true"
              className="absolute -top-6 w-52 h-52 rounded-full bg-[#DC2626]/25 blur-2xl pointer-events-none"
            />

            <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center p-3.5 pixel-panel bg-[#24090C]">
              <img
                src={studioLogoSrc}
                onError={handleStudioLogoError}
                alt="Champ Studio Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_4px_0_rgba(127,29,29,0.9)]"
              />
            </div>

            <div className="space-y-1">
              <h1 className="font-display-pixel text-lg sm:text-2xl text-[#FFF8F6] tracking-wider">
                CHRISTMAS DAYS
              </h1>
              <p className="font-ui-pixel text-xs sm:text-sm text-[#FCA5A5] tracking-wide">
                Champ Studio · by wtfchampion
              </p>
            </div>

            {/* Pixel Progress Bar */}
            <div className="w-full max-w-xs space-y-2 pt-1">
              <div className="w-full h-5 bg-[#24090C] border-2 border-[#FFF8F6]/85 p-0.5 shadow-[0_4px_0_#7F1D1D]">
                <div
                  className="h-full bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#FEF08A] transition-[width] duration-200 ease-out"
                  style={{ width: `${booting ? bootProgress : 100}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-ui-pixel text-[#FEE2E2]">
                <span className="flex items-center gap-1.5">
                  <Snowflake className="w-3.5 h-3.5 text-[#93C5FD] animate-spin" />
                  <span>{booting ? bootStage : 'Click or press Space to continue'}</span>
                </span>
                <span className="font-mono-num font-bold text-[#FEF08A]">
                  {booting ? bootProgress : 100}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. TITLE MENU OVERLAY WITH OFFICIAL CHRISTMAS DAYS LOGO & CREATOR LINKS */}
      {!booting && hud.state === 'TITLE_MENU' && (
        <div className="absolute inset-0 z-30 flex flex-col justify-between p-5 sm:p-8 bg-gradient-to-b from-[#140507]/80 via-[#140507]/20 to-[#140507]/88">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Creator & Studio Card with Telegram + GitHub Links */}
            <div className="flex flex-wrap items-center gap-3 pixel-panel px-3.5 py-2">
              <img
                src={studioLogoSrc}
                onError={handleStudioLogoError}
                alt="Champ Studio"
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain"
              />
              <div className="leading-tight">
                <div className="font-ui-pixel text-xs font-bold text-[#FFF8F6] whitespace-nowrap">
                  Champ Studio · by wtfchampion
                </div>
                <div className="flex items-center gap-3 mt-0.5 text-[11px] font-ui-pixel">
                  <a
                    href={CREATOR_LINKS.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#FCA5A5] hover:text-[#FFF8F6] underline whitespace-nowrap"
                  >
                    <span>Telegram</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <span className="text-[#991B1B]" aria-hidden="true">·</span>
                  <a
                    href={CREATOR_LINKS.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#FCA5A5] hover:text-[#FFF8F6] underline whitespace-nowrap"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="pixel-btn-white h-10 px-3 flex items-center gap-2 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.toggleMusic()}
                className="pixel-btn-white h-10 px-3 flex items-center gap-2 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <Music className="w-4 h-4" />
                <span>{hud.musicOn ? 'Music On' : 'Music Off'}</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.toggleMute()}
                aria-label={hud.muted ? 'Unmute' : 'Mute'}
                className="pixel-btn-red h-10 w-10 flex items-center justify-center cursor-pointer"
              >
                {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              {isDesktop && (
                <button
                  type="button"
                  onClick={() => void window.desktopBridge?.quitApp?.()}
                  aria-label="Exit Game"
                  title="Exit Game"
                  className="pixel-btn-red h-10 w-10 flex items-center justify-center cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center text-center my-auto pt-1 pb-6">
            <img
              src={gameLogoSrc}
              onError={handleGameLogoError}
              alt="Christmas Days"
              referrerPolicy="no-referrer"
              className="w-full max-w-[430px] sm:max-w-[490px] h-auto object-contain mb-3 drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)]"
            />

            <div className="pixel-panel px-6 py-4 max-w-xl w-full">
              <p className="font-ui-pixel text-xs sm:text-sm text-[#FEE2E2] mb-4 leading-relaxed">
                Fetch crates &amp; firewood from the snowy yard, design your cozy cabin Sims-style, and celebrate around the Christmas tree with your guests!
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => engineRef.current?.startNewGame('festive')}
                  className="pixel-btn-red h-11 px-6 flex items-center gap-2 text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start Designing</span>
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.startNewGame('cozy')}
                  className="pixel-btn-white h-11 px-5 flex items-center gap-2 text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Chill Sandbox</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleExitGame()}
                  className="pixel-btn-white h-11 px-5 flex items-center gap-2 text-sm font-bold whitespace-nowrap cursor-pointer border-[#FCA5A5]"
                >
                  <LogOut className="w-4 h-4 text-[#991B1B]" />
                  <span>Exit Game</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="pixel-panel px-4 py-2 text-xs text-[#FFF8F6] text-center">
              WASD / Click Move · Space Interact · Drag Items · Scroll / R Rotate · Esc Pause
            </div>
          </div>
        </div>
      )}

      {/* 3. IN-GAME HUD: TOP BAR, INTERACTIVE TASKS MENU & SINGLE-LINE INVENTORY */}
      {(hud.state === 'PLAYING' || hud.state === 'PAUSED') && (
        <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-2.5 sm:p-3">
          {/* Top Zone: Left Status Strip, Center Alert, Right Actions */}
          <div className="flex items-start justify-between gap-2">
            {/* Top-Left: Status Strip */}
            <div className="pixel-panel px-3 py-1.5 flex flex-wrap items-center gap-3 pointer-events-auto">
              <div className="flex items-center gap-1.5 text-xs text-[#FFF8F6] whitespace-nowrap">
                <Package className="w-4 h-4 text-[#FCA5A5]" />
                <span className="font-mono-num">
                  {hud.cratesOutside > 0
                    ? `${hud.cratesOutside} Crates Out`
                    : hud.carryingKind === 'crate'
                    ? 'Open Held Crate'
                    : hud.unpackedDockItems.length > 0
                    ? `${hud.unpackedDockItems.length} Items Left`
                    : 'House Furnished!'}
                </span>
              </div>

              <span className="text-[#DC2626]" aria-hidden="true">|</span>

              <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
                <Flame
                  className={`w-4 h-4 ${
                    hud.fireplaceLit ? 'text-[#FBBF24]' : 'text-[#94A3B8]'
                  }`}
                />
                <span className={hud.fireplaceLit ? 'text-[#FEF08A]' : 'text-[#FCA5A5]'}>
                  {hud.fireplaceLit ? 'Fire Lit' : 'Fire Cold'}
                </span>
              </div>
            </div>

            {/* Center: Active Random Event & Positive Opportunity Prompts */}
            <div className="flex flex-col items-center gap-1.5">
              {hud.activeEvent !== 'none' && (
                <div className="pixel-panel px-3 py-1.5 bg-[#7F1D1D] border-[#FEF08A] flex items-center gap-2 text-xs font-bold text-[#FEF08A] animate-pulse">
                  {hud.powerOut ? (
                    <Zap className="w-4 h-4 text-[#EF4444] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#FB923C] shrink-0" />
                  )}
                  <span>
                    {hud.powerOut && 'Power Out! Click or press Space at the flashing FUSE BOX by the door!'}
                    {hud.treeMessed && 'Sneaky Cat messed up the Tree! Stand near the flashing Tree & press Space!'}
                    {hud.brokenLight && 'Right-wall String Lights snapped! Walk under the flashing arrow (top-right wall) & Click / Space!'}
                  </span>
                </div>
              )}

              {hud.positiveOpportunity === 'snow_tracks_sleigh' && !hud.sleighDiscovered && (
                <div className="pixel-panel px-3 py-1.5 bg-[#064E3B] border-[#FDE047] flex items-center gap-2 text-xs font-bold text-[#FEF08A]">
                  <Snowflake className="w-4 h-4 text-[#93C5FD] shrink-0" />
                  <span>Fresh Snow Tracks in the yard! Follow them to the Old Family Sleigh!</span>
                </div>
              )}

              {hud.positiveOpportunity === 'grandma_album' &&
                hud.albumChallenge &&
                !hud.albumCompleted && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.openAlbumModal()}
                    className="pointer-events-auto pixel-btn-white px-3 py-1.5 flex items-center gap-2 text-xs font-bold cursor-pointer border-[#F59E0B] whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4 text-[#B45309] shrink-0" />
                    <span>
                      Grandma&apos;s Photo Album{hud.albumMatched ? ' · Ready!' : ''}
                    </span>
                  </button>
                )}
            </div>

            {/* Right: Auto-Arrival Status & Audio/Pause */}
            <div className="flex items-center gap-2 pointer-events-auto shrink-0">
              {hud.readyForParty && (
                <div className="pixel-panel h-9 px-3 bg-[#7F1D1D] border-[#FEF08A] flex items-center gap-1.5 text-xs font-bold text-[#FEF08A] whitespace-nowrap">
                  <Sparkles className="w-4 h-4" />
                  <span>Family Arriving!</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => engineRef.current?.toggleMusic()}
                aria-label="Toggle Music"
                className="pixel-btn-white h-9 w-9 flex items-center justify-center cursor-pointer"
              >
                <Music className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.toggleMute()}
                aria-label="Toggle Mute"
                className="pixel-btn-white h-9 w-9 flex items-center justify-center cursor-pointer"
              >
                {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.togglePause()}
                aria-label="Pause"
                className="pixel-btn-red h-9 w-9 flex items-center justify-center cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Zone: Blinking Crate Carry Prompt + Bottom-Right Tasks & Inventory */}
          <div className="flex items-end justify-between gap-3">
            {/* Bottom-Left / Center Context & Blinking Crate Prompt */}
            <div className="pb-1 flex items-center gap-2">
              {hud.state === 'PLAYING' && hud.carryingKind === 'crate' && !hud.playerInside ? (
                <div className="pointer-events-auto pixel-panel px-4 py-2 bg-[#991B1B] border-[#FEF08A] flex items-center gap-2 text-xs sm:text-sm font-bold text-[#FEF08A] animate-pulse whitespace-nowrap">
                  <Package className="w-4 h-4 shrink-0" />
                  <span>Carry the Crate Inside the House! → Door</span>
                </div>
              ) : hud.state === 'PLAYING' && hud.carryingKind === 'crate' && hud.playerInside ? (
                <button
                  type="button"
                  onClick={() => engineRef.current?.triggerInteract()}
                  className="pointer-events-auto pixel-btn-red px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer border-[#FEF08A] animate-pulse"
                >
                  Press SPACE to Open Crate!
                </button>
              ) : (
                hud.nearbyPrompt &&
                hud.state === 'PLAYING' && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.triggerInteract()}
                    className="pointer-events-auto pixel-btn-red px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer"
                  >
                    {hud.nearbyPrompt}
                  </button>
                )
              )}
            </div>

            {/* Bottom-Right Corner: Compact Tasks Menu + Single-Line Inventory Panel */}
            <div className="pointer-events-auto flex items-end gap-2">
              {/* Compact Tasks Menu (Bottom-Right) */}
              <div className="pixel-panel w-[232px] overflow-hidden">
                {tasksOpen && (
                  <div className="p-1.5 space-y-1 max-h-[164px] overflow-y-auto bg-[#1D0709]/95 border-b border-[#991B1B]">
                    {tasks.map((task) => {
                      const isExpanded = expandedTaskId === task.id;
                      return (
                        <div
                          key={task.id}
                          className={`border ${
                            isExpanded
                              ? 'border-[#FEF08A]/80 bg-[#3B0C10]'
                              : 'border-[#7F1D1D]/70 bg-[#27090C]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTaskId(isExpanded ? null : task.id)
                            }
                            className="w-full px-1.5 py-1 flex items-center justify-between gap-1.5 text-left text-[11px] cursor-pointer hover:bg-[#450A0A]"
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              <span
                                className={`w-3.5 h-3.5 shrink-0 flex items-center justify-center border ${
                                  task.done
                                    ? 'bg-[#16A34A] border-[#FFF8F6] text-white'
                                    : 'bg-[#140507] border-[#991B1B]'
                                }`}
                              >
                                {task.done && <Check className="w-2.5 h-2.5" />}
                              </span>
                              <span
                                className={`truncate font-bold ${
                                  task.done
                                    ? 'line-through text-[#FCA5A5]/80'
                                    : 'text-[#FFF8F6]'
                                }`}
                              >
                                {task.title}
                              </span>
                            </span>
                            {isExpanded ? (
                              <ChevronDown className="w-3 h-3 shrink-0 text-[#FEF08A]" />
                            ) : (
                              <ChevronRight className="w-3 h-3 shrink-0 text-[#FCA5A5]" />
                            )}
                          </button>

                          {isExpanded && (
                            <p className="px-2 pb-1.5 pt-1 text-[10px] leading-snug text-[#FEE2E2] border-t border-[#7F1D1D]/60">
                              {task.detail}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setTasksOpen((v) => !v)}
                  className="w-full px-2.5 py-1.5 flex items-center justify-between gap-2 bg-[#7F1D1D] hover:bg-[#991B1B] text-[11px] font-bold text-[#FFF8F6] cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 whitespace-nowrap">
                    <ListChecks className="w-3.5 h-3.5 text-[#FEF08A]" />
                    <span>Tasks</span>
                  </span>
                  <span className="flex items-center gap-1 font-mono-num text-[#FEF08A]">
                    <span>
                      {doneCount}/{tasks.length}
                    </span>
                    {tasksOpen ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
              </div>

              {/* Single-Line Inventory Panel with Large Pixel Icons */}
              <div className="pixel-panel p-2 flex flex-col gap-1.5 w-64 sm:w-72">
                <div className="flex items-center justify-between gap-2 border-b border-[#991B1B] pb-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FFF8F6]">
                    <span>INVENTORY</span>
                    <span className="text-[#FCA5A5] font-mono-num">
                      ({hud.unpackedDockItems.length})
                    </span>
                  </div>

                  {/* Currently Holding in Hands */}
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FEF08A]">
                    {hud.carryingKind === 'crate' && <ItemPixelIcon type="crate" className="w-5 h-5" />}
                    {hud.carryingKind === 'log' && <ItemPixelIcon type="log" className="w-5 h-5" />}
                    <span className="truncate max-w-[115px]">
                      {hud.carryingKind === 'none' ? 'Hands: Empty' : hud.carryingLabel}
                    </span>
                  </div>
                </div>

                {/* Single-Item-Per-Row Vertical Inventory List */}
                <div className="flex flex-col gap-1 max-h-[175px] overflow-y-auto pr-0.5">
                  {groupedInventory.length === 0 ? (
                    <div className="px-2 py-1.5 text-[10px] text-[#FCA5A5] bg-[#24090C] border border-[#7F1D1D]">
                      Bring &amp; open crates from snow to unlock items!
                    </div>
                  ) : (
                    groupedInventory.map(({ first, count }) => {
                      const isSelected = hud.selectedUid === first.uid;
                      return (
                        <button
                          key={first.type}
                          type="button"
                          onClick={() => engineRef.current?.startDockDrag(first.uid)}
                          title={`Place ${first.label}`}
                          className={`w-full flex items-center justify-between gap-2 px-2 py-1 border-2 cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[#DC2626] border-[#FEF08A] text-[#FFF8F6]'
                              : 'bg-[#2B090C] border-[#FFF8F6]/75 text-[#FFF8F6] hover:bg-[#991B1B]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-9 h-9 shrink-0 bg-[#140507] border border-[#991B1B] flex items-center justify-center p-0.5">
                              <ItemPixelIcon type={first.type} className="w-8 h-8" />
                            </div>
                            <span className="text-[11px] font-bold whitespace-nowrap truncate">
                              {first.label}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {count > 1 && (
                              <span className="font-mono-num text-[11px] font-bold bg-[#140507] border border-[#991B1B] text-[#FEF08A] px-1">
                                ×{count}
                              </span>
                            )}
                            <span className="text-[10px] font-bold uppercase text-[#FEF08A] whitespace-nowrap">
                              Place
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Selected Placed Item Quick Actions */}
                {hud.selectedUid && (
                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-[#991B1B]">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.rotateSelected()}
                      className="pixel-btn-white px-2 py-1 text-[10px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCw className="w-3 h-3" />
                      <span>Rotate (Scroll/R)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.storeSelectedItem()}
                      className="pixel-btn-red px-2 py-1 text-[10px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Archive className="w-3 h-3" />
                      <span>Store in Bag</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. CINEMATIC FINALE BANNER */}
      {hud.state === 'FINALE' && (
        <div className="absolute inset-x-0 top-4 z-20 flex justify-center pointer-events-none px-4">
          <div className="pixel-panel px-5 py-2.5 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#FEF08A]" />
            <span className="font-ui-pixel text-sm font-bold text-[#FFF8F6]">
              {hud.giftsOpened
                ? 'Gifts Opened! Merry Christmas Everyone!'
                : `Guests Arriving Around Your Tree (${hud.guestsArrived}/${hud.totalGuests})`}
            </span>
          </div>
        </div>
      )}

      {/* 4a. POST-GATHERING CELEBRATION & PIANO CONCERT OVERLAY */}
      {hud.state === 'CELEBRATION' && (
        <div className="absolute inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="pixel-panel px-4 py-2 flex items-center gap-2.5 bg-[#1C0709]/92 border-[#FEF08A]">
              <Sparkles className="w-4 h-4 text-[#FEF08A] shrink-0" />
              <span className="font-ui-pixel text-xs font-bold text-[#FFF8F6]">
                {hud.hasPianoPlaced && !hud.pianoCompleted
                  ? 'All Family Here! Now Walk to the Marked Piano & Play to Start the Family Photo!'
                  : hud.hasPianoPlaced
                  ? 'Wonderful Christmas Carol! Play again or open Postcard Camera!'
                  : 'Everyone Gathered! Ready for your Christmas Postcard Camera!'}
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              {hud.hasPianoPlaced && !hud.pianoCompleted && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.walkToPiano()}
                  className="pixel-btn-red h-9 px-4 flex items-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer border-[#FEF08A] animate-pulse"
                >
                  <Music className="w-4 h-4 text-[#FEF08A]" />
                  <span>Go to Marked Piano</span>
                </button>
              )}
              {(!hud.hasPianoPlaced || hud.pianoCompleted) && (
                <>
                  {hud.hasPianoPlaced && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.sitAtPianoAndOpen()}
                      className="pixel-btn-white h-9 px-3.5 flex items-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer border-[#FEF08A]"
                    >
                      <Music className="w-4 h-4 text-[#B45309]" />
                      <span>Play Piano Again</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => engineRef.current?.enterPostcardMode()}
                    className="pixel-btn-red h-9 px-4 flex items-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer border-[#FEF08A]"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Open Postcard Camera</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => engineRef.current?.toggleMusic()}
                aria-label="Toggle Music"
                className="pixel-btn-white h-9 w-9 flex items-center justify-center cursor-pointer"
              >
                <Music className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.toggleMute()}
                aria-label="Toggle Mute"
                className="pixel-btn-white h-9 w-9 flex items-center justify-center cursor-pointer"
              >
                {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-end justify-between gap-3">
            {hud.nearbyPrompt ? (
              <button
                type="button"
                onClick={() => engineRef.current?.triggerInteract()}
                className="pointer-events-auto pixel-btn-red px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer border-[#FEF08A]"
              >
                {hud.nearbyPrompt}
              </button>
            ) : (
              <div />
            )}
            <div className="pixel-panel px-3 py-1.5 text-[11px] font-bold text-[#FEE2E2] bg-[#1C0709]/90">
              {hud.hasPianoPlaced && !hud.pianoCompleted
                ? 'WASD / Click Move · Walk to the marked Piano & press Space to play!'
                : 'WASD / Click Move · Space Interact · Snap your Christmas Postcard!'}
            </div>
          </div>
        </div>
      )}

      {/* 4b. POSTCARD CAMERA VIEWFINDER OVERLAY */}
      {hud.state === 'POSTCARD' && (
        <div className="absolute inset-0 z-25 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
          {/* Retro Camera Corner Guides */}
          <div className="pointer-events-none fixed inset-5 sm:inset-7">
            <div className="absolute top-0 left-0 w-9 h-9 border-t-4 border-l-4 border-[#FEF08A]/90" />
            <div className="absolute top-0 right-0 w-9 h-9 border-t-4 border-r-4 border-[#FEF08A]/90" />
            <div className="absolute bottom-0 left-0 w-9 h-9 border-b-4 border-l-4 border-[#FEF08A]/90" />
            <div className="absolute bottom-0 right-0 w-9 h-9 border-b-4 border-r-4 border-[#FEF08A]/90" />
          </div>

          {/* Top Camera Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="pixel-panel px-3.5 py-2 flex items-center gap-2.5 bg-[#1C0709]/92">
              <Camera className="w-4 h-4 text-[#FEF08A] shrink-0" />
              <span className="font-ui-pixel text-xs font-bold text-[#FFF8F6]">
                CHRISTMAS FAMILY PORTRAIT · Pan &amp; Zoom to Frame Shot
              </span>
            </div>

            <button
              type="button"
              onClick={() => engineRef.current?.resetPostcardCamera()}
              className="pointer-events-auto pixel-btn-white h-9 px-3 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              Reset Framing
            </button>
          </div>

          {/* Bottom Camera Controls */}
          <div className="pointer-events-auto mx-auto w-full max-w-4xl pixel-panel p-3 sm:p-4 bg-[#1C0709]/95 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Photo Filter Selector */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-[#FCA5A5] mr-1">Filter:</span>
                {(
                  [
                    { id: 'warm_memory', label: 'Warm Memory' },
                    { id: 'vintage_sepia', label: 'Vintage Sepia' },
                    { id: 'golden_film', label: 'Golden Film' },
                    { id: 'crisp_night', label: 'Crisp Night' },
                  ] as Array<{ id: PostcardFilter; label: string }>
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => engineRef.current?.setPostcardFilter(f.id)}
                    className={`px-2.5 py-1 text-[11px] font-bold border-2 cursor-pointer whitespace-nowrap ${
                      hud.postcardFilter === f.id
                        ? 'bg-[#DC2626] border-[#FEF08A] text-[#FFF8F6]'
                        : 'bg-[#2B090C] border-[#991B1B] text-[#FEE2E2] hover:bg-[#450A0A]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Pan & Zoom Controls */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Pan Left"
                  onClick={() => engineRef.current?.nudgePostcardCamera(-16, 0, 0)}
                  className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Pan Up"
                  onClick={() => engineRef.current?.nudgePostcardCamera(0, -14, 0)}
                  className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Pan Down"
                  onClick={() => engineRef.current?.nudgePostcardCamera(0, 14, 0)}
                  className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Pan Right"
                  onClick={() => engineRef.current?.nudgePostcardCamera(16, 0, 0)}
                  className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom In"
                  onClick={() => engineRef.current?.nudgePostcardCamera(0, 0, 0.06)}
                  className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer ml-1"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Zoom Out"
                  onClick={() => engineRef.current?.nudgePostcardCamera(0, 0, -0.06)}
                  className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Postcard Caption + Shutter Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <label className="flex-1 flex items-center gap-2 bg-[#140507] border-2 border-[#991B1B] px-2.5 py-1.5">
                <span className="text-[11px] font-bold text-[#FCA5A5] whitespace-nowrap">
                  Postcard Note:
                </span>
                <input
                  type="text"
                  maxLength={54}
                  value={hud.postcardCaption}
                  onChange={(e) => engineRef.current?.setPostcardCaption(e.target.value)}
                  placeholder="Warm Wishes from Our Cozy Cabin!"
                  className="w-full bg-transparent text-xs font-ui-pixel text-[#FFF8F6] outline-none"
                />
              </label>

              <button
                type="button"
                onClick={handleSnapPostcard}
                className="pixel-btn-red h-10 px-5 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer border-[#FEF08A]"
              >
                <Camera className="w-4 h-4" />
                <span>Snap Postcard Photo!</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. PAUSE MODAL WITH CREATOR LINKS */}
      {hud.state === 'PAUSED' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#140507]/75 p-4">
          <div className="pixel-panel p-6 max-w-sm w-full text-center space-y-5">
            <div className="h-2 w-full candy-trim" />
            <h2 className="font-display-pixel text-lg text-[#FFF8F6]">PAUSED</h2>
            <div className="space-y-1">
              <p className="font-ui-pixel text-xs text-[#FECACA]">
                Champ Studio · by wtfchampion
              </p>
              <div className="flex items-center justify-center gap-3 text-xs font-ui-pixel">
                <a
                  href={CREATOR_LINKS.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FEF08A] hover:underline"
                >
                  Telegram
                </a>
                <span className="text-[#991B1B]" aria-hidden="true">·</span>
                <a
                  href={CREATOR_LINKS.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FEF08A] hover:underline"
                >
                  GitHub
                </a>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => engineRef.current?.togglePause()}
                className="pixel-btn-red h-11 px-5 flex items-center justify-center gap-2 text-sm font-bold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Resume</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="pixel-btn-white h-11 px-5 flex items-center justify-center gap-2 text-sm font-bold cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Settings</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.startNewGame(hud.mode)}
                className="pixel-btn-white h-11 px-5 flex items-center justify-center gap-2 text-sm font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
                className="pixel-btn-white h-10 px-5 text-xs font-bold cursor-pointer"
              >
                Title Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. VICTORY POSTCARD KEEPSAKE MODAL WITH CREATOR LINKS */}
      {hud.state === 'VICTORY' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#140507]/85 p-4 overflow-y-auto">
          <div className="pixel-panel p-5 sm:p-6 max-w-xl w-full text-center space-y-4 my-auto">
            <div className="h-2 w-full candy-trim" />
            <div className="flex items-center justify-center gap-2 text-[#FDE047]">
              <Trees className="w-6 h-6" />
              <h2 className="font-display-pixel text-base sm:text-lg text-[#FFF8F6]">
                CHRISTMAS POSTCARD KEEPSAKE
              </h2>
              <Gift className="w-6 h-6 text-[#EF4444]" />
            </div>

            {capturedPostcardUrl ? (
              <div className="bg-[#24090C] border-2 border-[#FEF08A] p-1.5 shadow-xl">
                <img
                  src={capturedPostcardUrl}
                  alt="Captured Christmas Cabin Postcard"
                  className="w-full h-auto block"
                />
              </div>
            ) : (
              <p className="font-ui-pixel text-xs text-[#FEE2E2] leading-relaxed">
                Your custom-designed cabin looks magical, the gifts are opened, and everyone celebrated together around the tree!
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-left bg-[#2B090C] border-2 border-[#991B1B] p-2.5 text-[11px]">
              <div>
                <div className="text-[#FCA5A5]">Score</div>
                <div className="font-mono-num font-bold text-[#FFF8F6]">{hud.score}</div>
              </div>
              <div>
                <div className="text-[#FCA5A5]">Snowman</div>
                <div className="font-bold text-[#FEF08A]">
                  {hud.customSnowman.built ? 'Styled!' : 'Skipped'}
                </div>
              </div>
              <div>
                <div className="text-[#FCA5A5]">Family Sleigh</div>
                <div className="font-bold text-[#FEF08A]">
                  {hud.sleighDiscovered ? 'Found!' : 'Hidden'}
                </div>
              </div>
              <div>
                <div className="text-[#FCA5A5]">Photo Album</div>
                <div className="font-bold text-[#FEF08A]">
                  {hud.albumCompleted ? 'Recreated!' : 'Optional'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {capturedPostcardUrl && (
                <button
                  type="button"
                  onClick={handleDownloadPostcard}
                  className="pixel-btn-red h-10 px-4 flex items-center gap-2 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Save Postcard (.png)</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setCapturedPostcardUrl(null);
                  engineRef.current?.retakePostcardPhoto();
                }}
                className="pixel-btn-white h-10 px-4 flex items-center gap-2 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Retake Photo</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.startNewGame(hud.mode)}
                className="pixel-btn-white h-10 px-4 flex items-center gap-2 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Design Again</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
                className="pixel-btn-white h-10 px-4 text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                Title Menu
              </button>
            </div>

            <div className="pt-2 border-t border-[#991B1B] flex items-center justify-center gap-3 text-[11px] font-ui-pixel text-[#FCA5A5]">
              <span>Champ Studio · wtfchampion</span>
              <a
                href={CREATOR_LINKS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FEF08A] hover:underline"
              >
                Telegram
              </a>
              <a
                href={CREATOR_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FEF08A] hover:underline"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 6b. FUSE BOX 3-WIRE REPAIR MINI-GAME */}
      {hud.fusePuzzleOpen && hud.state === 'PLAYING' && (
        <Suspense fallback={null}>
          <LazyFuseBoxModal
            onComplete={() => engineRef.current?.completeFuseRepair()}
            onClose={() => engineRef.current?.closeFusePuzzle()}
          />
        </Suspense>
      )}

      {/* 6b-2. UPRIGHT PIANO WASD RHYTHM MINI-GAME */}
      {hud.pianoModalOpen && (
        <Suspense fallback={null}>
          <LazyPianoModal
            onComplete={handlePianoComplete}
            onClose={handlePianoClose}
          />
        </Suspense>
      )}

      {/* 6c. CUSTOM SNOWMAN STYLIST MODAL */}
      {hud.snowmanModalOpen && hud.state === 'PLAYING' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#140507]/75 p-4">
          <div className="pixel-panel p-5 max-w-md w-full space-y-4">
            <div className="h-2 w-full candy-trim" />
            <div className="flex items-center justify-between border-b border-[#991B1B] pb-2">
              <div className="flex items-center gap-2">
                <Snowflake className="w-4 h-4 text-[#93C5FD]" />
                <h3 className="font-display-pixel text-sm text-[#FFF8F6]">
                  CUSTOMIZE SNOWMAN
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close Snowman Stylist"
                onClick={() => engineRef.current?.closeSnowmanModal()}
                className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Hat Choices */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#FCA5A5]">Hat</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'none', label: 'Bare Head' },
                    { id: 'tilted_tophat', label: 'Tilted Top Hat' },
                    { id: 'cozy_beanie', label: 'Cozy Beanie' },
                  ] as Array<{ id: SnowmanHat; label: string }>
                ).map((item) => {
                  const unlocked = hud.customSnowman.unlockedHats.includes(item.id);
                  const active = hud.customSnowman.hat === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => engineRef.current?.setSnowmanStyle('hat', item.id)}
                      className={`px-2 py-2 text-[11px] font-bold border-2 whitespace-nowrap ${
                        !unlocked
                          ? 'bg-[#1A0608] border-[#450A0A] text-[#7F1D1D] cursor-not-allowed'
                          : active
                          ? 'bg-[#DC2626] border-[#FEF08A] text-[#FFF8F6] cursor-pointer'
                          : 'bg-[#2B090C] border-[#991B1B] text-[#FEE2E2] hover:bg-[#450A0A] cursor-pointer'
                      }`}
                    >
                      {unlocked ? item.label : 'Find in Snow'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nose Choices */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#FCA5A5]">Nose</div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'carrot', label: 'Classic Carrot' },
                    { id: 'candy_cane', label: 'Candy Cane' },
                  ] as Array<{ id: SnowmanNose; label: string }>
                ).map((item) => {
                  const unlocked = hud.customSnowman.unlockedNoses.includes(item.id);
                  const active = hud.customSnowman.nose === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => engineRef.current?.setSnowmanStyle('nose', item.id)}
                      className={`px-2 py-2 text-[11px] font-bold border-2 whitespace-nowrap ${
                        !unlocked
                          ? 'bg-[#1A0608] border-[#450A0A] text-[#7F1D1D] cursor-not-allowed'
                          : active
                          ? 'bg-[#DC2626] border-[#FEF08A] text-[#FFF8F6] cursor-pointer'
                          : 'bg-[#2B090C] border-[#991B1B] text-[#FEE2E2] hover:bg-[#450A0A] cursor-pointer'
                      }`}
                    >
                      {unlocked ? item.label : 'Find in Snow'}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scarf Choices */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#FCA5A5]">Scarf</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'none', label: 'No Scarf' },
                    { id: 'classic', label: 'Classic Red' },
                    { id: 'extra_long', label: 'Extra-Long' },
                  ] as Array<{ id: SnowmanScarf; label: string }>
                ).map((item) => {
                  const unlocked = hud.customSnowman.unlockedScarfs.includes(item.id);
                  const active = hud.customSnowman.scarf === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => engineRef.current?.setSnowmanStyle('scarf', item.id)}
                      className={`px-2 py-2 text-[11px] font-bold border-2 whitespace-nowrap ${
                        !unlocked
                          ? 'bg-[#1A0608] border-[#450A0A] text-[#7F1D1D] cursor-not-allowed'
                          : active
                          ? 'bg-[#DC2626] border-[#FEF08A] text-[#FFF8F6] cursor-pointer'
                          : 'bg-[#2B090C] border-[#991B1B] text-[#FEE2E2] hover:bg-[#450A0A] cursor-pointer'
                      }`}
                    >
                      {unlocked ? item.label : 'Find in Snow'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#991B1B]">
              <span className="text-[11px] text-[#FCA5A5]">
                Walk over sparkling snow props to unlock more!
              </span>
              <button
                type="button"
                onClick={() => engineRef.current?.closeSnowmanModal()}
                className="pixel-btn-red h-9 px-5 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6d. GRANDMA ROSE'S OLD PHOTO ALBUM MODAL */}
      {hud.albumModalOpen && hud.albumChallenge && hud.state === 'PLAYING' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#140507]/75 p-4">
          <div className="pixel-panel p-5 max-w-md w-full space-y-4">
            <div className="h-2 w-full candy-trim" />
            <div className="flex items-center justify-between border-b border-[#991B1B] pb-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#FEF08A]" />
                <h3 className="font-display-pixel text-xs sm:text-sm text-[#FFF8F6]">
                  GRANDMA&apos;S OLD PHOTO ALBUM
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close Photo Album"
                onClick={() => engineRef.current?.closeAlbumModal()}
                className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-[#3E2723] border-2 border-[#D4A373] p-3.5 space-y-2 text-left">
              <div className="font-ui-pixel text-sm font-bold text-[#FDE68A]">
                {hud.albumChallenge.title}
              </div>
              <p className="text-xs text-[#FDE8D7] leading-relaxed">
                &ldquo;{hud.albumChallenge.subtitle}&rdquo;
              </p>

              <div className="pt-2 space-y-1.5 border-t border-[#8D6E63]/50 text-xs">
                {hud.albumChallenge.requiresFireplace && (
                  <div className="flex items-center gap-2 text-[#FFF8F6]">
                    <span className={hud.fireplaceLit ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'}>
                      {hud.fireplaceLit ? '✓' : '○'}
                    </span>
                    <span>Warm lit fireplace</span>
                  </div>
                )}
                {hud.albumChallenge.requiresTree && (
                  <div className="flex items-center gap-2 text-[#FFF8F6]">
                    <span
                      className={
                        hud.checklist.treePlaced ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'
                      }
                    >
                      {hud.checklist.treePlaced ? '✓' : '○'}
                    </span>
                    <span>Christmas Tree inside cabin</span>
                  </div>
                )}
                {hud.albumChallenge.requiresSeating && (
                  <div className="flex items-center gap-2 text-[#FFF8F6]">
                    <span
                      className={
                        hud.checklist.tableAndChairsPlaced || hud.placedCount >= 3
                          ? 'text-[#86EFAC]'
                          : 'text-[#FCA5A5]'
                      }
                    >
                      {hud.checklist.tableAndChairsPlaced || hud.placedCount >= 3 ? '✓' : '○'}
                    </span>
                    <span>Cozy chair or sofa nearby</span>
                  </div>
                )}
                {hud.albumChallenge.requiresTreatTable && (
                  <div className="flex items-center gap-2 text-[#FFF8F6]">
                    <span
                      className={hud.albumMatched ? 'text-[#86EFAC]' : 'text-[#FCA5A5]'}
                    >
                      {hud.albumMatched ? '✓' : '○'}
                    </span>
                    <span>Holiday Table, Cookies, or Cocoa Cart</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => engineRef.current?.dismissAlbumChallenge()}
                className="pixel-btn-white h-10 px-4 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                Skip (No Penalty)
              </button>

              <button
                type="button"
                disabled={!hud.albumMatched}
                onClick={() => engineRef.current?.completeAlbumChallenge()}
                className={`h-10 px-4 text-xs font-bold whitespace-nowrap border-2 ${
                  hud.albumMatched
                    ? 'pixel-btn-red cursor-pointer'
                    : 'bg-[#2B090C] border-[#7F1D1D] text-[#FCA5A5]/60 cursor-not-allowed'
                }`}
              >
                {hud.albumMatched ? 'Recreate Photo! (+200)' : 'Place Items First'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. SETTINGS MODAL (Audio Volumes, Track Picker, Display Mode: Borderless / Fullscreen / Windowed) */}
      {settingsOpen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#140507]/80 p-4">
          <div className="pixel-panel p-5 sm:p-6 max-w-md w-full space-y-4">
            <div className="h-2 w-full candy-trim" />

            <div className="flex items-center justify-between border-b border-[#991B1B] pb-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#FEF08A]" />
                <h2 className="font-display-pixel text-sm sm:text-base text-[#FFF8F6]">
                  SETTINGS
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                aria-label="Close Settings"
                className="pixel-btn-white w-8 h-8 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Music Volume */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#FFF8F6]">Music Volume</span>
                <span className="font-mono-num text-[#FEF08A]">{musicVolume}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={musicVolume}
                onChange={(e) => handleMusicVolumeChange(Number(e.target.value))}
                className="w-full accent-[#DC2626] cursor-pointer"
              />
            </div>

            {/* Sound Effects Volume */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#FFF8F6]">Sound Effects Volume</span>
                <span className="font-mono-num text-[#FEF08A]">{sfxVolume}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={sfxVolume}
                onChange={(e) => handleSfxVolumeChange(Number(e.target.value))}
                className="w-full accent-[#DC2626] cursor-pointer"
              />
            </div>

            {/* Music Track Selection */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#FFF8F6]">Festive Music Track</div>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'auto', label: 'Auto Mix (All Classics)', span2: true },
                    { id: 'jingle_bounce', label: 'Jingle Bells (Full)', span2: false },
                    { id: 'santa_classic', label: 'Santa Claus Medley', span2: false },
                    { id: 'snowflake_waltz', label: 'We Wish You a Merry Xmas', span2: false },
                    { id: 'deck_the_cabin', label: 'Deck the Halls', span2: false },
                  ] as const
                ).map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => handleTrackChange(tr.id)}
                    className={`px-2.5 py-2 text-[11px] font-bold border-2 cursor-pointer truncate ${
                      tr.span2 ? 'col-span-2' : ''
                    } ${
                      trackMode === tr.id
                        ? 'bg-[#DC2626] border-[#FEF08A] text-[#FFF8F6]'
                        : 'bg-[#2B090C] border-[#991B1B] text-[#FCA5A5] hover:bg-[#450A0A]'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Display Mode (Borderless Default / Fullscreen / Windowed) */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[#FFF8F6]">Display Mode</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'borderless', label: 'Borderless', icon: Monitor },
                    { id: 'fullscreen', label: 'Fullscreen', icon: Maximize2 },
                    { id: 'windowed', label: 'Windowed', icon: Monitor },
                  ] as const
                ).map((dm) => {
                  const Icon = dm.icon;
                  return (
                    <button
                      key={dm.id}
                      type="button"
                      onClick={() => void handleDisplayModeChange(dm.id)}
                      className={`px-2 py-2 text-[11px] font-bold border-2 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                        displayMode === dm.id
                          ? 'bg-[#DC2626] border-[#FEF08A] text-[#FFF8F6]'
                          : 'bg-[#2B090C] border-[#991B1B] text-[#FCA5A5] hover:bg-[#450A0A]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{dm.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#991B1B]">
              <button
                type="button"
                onClick={() => void handleExitGame()}
                className="pixel-btn-white h-10 px-4 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isDesktop ? 'Quit Desktop App' : 'Exit Game'}</span>
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="pixel-btn-red h-10 px-6 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Save &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. GRACEFUL EXIT SCREEN (Web / Browser Preview Exit) */}
      {exitedScreen && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#120507]/96 p-4">
          <div className="pixel-panel p-6 max-w-sm w-full text-center space-y-4">
            <div className="h-2 w-full candy-trim" />
            <h2 className="font-display-pixel text-base text-[#FFF8F6]">
              HAPPY HOLIDAYS!
            </h2>
            <p className="font-ui-pixel text-xs text-[#FEE2E2] leading-relaxed">
              Thanks for playing Christmas Days by Champ Studio. Feel free to close this tab or jump back in anytime!
            </p>
            <button
              type="button"
              onClick={() => {
                setExitedScreen(false);
                engineRef.current?.returnToTitle();
                audioRef.current?.unlock();
                audioRef.current?.startMusic(true);
              }}
              className="pixel-btn-red h-10 px-5 text-xs font-bold cursor-pointer mx-auto inline-flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Return to Main Menu</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
