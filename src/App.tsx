import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Flame,
  Gift,
  ListChecks,
  Music,
  Package,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
  Trees,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ItemPixelIcon } from './components/ItemPixelIcon';
import { ChristmasGameEngine } from './game/ChristmasGameEngine';
import { CANVAS_H, CANVAS_W } from './game/stardewCabinRenderer';
import { HudSnapshot, LightColorTheme, PlacedFurniture } from './game/types';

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
  secretCrateFound: false,
  cratesOutside: 5,
  totalCrates: 5,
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
    lightsChosen: false,
    windowsDecorated: false,
    fireplaceLit: false,
    giftsUnderTree: false,
    tableAndChairsPlaced: false,
  },
  readyForParty: false,
  guestsArrived: 0,
  totalGuests: 6,
  giftsOpened: false,
  score: 0,
  muted: false,
  musicOn: true,
};

const LIGHT_SWATCHES: Array<{ id: LightColorTheme; label: string; dot: string }> = [
  { id: 'warm_gold', label: 'Gold', dot: '#FACC15' },
  { id: 'red_white', label: 'Red & White', dot: '#EF4444' },
  { id: 'rainbow', label: 'Festive', dot: '#22C55E' },
  { id: 'ice_blue', label: 'Ice Blue', dot: '#60A5FA' },
];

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
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [studioLogoSrc, setStudioLogoSrc] = useState<string>('./logo.png');
  const [gameLogoSrc, setGameLogoSrc] = useState<string>('./game-logo.png');
  const [tasksOpen, setTasksOpen] = useState<boolean>(true);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new ChristmasGameEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    engine.startLoop();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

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
      title: 'Bring & Open Crates',
      detail:
        'Walk outside into the snow, click a red crate (or press Space near it) to pick it up, then bring it inside the cabin and press Space to unpack furniture into your Inventory.',
      done: hud.cratesOutside === 0,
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
        'Unpack the Dining Table Box and Living Room Box. Place the Holiday Table plus chairs or sofa anywhere inside. Drag any placed item to move it or press R to rotate.',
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
      id: 'lights',
      title: 'Pick Light Color',
      detail:
        'Click any colored swatch beside "Lights" in the top bar (Gold, Red & White, Festive, or Ice Blue) to customize the cabin string lights and tree glow.',
      done: hud.checklist.lightsChosen,
    },
  ];

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="relative w-screen h-screen bg-[#120507] flex items-center justify-center overflow-hidden select-none">
      {/* High-Resolution 1120x630 Pixel-Art Canvas */}
      <div className="relative w-full h-full flex items-center justify-center bg-[#120507]">
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="pixel-canvas w-full h-full object-contain cursor-crosshair"
        />
      </div>

      {/* 1. CHAMP STUDIO SPLASH SCREEN (logo.png) */}
      {hud.state === 'SPLASH' && (
        <div
          onClick={() => engineRef.current?.skipSplash()}
          className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#140507] cursor-pointer px-6"
        >
          <div className="absolute inset-4 border-2 border-[#991B1B]/60 pointer-events-none" />
          <div className="absolute top-4 left-4 right-4 h-2 candy-trim opacity-80 pointer-events-none" />
          <div className="absolute bottom-4 left-4 right-4 h-2 candy-trim opacity-80 pointer-events-none" />

          <div className="flex flex-col items-center text-center gap-6 max-w-md">
            <div className="relative w-32 h-32 sm:w-40 sm:h-40 flex items-center justify-center p-4 pixel-panel bg-[#24090C]">
              <img
                src={studioLogoSrc}
                onError={handleStudioLogoError}
                alt="Champ Studio Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_4px_0_rgba(127,29,29,0.9)]"
              />
            </div>

            <div className="space-y-2">
              <h1 className="font-display-pixel text-xl sm:text-2xl tracking-wider text-[#FFF8F6]">
                CHAMP STUDIO
              </h1>
              <p className="font-ui-pixel text-sm text-[#FCA5A5] tracking-wide">
                A Christmas Game by wtfchampion
              </p>
            </div>

            <span className="font-ui-pixel text-xs text-[#FFF8F6]/60 mt-4">
              Click or press Space to continue
            </span>
          </div>
        </div>
      )}

      {/* 2. TITLE MENU OVERLAY WITH OFFICIAL CHRISTMAS DAYS LOGO & CREATOR LINKS */}
      {hud.state === 'TITLE_MENU' && (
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

            <div className="pixel-panel px-6 py-4 max-w-lg w-full">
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
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="pixel-panel px-4 py-2 text-xs text-[#FFF8F6] text-center">
              WASD / Click Move · Space Interact · Drag Items to Decorate · R Rotate · Esc Pause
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
                  {hud.cratesOutside > 0 ? `${hud.cratesOutside} Crates Out` : 'All Opened'}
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

              <span className="text-[#DC2626]" aria-hidden="true">|</span>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-[#FCA5A5] hidden sm:inline">Lights:</span>
                {LIGHT_SWATCHES.map((sw) => (
                  <button
                    key={sw.id}
                    type="button"
                    title={sw.label}
                    onClick={() => engineRef.current?.setLightTheme(sw.id)}
                    className={`w-5 h-5 border-2 cursor-pointer transition-transform ${
                      hud.lightTheme === sw.id
                        ? 'border-[#FFF8F6] scale-110'
                        : 'border-[#450A0A] opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: sw.dot }}
                  />
                ))}
              </div>
            </div>

            {/* Center: Active Random Event Alert */}
            {hud.activeEvent !== 'none' && (
              <div className="pixel-panel px-3 py-1.5 bg-[#7F1D1D] border-[#FEF08A] flex items-center gap-2 text-xs font-bold text-[#FEF08A]">
                {hud.powerOut ? (
                  <Zap className="w-4 h-4 text-[#EF4444]" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#FB923C]" />
                )}
                <span>
                  {hud.powerOut && 'Power Out! Fix the Fuse Box by the door!'}
                  {hud.treeMessed && 'Sneaky Cat messed up the Tree! Click Tree to fix!'}
                  {hud.brokenLight && 'A string light broke! Fix the right wall strand!'}
                </span>
              </div>
            )}

            {/* Right: Invite Party CTA & Audio/Pause */}
            <div className="flex items-center gap-2 pointer-events-auto shrink-0">
              {hud.readyForParty && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.triggerPartyFinale()}
                  className="pixel-btn-red h-9 px-3.5 flex items-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer animate-bounce"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Invite Guests!</span>
                </button>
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
              <div className="pixel-panel w-52 overflow-hidden">
                {tasksOpen && (
                  <div className="p-1.5 space-y-1 max-h-[146px] overflow-y-auto bg-[#1D0709]/95 border-b border-[#991B1B]">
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
                      <span>Rotate (R)</span>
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

      {/* 6. VICTORY MODAL WITH CREATOR LINKS */}
      {hud.state === 'VICTORY' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#140507]/80 p-4">
          <div className="pixel-panel p-6 sm:p-7 max-w-md w-full text-center space-y-5">
            <div className="h-2 w-full candy-trim" />
            <div className="flex items-center justify-center gap-2 text-[#FDE047]">
              <Trees className="w-7 h-7" />
              <Gift className="w-7 h-7 text-[#EF4444]" />
            </div>
            <h2 className="font-display-pixel text-base sm:text-lg text-[#FFF8F6]">
              MERRY CHRISTMAS!
            </h2>
            <p className="font-ui-pixel text-xs text-[#FEE2E2] leading-relaxed">
              Your custom-designed cabin looks magical, the gifts are opened, and everyone celebrated together around the tree!
            </p>

            <div className="grid grid-cols-2 gap-2 text-left bg-[#2B090C] border-2 border-[#991B1B] p-3 text-xs">
              <div className="text-[#FCA5A5]">Design Score</div>
              <div className="font-mono-num font-bold text-right text-[#FFF8F6]">
                {hud.score}
              </div>
              <div className="text-[#FCA5A5]">Furniture Placed</div>
              <div className="font-mono-num font-bold text-right text-[#FFF8F6]">
                {hud.placedCount}
              </div>
              <div className="text-[#FCA5A5]">Secret Snow Crate</div>
              <div className="font-mono-num font-bold text-right text-[#FEF08A]">
                {hud.secretCrateFound ? 'Found!' : 'Missed'}
              </div>
              <div className="text-[#FCA5A5]">Guests Gathered</div>
              <div className="font-mono-num font-bold text-right text-[#FFF8F6]">
                {hud.guestsArrived}/{hud.totalGuests}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => engineRef.current?.startNewGame(hud.mode)}
                className="pixel-btn-red h-11 px-6 flex items-center gap-2 text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Design Again</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
                className="pixel-btn-white h-11 px-5 text-sm font-bold whitespace-nowrap cursor-pointer"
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
    </div>
  );
}
