import { audioEngine } from './audio';
import {
  DOOR_X,
  DOOR_Y,
  FIREPLACE_POS,
  FUSEBOX_POS,
  getItemFootprint,
  HOUSE_BOUNDS,
  SECRET_MOUND_POS,
  StardewCabinRenderer,
  WOODPILE_POS,
  WORLD_H,
  WORLD_W,
} from './stardewCabinRenderer';
import {
  ConfettiParticle,
  DesignChecklist,
  EmberParticle,
  FloatingToast,
  GameMode,
  GameState,
  GuestNPC,
  HudSnapshot,
  LightColorTheme,
  PlacedFurniture,
  PlaceableType,
  PlayerState,
  RandomEventKind,
  Snowflake,
  SupplyCrate,
} from './types';

const CRATE_BLUEPRINTS: Array<{
  id: string;
  label: string;
  x: number;
  y: number;
  unlocks: Array<{ type: PlaceableType; label: string }>;
  isSecret?: boolean;
}> = [
  {
    id: 'crate_tree',
    label: 'Tree & Rug Box',
    x: 92,
    y: 174,
    unlocks: [
      { type: 'tree', label: 'Christmas Tree' },
      { type: 'rug_green', label: 'Festive Green Rug' },
    ],
  },
  {
    id: 'crate_living',
    label: 'Living Room Box',
    x: 48,
    y: 190,
    unlocks: [
      { type: 'sofa', label: 'Cozy Sofa' },
      { type: 'armchair', label: 'Plush Armchair' },
      { type: 'lamp', label: 'Floor Lamp' },
    ],
  },
  {
    id: 'crate_dining',
    label: 'Dining Table Box',
    x: 100,
    y: 224,
    unlocks: [
      { type: 'table', label: 'Holiday Table' },
      { type: 'chair', label: 'Dining Chair' },
      { type: 'chair', label: 'Dining Chair' },
    ],
  },
  {
    id: 'crate_gifts',
    label: 'Gifts & Decor Box',
    x: 64,
    y: 266,
    unlocks: [
      { type: 'gift_pile', label: 'Holiday Gifts' },
      { type: 'candy_cane', label: 'Candy Cane' },
      { type: 'snowman', label: 'Snowman Plush' },
    ],
  },
  {
    id: 'crate_secret',
    label: 'Secret Snow Crate',
    x: SECRET_MOUND_POS.x,
    y: SECRET_MOUND_POS.y,
    isSecret: true,
    unlocks: [
      { type: 'gift_pile', label: 'Bonus Gifts' },
      { type: 'lamp', label: 'Golden Lamp' },
      { type: 'candy_cane', label: 'Giant Candy Cane' },
    ],
  },
];

export class ChristmasGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private renderer: StardewCabinRenderer;
  private onHudUpdate: (hud: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private hudSyncTimer = 0;

  private state: GameState = 'SPLASH';
  private mode: GameMode = 'festive';
  private splashTimer = 2.5;

  // Smooth Camera (1.0 during gameplay for razor-sharp 2x pixels; zooms out in Finale!)
  private camX = WORLD_W / 2;
  private camY = WORLD_H / 2;
  private camZoom = 1.0;
  private targetCamX = WORLD_W / 2;
  private targetCamY = WORLD_H / 2;
  private targetCamZoom = 1.0;

  // Home state
  private warmth = 35;
  private fireplaceLit = false;
  private stockingsHung = false;
  private windowsDecorated = false;
  private lightTheme: LightColorTheme = 'warm_gold';
  private furnitureMovedCount = 0;
  private lightsChosen = false;

  // Random events
  private powerOut = false;
  private treeMessed = false;
  private brokenLight = false;
  private secretCrateFound = false;
  private nextEventTimer = 22;

  // Finale state
  private giftsOpened = false;
  private finaleStageTimer = 0;
  private guestSpawnIndex = 0;
  private guestSpawnTimer = 0;
  private score = 0;
  private doorOpenTimer = 0;

  private furniture: PlacedFurniture[] = [];
  private crates: SupplyCrate[] = [];
  private guests: GuestNPC[] = [];
  private player: PlayerState = this.createInitialPlayer();
  private snowflakes: Snowflake[] = this.createSnowflakes();
  private embers: EmberParticle[] = [];
  private confetti: ConfettiParticle[] = [];
  private toasts: FloatingToast[] = [];

  // Sims-style Drag & Drop state
  private draggingItem: PlacedFurniture | null = null;
  private dragWorldX = 320;
  private dragWorldY = 180;
  private dragValid = true;
  private selectedUid: string | null = null;

  private heldKeys = new Set<string>();
  private pendingAction:
    | { kind: 'crate'; id: string }
    | { kind: 'secret_mound' }
    | { kind: 'fusebox' }
    | { kind: 'broken_light' }
    | { kind: 'fix_tree' }
    | { kind: 'fireplace' }
    | { kind: 'woodpile' }
    | { kind: 'window' }
    | null = null;

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (hud: HudSnapshot) => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.renderer = new StardewCabinRenderer();
    this.onHudUpdate = onHudUpdate;

    this.setupTitleScene();
    this.attachListeners();
    this.emitHud();
  }

  private createInitialPlayer(): PlayerState {
    return {
      x: 244,
      y: 168,
      vx: 0,
      vy: 0,
      facing: 1,
      walkPhase: 0,
      carrying: { kind: 'none' },
      clickTarget: null,
    };
  }

  private createGuestsList(allArrived: boolean): GuestNPC[] {
    const list: Array<{
      id: string;
      name: string;
      archetype: GuestNPC['archetype'];
      angle: number;
    }> = [
      { id: 'grandma', name: 'Grandma Rose', archetype: 'grandma', angle: 2.6 },
      { id: 'dad', name: 'Dad Thomas', archetype: 'dad', angle: 0.4 },
      { id: 'mom', name: 'Mom Clara', archetype: 'mom', angle: 1.3 },
      { id: 'lily', name: 'Little Lily', archetype: 'lily', angle: 2.0 },
      { id: 'uncle', name: 'Uncle Arthur', archetype: 'uncle', angle: -0.5 },
      { id: 'maya', name: 'Maya', archetype: 'maya', angle: 3.4 },
    ];

    return list.map((g, idx) => ({
      id: g.id,
      name: g.name,
      archetype: g.archetype,
      x: allArrived ? 420 + Math.cos(g.angle) * 38 : -16,
      y: allArrived ? 172 + Math.sin(g.angle) * 28 : 156 + (idx % 2) * 12,
      targetX: 420 + Math.cos(g.angle) * 38,
      targetY: 172 + Math.sin(g.angle) * 28,
      facing: 1,
      walkPhase: 0,
      pose: allArrived ? (idx % 2 === 0 ? 'cocoa' : 'cheer') : 'walk',
      arrived: allArrived,
      bubble: 'none',
      stateTimer: 4 + idx,
      orbitAngle: g.angle,
    }));
  }

  private setupTitleScene(): void {
    this.fireplaceLit = true;
    this.warmth = 86;
    this.stockingsHung = true;
    this.windowsDecorated = true;
    this.lightTheme = 'warm_gold';
    this.powerOut = false;
    this.treeMessed = false;
    this.brokenLight = false;
    this.giftsOpened = false;

    this.furniture = [
      { uid: 't_rug1', type: 'rug_red', label: 'Red Rug', x: 335, y: 184, rotation: 0, placed: true },
      { uid: 't_tree', type: 'tree', label: 'Christmas Tree', x: 468, y: 158, rotation: 0, placed: true },
      { uid: 't_gifts', type: 'gift_pile', label: 'Holiday Gifts', x: 462, y: 178, rotation: 0, placed: true },
      { uid: 't_sofa', type: 'sofa', label: 'Cozy Sofa', x: 335, y: 218, rotation: 0, placed: true },
      { uid: 't_arm1', type: 'armchair', label: 'Armchair', x: 274, y: 174, rotation: 0, placed: true },
      { uid: 't_arm2', type: 'armchair', label: 'Armchair', x: 394, y: 174, rotation: 1, placed: true },
      { uid: 't_tbl', type: 'table', label: 'Holiday Table', x: 335, y: 176, rotation: 0, placed: true },
      { uid: 't_lamp', type: 'lamp', label: 'Floor Lamp', x: 222, y: 122, rotation: 0, placed: true },
      { uid: 't_snow', type: 'snowman', label: 'Snowman', x: 422, y: 124, rotation: 0, placed: true },
      { uid: 't_cane', type: 'candy_cane', label: 'Candy Cane', x: 506, y: 158, rotation: 0, placed: true },
    ];
    this.crates = [];
    this.guests = this.createGuestsList(true);
    this.player = { ...this.createInitialPlayer(), x: 298, y: 168 };
    this.camX = WORLD_W / 2;
    this.camY = WORLD_H / 2;
    this.camZoom = 1.0;
    this.targetCamX = WORLD_W / 2;
    this.targetCamY = WORLD_H / 2;
    this.targetCamZoom = 1.0;
  }

  private createSnowflakes(): Snowflake[] {
    const flakes: Snowflake[] = [];
    for (let i = 0; i < 84; i++) {
      const layer = (i % 3) as 0 | 1 | 2;
      flakes.push({
        x: Math.random() * 150,
        y: Math.random() * 80,
        vx: -(7 + layer * 5),
        vy: 14 + layer * 9,
        size: layer === 2 ? 2 : 1,
        layer,
      });
    }
    return flakes;
  }

  public startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      this.update(dt);
      this.draw();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.detachListeners();
    audioEngine.stopMusic();
  }

  public skipSplash(): void {
    if (this.state !== 'SPLASH') return;
    audioEngine.unlock();
    audioEngine.playSplashChime();
    this.state = 'TITLE_MENU';
    this.emitHud();
  }

  public startNewGame(mode: GameMode): void {
    audioEngine.unlock();
    this.mode = mode;
    this.warmth = 28;
    this.fireplaceLit = false;
    this.stockingsHung = false;
    this.windowsDecorated = false;
    this.lightTheme = 'warm_gold';
    this.furnitureMovedCount = 0;
    this.lightsChosen = false;

    this.powerOut = false;
    this.treeMessed = false;
    this.brokenLight = false;
    this.secretCrateFound = false;
    this.nextEventTimer = mode === 'festive' ? 18 : 34;

    this.giftsOpened = false;
    this.finaleStageTimer = 0;
    this.guestSpawnIndex = 0;
    this.guestSpawnTimer = 0;
    this.score = 0;
    this.doorOpenTimer = 0;
    this.draggingItem = null;
    this.selectedUid = null;
    this.pendingAction = null;

    // Starter basic furniture in the cabin (player can freely drag & redesign!)
    this.furniture = [
      {
        uid: 'starter_rug',
        type: 'rug_red',
        label: 'Crimson Rug',
        x: 335,
        y: 186,
        rotation: 0,
        placed: true,
      },
      {
        uid: 'starter_arm',
        type: 'armchair',
        label: 'Starter Armchair',
        x: 248,
        y: 162,
        rotation: 0,
        placed: true,
      },
    ];

    this.crates = CRATE_BLUEPRINTS.map((bp) => ({
      id: bp.id,
      label: bp.label,
      x: bp.x,
      y: bp.y,
      status: 'outside',
      unlocks: bp.unlocks,
      isSecret: bp.isSecret,
      discovered: !bp.isSecret,
    }));

    this.guests = this.createGuestsList(false);
    this.player = this.createInitialPlayer();
    this.confetti = [];
    this.toasts = [];
    this.state = 'PLAYING';

    this.camX = WORLD_W / 2;
    this.camY = WORLD_H / 2;
    this.camZoom = 1.0;
    this.targetCamX = WORLD_W / 2;
    this.targetCamY = WORLD_H / 2;
    this.targetCamZoom = 1.0;

    audioEngine.startMusic();
    audioEngine.playBell();
    this.addToast(260, 142, 'Bring Crates In & Design Your House!', '#FEF08A');
    this.emitHud();
  }

  public setLightTheme(theme: LightColorTheme): void {
    this.lightTheme = theme;
    this.lightsChosen = true;
    audioEngine.playPickup();
    this.emitHud();
  }

  public startDockDrag(uid: string): void {
    if (this.state !== 'PLAYING') return;
    const item = this.furniture.find((f) => f.uid === uid);
    if (!item) return;
    this.draggingItem = item;
    this.selectedUid = item.uid;
    this.dragWorldX = 335;
    this.dragWorldY = 186;
    this.dragValid = this.isPlacementValid(item.type, this.dragWorldX, this.dragWorldY);
    this.emitHud();
  }

  public rotateSelected(): void {
    const target =
      this.draggingItem ||
      this.furniture.find((f) => f.uid === this.selectedUid);
    if (!target) return;
    target.rotation = target.rotation === 0 ? 1 : 0;
    audioEngine.playPickup();
    this.emitHud();
  }

  public storeSelectedItem(): void {
    if (this.state !== 'PLAYING') return;
    const uid = this.draggingItem?.uid || this.selectedUid;
    if (!uid) return;
    const item = this.furniture.find((f) => f.uid === uid);
    if (!item) return;
    item.placed = false;
    this.draggingItem = null;
    this.selectedUid = null;
    audioEngine.playPickup();
    this.emitHud();
  }

  public triggerPartyFinale(): void {
    if (this.state !== 'PLAYING') return;
    if (!this.isReadyForParty()) {
      this.addToast(this.player.x, this.player.y - 28, 'Finish Checklist First!', '#FCA5A5');
      return;
    }
    this.state = 'FINALE';
    this.draggingItem = null;
    this.selectedUid = null;
    this.heldKeys.clear();
    this.guestSpawnIndex = 0;
    this.guestSpawnTimer = 0.2;
    this.finaleStageTimer = 0;
    this.giftsOpened = false;

    // Position player happily near the tree!
    const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
    const tx = tree ? tree.x : 445;
    const ty = tree ? tree.y : 175;
    this.player.clickTarget = { x: Math.max(176, tx - 34), y: Math.min(266, ty + 18) };

    audioEngine.startMusic();
    audioEngine.playBell();
    this.addToast(WORLD_W / 2, 84, 'Guests Are Arriving!', '#FEF08A');
    this.emitHud();
  }

  public togglePause(): void {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      this.heldKeys.clear();
      this.emitHud();
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      this.emitHud();
    }
  }

  public returnToTitle(): void {
    this.heldKeys.clear();
    this.draggingItem = null;
    this.setupTitleScene();
    this.state = 'TITLE_MENU';
    this.emitHud();
  }

  public toggleMute(): void {
    audioEngine.setMuted(!audioEngine.isMuted());
    this.emitHud();
  }

  public toggleMusic(): void {
    audioEngine.unlock();
    audioEngine.setMusicEnabled(!audioEngine.isMusicEnabled());
    this.emitHud();
  }

  // Convert screen pointer coordinates accurately into virtual world coordinates
  private clientToWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: WORLD_W / 2, y: WORLD_H / 2 };

    // object-contain letterbox calculation
    const scale = Math.min(rect.width / WORLD_W, rect.height / WORLD_H);
    const renderW = WORLD_W * scale;
    const renderH = WORLD_H * scale;
    const offX = rect.left + (rect.width - renderW) / 2;
    const offY = rect.top + (rect.height - renderH) / 2;

    const canvasX = ((clientX - offX) / renderW) * WORLD_W;
    const canvasY = ((clientY - offY) / renderH) * WORLD_H;

    const wx = (canvasX - WORLD_W / 2) / this.camZoom + this.camX;
    const wy = (canvasY - WORLD_H / 2) / this.camZoom + this.camY;
    return { x: wx, y: wy };
  }

  private isPlacementValid(type: PlaceableType, wx: number, wy: number): boolean {
    const fp = getItemFootprint(type);
    const halfW = fp.w / 2;
    if (
      wx - halfW < HOUSE_BOUNDS.minX - 4 ||
      wx + halfW > HOUSE_BOUNDS.maxX + 4 ||
      wy - fp.h + 6 < HOUSE_BOUNDS.minY - 4 ||
      wy > HOUSE_BOUNDS.maxY + 2
    ) {
      return false;
    }
    // Keep front doorway clear so guests & player can walk inside!
    if (wx < 184 && wy > 128 && wy < 176) return false;
    return true;
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }
    audioEngine.unlock();

    if (this.state === 'SPLASH') {
      if (code === 'Enter' || code === 'Space' || code === 'Escape') {
        this.skipSplash();
      }
      return;
    }

    if (this.state === 'TITLE_MENU') {
      if (code === 'Enter' || code === 'Space') {
        this.startNewGame('festive');
      }
      return;
    }

    if (this.state === 'PAUSED') {
      if (code === 'Escape') this.togglePause();
      return;
    }

    if (this.state === 'VICTORY') {
      if (code === 'Enter' || code === 'Space') {
        this.startNewGame(this.mode);
      }
      return;
    }

    if (this.state === 'PLAYING') {
      if (code === 'Escape') {
        if (this.draggingItem) {
          this.draggingItem = null;
          this.emitHud();
        } else {
          this.togglePause();
        }
        return;
      }
      if (code === 'KeyR' && !e.repeat) {
        this.rotateSelected();
        return;
      }
      if ((code === 'Space' || code === 'KeyE') && !e.repeat) {
        this.triggerInteract();
        return;
      }
      this.heldKeys.add(code);
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.heldKeys.delete(e.code);
  };

  private handleWindowBlur = (): void => {
    this.heldKeys.clear();
    this.draggingItem = null;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    audioEngine.unlock();
    if (this.state === 'SPLASH') {
      this.skipSplash();
      return;
    }
    if (this.state !== 'PLAYING') return;

    const { x: wx, y: wy } = this.clientToWorld(e.clientX, e.clientY);

    // If user already picked an item from the Build Dock, clicking inside house places it!
    if (this.draggingItem) {
      if (this.isPlacementValid(this.draggingItem.type, wx, wy)) {
        this.commitFurnitureDrop(this.draggingItem, wx, wy);
      }
      return;
    }

    // 1. Check if clicking an already-placed furniture item in the house -> start Sims Drag!
    const hitItem = this.findFurnitureAt(wx, wy);
    if (hitItem) {
      // If tree is messed up by cat and user clicks it, fix tree first or allow drag!
      if (hitItem.type === 'tree' && this.treeMessed) {
        this.pendingAction = { kind: 'fix_tree' };
        this.player.clickTarget = { x: hitItem.x, y: Math.min(HOUSE_BOUNDS.maxY, hitItem.y + 12) };
        return;
      }
      this.draggingItem = hitItem;
      this.selectedUid = hitItem.uid;
      this.dragWorldX = hitItem.x;
      this.dragWorldY = hitItem.y;
      this.dragValid = true;
      audioEngine.playPickup();
      this.emitHud();
      return;
    }

    this.selectedUid = null;
    this.pendingAction = null;

    // 2. Check Fuse Box (if powerOut)
    if (this.powerOut && Math.hypot(wx - FUSEBOX_POS.x, wy - 62) < 24) {
      this.pendingAction = { kind: 'fusebox' };
      this.player.clickTarget = { x: FUSEBOX_POS.x + 12, y: 112 };
      return;
    }

    // 3. Check Broken String Light on right back wall
    if (this.brokenLight && wx > 395 && wx < 515 && wy < 96) {
      this.pendingAction = { kind: 'broken_light' };
      this.player.clickTarget = { x: 428, y: 112 };
      return;
    }

    // 4. Check Fireplace (light fire or hang stockings!)
    if (Math.hypot(wx - FIREPLACE_POS.x, wy - 76) < 34) {
      this.pendingAction = { kind: 'fireplace' };
      this.player.clickTarget = { x: FIREPLACE_POS.x, y: 112 };
      return;
    }

    // 5. Check Windows (decorate curtains/wreaths!)
    if (
      (Math.hypot(wx - 227, wy - 56) < 28 || Math.hypot(wx - 463, wy - 56) < 28) &&
      !this.windowsDecorated
    ) {
      this.pendingAction = { kind: 'window' };
      this.player.clickTarget = { x: wx < 340 ? 227 : 463, y: 112 };
      return;
    }

    // 6. Check Firewood Woodpile outside
    if (Math.hypot(wx - WOODPILE_POS.x, wy - WOODPILE_POS.y) < 28) {
      if (this.player.carrying.kind === 'log') {
        this.addToast(this.player.x, this.player.y - 26, 'Carry Firewood Inside to Fireplace!', '#FDE68A');
        return;
      }
      this.pendingAction = { kind: 'woodpile' };
      this.player.clickTarget = { x: WOODPILE_POS.x, y: WOODPILE_POS.y + 8 };
      return;
    }

    // 7. Check Secret Snowdrift Mound
    if (!this.secretCrateFound && Math.hypot(wx - SECRET_MOUND_POS.x, wy - SECRET_MOUND_POS.y) < 24) {
      this.pendingAction = { kind: 'secret_mound' };
      this.player.clickTarget = { x: SECRET_MOUND_POS.x, y: SECRET_MOUND_POS.y + 6 };
      return;
    }

    // 8. Check Crates outside
    if (this.player.carrying.kind === 'none') {
      for (const c of this.crates) {
        if (c.status === 'outside' && (c.discovered ?? true)) {
          if (Math.hypot(wx - c.x, wy - (c.y - 4)) < 22) {
            this.pendingAction = { kind: 'crate', id: c.id };
            this.player.clickTarget = { x: c.x, y: c.y + 4 };
            return;
          }
        }
      }
    }

    // Otherwise walk to clicked position
    this.player.clickTarget = {
      x: Math.max(14, Math.min(HOUSE_BOUNDS.maxX, wx)),
      y: Math.max(106, Math.min(HOUSE_BOUNDS.maxY, wy)),
    };
    this.emitHud();
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.draggingItem) return;
    const { x: wx, y: wy } = this.clientToWorld(e.clientX, e.clientY);
    // Smooth 4px snap grid for clean Sims-like alignment!
    this.dragWorldX = Math.round(wx / 4) * 4;
    this.dragWorldY = Math.round(wy / 4) * 4;
    this.dragValid = this.isPlacementValid(
      this.draggingItem.type,
      this.dragWorldX,
      this.dragWorldY
    );
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.draggingItem) return;
    const { x: wx, y: wy } = this.clientToWorld(e.clientX, e.clientY);
    const snapX = Math.round(wx / 4) * 4;
    const snapY = Math.round(wy / 4) * 4;

    if (this.isPlacementValid(this.draggingItem.type, snapX, snapY)) {
      this.commitFurnitureDrop(this.draggingItem, snapX, snapY);
    } else if (this.draggingItem.placed) {
      // Snap back cleanly if dropped out-of-bounds
      this.draggingItem = null;
      this.emitHud();
    }
  };

  private commitFurnitureDrop(item: PlacedFurniture, x: number, y: number): void {
    item.x = x;
    item.y = y;
    item.placed = true;
    this.furnitureMovedCount++;
    this.score += 35;
    this.draggingItem = null;
    audioEngine.playServeJoy();
    this.spawnConfetti(x, y - 14, 10);
    this.emitHud();
  }

  private findFurnitureAt(wx: number, wy: number): PlacedFurniture | null {
    // Prefer foreground non-rug items first, then rugs
    const sorted = [...this.furniture]
      .filter((f) => f.placed)
      .sort((a, b) => {
        const aRug = a.type === 'rug_red' || a.type === 'rug_green' ? -1 : 1;
        const bRug = b.type === 'rug_red' || b.type === 'rug_green' ? -1 : 1;
        if (aRug !== bRug) return bRug - aRug;
        return b.y - a.y;
      });

    for (const item of sorted) {
      const fp = getItemFootprint(item.type);
      const isRug = item.type === 'rug_red' || item.type === 'rug_green';
      const top = isRug ? item.y - fp.h / 2 : item.y - fp.h - 14;
      const bottom = isRug ? item.y + fp.h / 2 : item.y + 4;
      if (
        wx >= item.x - fp.w / 2 - 4 &&
        wx <= item.x + fp.w / 2 + 4 &&
        wy >= top &&
        wy <= bottom
      ) {
        return item;
      }
    }
    return null;
  }

  private attachListeners(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleWindowBlur);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
  }

  private detachListeners(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
  }

  private update(dt: number): void {
    this.elapsed += dt;

    // Smooth camera interpolation
    this.camX += (this.targetCamX - this.camX) * Math.min(1, dt * 4);
    this.camY += (this.targetCamY - this.camY) * Math.min(1, dt * 4);
    this.camZoom += (this.targetCamZoom - this.camZoom) * Math.min(1, dt * 3);

    if (this.doorOpenTimer > 0) {
      this.doorOpenTimer = Math.max(0, this.doorOpenTimer - dt);
    }

    // Snow outside
    for (const f of this.snowflakes) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x < 0) f.x += 150;
      if (f.y > 80) {
        f.y -= 80;
        f.x = Math.random() * 150;
      }
    }

    // Fireplace embers
    if (this.fireplaceLit && Math.random() < 0.35) {
      this.embers.push({
        x: 324 + Math.random() * 22,
        y: 84,
        vx: (Math.random() - 0.5) * 10,
        vy: -(16 + Math.random() * 18),
        life: 0.6 + Math.random() * 0.5,
        maxLife: 1.1,
        color: Math.random() > 0.4 ? '#FDE047' : '#FB923C',
      });
    }
    for (let i = this.embers.length - 1; i >= 0; i--) {
      const e = this.embers[i];
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.life -= dt;
      if (e.life <= 0) this.embers.splice(i, 1);
    }

    // Confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 46 * dt;
      c.life -= dt;
      if (c.life <= 0) this.confetti.splice(i, 1);
    }

    // Toasts
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      const toast = this.toasts[i];
      toast.y += toast.vy * dt;
      toast.life -= dt;
      if (toast.life <= 0) this.toasts.splice(i, 1);
    }

    if (this.state === 'SPLASH') {
      this.splashTimer -= dt;
      if (this.splashTimer <= 0) {
        this.state = 'TITLE_MENU';
        this.emitHud();
      }
      return;
    }

    if (this.state === 'TITLE_MENU') {
      this.updateGuests(dt);
      return;
    }

    if (this.state === 'FINALE') {
      this.updateFinale(dt);
      return;
    }

    if (this.state !== 'PLAYING') return;

    this.updatePlayer(dt);
    this.updateRandomEvents(dt);
    this.updateCatIfPresent(dt);

    if (this.fireplaceLit) {
      this.warmth = Math.max(45, this.warmth - 0.45 * dt);
    }

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.12) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private updateRandomEvents(dt: number): void {
    // Only trigger fun random events while playing and no event currently active
    if (this.powerOut || this.treeMessed || this.brokenLight) return;

    this.nextEventTimer -= dt;
    if (this.nextEventTimer > 0) return;

    this.nextEventTimer = this.mode === 'festive' ? 24 : 36;

    const hasTree = this.furniture.some((f) => f.type === 'tree' && f.placed);
    const pool: RandomEventKind[] = ['power_out', 'broken_light'];
    if (hasTree) pool.push('cat_tree_mess');

    const pick = pool[Math.floor(Math.random() * pool.length)];

    if (pick === 'power_out') {
      this.powerOut = true;
      audioEngine.playGameOver();
      this.addToast(FUSEBOX_POS.x + 28, 74, 'Power Out! Check Fuse Box!', '#EF4444');
    } else if (pick === 'broken_light') {
      this.brokenLight = true;
      audioEngine.playPickup();
      this.addToast(430, 56, 'String Light Broke! Fix Bulb!', '#FEF08A');
    } else if (pick === 'cat_tree_mess') {
      this.treeMessed = true;
      const tree = this.furniture.find((f) => f.type === 'tree' && f.placed)!;
      // Spawn mischievous cat entering & dashing to tree!
      const existingCat = this.guests.find((g) => g.id === 'trouble_cat');
      if (!existingCat) {
        this.guests.push({
          id: 'trouble_cat',
          name: 'Sneaky Cat',
          archetype: 'cat',
          x: DOOR_X - 12,
          y: DOOR_Y,
          targetX: tree.x - 10,
          targetY: tree.y + 4,
          facing: 1,
          walkPhase: 0,
          pose: 'walk',
          arrived: true,
          bubble: 'alert',
          stateTimer: 4,
          orbitAngle: 0,
        });
      } else {
        existingCat.targetX = tree.x - 10;
        existingCat.targetY = tree.y + 4;
        existingCat.bubble = 'alert';
      }
      audioEngine.playBell();
      this.addToast(tree.x, tree.y - 36, 'Cat Messed Up the Tree!', '#FB923C');
    }
    this.emitHud();
  }

  private updateCatIfPresent(dt: number): void {
    const cat = this.guests.find((g) => g.id === 'trouble_cat');
    if (!cat) return;
    const dx = cat.targetX - cat.x;
    const dy = cat.targetY - cat.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 3) {
      cat.x += (dx / dist) * 58 * dt;
      cat.y += (dy / dist) * 58 * dt;
      cat.facing = dx >= 0 ? 1 : -1;
    } else {
      cat.stateTimer -= dt;
      if (cat.stateTimer <= 0) {
        cat.stateTimer = 4;
        cat.targetX = 200 + Math.random() * 260;
        cat.targetY = 135 + Math.random() * 120;
      }
    }
    if (!this.treeMessed && cat.bubble === 'alert') {
      cat.bubble = 'heart';
    }
  }

  private updatePlayer(dt: number): void {
    const isOutside = this.player.x < DOOR_X;
    const speed = isOutside ? 80 : 104;

    let dx = 0;
    let dy = 0;
    if (this.heldKeys.has('KeyA') || this.heldKeys.has('ArrowLeft')) dx -= 1;
    if (this.heldKeys.has('KeyD') || this.heldKeys.has('ArrowRight')) dx += 1;
    if (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp')) dy -= 1;
    if (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) dy += 1;

    if (dx !== 0 || dy !== 0) {
      this.player.clickTarget = null;
      this.pendingAction = null;
      const len = Math.hypot(dx, dy);
      this.player.vx = (dx / len) * speed;
      this.player.vy = (dy / len) * speed;
    } else if (this.player.clickTarget) {
      let tx = this.player.clickTarget.x;
      let ty = this.player.clickTarget.y;
      const crossing =
        (this.player.x < DOOR_X - 4 && tx > DOOR_X + 6) ||
        (this.player.x > DOOR_X + 6 && tx < DOOR_X - 4);
      if (crossing && (this.player.y < 134 || this.player.y > 168)) {
        tx = DOOR_X;
        ty = DOOR_Y;
      }

      const vx = tx - this.player.x;
      const vy = ty - this.player.y;
      const dist = Math.hypot(vx, vy);
      if (dist <= 4 && !crossing) {
        this.player.clickTarget = null;
        this.player.vx = 0;
        this.player.vy = 0;
        if (this.pendingAction) {
          this.executePendingOrNearby();
          this.pendingAction = null;
        }
      } else if (dist > 1) {
        this.player.vx = (vx / dist) * speed;
        this.player.vy = (vy / dist) * speed;
      }
    } else {
      this.player.vx = 0;
      this.player.vy = 0;
    }

    if (this.player.vx !== 0) {
      this.player.facing = this.player.vx > 0 ? 1 : -1;
    }

    let nextX = Math.max(14, Math.min(HOUSE_BOUNDS.maxX, this.player.x + this.player.vx * dt));
    const minY = this.player.x < DOOR_X ? 114 : HOUSE_BOUNDS.minY;
    const nextY = Math.max(minY, Math.min(HOUSE_BOUNDS.maxY, this.player.y + this.player.vy * dt));

    const inDoorGap = nextY >= 132 && nextY <= 170;
    const crossingDoor =
      (this.player.x <= DOOR_X && nextX > DOOR_X) ||
      (this.player.x >= DOOR_X && nextX < DOOR_X);

    if (crossingDoor) {
      if (!inDoorGap) {
        nextX = this.player.x;
      } else {
        this.doorOpenTimer = 0.65;
      }
    }

    this.player.x = nextX;
    this.player.y = nextY;

    if (Math.hypot(this.player.vx, this.player.vy) > 4) {
      this.player.walkPhase += dt * 7;
    }
  }

  private updateFinale(dt: number): void {
    // 1. Pull camera smoothly back to panoramic full-house + yard view!
    this.targetCamX = WORLD_W / 2 - 4;
    this.targetCamY = WORLD_H / 2;
    this.targetCamZoom = 0.88;

    // Move player to tree circle
    this.updatePlayer(dt);

    // 2. Spawn guests one-by-one walking in through the door!
    if (this.guestSpawnIndex < this.guests.length) {
      this.guestSpawnTimer -= dt;
      if (this.guestSpawnTimer <= 0) {
        const g = this.guests[this.guestSpawnIndex];
        g.arrived = true;
        g.x = 110;
        g.y = DOOR_Y;
        const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
        const tx = tree ? tree.x : 440;
        const ty = tree ? tree.y : 176;
        g.targetX = Math.max(200, Math.min(510, tx + Math.cos(g.orbitAngle) * 42));
        g.targetY = Math.max(122, Math.min(270, ty + Math.sin(g.orbitAngle) * 30));
        this.doorOpenTimer = 0.8;
        audioEngine.playBell();
        this.addToast(132, 128, `${g.name} Arrived!`, '#FFF8F6');
        this.guestSpawnIndex++;
        this.guestSpawnTimer = 1.05;
        this.emitHud();
      }
    }

    this.updateGuests(dt);

    // 3. Once all guests have entered, open presents & celebrate!
    this.finaleStageTimer += dt;
    if (this.guestSpawnIndex >= this.guests.length && this.finaleStageTimer > 6.8 && !this.giftsOpened) {
      this.giftsOpened = true;
      audioEngine.playDayComplete();
      const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
      const tx = tree ? tree.x : 440;
      const ty = tree ? tree.y : 176;
      this.spawnConfetti(tx, ty - 20, 42);
      this.addToast(tx, ty - 38, 'Presents Opened! Merry Christmas!', '#FEF08A');
      this.emitHud();
    }

    if (this.giftsOpened && this.finaleStageTimer > 11.0) {
      this.state = 'VICTORY';
      this.emitHud();
    }
  }

  private updateGuests(dt: number): void {
    const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
    const tx = tree ? tree.x : 450;
    const ty = tree ? tree.y : 170;

    for (const g of this.guests) {
      if (!g.arrived) continue;
      if (Math.abs(g.x - DOOR_X) < 12) {
        this.doorOpenTimer = Math.max(this.doorOpenTimer, 0.45);
      }

      const dx = g.targetX - g.x;
      const dy = g.targetY - g.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 3) {
        g.x += (dx / dist) * 54 * dt;
        g.y += (dy / dist) * 54 * dt;
        g.walkPhase += dt * 5;
        g.facing = dx >= 0 ? 1 : -1;
        g.pose = 'walk';
      } else {
        g.facing = g.x < tx ? 1 : -1;
        g.stateTimer -= dt;
        if (g.stateTimer <= 0) {
          g.stateTimer = 3.5 + Math.random() * 3;
          const poses: GuestNPC['pose'][] = ['cheer', 'cocoa', 'wave', 'idle'];
          g.pose = poses[Math.floor(Math.random() * poses.length)];
          g.bubble = this.giftsOpened ? 'gift' : Math.random() < 0.5 ? 'heart' : 'tree';
        }
      }
    }
  }

  private executePendingOrNearby(): void {
    if (!this.pendingAction) {
      this.triggerInteract();
      return;
    }
    const act = this.pendingAction;
    if (act.kind === 'fusebox' && this.powerOut) {
      this.powerOut = false;
      this.score += 80;
      audioEngine.playServeJoy();
      this.addToast(FUSEBOX_POS.x + 20, 74, 'Power Restored!', '#4ADE80');
      this.emitHud();
    } else if (act.kind === 'broken_light' && this.brokenLight) {
      this.brokenLight = false;
      this.score += 80;
      audioEngine.playServeJoy();
      this.addToast(430, 62, 'Lights Fixed!', '#FEF08A');
      this.emitHud();
    } else if (act.kind === 'fix_tree' && this.treeMessed) {
      this.treeMessed = false;
      this.score += 80;
      audioEngine.playGiftPlace();
      this.addToast(this.player.x, this.player.y - 28, 'Tree Tidied!', '#FEF08A');
      this.emitHud();
    } else if (act.kind === 'window' && !this.windowsDecorated) {
      this.windowsDecorated = true;
      this.score += 100;
      audioEngine.playServeJoy();
      this.addToast(this.player.x, 56, 'Windows Decorated!', '#FFF8F6');
      this.emitHud();
    } else if (act.kind === 'woodpile' && this.player.carrying.kind === 'none') {
      this.player.carrying = { kind: 'log' };
      audioEngine.playPickup();
      this.addToast(this.player.x, this.player.y - 26, 'Firewood Logs -> Fireplace', '#FDE68A');
      this.emitHud();
    } else {
      this.triggerInteract();
    }
  }

  public triggerInteract(): void {
    if (this.state !== 'PLAYING') return;

    // 1. Fix Power Outage if near Fuse Box
    if (this.powerOut && Math.hypot(this.player.x - FUSEBOX_POS.x, this.player.y - FUSEBOX_POS.y) < 34) {
      this.powerOut = false;
      this.score += 80;
      audioEngine.playServeJoy();
      this.addToast(FUSEBOX_POS.x + 22, 74, 'Power Restored!', '#4ADE80');
      this.emitHud();
      return;
    }

    // 2. Fix Broken String Light if near right back wall
    if (this.brokenLight && this.player.x > 380 && this.player.y < 126) {
      this.brokenLight = false;
      this.score += 80;
      audioEngine.playServeJoy();
      this.addToast(430, 60, 'Lights Fixed!', '#FEF08A');
      this.emitHud();
      return;
    }

    // 3. Fix Messed Up Tree if near tree
    const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
    if (this.treeMessed && tree && Math.hypot(this.player.x - tree.x, this.player.y - tree.y) < 38) {
      this.treeMessed = false;
      this.score += 80;
      audioEngine.playGiftPlace();
      this.addToast(tree.x, tree.y - 34, 'Tree Fixed!', '#FEF08A');
      this.emitHud();
      return;
    }

    // 4. Carrying a Crate -> If indoors, UNBOX all furniture items into Build Dock + floor!
    if (this.player.carrying.kind === 'crate') {
      if (this.player.x <= DOOR_X + 6) {
        this.addToast(this.player.x, this.player.y - 28, 'Carry Crate Inside!', '#FECACA');
        return;
      }
      const crateId = this.player.carrying.crateId;
      const crate =
        this.crates.find((c) => c.id === crateId) ||
        this.crates.find((c) => c.status === 'carried');

      if (crate) {
        crate.status = 'opened';
        crate.unlocks.forEach((u, idx) => {
          this.furniture.push({
            uid: `${crate.id}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
            type: u.type,
            label: u.label,
            x: 240,
            y: 170,
            rotation: 0,
            placed: false, // Appears in Build Dock ready to drag & place anywhere!
          });
        });
        this.score += 120;
        audioEngine.playGiftPlace();
        this.spawnConfetti(this.player.x, this.player.y - 16, 26);
        this.addToast(
          this.player.x,
          this.player.y - 30,
          `Opened! Drag Items From Bottom Tray!`,
          '#FEF08A'
        );
      }
      this.player.carrying = { kind: 'none' };
      this.emitHud();
      return;
    }

    // 5. Carrying Firewood -> Light / Stoke Fireplace!
    if (this.player.carrying.kind === 'log') {
      if (Math.hypot(this.player.x - FIREPLACE_POS.x, this.player.y - 110) < 44) {
        this.player.carrying = { kind: 'none' };
        this.fireplaceLit = true;
        this.warmth = Math.min(100, this.warmth + 40);
        this.score += 60;
        audioEngine.playStokeFire();
        this.addToast(FIREPLACE_POS.x, 78, 'Fireplace Lit!', '#FDE047');
        this.emitHud();
        return;
      }
    }

    // 6. Near Fireplace empty-handed -> Hang Stockings!
    if (!this.stockingsHung && Math.hypot(this.player.x - FIREPLACE_POS.x, this.player.y - 110) < 38) {
      this.stockingsHung = true;
      this.score += 80;
      audioEngine.playServeJoy();
      this.addToast(FIREPLACE_POS.x, 76, 'Stockings Hung!', '#FFF8F6');
      this.emitHud();
      return;
    }

    // 7. Near Windows -> Decorate Windows!
    if (
      !this.windowsDecorated &&
      (Math.hypot(this.player.x - 227, this.player.y - 108) < 32 ||
        Math.hypot(this.player.x - 463, this.player.y - 108) < 32)
    ) {
      this.windowsDecorated = true;
      this.score += 100;
      audioEngine.playServeJoy();
      this.addToast(this.player.x, 60, 'Windows Decorated!', '#FFF8F6');
      this.emitHud();
      return;
    }

    // 8. Near Secret Snowdrift Mound -> Uncover Hidden Crate!
    if (!this.secretCrateFound && Math.hypot(this.player.x - SECRET_MOUND_POS.x, this.player.y - SECRET_MOUND_POS.y) < 30) {
      this.secretCrateFound = true;
      const secret = this.crates.find((c) => c.isSecret);
      if (secret) secret.discovered = true;
      audioEngine.playDayComplete();
      this.addToast(SECRET_MOUND_POS.x + 12, SECRET_MOUND_POS.y - 24, 'Found Hidden Crate!', '#FEF08A');
      this.emitHud();
      return;
    }

    // 9. Pick up Crate in Snow
    if (this.player.carrying.kind === 'none') {
      for (const c of this.crates) {
        if (c.status === 'outside' && (c.discovered ?? true)) {
          if (Math.hypot(this.player.x - c.x, this.player.y - c.y) < 28) {
            c.status = 'carried';
            this.player.carrying = { kind: 'crate', crateId: c.id, label: c.label };
            audioEngine.playPickup();
            this.addToast(this.player.x, this.player.y - 26, 'Bring Inside to Open!', '#FFF8F6');
            this.emitHud();
            return;
          }
        }
      }

      // 10. Pick up Firewood from porch woodpile
      if (Math.hypot(this.player.x - WOODPILE_POS.x, this.player.y - WOODPILE_POS.y) < 36) {
        this.player.carrying = { kind: 'log' };
        audioEngine.playPickup();
        this.addToast(this.player.x, this.player.y - 26, 'Firewood Logs -> Fireplace', '#FDE68A');
        this.emitHud();
      }
    }
  }

  private getChecklist(): DesignChecklist {
    const placed = this.furniture.filter((f) => f.placed);
    const tree = placed.find((f) => f.type === 'tree');
    const gifts = placed.filter((f) => f.type === 'gift_pile');
    const giftsNearTree = Boolean(
      tree && gifts.some((g) => Math.hypot(g.x - tree.x, g.y - tree.y) < 68)
    );
    const hasTable = placed.some((f) => f.type === 'table');
    const hasSeating = placed.some(
      (f) => f.type === 'chair' || f.type === 'sofa' || f.type === 'armchair'
    );

    return {
      furnitureMoved: this.furnitureMovedCount >= 2,
      treePlaced: Boolean(tree),
      stockingsHung: this.stockingsHung,
      lightsChosen: this.lightsChosen,
      windowsDecorated: this.windowsDecorated,
      fireplaceLit: this.fireplaceLit,
      giftsUnderTree: giftsNearTree || gifts.length > 0,
      tableAndChairsPlaced: hasTable && hasSeating,
    };
  }

  private isReadyForParty(): boolean {
    const c = this.getChecklist();
    return (
      c.treePlaced &&
      c.fireplaceLit &&
      c.stockingsHung &&
      c.windowsDecorated &&
      c.giftsUnderTree &&
      c.tableAndChairsPlaced &&
      !this.powerOut &&
      !this.treeMessed &&
      !this.brokenLight
    );
  }

  private getNearbyPrompt(): string | null {
    if (this.draggingItem) {
      return 'Click Inside Cabin to Place · R to Rotate · Esc Cancel';
    }
    if (this.powerOut && Math.hypot(this.player.x - FUSEBOX_POS.x, this.player.y - FUSEBOX_POS.y) < 34) {
      return 'Space / Click · Fix Fuse Box!';
    }
    if (this.brokenLight && this.player.x > 380 && this.player.y < 126) {
      return 'Space / Click · Replace Broken Bulb!';
    }
    const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
    if (this.treeMessed && tree && Math.hypot(this.player.x - tree.x, this.player.y - tree.y) < 38) {
      return 'Space / Click · Fix Messed Tree Ornaments!';
    }

    if (this.player.carrying.kind === 'crate') {
      return this.player.x > DOOR_X + 6
        ? 'Press SPACE · Open Crate!'
        : 'Take Crate Inside the House!';
    }
    if (this.player.carrying.kind === 'log') {
      return Math.hypot(this.player.x - FIREPLACE_POS.x, this.player.y - 110) < 44
        ? 'Space · Light Fireplace with Firewood!'
        : 'Carry Firewood Logs Inside to Fireplace';
    }

    if (!this.stockingsHung && Math.hypot(this.player.x - FIREPLACE_POS.x, this.player.y - 110) < 38) {
      return 'Space · Hang Christmas Stockings!';
    }
    if (
      !this.windowsDecorated &&
      (Math.hypot(this.player.x - 227, this.player.y - 108) < 32 ||
        Math.hypot(this.player.x - 463, this.player.y - 108) < 32)
    ) {
      return 'Space · Decorate Window Curtains & Wreaths!';
    }
    if (!this.secretCrateFound && Math.hypot(this.player.x - SECRET_MOUND_POS.x, this.player.y - SECRET_MOUND_POS.y) < 30) {
      return 'Space · Dig Hidden Crate in Snow!';
    }
    for (const c of this.crates) {
      if (c.status === 'outside' && (c.discovered ?? true)) {
        if (Math.hypot(this.player.x - c.x, this.player.y - c.y) < 28) {
          return `Space · Pick Up ${c.label}`;
        }
      }
    }
    if (Math.hypot(this.player.x - WOODPILE_POS.x, this.player.y - WOODPILE_POS.y) < 36) {
      return 'Space / Click · Grab Firewood Logs';
    }
    return null;
  }

  private spawnConfetti(x: number, y: number, count: number): void {
    const colors = ['#EF4444', '#FFFFFF', '#FACC15', '#22C55E'];
    for (let i = 0; i < count; i++) {
      this.confetti.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 84,
        vy: -(28 + Math.random() * 62),
        life: 0.9 + Math.random() * 0.6,
        color: colors[i % colors.length],
        size: i % 3 === 0 ? 2 : 1,
      });
    }
  }

  private addToast(x: number, y: number, text: string, color: string): void {
    this.toasts.push({
      x,
      y,
      vy: -14,
      text,
      color,
      life: 1.6,
      maxLife: 1.6,
    });
  }

  private draw(): void {
    this.renderer.render(this.ctx, {
      time: this.elapsed,
      camX: this.camX,
      camY: this.camY,
      camZoom: this.camZoom,
      warmth: this.warmth,
      fireplaceLit: this.fireplaceLit,
      stockingsHung: this.stockingsHung,
      windowsDecorated: this.windowsDecorated,
      lightTheme: this.lightTheme,
      powerOut: this.powerOut,
      treeMessed: this.treeMessed,
      brokenLight: this.brokenLight,
      secretCrateFound: this.secretCrateFound,
      giftsOpened: this.giftsOpened,
      doorOpenTimer: this.doorOpenTimer,
      furniture: this.furniture,
      crates: this.crates,
      guests: this.guests,
      player: this.player,
      snowflakes: this.snowflakes,
      embers: this.embers,
      confetti: this.confetti,
      toasts: this.toasts,
      draggingItem: this.draggingItem,
      dragWorldX: this.dragWorldX,
      dragWorldY: this.dragWorldY,
      dragValid: this.dragValid,
      selectedUid: this.selectedUid,
    });
  }

  private emitHud(): void {
    const activeEvent: RandomEventKind = this.powerOut
      ? 'power_out'
      : this.treeMessed
      ? 'cat_tree_mess'
      : this.brokenLight
      ? 'broken_light'
      : 'none';

    const c = this.player.carrying;
    const carryingLabel =
      c.kind === 'crate'
        ? c.label
        : c.kind === 'log'
        ? 'Firewood Logs'
        : 'Empty Hands';

    this.onHudUpdate({
      state: this.state,
      mode: this.mode,
      warmth: Math.round(this.warmth),
      fireplaceLit: this.fireplaceLit,
      stockingsHung: this.stockingsHung,
      windowsDecorated: this.windowsDecorated,
      lightTheme: this.lightTheme,
      powerOut: this.powerOut,
      treeMessed: this.treeMessed,
      brokenLight: this.brokenLight,
      activeEvent,
      secretCrateFound: this.secretCrateFound,
      cratesOutside: this.crates.filter((cr) => cr.status === 'outside').length,
      totalCrates: this.crates.length,
      unpackedDockItems: this.furniture.filter((f) => !f.placed),
      placedCount: this.furniture.filter((f) => f.placed).length,
      selectedUid: this.selectedUid,
      draggingLabel: this.draggingItem ? this.draggingItem.label : null,
      carryingLabel,
      carryingKind: c.kind,
      playerInside: this.player.x > DOOR_X + 6,
      nearbyPrompt: this.state === 'PLAYING' ? this.getNearbyPrompt() : null,
      checklist: this.getChecklist(),
      readyForParty: this.isReadyForParty(),
      guestsArrived: this.guests.filter((g) => g.arrived).length,
      totalGuests: this.guests.length,
      giftsOpened: this.giftsOpened,
      score: this.score,
      muted: audioEngine.isMuted(),
      musicOn: audioEngine.isMusicEnabled(),
    });
  }
}
