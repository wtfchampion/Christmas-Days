import { audioEngine } from './audio';
import {
  DOOR_X,
  DOOR_Y,
  FIREPLACE_POS,
  FUSEBOX_POS,
  getItemFootprint,
  HOUSE_BOUNDS,
  SECRET_MOUND_POS,
  SLEIGH_POS,
  StardewCabinRenderer,
  WOODPILE_POS,
  WORLD_H,
  WORLD_W,
} from './stardewCabinRenderer';
import {
  ConfettiParticle,
  CustomSnowmanState,
  DesignChecklist,
  EmberParticle,
  FamilyAlbumChallenge,
  FloatingToast,
  GameMode,
  GameState,
  GuestNPC,
  HudSnapshot,
  LightColorTheme,
  PlacedFurniture,
  PlaceableType,
  PlayerState,
  PositiveOpportunityKind,
  PostcardFilter,
  RandomEventKind,
  RoadPasserby,
  SnowballParticle,
  Snowflake,
  SnowmanHat,
  SnowmanNose,
  SnowmanPropPickup,
  SnowmanScarf,
  SupplyCrate,
} from './types';

const ALBUM_CHALLENGES: FamilyAlbumChallenge[] = [
  {
    id: 'hearth_memory',
    title: '1988 Fireside Photo',
    subtitle: 'Recreate Grandma Rose’s photo: Light the Fireplace, place Seating & a Table!',
    requiresFireplace: true,
    requiresTree: false,
    requiresSeating: true,
    requiresTreatTable: true,
  },
  {
    id: 'tree_cocoa_memory',
    title: '1994 Tree & Cocoa Photo',
    subtitle: 'Recreate the holiday snapshot: Place a Christmas Tree, Seating & a Treat Table!',
    requiresFireplace: false,
    requiresTree: true,
    requiresSeating: true,
    requiresTreatTable: true,
  },
];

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
      { type: 'wreath_stand', label: 'Garland Arch Stand' },
      { type: 'nutcracker', label: 'Nutcracker Soldier' },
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
      { type: 'hearth_bench', label: 'Velvet Settee' },
      { type: 'bookshelf_xmas', label: 'Festive Bookcase' },
      { type: 'lamp', label: 'Floor Lamp' },
    ],
  },
  {
    id: 'crate_cozy',
    label: 'Music & Lounge Box',
    x: 36,
    y: 138,
    unlocks: [
      { type: 'piano', label: 'Upright Piano' },
      { type: 'record_player', label: 'Vintage Gramophone' },
      { type: 'cocoa_cart', label: 'Hot Cocoa Cart' },
      { type: 'clock', label: 'Grandfather Clock' },
      { type: 'cat_bed', label: 'Cozy Cat Cushion' },
    ],
  },
  {
    id: 'crate_dining',
    label: 'Banquet & Feast Box',
    x: 100,
    y: 224,
    unlocks: [
      { type: 'dinner_roast', label: 'Christmas Roast Table' },
      { type: 'table', label: 'Holiday Table' },
      { type: 'cookie_table', label: 'Cookie Feast Table' },
      { type: 'punch_table', label: 'Punch & Cake Bar' },
      { type: 'chair', label: 'Dining Chair' },
      { type: 'chair', label: 'Dining Chair' },
    ],
  },
  {
    id: 'crate_gifts',
    label: 'Toys & Gifts Box',
    x: 64,
    y: 266,
    unlocks: [
      { type: 'gift_pile', label: 'Holiday Gifts' },
      { type: 'train_set', label: 'Holiday Toy Train' },
      { type: 'snowglobe_stand', label: 'Giant Snowglobe' },
      { type: 'candy_cane', label: 'Candy Cane' },
      { type: 'snowman', label: 'Snowman Plush' },
    ],
  },
  {
    id: 'crate_decor',
    label: 'Bakery & Hearth Box',
    x: 114,
    y: 256,
    unlocks: [
      { type: 'gingerbread', label: 'Gingerbread Table' },
      { type: 'poinsettia', label: 'Poinsettia Pot' },
      { type: 'rug_red', label: 'Crimson Rug' },
      { type: 'chair', label: 'Cozy Chair' },
      { type: 'armchair', label: 'Fireside Chair' },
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
      { type: 'train_set', label: 'Deluxe Toy Train' },
      { type: 'snowglobe_stand', label: 'Winter Snowglobe' },
      { type: 'lamp', label: 'Golden Lamp' },
      { type: 'wreath_stand', label: 'Festive Arch' },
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
  private splashTimer = 1.45;
  private autoPartyTimer = 0;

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

  // Random & Positive Opportunities
  private powerOut = false;
  private powerOutTriggeredOnce = false;
  private fusePuzzleOpen = false;
  private treeMessed = false;
  private brokenLight = false;
  private secretCrateFound = false;
  private playElapsed = 0;
  private nextEventTimer = 32;
  private nextPositiveTimer = 11;
  private positiveOpportunity: PositiveOpportunityKind = 'none';
  private snowTracksActive = false;
  private sleighDiscovered = false;
  private albumChallenge: FamilyAlbumChallenge | null = null;
  private albumCompleted = false;
  private albumModalOpen = false;

  // Custom Snowman
  private customSnowman: CustomSnowmanState = this.createInitialSnowman(false);
  private snowmanProps: SnowmanPropPickup[] = [];
  private snowmanModalOpen = false;

  // Finale, Celebration Piano & Postcard Camera state
  private giftsOpened = false;
  private postGiftsTimer = 0;
  private finaleStageTimer = 0;
  private guestSpawnIndex = 0;
  private guestSpawnTimer = 0;
  private score = 0;
  private doorOpenTimer = 0;
  private pianoModalOpen = false;
  private pianoCompleted = false;
  private sittingOnPiano = false;
  private postcardFilter: PostcardFilter = 'warm_memory';
  private postcardCaption = 'Warm Wishes from Our Cozy Cabin!';
  private cameraFlash = 0;
  private pendingVictoryAfterFlash = false;

  private furniture: PlacedFurniture[] = [];
  private crates: SupplyCrate[] = [];
  private guests: GuestNPC[] = [];
  private roadPassersby: RoadPasserby[] = [];
  private nextPasserbyTimer = 6;
  private player: PlayerState = this.createInitialPlayer();
  private snowflakes: Snowflake[] = this.createSnowflakes();
  private snowballs: SnowballParticle[] = [];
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
    | { kind: 'sleigh_tracks' }
    | { kind: 'snowman' }
    | { kind: 'grandma_album' }
    | { kind: 'piano_sit' }
    | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    onHudUpdate: (hud: HudSnapshot) => void,
    options?: { startAtTitle?: boolean }
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.renderer = new StardewCabinRenderer();
    this.onHudUpdate = onHudUpdate;

    if (options?.startAtTitle) {
      this.state = 'TITLE_MENU';
      this.splashTimer = 0;
    }

    this.setupTitleScene();
    this.attachListeners();
    this.emitHud();
  }

  public warmUp(): void {
    this.renderer.warmUp();
    this.draw();
  }

  private createInitialSnowman(decorated: boolean): CustomSnowmanState {
    return {
      x: decorated ? 24 : 68,
      y: decorated ? 236 : 216,
      rollProgress: decorated ? 100 : 0,
      built: decorated,
      hat: decorated ? 'tilted_tophat' : 'none',
      nose: decorated ? 'candy_cane' : 'carrot',
      scarf: decorated ? 'extra_long' : 'classic',
      unlockedHats: decorated ? ['none', 'tilted_tophat', 'cozy_beanie'] : ['none'],
      unlockedNoses: decorated ? ['carrot', 'candy_cane'] : ['carrot'],
      unlockedScarfs: decorated ? ['none', 'classic', 'extra_long'] : ['none', 'classic'],
    };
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
      playMode?: 'indoor' | 'snow' | 'later' | 'street';
      startX?: number;
      startY?: number;
    }> = [
      { id: 'grandma', name: 'Grandma Rose', archetype: 'grandma', angle: 2.55, playMode: 'indoor', startX: 224, startY: 146 },
      { id: 'uncle', name: 'Uncle Arthur', archetype: 'uncle', angle: -0.45, playMode: 'indoor', startX: 274, startY: 212 },
      { id: 'lily', name: 'Little Lily', archetype: 'lily', angle: 1.95, playMode: 'snow', startX: 36, startY: 218 },
      { id: 'maya', name: 'Maya', archetype: 'maya', angle: 3.35, playMode: 'snow', startX: 84, startY: 244 },
      { id: 'dad', name: 'Dad Thomas', archetype: 'dad', angle: 0.35, playMode: 'later' },
      { id: 'mom', name: 'Mom Clara', archetype: 'mom', angle: 1.15, playMode: 'later' },
      { id: 'aunt_clara', name: 'Aunt Clara', archetype: 'aunt_clara', angle: 2.95, playMode: 'street' },
      { id: 'cousin_leo', name: 'Cousin Leo', archetype: 'cousin_leo', angle: -1.15, playMode: 'street' },
      { id: 'neighbor_sam', name: 'Neighbor Sam', archetype: 'neighbor_sam', angle: -2.05, playMode: 'street' },
      { id: 'nora', name: 'Little Nora', archetype: 'nora', angle: 0.78, playMode: 'street' },
    ];

    return list.map((g, idx) => {
      const arrived = allArrived || g.playMode === 'indoor' || g.playMode === 'snow';
      const ringRadius = idx % 2 === 0 ? 40 : 56;
      const x = allArrived
        ? 420 + Math.cos(g.angle) * ringRadius
        : g.playMode !== 'later' && g.playMode !== 'street' && g.startX !== undefined
        ? g.startX
        : -16;
      const y = allArrived
        ? 172 + Math.sin(g.angle) * (ringRadius * 0.72)
        : g.playMode !== 'later' && g.playMode !== 'street' && g.startY !== undefined
        ? g.startY
        : g.playMode === 'street'
        ? 94
        : 154;
      const isSnow = !allArrived && g.playMode === 'snow';
      const isStreet = !allArrived && g.playMode === 'street';
      return {
        id: g.id,
        name: g.name,
        archetype: g.archetype,
        x,
        y,
        targetX: x,
        targetY: y,
        facing: 1,
        walkPhase: 0,
        pose: allArrived ? (idx % 2 === 0 ? 'cocoa' : 'cheer') : isSnow ? 'snowball' : 'idle',
        arrived,
        bubble: isSnow ? 'snow' : 'none',
        stateTimer: 1.2 + idx * 0.5,
        orbitAngle: g.angle,
        activity: isSnow ? 'snow_play' : isStreet ? 'street_enter' : 'idle',
      };
    });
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
      { uid: 't_rug2', type: 'rug_green', label: 'Green Rug', x: 472, y: 182, rotation: 0, placed: true },
      { uid: 't_tree', type: 'tree', label: 'Christmas Tree', x: 468, y: 158, rotation: 0, placed: true },
      { uid: 't_gifts', type: 'gift_pile', label: 'Holiday Gifts', x: 462, y: 178, rotation: 0, placed: true },
      { uid: 't_sofa', type: 'sofa', label: 'Cozy Sofa', x: 335, y: 220, rotation: 0, placed: true },
      { uid: 't_arm1', type: 'armchair', label: 'Armchair', x: 274, y: 174, rotation: 0, placed: true },
      { uid: 't_arm2', type: 'armchair', label: 'Armchair', x: 394, y: 174, rotation: 1, placed: true },
      { uid: 't_tbl', type: 'table', label: 'Holiday Table', x: 335, y: 176, rotation: 0, placed: true, cookiesLeft: 5, maxCookies: 6 },
      { uid: 't_cookie', type: 'cookie_table', label: 'Cookie Feast Table', x: 266, y: 234, rotation: 0, placed: true, cookiesLeft: 8, maxCookies: 8 },
      { uid: 't_punch', type: 'punch_table', label: 'Punch & Cake Bar', x: 382, y: 236, rotation: 0, placed: true, cookiesLeft: 6, maxCookies: 6 },
      { uid: 't_lamp', type: 'lamp', label: 'Floor Lamp', x: 222, y: 122, rotation: 0, placed: true },
      { uid: 't_piano', type: 'piano', label: 'Upright Piano', x: 204, y: 244, rotation: 0, placed: true },
      { uid: 't_clock', type: 'clock', label: 'Grandfather Clock', x: 382, y: 112, rotation: 0, placed: true },
      { uid: 't_cocoa', type: 'cocoa_cart', label: 'Hot Cocoa Cart', x: 240, y: 122, rotation: 0, placed: true },
      { uid: 't_nut', type: 'nutcracker', label: 'Nutcracker Soldier', x: 422, y: 120, rotation: 0, placed: true },
      { uid: 't_snow', type: 'snowman', label: 'Snowman', x: 422, y: 240, rotation: 0, placed: true },
      { uid: 't_poin', type: 'poinsettia', label: 'Poinsettia Pot', x: 298, y: 114, rotation: 0, placed: true },
      { uid: 't_ging', type: 'gingerbread', label: 'Gingerbread Table', x: 506, y: 214, rotation: 0, placed: true },
      { uid: 't_cane', type: 'candy_cane', label: 'Candy Cane', x: 506, y: 158, rotation: 0, placed: true },
      { uid: 't_train', type: 'train_set', label: 'Holiday Toy Train', x: 416, y: 268, rotation: 0, placed: true },
      { uid: 't_gram', type: 'record_player', label: 'Vintage Gramophone', x: 204, y: 184, rotation: 0, placed: true },
    ];
    this.crates = [];
    this.snowballs = [];
    this.roadPassersby = [
      {
        id: 'title_passer',
        archetype: 'mom',
        x: 56,
        y: 95,
        dirX: 1,
        speed: 16,
        walkPhase: 0,
        carryingLantern: true,
        waved: false,
      },
    ];
    this.nextPasserbyTimer = 14;
    this.pianoModalOpen = false;
    this.pianoCompleted = false;
    this.sittingOnPiano = false;
    this.customSnowman = this.createInitialSnowman(true);
    this.snowmanProps = [];
    this.snowTracksActive = false;
    this.sleighDiscovered = true;
    this.positiveOpportunity = 'none';
    this.albumChallenge = null;
    this.albumCompleted = false;
    this.albumModalOpen = false;
    this.snowmanModalOpen = false;
    this.cameraFlash = 0;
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
      // Skip heavy world rendering while Splash overlay covers screen or while Piano modal is active (zero lag!)
      if (this.state !== 'SPLASH' && !this.pianoModalOpen) {
        this.draw();
      }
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
    audioEngine.startMusic(true);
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
    this.powerOutTriggeredOnce = false;
    this.fusePuzzleOpen = false;
    this.treeMessed = false;
    this.brokenLight = false;
    this.secretCrateFound = false;
    this.playElapsed = 0;
    this.nextEventTimer = mode === 'festive' ? 32 : 44;
    this.nextPositiveTimer = 9;
    this.positiveOpportunity = 'none';
    this.snowTracksActive = false;
    this.sleighDiscovered = false;
    this.albumChallenge = null;
    this.albumCompleted = false;
    this.albumModalOpen = false;

    this.customSnowman = this.createInitialSnowman(false);
    this.snowmanProps = [
      { id: 'prop_hat', label: 'Tilted Top Hat', kind: 'hat', value: 'tilted_tophat', x: 46, y: 128, collected: false },
      { id: 'prop_beanie', label: 'Cozy Beanie', kind: 'hat', value: 'cozy_beanie', x: 108, y: 192, collected: false },
      { id: 'prop_nose', label: 'Candy Cane Nose', kind: 'nose', value: 'candy_cane', x: 108, y: 274, collected: false },
      { id: 'prop_scarf', label: 'Extra-Long Scarf', kind: 'scarf', value: 'extra_long', x: 44, y: 206, collected: false },
    ];
    this.snowmanModalOpen = false;

    this.giftsOpened = false;
    this.postGiftsTimer = 0;
    this.finaleStageTimer = 0;
    this.autoPartyTimer = 0;
    this.guestSpawnIndex = 0;
    this.guestSpawnTimer = 0;
    this.score = 0;
    this.doorOpenTimer = 0;
    this.pianoModalOpen = false;
    this.pianoCompleted = false;
    this.sittingOnPiano = false;
    audioEngine.setMusicDucked(false);
    this.roadPassersby = [];
    this.nextPasserbyTimer = 8;
    this.postcardFilter = 'warm_memory';
    this.postcardCaption = 'Warm Wishes from Our Cozy Cabin!';
    this.cameraFlash = 0;
    this.pendingVictoryAfterFlash = false;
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
    this.snowballs = [];
    this.confetti = [];
    this.toasts = [];
    this.state = 'PLAYING';

    this.camX = WORLD_W / 2;
    this.camY = WORLD_H / 2;
    this.camZoom = 1.0;
    this.targetCamX = WORLD_W / 2;
    this.targetCamY = WORLD_H / 2;
    this.targetCamZoom = 1.0;

    audioEngine.startMusic(true);
    audioEngine.playBell();
    this.addToast(260, 142, 'Bring Crates In & Roll a Snowman Outside!', '#FEF08A');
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
    this.dragValid = this.isPlacementValid(
      item.type,
      this.dragWorldX,
      this.dragWorldY,
      item.rotation
    );
    this.emitHud();
  }

  public rotateSelected(dir: 1 | -1 = 1): void {
    const target =
      this.draggingItem ||
      this.furniture.find((f) => f.uid === this.selectedUid);
    if (!target) return;
    target.rotation = (((target.rotation + dir) % 4 + 4) % 4) as 0 | 1 | 2 | 3;
    if (this.draggingItem && this.draggingItem.uid === target.uid) {
      this.dragValid = this.isPlacementValid(
        this.draggingItem.type,
        this.dragWorldX,
        this.dragWorldY,
        this.draggingItem.rotation
      );
    }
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

  private ensurePianoPlacedForFinale(): void {
    const existingPlaced = this.furniture.find((f) => f.type === 'piano' && f.placed);
    if (existingPlaced) return;

    let piano = this.furniture.find((f) => f.type === 'piano');
    if (!piano) {
      piano = {
        uid: `finale_piano_${Date.now()}`,
        type: 'piano',
        label: 'Upright Piano',
        x: 204,
        y: 244,
        rotation: 0,
        placed: false,
      };
      this.furniture.push(piano);
    }

    const spots: Array<{ x: number; y: number }> = [
      { x: 204, y: 244 },
      { x: 204, y: 126 },
      { x: 486, y: 246 },
      { x: 486, y: 126 },
      { x: 266, y: 264 },
      { x: 416, y: 264 },
    ];
    for (const spot of spots) {
      if (this.isPlacementValid('piano', spot.x, spot.y, 0)) {
        piano.x = spot.x;
        piano.y = spot.y;
        piano.rotation = 0;
        piano.placed = true;
        return;
      }
    }
    piano.x = 204;
    piano.y = 250;
    piano.rotation = 0;
    piano.placed = true;
  }

  public triggerPartyFinale(): void {
    if (this.state !== 'PLAYING') return;
    if (!this.isReadyForParty()) {
      this.addToast(this.player.x, this.player.y - 28, 'Finish Checklist First!', '#FCA5A5');
      return;
    }
    this.ensurePianoPlacedForFinale();
    this.state = 'FINALE';
    this.fusePuzzleOpen = false;
    this.draggingItem = null;
    this.selectedUid = null;
    this.heldKeys.clear();
    this.guestSpawnIndex = 0;
    this.guestSpawnTimer = 0.2;
    this.finaleStageTimer = 0;
    this.giftsOpened = false;
    this.postGiftsTimer = 0;

    // Position player happily near the tree!
    const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
    const tx = tree ? tree.x : 445;
    const ty = tree ? tree.y : 175;
    this.player.clickTarget = { x: Math.max(176, tx - 34), y: Math.min(266, ty + 18) };

    // Bring outdoor snow-playing guests inside to gather around the tree!
    for (const g of this.guests) {
      if (g.arrived && g.id !== 'trouble_cat') {
        const ringR = g.id === 'lily' || g.id === 'maya' ? 48 : 38;
        g.activity = 'finale_tree';
        g.targetX = Math.max(200, Math.min(510, tx + Math.cos(g.orbitAngle) * ringR));
        g.targetY = Math.max(122, Math.min(270, ty + Math.sin(g.orbitAngle) * (ringR * 0.72)));
        g.bubble = 'tree';
      }
    }

    audioEngine.startMusic();
    audioEngine.playBell();
    this.addToast(WORLD_W / 2, 84, 'Family & Street Neighbors Arriving!', '#FEF08A');
    this.emitHud();
  }

  public togglePause(): void {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      this.fusePuzzleOpen = false;
      this.snowmanModalOpen = false;
      this.albumModalOpen = false;
      this.heldKeys.clear();
      this.emitHud();
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      this.emitHud();
    }
  }

  public openFusePuzzle(): void {
    if (this.state !== 'PLAYING' || !this.powerOut) return;
    this.fusePuzzleOpen = true;
    this.heldKeys.clear();
    this.player.clickTarget = null;
    this.pendingAction = null;
    audioEngine.playPickup();
    this.emitHud();
  }

  public closeFusePuzzle(): void {
    if (!this.fusePuzzleOpen) return;
    this.fusePuzzleOpen = false;
    this.emitHud();
  }

  public completeFuseRepair(): void {
    this.fusePuzzleOpen = false;
    if (this.powerOut) {
      this.powerOut = false;
      this.score += 100;
      audioEngine.playServeJoy();
      this.spawnConfetti(FUSEBOX_POS.x + 16, 72, 22);
      this.addToast(FUSEBOX_POS.x + 26, 74, 'Power Restored!', '#4ADE80');
    }
    this.emitHud();
  }

  public openSnowmanModal(): void {
    if (this.state !== 'PLAYING' || !this.customSnowman.built) return;
    this.snowmanModalOpen = true;
    this.heldKeys.clear();
    this.player.clickTarget = null;
    audioEngine.playPickup();
    this.emitHud();
  }

  public closeSnowmanModal(): void {
    this.snowmanModalOpen = false;
    this.emitHud();
  }

  public setSnowmanStyle(part: 'hat' | 'nose' | 'scarf', val: string): void {
    if (part === 'hat') {
      this.customSnowman.hat = val as SnowmanHat;
    } else if (part === 'nose') {
      this.customSnowman.nose = val as SnowmanNose;
    } else {
      this.customSnowman.scarf = val as SnowmanScarf;
    }
    audioEngine.playServeJoy();
    this.spawnConfetti(this.customSnowman.x, this.customSnowman.y - 16, 10);
    this.emitHud();
  }

  public openAlbumModal(): void {
    if (this.state !== 'PLAYING' || !this.albumChallenge) return;
    this.albumModalOpen = true;
    this.heldKeys.clear();
    this.player.clickTarget = null;
    audioEngine.playPickup();
    this.emitHud();
  }

  public closeAlbumModal(): void {
    this.albumModalOpen = false;
    this.emitHud();
  }

  public isAlbumMatched(): boolean {
    const ch = this.albumChallenge;
    if (!ch) return false;
    const placed = this.furniture.filter((f) => f.placed);
    if (ch.requiresFireplace && !this.fireplaceLit) return false;
    if (ch.requiresTree && !placed.some((f) => f.type === 'tree')) return false;
    if (
      ch.requiresSeating &&
      !placed.some((f) => f.type === 'sofa' || f.type === 'armchair' || f.type === 'chair')
    ) {
      return false;
    }
    if (
      ch.requiresTreatTable &&
      !placed.some(
        (f) =>
          f.type === 'table' ||
          f.type === 'cookie_table' ||
          f.type === 'punch_table' ||
          f.type === 'cocoa_cart'
      )
    ) {
      return false;
    }
    return true;
  }

  public completeAlbumChallenge(): void {
    if (!this.albumChallenge || !this.isAlbumMatched()) return;
    this.albumCompleted = true;
    this.albumModalOpen = false;
    this.positiveOpportunity = 'none';
    this.score += 200;
    const grandma = this.guests.find((g) => g.id === 'grandma');
    if (grandma) {
      grandma.pose = 'cheer';
      grandma.bubble = 'heart';
    }
    audioEngine.playDayComplete();
    this.spawnConfetti(335, 150, 32);
    this.addToast(335, 132, 'Memory Photo Recreated! +200', '#FEF08A');
    this.emitHud();
  }

  public dismissAlbumChallenge(): void {
    this.albumModalOpen = false;
    this.albumChallenge = null;
    if (this.positiveOpportunity === 'grandma_album') {
      this.positiveOpportunity = 'none';
    }
    const grandma = this.guests.find((g) => g.id === 'grandma');
    if (grandma && grandma.bubble === 'album') {
      grandma.bubble = 'heart';
    }
    this.emitHud();
  }

  public setPostcardFilter(filter: PostcardFilter): void {
    this.postcardFilter = filter;
    audioEngine.playPickup();
    this.emitHud();
  }

  public setPostcardCaption(caption: string): void {
    this.postcardCaption = caption;
    this.emitHud();
  }

  public nudgePostcardCamera(dx: number, dy: number, dz: number): void {
    if (this.state !== 'POSTCARD') return;
    this.targetCamX = Math.max(240, Math.min(320, this.targetCamX + dx));
    this.targetCamY = Math.max(138, Math.min(178, this.targetCamY + dy));
    this.targetCamZoom = Math.max(0.92, Math.min(1.24, this.targetCamZoom + dz));
  }

  public resetPostcardCamera(): void {
    this.targetCamX = WORLD_W / 2;
    this.targetCamY = WORLD_H / 2;
    this.targetCamZoom = 1.0;
  }

  public snapPostcardPhoto(): string {
    // Everyone beams and waves for the snapshot!
    for (const g of this.guests) {
      if (g.arrived && g.id !== 'trouble_cat') {
        g.pose = Math.random() < 0.5 ? 'cheer' : 'wave';
        g.bubble = 'heart';
      }
    }
    // Render one fresh frame with everybody smiling cleanly before capturing
    this.cameraFlash = 0;
    this.draw();
    const postcardUrl = this.buildPostcardDataUrl();

    this.cameraFlash = 1.0;
    this.pendingVictoryAfterFlash = true;
    audioEngine.playDayComplete();
    this.spawnConfetti(WORLD_W / 2, 120, 36);
    this.emitHud();
    return postcardUrl;
  }

  public retakePostcardPhoto(): void {
    this.pendingVictoryAfterFlash = false;
    this.cameraFlash = 0;
    this.state = 'POSTCARD';
    this.resetPostcardCamera();
    this.emitHud();
  }

  public walkToPiano(): void {
    if (this.state !== 'CELEBRATION') return;
    const piano = this.furniture.find((f) => f.type === 'piano' && f.placed);
    if (!piano) return;
    if (Math.hypot(this.player.x - piano.x, this.player.y - piano.y) < 34) {
      this.sitAtPianoAndOpen();
    } else {
      this.pendingAction = { kind: 'piano_sit' };
      this.player.clickTarget = { x: piano.x, y: Math.min(HOUSE_BOUNDS.maxY, piano.y + 4) };
    }
  }

  public sitAtPianoAndOpen(): void {
    const piano = this.furniture.find((f) => f.type === 'piano' && f.placed);
    if (!piano) return;
    audioEngine.unlock();
    this.player.x = piano.x;
    this.player.y = Math.min(HOUSE_BOUNDS.maxY, piano.y + 4);
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.clickTarget = null;
    this.player.facing = 1;
    this.heldKeys.clear();
    this.sittingOnPiano = true;
    this.pianoModalOpen = true;
    audioEngine.setMusicDucked(true);
    this.draw();
    this.emitHud();
  }

  public closePianoModal(): void {
    this.pianoModalOpen = false;
    this.sittingOnPiano = false;
    audioEngine.setMusicDucked(false);
    this.draw();
    this.emitHud();
  }

  public completePianoConcert(bonusScore: number, zeroMistakes: boolean): void {
    this.pianoModalOpen = false;
    this.sittingOnPiano = false;
    audioEngine.setMusicDucked(false);
    if (!this.pianoCompleted) {
      this.pianoCompleted = true;
      this.score += bonusScore;
    } else {
      this.score += Math.round(bonusScore * 0.4);
    }
    const piano = this.furniture.find((f) => f.type === 'piano' && f.placed);
    const px = piano ? piano.x : this.player.x;
    const py = piano ? piano.y : this.player.y;
    for (const g of this.guests) {
      if (g.arrived && g.id !== 'trouble_cat') {
        g.pose = 'cheer';
        g.bubble = 'music';
      }
    }
    audioEngine.playDayComplete();
    this.spawnConfetti(px, py - 24, 38);
    this.addToast(
      px,
      py - 34,
      zeroMistakes ? `Flawless Piano Carol! +${bonusScore}` : `Wonderful Carol! +${bonusScore}`,
      '#FEF08A'
    );
    // Automatically move straight into final family Postcard photo mode!
    this.enterPostcardMode();
  }

  public enterPostcardMode(): void {
    const hasPiano = this.furniture.some((f) => f.type === 'piano' && f.placed);
    if (hasPiano && !this.pianoCompleted) {
      this.addToast(this.player.x, this.player.y - 28, 'Play the Marked Piano First!', '#FEF08A');
      this.walkToPiano();
      return;
    }
    this.pianoModalOpen = false;
    this.sittingOnPiano = false;
    audioEngine.setMusicDucked(false);
    this.heldKeys.clear();
    this.state = 'POSTCARD';
    this.targetCamZoom = 1.0;
    this.targetCamX = WORLD_W / 2;
    this.targetCamY = WORLD_H / 2;
    this.camZoom = 1.0;
    this.camX = WORLD_W / 2;
    this.camY = WORLD_H / 2;
    audioEngine.playBell();
    this.draw();
    this.emitHud();
  }

  private buildPostcardDataUrl(): string {
    const out = document.createElement('canvas');
    out.width = 1240;
    out.height = 770;
    const octx = out.getContext('2d');
    if (!octx) return this.canvas.toDataURL('image/png');

    // Vintage cream Christmas postcard cardstock background
    octx.fillStyle = '#FFF8F0';
    octx.fillRect(0, 0, out.width, out.height);

    // Classic red & green candy-stripe outer border
    for (let i = 0; i < out.width; i += 44) {
      octx.fillStyle = (i / 44) % 2 === 0 ? '#B91C1C' : '#15803D';
      octx.fillRect(i, 0, 28, 12);
      octx.fillRect(i, out.height - 12, 28, 12);
    }
    for (let j = 0; j < out.height; j += 44) {
      octx.fillStyle = (j / 44) % 2 === 0 ? '#15803D' : '#B91C1C';
      octx.fillRect(0, j, 12, 28);
      octx.fillRect(out.width - 12, j, 12, 28);
    }

    // Inner framed game photograph
    octx.fillStyle = '#450A0A';
    octx.fillRect(36, 36, 1168, 638);
    octx.imageSmoothingEnabled = false;
    octx.drawImage(this.canvas, 40, 40, 1160, 630);

    // Bottom Postcard Keepsake Caption + Holiday Stamp & Postmark
    octx.fillStyle = '#7F1D1D';
    octx.font = 'bold 26px "Georgia", serif';
    octx.fillText(this.postcardCaption || 'Warm Wishes from Our Cozy Cabin!', 46, 720);

    octx.fillStyle = '#991B1B';
    octx.font = 'bold 14px "Silkscreen", monospace';
    octx.fillText(
      `CHRISTMAS DAYS · CHAMP STUDIO (WTFCHAMPION) · SCORE ${this.score}`,
      46,
      746
    );

    // Festive postage stamp on bottom right
    octx.fillStyle = '#DC2626';
    octx.fillRect(1122, 686, 74, 64);
    octx.strokeStyle = '#FFF8F0';
    octx.lineWidth = 3;
    octx.strokeRect(1126, 690, 66, 56);
    octx.fillStyle = '#FEF08A';
    octx.font = 'bold 12px monospace';
    octx.textAlign = 'center';
    octx.fillText('NOEL', 1159, 714);
    octx.fillText('2026', 1159, 732);
    octx.textAlign = 'left';

    return out.toDataURL('image/png');
  }

  public returnToTitle(): void {
    this.heldKeys.clear();
    this.draggingItem = null;
    this.fusePuzzleOpen = false;
    this.snowmanModalOpen = false;
    this.albumModalOpen = false;
    this.pianoModalOpen = false;
    this.sittingOnPiano = false;
    this.pendingVictoryAfterFlash = false;
    this.autoPartyTimer = 0;
    audioEngine.setMusicDucked(false);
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

  public autoRestartMusicAfterLoad(): void {
    audioEngine.cycleMusicRestart(() => this.emitHud());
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

  private isPlacementValid(
    type: PlaceableType,
    wx: number,
    wy: number,
    rotation: 0 | 1 | 2 | 3 = 0
  ): boolean {
    const fp = getItemFootprint(type, rotation);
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
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
    ) {
      return;
    }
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
      audioEngine.startMusic(false);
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

    if (this.state === 'PLAYING' || this.state === 'CELEBRATION') {
      if (this.fusePuzzleOpen) {
        if (code === 'Escape') this.closeFusePuzzle();
        return;
      }
      if (this.snowmanModalOpen) {
        if (code === 'Escape') this.closeSnowmanModal();
        return;
      }
      if (this.albumModalOpen) {
        if (code === 'Escape') this.closeAlbumModal();
        return;
      }
      if (this.pianoModalOpen) {
        if (code === 'Escape') this.closePianoModal();
        return;
      }
      if (code === 'Escape') {
        if (this.draggingItem) {
          this.draggingItem = null;
          this.emitHud();
        } else if (this.state === 'PLAYING') {
          this.togglePause();
        }
        return;
      }
      if (code === 'KeyR' && !e.repeat && this.state === 'PLAYING') {
        this.rotateSelected();
        return;
      }
      if (code === 'KeyE' && !e.repeat) {
        this.triggerSnowmanKey();
        return;
      }
      if (code === 'Space' && !e.repeat) {
        this.triggerInteract();
        return;
      }
      this.heldKeys.add(code);
    }

    if (this.state === 'POSTCARD') {
      if (code === 'ArrowLeft' || code === 'KeyA') this.nudgePostcardCamera(-12, 0, 0);
      if (code === 'ArrowRight' || code === 'KeyD') this.nudgePostcardCamera(12, 0, 0);
      if (code === 'ArrowUp' || code === 'KeyW') this.nudgePostcardCamera(0, -10, 0);
      if (code === 'ArrowDown' || code === 'KeyS') this.nudgePostcardCamera(0, 10, 0);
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
    if (this.state === 'TITLE_MENU') {
      audioEngine.startMusic(false);
      return;
    }
    if (
      (this.state !== 'PLAYING' && this.state !== 'CELEBRATION') ||
      this.fusePuzzleOpen ||
      this.snowmanModalOpen ||
      this.albumModalOpen ||
      this.pianoModalOpen
    ) {
      return;
    }

    const { x: wx, y: wy } = this.clientToWorld(e.clientX, e.clientY);

    // In CELEBRATION mode (after all guests gather): clicking the Piano walks over, sits on the bench, and opens the WASD piano!
    if (this.state === 'CELEBRATION') {
      const piano = this.furniture.find((f) => f.type === 'piano' && f.placed);
      if (piano && Math.hypot(wx - piano.x, wy - (piano.y - 10)) < 28) {
        if (Math.hypot(this.player.x - piano.x, this.player.y - piano.y) < 34) {
          this.sitAtPianoAndOpen();
        } else {
          this.pendingAction = { kind: 'piano_sit' };
          this.player.clickTarget = { x: piano.x, y: Math.min(HOUSE_BOUNDS.maxY, piano.y + 4) };
        }
        return;
      }
      this.pendingAction = null;
      let cx = Math.max(14, Math.min(HOUSE_BOUNDS.maxX, wx));
      if (Math.abs(cx - DOOR_X) <= 3 && (wy < 134 || wy > 168)) {
        cx = wx < DOOR_X ? DOOR_X - 6 : DOOR_X + 6;
      }
      const minY = cx < DOOR_X ? 114 : HOUSE_BOUNDS.minY;
      this.player.clickTarget = {
        x: cx,
        y: Math.max(minY, Math.min(HOUSE_BOUNDS.maxY, wy)),
      };
      this.emitHud();
      return;
    }

    // If user already picked an item from the Build Dock, clicking inside house places it!
    if (this.draggingItem) {
      if (this.isPlacementValid(this.draggingItem.type, wx, wy, this.draggingItem.rotation)) {
        this.commitFurnitureDrop(this.draggingItem, wx, wy);
      }
      return;
    }

    // 0. Priority Check: Fuse Box when Power is Out (clickable even if something is near it!)
    if (this.powerOut && Math.hypot(wx - FUSEBOX_POS.x, wy - 56) < 26) {
      if (Math.hypot(this.player.x - FUSEBOX_POS.x, this.player.y - FUSEBOX_POS.y) < 44) {
        this.openFusePuzzle();
      } else {
        this.pendingAction = { kind: 'fusebox' };
        this.player.clickTarget = { x: FUSEBOX_POS.x + 12, y: 112 };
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

    // 2. Check Grandma Rose if she has an Old Photo Album opportunity!
    const grandma = this.guests.find((g) => g.id === 'grandma');
    if (
      grandma &&
      this.albumChallenge &&
      !this.albumCompleted &&
      Math.hypot(wx - grandma.x, wy - (grandma.y - 10)) < 22
    ) {
      this.openAlbumModal();
      return;
    }

    // 3. Check Broken String Light on right back wall
    if (this.brokenLight && wx >= 390 && wx <= 532 && wy >= 6 && wy <= 98) {
      this.pendingAction = { kind: 'broken_light' };
      this.player.clickTarget = { x: 458, y: 112 };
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

    // 6. Check Custom Snowman / Rolling Snowball outside
    if (Math.hypot(wx - this.customSnowman.x, wy - (this.customSnowman.y - 8)) < 22) {
      this.pendingAction = { kind: 'snowman' };
      this.player.clickTarget = { x: this.customSnowman.x + 12, y: this.customSnowman.y + 4 };
      return;
    }

    // 6b. Check Snow Footprints & Old Family Sleigh
    if (this.snowTracksActive && !this.sleighDiscovered && Math.hypot(wx - SLEIGH_POS.x, wy - SLEIGH_POS.y) < 28) {
      this.pendingAction = { kind: 'sleigh_tracks' };
      this.player.clickTarget = { x: SLEIGH_POS.x + 14, y: SLEIGH_POS.y };
      return;
    }

    // 6c. Check Firewood Woodpile outside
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

    // Otherwise walk to clicked position (clamped cleanly for outdoor yard vs indoor cabin)
    let clampedX = Math.max(14, Math.min(HOUSE_BOUNDS.maxX, wx));
    if (Math.abs(clampedX - DOOR_X) <= 3 && (wy < 134 || wy > 168)) {
      clampedX = wx < DOOR_X ? DOOR_X - 6 : DOOR_X + 6;
    }
    const minY = clampedX < DOOR_X ? 114 : HOUSE_BOUNDS.minY;
    this.player.clickTarget = {
      x: clampedX,
      y: Math.max(minY, Math.min(HOUSE_BOUNDS.maxY, wy)),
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
      this.dragWorldY,
      this.draggingItem.rotation
    );
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.draggingItem) return;
    const { x: wx, y: wy } = this.clientToWorld(e.clientX, e.clientY);
    const snapX = Math.round(wx / 4) * 4;
    const snapY = Math.round(wy / 4) * 4;

    if (this.isPlacementValid(this.draggingItem.type, snapX, snapY, this.draggingItem.rotation)) {
      this.commitFurnitureDrop(this.draggingItem, snapX, snapY);
    } else if (this.draggingItem.placed) {
      // Snap back cleanly if dropped out-of-bounds
      this.draggingItem = null;
      this.emitHud();
    }
  };

  private handleWheel = (e: WheelEvent): void => {
    if (
      this.state !== 'PLAYING' ||
      this.fusePuzzleOpen ||
      this.snowmanModalOpen ||
      this.albumModalOpen
    ) {
      return;
    }
    if (this.draggingItem || this.selectedUid) {
      e.preventDefault();
      this.rotateSelected(e.deltaY >= 0 ? 1 : -1);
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

    // Immediately invite an indoor NPC (or kid for toys!) to react & interact with the placed item!
    this.inviteGuestToNewItem(item);
    this.emitHud();
  }

  private inviteGuestToNewItem(item: PlacedFurniture): void {
    if (item.type === 'rug_red' || item.type === 'rug_green') return;
    if (item.type === 'cat_bed') {
      const cat = this.guests.find((g) => g.id === 'trouble_cat');
      if (cat) {
        cat.targetX = item.x;
        cat.targetY = item.y + 1;
        cat.bubble = 'heart';
      }
      return;
    }
    const indoorGuests = this.guests.filter(
      (g) =>
        g.arrived &&
        g.id !== 'trouble_cat' &&
        (g.id === 'grandma' || g.id === 'uncle' || g.x > DOOR_X)
    );
    const toyGuest =
      (item.type === 'nutcracker' ||
        item.type === 'snowman' ||
        item.type === 'gift_pile' ||
        item.type === 'train_set' ||
        item.type === 'snowglobe_stand')
        ? this.guests.find((g) => g.id === 'lily' && g.arrived) || indoorGuests[0]
        : undefined;

    const chosen = toyGuest || indoorGuests[Math.floor(Math.random() * indoorGuests.length)];
    if (!chosen) return;
    this.assignGuestToItem(chosen, item);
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
      const fp = getItemFootprint(item.type, item.rotation);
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
    this.canvas.addEventListener('wheel', this.handleWheel, { passive: false });
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
  }

  private detachListeners(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleWindowBlur);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('wheel', this.handleWheel);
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

    // Snowballs thrown outside
    for (let i = this.snowballs.length - 1; i >= 0; i--) {
      const sb = this.snowballs[i];
      sb.x += sb.vx * dt;
      sb.y += sb.vy * dt;
      sb.vz -= 98 * dt;
      sb.z += sb.vz * dt;
      sb.life -= dt;
      if (sb.z <= 0 || sb.life <= 0) {
        this.spawnSnowSplash(sb.x, sb.y);
        this.snowballs.splice(i, 1);
      }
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

    // Camera shutter flash decay
    if (this.cameraFlash > 0) {
      this.cameraFlash = Math.max(0, this.cameraFlash - dt * 2.2);
      if (this.cameraFlash === 0 && this.pendingVictoryAfterFlash) {
        this.pendingVictoryAfterFlash = false;
        this.state = 'VICTORY';
        this.emitHud();
      }
    }

    if (this.state === 'SPLASH') {
      this.splashTimer -= dt;
      if (this.splashTimer <= 0) {
        this.state = 'TITLE_MENU';
        audioEngine.startMusic(true);
        this.emitHud();
      }
      return;
    }

    if (this.state === 'TITLE_MENU') {
      this.updateGuests(dt);
      this.updateRoadPassersby(dt);
      return;
    }

    if (this.state === 'FINALE') {
      this.updateFinale(dt);
      this.updateRoadPassersby(dt);
      return;
    }

    if (this.state === 'CELEBRATION') {
      if (this.pianoModalOpen) return;
      this.updatePlayer(dt);
      this.updateGuests(dt);
      this.updateRoadPassersby(dt);
      this.updateCatIfPresent(dt);
      this.hudSyncTimer += dt;
      if (this.hudSyncTimer >= 0.12) {
        this.hudSyncTimer = 0;
        this.emitHud();
      }
      return;
    }

    if (this.state === 'POSTCARD') {
      this.updateGuests(dt);
      this.updateRoadPassersby(dt);
      return;
    }

    if (this.state !== 'PLAYING') return;

    this.playElapsed += dt;
    this.updatePlayer(dt);
    this.updateCustomSnowmanAndProps(dt);
    this.updateGuests(dt);
    this.updateRoadPassersby(dt);
    this.updatePositiveOpportunities(dt);
    this.updateRandomEvents(dt);
    this.updateCatIfPresent(dt);

    if (this.fireplaceLit) {
      this.warmth = Math.max(45, this.warmth - 0.45 * dt);
    }

    // Automatically welcome remaining guests & celebrate as soon as prep tasks are finished!
    // Also guarantee power outage happens at least once before party starts if player finished super quickly.
    if (
      !this.fusePuzzleOpen &&
      !this.snowmanModalOpen &&
      !this.albumModalOpen &&
      !this.pianoModalOpen &&
      this.isReadyForParty()
    ) {
      if (!this.powerOutTriggeredOnce) {
        this.triggerPowerOutage();
        this.autoPartyTimer = 0;
        return;
      }
      this.autoPartyTimer += dt;
      if (this.autoPartyTimer >= 1.0) {
        this.autoPartyTimer = 0;
        this.triggerPartyFinale();
        return;
      }
    } else {
      this.autoPartyTimer = 0;
    }

    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.12) {
      this.hudSyncTimer = 0;
      this.emitHud();
    }
  }

  private updateRoadPassersby(dt: number): void {
    // During finale street arrivals, stop spawning extra passersby so incoming guests take focus cleanly
    const allowSpawn = this.state !== 'FINALE' && this.state !== 'CELEBRATION';
    if (this.roadPassersby.length === 0) {
      if (!allowSpawn) return;
      this.nextPasserbyTimer -= dt;
      if (this.nextPasserbyTimer <= 0) {
        const archetypes: RoadPasserby['archetype'][] = [
          'dad',
          'mom',
          'uncle',
          'grandma',
          'maya',
          'aunt_clara',
          'cousin_leo',
          'neighbor_sam',
          'nora',
        ];
        const pick = archetypes[Math.floor(Math.random() * archetypes.length)];
        const dirX: -1 | 1 = Math.random() < 0.5 ? 1 : -1;
        this.roadPassersby.push({
          id: `passer_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          archetype: pick,
          x: dirX === 1 ? -12 : 154,
          y: 94 + Math.random() * 2,
          dirX,
          speed: 18 + Math.random() * 6,
          walkPhase: 0,
          carryingLantern: Math.random() < 0.55,
          waved: false,
        });
        this.nextPasserbyTimer = 15 + Math.random() * 9;
      }
      return;
    }

    for (let i = this.roadPassersby.length - 1; i >= 0; i--) {
      const rp = this.roadPassersby[i];
      rp.x += rp.dirX * rp.speed * dt;
      rp.walkPhase += dt * 4.2;
      rp.waved = rp.x > 102 && rp.x < 134;
      if ((rp.dirX === 1 && rp.x > 158) || (rp.dirX === -1 && rp.x < -16)) {
        this.roadPassersby.splice(i, 1);
      }
    }
  }

  private updateCustomSnowmanAndProps(dt: number): void {
    // 1. Auto-collect sparkling snowman props when walking over them in the yard
    for (const p of this.snowmanProps) {
      if (!p.collected && Math.hypot(this.player.x - p.x, this.player.y - p.y) < 16) {
        this.collectSnowmanProp(p);
      }
    }

    // 2. Roll the snowball across the snow when the player pushes it!
    const cm = this.customSnowman;
    if (!cm.built) {
      const dist = Math.hypot(this.player.x - cm.x, this.player.y - cm.y);
      const moving = Math.hypot(this.player.vx, this.player.vy) > 4;
      if (dist < 17 && moving) {
        const len = Math.max(1, Math.hypot(this.player.vx, this.player.vy));
        const pushX = this.player.vx / len;
        const pushY = this.player.vy / len;
        cm.x = Math.max(22, Math.min(110, cm.x + pushX * 52 * dt));
        cm.y = Math.max(174, Math.min(270, cm.y + pushY * 52 * dt));
        this.advanceSnowballRoll(dt * 34);
      }
    }
  }

  private collectSnowmanProp(p: SnowmanPropPickup): void {
    if (p.collected) return;
    p.collected = true;
    const cm = this.customSnowman;
    if (p.kind === 'hat') {
      const val = p.value as SnowmanHat;
      if (!cm.unlockedHats.includes(val)) cm.unlockedHats.push(val);
      if (cm.built) cm.hat = val;
    } else if (p.kind === 'nose') {
      const val = p.value as SnowmanNose;
      if (!cm.unlockedNoses.includes(val)) cm.unlockedNoses.push(val);
      if (cm.built) cm.nose = val;
    } else {
      const val = p.value as SnowmanScarf;
      if (!cm.unlockedScarfs.includes(val)) cm.unlockedScarfs.push(val);
      if (cm.built) cm.scarf = val;
    }
    this.score += 50;
    audioEngine.playBell();
    this.spawnConfetti(p.x, p.y - 6, 10);
    this.addToast(p.x, p.y - 16, `Found ${p.label}!`, '#FEF08A');
    this.emitHud();
  }

  private advanceSnowballRoll(amount: number): void {
    const cm = this.customSnowman;
    if (cm.built) return;
    cm.rollProgress = Math.min(100, cm.rollProgress + amount);
    if (Math.random() < 0.25) {
      this.spawnSnowSplash(cm.x, cm.y);
    }
    if (cm.rollProgress >= 100) {
      cm.built = true;
      this.score += 120;
      audioEngine.playServeJoy();
      this.spawnConfetti(cm.x, cm.y - 16, 20);
      this.addToast(cm.x, cm.y - 24, 'Snowman Built! Click to Style!', '#BAE6FD');
      this.emitHud();
    }
  }

  private updatePositiveOpportunities(dt: number): void {
    if (this.positiveOpportunity !== 'none') return;
    this.nextPositiveTimer -= dt;
    if (this.nextPositiveTimer > 0) return;

    this.nextPositiveTimer = 26;

    if (!this.sleighDiscovered && !this.snowTracksActive) {
      this.snowTracksActive = true;
      this.positiveOpportunity = 'snow_tracks_sleigh';
      audioEngine.playBell();
      this.addToast(78, 178, 'Fresh Footprints in the Snow!', '#BAE6FD');
      this.emitHud();
      return;
    }

    if (!this.albumCompleted && !this.albumChallenge) {
      const idx = Math.floor(Math.random() * ALBUM_CHALLENGES.length);
      this.albumChallenge = ALBUM_CHALLENGES[idx];
      this.positiveOpportunity = 'grandma_album';
      const grandma = this.guests.find((g) => g.id === 'grandma');
      if (grandma) {
        grandma.bubble = 'album';
      }
      audioEngine.playBell();
      this.addToast(
        grandma ? grandma.x : 240,
        (grandma ? grandma.y : 146) - 26,
        'Grandma Found an Old Photo Album!',
        '#FEF08A'
      );
      this.emitHud();
    }
  }

  private triggerPowerOutage(): void {
    if (this.powerOut) return;
    this.powerOut = true;
    this.powerOutTriggeredOnce = true;
    this.nextEventTimer = this.mode === 'festive' ? 28 : 42;
    audioEngine.playGameOver();
    this.addToast(FUSEBOX_POS.x + 28, 74, 'Power Out! Check Fuse Box!', '#EF4444');
    this.emitHud();
  }

  private updateRandomEvents(dt: number): void {
    // Only trigger fun random events while playing and no event currently active
    if (this.powerOut || this.treeMessed || this.brokenLight) return;

    this.nextEventTimer -= dt;
    if (this.nextEventTimer > 0) return;

    const fuseMinDelay = this.mode === 'festive' ? 52 : 66;
    const canTriggerFuseNow = this.playElapsed >= fuseMinDelay;
    this.nextEventTimer = this.mode === 'festive' ? 28 : 42;

    const hasTree = this.furniture.some((f) => f.type === 'tree' && f.placed);
    const pool: RandomEventKind[] = canTriggerFuseNow
      ? ['power_out', 'broken_light']
      : ['broken_light'];
    if (hasTree) pool.push('cat_tree_mess');

    // Guarantee Power Outage triggers once, but wait until later in the prep phase (not right at start!)
    const pick: RandomEventKind =
      canTriggerFuseNow && !this.powerOutTriggeredOnce
        ? 'power_out'
        : pool[Math.floor(Math.random() * pool.length)];

    if (pick === 'power_out') {
      this.triggerPowerOutage();
      return;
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
    if (this.fusePuzzleOpen || this.pianoModalOpen || this.sittingOnPiano) {
      this.player.vx = 0;
      this.player.vy = 0;
      return;
    }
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
      const px = this.player.x;
      const py = this.player.y;
      let tx = this.player.clickTarget.x;
      let ty = this.player.clickTarget.y;
      let routingViaDoor = false;

      const onOppositeSides =
        (px < DOOR_X && tx >= DOOR_X) || (px > DOOR_X && tx <= DOOR_X);

      if (onOppositeSides) {
        const dxLine = tx - px;
        const tHit = Math.abs(dxLine) > 0.001 ? (DOOR_X - px) / dxLine : 0.5;
        const crossY = py + tHit * (ty - py);
        const lineSafeThroughDoor =
          tHit >= 0 && tHit <= 1 && crossY >= 136 && crossY <= 164;

        if (!lineSafeThroughDoor) {
          routingViaDoor = true;
          const inDoorBand = py >= 138 && py <= 162;
          if (!inDoorBand) {
            // Stage 1: Walk to the doorway entry threshold on our current side without touching the wall
            tx = px < DOOR_X ? DOOR_X - 10 : DOOR_X + 10;
            ty = DOOR_Y;
          } else {
            // Stage 2: Step horizontally through the doorway onto the target side threshold
            tx = tx < DOOR_X ? DOOR_X - 10 : DOOR_X + 10;
            ty = DOOR_Y;
          }
        }
      }

      const vx = tx - px;
      const vy = ty - py;
      const dist = Math.hypot(vx, vy);
      if (dist <= 4 && !routingViaDoor) {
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

    // 2. Spawn remaining family & street-lane neighbors walking right into the warm cabin!
    const nextUnarrived = this.guests.find((g) => !g.arrived && g.id !== 'trouble_cat');
    if (nextUnarrived) {
      this.guestSpawnTimer -= dt;
      if (this.guestSpawnTimer <= 0) {
        const fromStreet = nextUnarrived.activity === 'street_enter';
        nextUnarrived.arrived = true;
        if (fromStreet) {
          nextUnarrived.x = -8;
          nextUnarrived.y = 94;
          nextUnarrived.activity = 'street_enter';
        } else {
          nextUnarrived.x = 84;
          nextUnarrived.y = DOOR_Y;
          nextUnarrived.activity = 'finale_tree';
        }
        const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
        const tx = tree ? tree.x : 440;
        const ty = tree ? tree.y : 176;
        const ringR = fromStreet ? 54 : 38;
        nextUnarrived.targetX = Math.max(200, Math.min(510, tx + Math.cos(nextUnarrived.orbitAngle) * ringR));
        nextUnarrived.targetY = Math.max(122, Math.min(270, ty + Math.sin(nextUnarrived.orbitAngle) * (ringR * 0.72)));
        nextUnarrived.bubble = 'heart';
        this.doorOpenTimer = 0.8;
        audioEngine.playBell();
        this.addToast(
          fromStreet ? 88 : 132,
          fromStreet ? 84 : 128,
          `${nextUnarrived.name} Arrived!`,
          '#FFF8F6'
        );
        this.guestSpawnIndex++;
        this.guestSpawnTimer = 0.85;
        this.emitHud();
      }
    }

    this.updateGuests(dt);

    // 3. Once ALL guests & street neighbors have arrived and gathered around the tree, open presents!
    this.finaleStageTimer += dt;
    const allHumansInside = this.guests
      .filter((g) => g.id !== 'trouble_cat')
      .every(
        (g) =>
          g.arrived &&
          g.x > DOOR_X + 20 &&
          (Math.hypot(g.x - g.targetX, g.y - g.targetY) < 34 || this.finaleStageTimer > 12.5)
      );
    if (allHumansInside && this.finaleStageTimer > 4.2 && !this.giftsOpened) {
      this.giftsOpened = true;
      this.postGiftsTimer = 0;
      audioEngine.playDayComplete();
      const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
      const tx = tree ? tree.x : 440;
      const ty = tree ? tree.y : 176;
      this.spawnConfetti(tx, ty - 20, 46);
      this.addToast(tx, ty - 38, 'All Family Here & Presents Opened!', '#FEF08A');
      this.emitHud();
    }

    if (this.giftsOpened) {
      this.postGiftsTimer += dt;
      if (this.postGiftsTimer >= 2.2) {
        this.state = 'CELEBRATION';
        this.targetCamZoom = 0.94;
        this.targetCamX = WORLD_W / 2 - 4;
        this.targetCamY = WORLD_H / 2;
        const hasPiano = this.furniture.some((f) => f.type === 'piano' && f.placed);
        audioEngine.playBell();
        this.addToast(
          WORLD_W / 2,
          74,
          hasPiano
            ? 'Everyone Arrived! Go to the Marked Piano & Play!'
            : 'Everyone Arrived! Snap Your Christmas Postcard!',
          '#FEF08A'
        );
        this.emitHud();
      }
    }
  }

  private isTreatTable(type: PlaceableType): boolean {
    return (
      type === 'cookie_table' ||
      type === 'table' ||
      type === 'dinner_roast' ||
      type === 'punch_table' ||
      type === 'gingerbread' ||
      type === 'cocoa_cart'
    );
  }

  private throwSnowball(from: GuestNPC, targetX: number, targetY: number): void {
    const dx = targetX - from.x;
    const dy = targetY - from.y;
    const dist = Math.max(16, Math.hypot(dx, dy));
    const flightTime = Math.min(0.85, Math.max(0.38, dist / 95));
    this.snowballs.push({
      x: from.x + (dx >= 0 ? 5 : -5),
      y: from.y - 10,
      vx: dx / flightTime,
      vy: (dy + 10) / flightTime,
      z: 10,
      vz: 0.5 * 98 * flightTime - 10 / flightTime,
      life: flightTime + 0.08,
    });
  }

  private isToyItem(type: PlaceableType): boolean {
    return (
      type === 'nutcracker' ||
      type === 'snowman' ||
      type === 'gift_pile' ||
      type === 'candy_cane' ||
      type === 'train_set' ||
      type === 'snowglobe_stand'
    );
  }

  private assignGuestToItem(g: GuestNPC, item: PlacedFurniture): void {
    g.targetUid = item.uid;
    if (this.isTreatTable(item.type)) {
      const cookMode = item.type === 'cocoa_cart' || item.type === 'gingerbread' || Math.random() < 0.35;
      const side = Math.random() < 0.5 ? -16 : 16;
      g.activity = cookMode ? 'cook_treat' : 'eat_cookie';
      g.targetX = Math.max(HOUSE_BOUNDS.minX + 8, Math.min(HOUSE_BOUNDS.maxX - 8, item.x + side));
      g.targetY = Math.max(HOUSE_BOUNDS.minY + 12, Math.min(HOUSE_BOUNDS.maxY - 6, item.y + 8));
      g.stateTimer = 3.2;
      return;
    }
    if (
      item.type === 'sofa' ||
      item.type === 'armchair' ||
      item.type === 'chair' ||
      item.type === 'hearth_bench'
    ) {
      g.activity = 'sit_furniture';
      g.targetX = item.x;
      g.targetY = Math.min(HOUSE_BOUNDS.maxY - 4, item.y + 2);
      g.stateTimer = 3.6;
      return;
    }
    if (this.isToyItem(item.type)) {
      g.activity = 'play_toy';
      g.targetX = Math.max(HOUSE_BOUNDS.minX + 8, Math.min(HOUSE_BOUNDS.maxX - 8, item.x + (Math.random() < 0.5 ? -14 : 14)));
      g.targetY = Math.min(HOUSE_BOUNDS.maxY - 4, item.y + 6);
      g.stateTimer = 3.4;
      return;
    }
    if (item.type === 'piano' || item.type === 'record_player') {
      g.activity = 'play_piano';
      g.targetX = item.x;
      g.targetY = Math.min(HOUSE_BOUNDS.maxY - 4, item.y + 10);
      g.stateTimer = 3.4;
      return;
    }
    g.activity = 'tree_chat';
    g.targetX = Math.max(HOUSE_BOUNDS.minX + 10, Math.min(HOUSE_BOUNDS.maxX - 10, item.x + (Math.random() < 0.5 ? -18 : 18)));
    g.targetY = Math.min(HOUSE_BOUNDS.maxY - 4, item.y + 12);
    g.stateTimer = 3.2;
  }

  private isSeatOccupied(uid: string, byGuestId: string): boolean {
    return this.guests.some(
      (other) =>
        other.arrived &&
        other.id !== byGuestId &&
        other.targetUid === uid &&
        (other.activity === 'sit_furniture' || other.activity === 'waiting')
    );
  }

  private pickNextGuestGoal(g: GuestNPC, tx: number, ty: number): void {
    const placed = this.furniture.filter((f) => f.placed);
    const treatItems = placed.filter((f) => this.isTreatTable(f.type));
    const toyItems = placed.filter((f) => this.isToyItem(f.type));
    const showcaseItems = placed.filter(
      (f) =>
        f.type === 'bookshelf_xmas' ||
        f.type === 'clock' ||
        f.type === 'wreath_stand' ||
        f.type === 'poinsettia'
    );

    // Priority 1: React dynamically to active cabin emergencies!
    if (this.state === 'PLAYING' && this.treeMessed) {
      const tree = placed.find((f) => f.type === 'tree');
      if (tree && g.id !== 'lily' && g.id !== 'maya') {
        g.activity = 'tree_chat';
        g.targetUid = undefined;
        g.targetX = Math.max(HOUSE_BOUNDS.minX + 10, Math.min(HOUSE_BOUNDS.maxX - 10, tree.x + (g.id === 'grandma' ? -22 : 22)));
        g.targetY = Math.min(HOUSE_BOUNDS.maxY - 6, tree.y + 12);
        g.bubble = 'alert';
        g.stateTimer = 2.4;
        return;
      }
    }

    const fireplaceSlotMap: Record<string, { dx: number; y: number }> = {
      grandma: { dx: -26, y: 122 },
      uncle: { dx: 26, y: 122 },
      dad: { dx: -14, y: 134 },
      mom: { dx: 14, y: 134 },
      lily: { dx: -36, y: 132 },
      maya: { dx: 36, y: 132 },
      aunt_clara: { dx: -44, y: 124 },
      cousin_leo: { dx: 44, y: 124 },
      neighbor_sam: { dx: -18, y: 146 },
      nora: { dx: 18, y: 146 },
    };
    const fpSlot = fireplaceSlotMap[g.id] ?? { dx: 0, y: 128 };

    if (this.state === 'PLAYING' && this.powerOut && g.x > DOOR_X) {
      g.activity = 'warm_fire';
      g.targetUid = undefined;
      g.targetX = FIREPLACE_POS.x + fpSlot.dx;
      g.targetY = fpSlot.y;
      g.bubble = 'alert';
      g.stateTimer = 2.6;
      return;
    }

    // In PLAYING mode, Lily & Maya enjoy the snowy yard (playing snowballs, admiring custom snowman & sleigh!)
    const isSnowPlayer =
      this.state === 'PLAYING' &&
      (g.id === 'lily' || g.id === 'maya') &&
      !this.isReadyForParty();

    if (isSnowPlayer) {
      g.activity = 'snow_play';
      const mate = this.guests.find(
        (other) => other.id !== g.id && other.arrived && other.x < DOOR_X
      );
      if (this.sleighDiscovered && Math.random() < 0.25) {
        g.targetX = SLEIGH_POS.x + 18;
        g.targetY = SLEIGH_POS.y - 4;
        g.bubble = 'heart';
        g.stateTimer = 2.4;
        return;
      }
      if (Math.random() < 0.56) {
        if (this.customSnowman.built || Math.random() < 0.34) {
          g.targetX = Math.min(104, this.customSnowman.x + (g.id === 'lily' ? -14 : 14));
          g.targetY = Math.min(268, this.customSnowman.y + 6);
          g.bubble = this.customSnowman.built ? 'heart' : 'snow';
        } else {
          g.targetX = 24 + Math.random() * 76;
          g.targetY = 188 + Math.random() * 78;
          g.bubble = 'snow';
        }
        g.stateTimer = 1.8 + Math.random() * 1.4;
      } else {
        const aimX = mate ? mate.x : this.customSnowman.x;
        const aimY = mate ? mate.y : this.customSnowman.y;
        g.facing = aimX >= g.x ? 1 : -1;
        g.pose = 'snowball';
        g.bubble = 'snow';
        this.throwSnowball(g, aimX, aimY);
        g.stateTimer = 2.2 + Math.random() * 1.4;
      }
      return;
    }

    // Smart context-aware indoor activities: dining, toys, reading/decor, free seats, music, hearth fire
    const roll = Math.random();
    if (treatItems.length > 0 && roll < 0.36) {
      const table = treatItems[Math.floor(Math.random() * treatItems.length)];
      this.assignGuestToItem(g, table);
      return;
    }

    if (toyItems.length > 0 && roll < 0.52) {
      const toy = toyItems[Math.floor(Math.random() * toyItems.length)];
      this.assignGuestToItem(g, toy);
      return;
    }

    if (showcaseItems.length > 0 && roll < 0.64) {
      const dec = showcaseItems[Math.floor(Math.random() * showcaseItems.length)];
      this.assignGuestToItem(g, dec);
      return;
    }

    const freeSeats = placed.filter(
      (f) =>
        (f.type === 'sofa' ||
          f.type === 'armchair' ||
          f.type === 'chair' ||
          f.type === 'hearth_bench') &&
        !this.isSeatOccupied(f.uid, g.id)
    );
    if (freeSeats.length > 0 && roll < 0.80) {
      const seat = freeSeats[Math.floor(Math.random() * freeSeats.length)];
      this.assignGuestToItem(g, seat);
      return;
    }

    const musicItem = placed.find((f) => f.type === 'piano' || f.type === 'record_player');
    if (musicItem && roll < 0.90) {
      this.assignGuestToItem(g, musicItem);
      return;
    }

    if (this.fireplaceLit && roll < 0.96) {
      g.activity = 'warm_fire';
      g.targetUid = undefined;
      g.targetX = FIREPLACE_POS.x + fpSlot.dx;
      g.targetY = fpSlot.y;
      g.stateTimer = 3.0 + Math.random() * 1.8;
      return;
    }

    // Default: socialize around Christmas tree or cabin rug center
    g.activity = 'tree_chat';
    g.targetUid = undefined;
    g.targetX = Math.max(200, Math.min(510, tx + Math.cos(g.orbitAngle) * 40));
    g.targetY = Math.max(122, Math.min(266, ty + Math.sin(g.orbitAngle) * 28));
    g.stateTimer = 3.0 + Math.random() * 2.2;
  }

  private updateGuests(dt: number): void {
    const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
    const tx = tree ? tree.x : 300;
    const ty = tree ? tree.y : 184;

    for (const g of this.guests) {
      if (!g.arrived || g.id === 'trouble_cat') continue;

      const isRestingAtSpot =
        g.activity === 'waiting' || g.activity === 'eating_wait';

      // Route smoothly along upper snowy street -> gate -> porch -> doorway -> cabin interior!
      let moveX = g.targetX;
      let moveY = g.targetY;
      if (g.x < DOOR_X && g.y < 116 && g.targetX > DOOR_X) {
        if (g.x < 118) {
          moveX = 124;
          moveY = 94;
        } else {
          moveX = 124;
          moveY = DOOR_Y;
        }
      } else {
        const crossingDoorway =
          (g.x < DOOR_X + 4 && g.targetX > DOOR_X + 6) ||
          (g.x > DOOR_X - 4 && g.targetX < DOOR_X - 6);
        if (crossingDoorway && (g.y < 138 || g.y > 166)) {
          moveX = DOOR_X;
          moveY = DOOR_Y;
        }
      }

      if (Math.abs(g.x - DOOR_X) < 14 && g.y > 124) {
        this.doorOpenTimer = Math.max(this.doorOpenTimer, 0.45);
      }

      const dx = moveX - g.x;
      const dy = moveY - g.y;
      const dist = Math.hypot(dx, dy);
      const guestSpeed =
        g.activity === 'street_enter' || g.activity === 'finale_tree' ? 74 : 56;

      if (!isRestingAtSpot && dist > 3) {
        // Gentle steering away from overlapping guests ONLY while actively walking
        let sepX = 0;
        let sepY = 0;
        if (dist > 10 && g.x > DOOR_X) {
          for (const other of this.guests) {
            if (!other.arrived || other.id === g.id || other.id === 'trouble_cat') continue;
            const ox = g.x - other.x;
            const oy = g.y - other.y;
            const od = Math.hypot(ox, oy);
            if (od > 0.5 && od < 12) {
              sepX += (ox / od) * 16;
              sepY += (oy / od) * 16;
            }
          }
        }
        g.x += ((dx / dist) * guestSpeed + sepX) * dt;
        g.y += ((dy / dist) * guestSpeed + sepY) * dt;
        g.walkPhase += dt * 5;
        g.facing = dx >= 0 ? 1 : -1;
        g.pose = 'walk';
      } else {
        if (!isRestingAtSpot && dist <= 3) {
          g.x = moveX;
          g.y = moveY;
        }
        // Arrived at target! Perform contextual interaction
        if (g.activity === 'eat_cookie' && g.targetUid) {
          const item = this.furniture.find((f) => f.uid === g.targetUid && f.placed);
          if (item) {
            g.facing = item.x >= g.x ? 1 : -1;
            g.pose = item.type === 'cocoa_cart' ? 'cocoa' : 'eat';
            g.bubble = item.type === 'cocoa_cart' ? 'cocoa' : 'cookie';
            if (
              (item.type === 'cookie_table' ||
                item.type === 'table' ||
                item.type === 'punch_table' ||
                item.type === 'dinner_roast') &&
              (item.cookiesLeft ?? item.maxCookies ?? 6) > 0
            ) {
              const cur = item.cookiesLeft ?? item.maxCookies ?? 6;
              item.cookiesLeft = Math.max(0, cur - 1);
              if (this.state === 'PLAYING' || this.state === 'FINALE') {
                this.score += 15;
                this.spawnConfetti(item.x, item.y - 8, 4);
                this.addToast(item.x, item.y - 20, `${g.name.split(' ')[0]} enjoyed ${item.label}!`, '#FDE68A');
              }
            }
          }
          g.activity = 'eating_wait';
        } else if (g.activity === 'cook_treat' && g.targetUid) {
          const item = this.furniture.find((f) => f.uid === g.targetUid && f.placed);
          if (item) {
            g.facing = item.x >= g.x ? 1 : -1;
            g.pose = 'cook';
            g.bubble = item.type === 'cocoa_cart' ? 'cocoa' : 'cookie';
            if (
              (item.type === 'cookie_table' ||
                item.type === 'table' ||
                item.type === 'punch_table' ||
                item.type === 'dinner_roast') &&
              item.maxCookies !== undefined &&
              (item.cookiesLeft ?? 0) < item.maxCookies
            ) {
              item.cookiesLeft = Math.min(item.maxCookies, (item.cookiesLeft ?? 0) + 1);
            }
            if (this.state === 'PLAYING') {
              this.score += 10;
              this.addToast(item.x, item.y - 20, `${g.name.split(' ')[0]} prepared treats!`, '#FEF08A');
            }
          }
          g.activity = 'waiting';
        } else if (g.activity === 'play_toy' && g.targetUid) {
          const item = this.furniture.find((f) => f.uid === g.targetUid && f.placed);
          if (item) {
            g.facing = item.x >= g.x ? 1 : -1;
            g.pose = 'play_toy';
            g.bubble = item.type === 'snowglobe_stand' ? 'snow' : 'toy';
            if (this.state === 'PLAYING') {
              this.score += 10;
              this.addToast(item.x, item.y - 20, `${g.name.split(' ')[0]} played with ${item.label}!`, '#BAE6FD');
            }
          }
          g.activity = 'waiting';
        } else if (g.activity === 'sit_furniture' && g.targetUid) {
          g.pose = 'sit';
          g.bubble = Math.random() < 0.5 ? 'heart' : 'cocoa';
          g.activity = 'waiting';
        } else if (g.activity === 'play_piano') {
          g.facing = -1;
          g.pose = 'cheer';
          g.bubble = 'music';
          g.activity = 'waiting';
        } else if (g.activity === 'warm_fire') {
          g.facing = FIREPLACE_POS.x >= g.x ? 1 : -1;
          g.pose = 'cocoa';
          g.bubble = this.powerOut ? 'alert' : 'heart';
          g.activity = 'waiting';
        } else if (g.activity === 'snow_play') {
          g.facing = g.x < 60 ? 1 : -1;
          if (g.pose === 'walk') {
            g.pose = 'cheer';
          }
          g.bubble = 'snow';
        } else {
          g.facing = g.x < tx ? 1 : -1;
          if (g.pose === 'walk') {
            const poses: GuestNPC['pose'][] = ['cheer', 'cocoa', 'wave'];
            g.pose = poses[Math.floor(Math.random() * poses.length)];
            g.bubble =
              this.treeMessed
                ? 'alert'
                : g.id === 'grandma' && this.albumChallenge && !this.albumCompleted
                ? 'album'
                : this.giftsOpened
                ? 'gift'
                : Math.random() < 0.5
                ? 'heart'
                : 'tree';
          }
        }

        g.stateTimer -= dt;
        if (g.stateTimer <= 0) {
          this.pickNextGuestGoal(g, tx, ty);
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
      this.openFusePuzzle();
    } else if (act.kind === 'broken_light' && this.brokenLight) {
      this.brokenLight = false;
      this.score += 80;
      audioEngine.playServeJoy();
      this.addToast(458, 60, 'Wall Lights Fixed!', '#FEF08A');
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
    } else if (act.kind === 'sleigh_tracks' && this.snowTracksActive && !this.sleighDiscovered) {
      this.discoverFamilySleigh();
    } else if (act.kind === 'snowman') {
      if (this.customSnowman.built) {
        this.openSnowmanModal();
      } else {
        this.advanceSnowballRoll(26);
        audioEngine.playPickup();
      }
    } else if (act.kind === 'grandma_album') {
      this.openAlbumModal();
    } else if (act.kind === 'piano_sit') {
      this.sitAtPianoAndOpen();
    } else if (act.kind === 'woodpile' && this.player.carrying.kind === 'none') {
      this.player.carrying = { kind: 'log' };
      audioEngine.playPickup();
      this.addToast(this.player.x, this.player.y - 26, 'Firewood Logs -> Fireplace', '#FDE68A');
      this.emitHud();
    } else {
      this.triggerInteract();
    }
  }

  private discoverFamilySleigh(): void {
    if (this.sleighDiscovered) return;
    this.sleighDiscovered = true;
    this.snowTracksActive = false;
    if (this.positiveOpportunity === 'snow_tracks_sleigh') {
      this.positiveOpportunity = 'none';
    }
    this.score += 150;
    audioEngine.playDayComplete();
    this.spawnConfetti(SLEIGH_POS.x, SLEIGH_POS.y - 10, 24);
    this.addToast(SLEIGH_POS.x + 14, SLEIGH_POS.y - 22, 'Found Old Family Sleigh! +150', '#FEF08A');
    this.emitHud();
  }

  private triggerSnowmanKey(): void {
    if (
      this.state !== 'PLAYING' ||
      this.fusePuzzleOpen ||
      this.pianoModalOpen ||
      this.snowmanModalOpen ||
      this.albumModalOpen
    ) {
      return;
    }

    if (Math.hypot(this.player.x - this.customSnowman.x, this.player.y - this.customSnowman.y) < 34) {
      if (this.customSnowman.built) {
        this.openSnowmanModal();
      } else {
        this.advanceSnowballRoll(26);
        audioEngine.playPickup();
      }
      return;
    }

    this.triggerInteract();
  }

  public triggerInteract(): void {
    if (
      (this.state !== 'PLAYING' && this.state !== 'CELEBRATION') ||
      this.fusePuzzleOpen ||
      this.pianoModalOpen
    ) {
      return;
    }

    // In CELEBRATION, Space near the placed Piano sits on the bench & opens the WASD piano sheet!
    if (this.state === 'CELEBRATION') {
      const piano = this.furniture.find((f) => f.type === 'piano' && f.placed);
      if (piano && Math.hypot(this.player.x - piano.x, this.player.y - piano.y) < 40) {
        this.sitAtPianoAndOpen();
      }
      return;
    }

    // 1. Fix Messed Up Tree cleanly with Space if near tree (highest priority when next to sparks!)
    const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
    if (this.treeMessed && tree && Math.hypot(this.player.x - tree.x, this.player.y - tree.y) < 56) {
      this.treeMessed = false;
      this.score += 80;
      audioEngine.playGiftPlace();
      this.spawnConfetti(tree.x, tree.y - 24, 18);
      this.addToast(tree.x, tree.y - 34, 'Tree Fixed!', '#FEF08A');
      this.emitHud();
      return;
    }

    // 2. Open Fuse Box Wire Repair Mini-Game if near Fuse Box
    if (this.powerOut && Math.hypot(this.player.x - FUSEBOX_POS.x, this.player.y - FUSEBOX_POS.y) < 42) {
      this.openFusePuzzle();
      return;
    }

    // 3. Fix Broken String Light if near right back wall
    if (this.brokenLight && this.player.x > 365 && this.player.y < 148) {
      this.brokenLight = false;
      this.score += 80;
      audioEngine.playServeJoy();
      this.addToast(458, 60, 'Wall Lights Fixed!', '#FEF08A');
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
          const maxCookies =
            u.type === 'cookie_table'
              ? 8
              : u.type === 'table' || u.type === 'punch_table'
              ? 6
              : undefined;
          this.furniture.push({
            uid: `${crate.id}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
            type: u.type,
            label: u.label,
            x: 240,
            y: 170,
            rotation: 0,
            placed: false, // Appears in Build Dock ready to drag & place anywhere!
            ...(maxCookies !== undefined
              ? { cookiesLeft: maxCookies, maxCookies }
              : {}),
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

    // 6. Near Fireplace empty-handed -> Hang Stockings, or remind to grab firewood outside!
    if (!this.stockingsHung && Math.hypot(this.player.x - FIREPLACE_POS.x, this.player.y - 110) < 42) {
      this.stockingsHung = true;
      this.score += 80;
      audioEngine.playServeJoy();
      this.addToast(FIREPLACE_POS.x, 76, 'Stockings Hung!', '#FFF8F6');
      this.emitHud();
      return;
    }
    if (
      !this.fireplaceLit &&
      this.player.carrying.kind === 'none' &&
      Math.hypot(this.player.x - FIREPLACE_POS.x, this.player.y - 110) < 42
    ) {
      audioEngine.playPickup();
      this.addToast(FIREPLACE_POS.x, 74, 'Grab Firewood Logs Outside by Porch!', '#FDE68A');
      return;
    }

    // 7. Near Windows -> Decorate Windows!
    if (
      !this.windowsDecorated &&
      (Math.hypot(this.player.x - 227, this.player.y - 108) < 36 ||
        Math.hypot(this.player.x - 463, this.player.y - 108) < 36)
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

    // 8b. Follow Snow Footprints to Old Family Sleigh!
    if (this.snowTracksActive && !this.sleighDiscovered && Math.hypot(this.player.x - SLEIGH_POS.x, this.player.y - SLEIGH_POS.y) < 34) {
      this.discoverFamilySleigh();
      return;
    }

    // 8c. (Custom Snowman is bound to [E] / clicking directly so Space never steals crate pickups!)

    // 8d. Grandma's Old Photo Album
    const grandma = this.guests.find((g) => g.id === 'grandma');
    if (
      grandma &&
      this.albumChallenge &&
      !this.albumCompleted &&
      Math.hypot(this.player.x - grandma.x, this.player.y - grandma.y) < 32
    ) {
      this.openAlbumModal();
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

      // 10. Refill empty or low Cookie / Punch Tables
      for (const f of this.furniture) {
        if (
          f.placed &&
          (f.type === 'cookie_table' || f.type === 'table' || f.type === 'punch_table') &&
          (f.cookiesLeft ?? f.maxCookies ?? 6) < (f.maxCookies ?? 6) &&
          Math.hypot(this.player.x - f.x, this.player.y - f.y) < 34
        ) {
          const maxC = f.maxCookies ?? (f.type === 'cookie_table' ? 8 : 6);
          f.cookiesLeft = maxC;
          this.score += 45;
          audioEngine.playServeJoy();
          this.spawnConfetti(f.x, f.y - 10, 12);
          this.addToast(f.x, f.y - 24, 'Fresh Cookies & Treats Baked!', '#FEF08A');
          this.emitHud();
          return;
        }
      }

      // 11. Pick up Firewood from porch woodpile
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
    const hasTable = placed.some(
      (f) =>
        f.type === 'table' ||
        f.type === 'dinner_roast' ||
        f.type === 'cookie_table' ||
        f.type === 'punch_table'
    );
    const hasSeating = placed.some(
      (f) =>
        f.type === 'chair' ||
        f.type === 'sofa' ||
        f.type === 'armchair' ||
        f.type === 'hearth_bench'
    );

    return {
      furnitureMoved: this.furnitureMovedCount >= 2,
      treePlaced: Boolean(tree),
      stockingsHung: this.stockingsHung,
      lightsChosen: true,
      windowsDecorated: this.windowsDecorated,
      fireplaceLit: this.fireplaceLit,
      giftsUnderTree: giftsNearTree || gifts.length > 0,
      tableAndChairsPlaced: hasTable && hasSeating,
    };
  }

  private isReadyForParty(): boolean {
    const c = this.getChecklist();
    const allVisibleCratesOpened = this.crates.every(
      (cr) => (cr.isSecret && !cr.discovered) || cr.status === 'opened'
    );
    const allFurniturePlaced = this.furniture.every((f) => f.placed);
    return (
      allVisibleCratesOpened &&
      allFurniturePlaced &&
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
    if (this.state === 'CELEBRATION') {
      const piano = this.furniture.find((f) => f.type === 'piano' && f.placed);
      if (piano && Math.hypot(this.player.x - piano.x, this.player.y - piano.y) < 40) {
        return 'Space / Click · Sit at Piano & Play Melody!';
      }
      return null;
    }
    if (this.draggingItem) {
      return 'Click Inside Cabin to Place · Scroll / R Rotate · Esc Cancel';
    }
    const tree = this.furniture.find((f) => f.type === 'tree' && f.placed);
    if (this.treeMessed && tree && Math.hypot(this.player.x - tree.x, this.player.y - tree.y) < 56) {
      return 'Press SPACE · Fix Sparking Tree!';
    }
    if (this.powerOut && Math.hypot(this.player.x - FUSEBOX_POS.x, this.player.y - FUSEBOX_POS.y) < 42) {
      return 'Space / Click · Fix Fuse Box!';
    }
    if (this.brokenLight && this.player.x > 365 && this.player.y < 148) {
      return 'Space / Click · Fix Broken Wall Lights!';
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

    if (!this.stockingsHung && Math.hypot(this.player.x - FIREPLACE_POS.x, this.player.y - 110) < 42) {
      return 'Space · Hang Christmas Stockings!';
    }
    if (!this.fireplaceLit && Math.hypot(this.player.x - FIREPLACE_POS.x, this.player.y - 110) < 42) {
      return 'Grab Firewood Outside (Porch Woodpile) to Light Fire!';
    }
    if (
      !this.windowsDecorated &&
      (Math.hypot(this.player.x - 227, this.player.y - 108) < 36 ||
        Math.hypot(this.player.x - 463, this.player.y - 108) < 36)
    ) {
      return 'Space · Decorate Window Curtains & Wreaths!';
    }
    if (!this.secretCrateFound && Math.hypot(this.player.x - SECRET_MOUND_POS.x, this.player.y - SECRET_MOUND_POS.y) < 30) {
      return 'Space · Dig Hidden Crate in Snow!';
    }
    if (this.snowTracksActive && !this.sleighDiscovered && Math.hypot(this.player.x - SLEIGH_POS.x, this.player.y - SLEIGH_POS.y) < 34) {
      return 'Space / Click · Uncover Old Family Sleigh!';
    }
    for (const c of this.crates) {
      if (c.status === 'outside' && (c.discovered ?? true)) {
        if (Math.hypot(this.player.x - c.x, this.player.y - c.y) < 28) {
          return `Space · Pick Up ${c.label}`;
        }
      }
    }
    if (Math.hypot(this.player.x - this.customSnowman.x, this.player.y - this.customSnowman.y) < 30) {
      return this.customSnowman.built
        ? 'Press E · Customize Snowman!'
        : `Push or Press E · Roll Snowball (${Math.round(this.customSnowman.rollProgress)}%)`;
    }
    const grandma = this.guests.find((g) => g.id === 'grandma');
    if (
      grandma &&
      this.albumChallenge &&
      !this.albumCompleted &&
      Math.hypot(this.player.x - grandma.x, this.player.y - grandma.y) < 32
    ) {
      return 'Space / Click · View Grandma’s Photo Album!';
    }
    for (const f of this.furniture) {
      if (
        f.placed &&
        (f.type === 'cookie_table' || f.type === 'table' || f.type === 'punch_table') &&
        (f.cookiesLeft ?? f.maxCookies ?? 6) < (f.maxCookies ?? 6) &&
        Math.hypot(this.player.x - f.x, this.player.y - f.y) < 34
      ) {
        return 'Space · Refill Fresh Cookies & Treats!';
      }
    }
    if (Math.hypot(this.player.x - WOODPILE_POS.x, this.player.y - WOODPILE_POS.y) < 36) {
      return 'Space / Click · Grab Firewood Logs';
    }
    return null;
  }

  private spawnSnowSplash(x: number, y: number): void {
    const colors = ['#FFFFFF', '#E0F2FE', '#BAE6FD'];
    for (let i = 0; i < 4; i++) {
      this.confetti.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 34,
        vy: -(12 + Math.random() * 20),
        life: 0.32 + Math.random() * 0.2,
        color: colors[i % colors.length],
        size: 1,
      });
    }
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
    const checklist = this.getChecklist();
    const cratesLeft = this.crates.filter(
      (cr) => cr.status !== 'opened' && (!cr.isSecret || cr.discovered)
    ).length;
    const allFurniturePlaced = this.furniture.every((f) => f.placed);
    const corePrepDone =
      cratesLeft === 0 &&
      allFurniturePlaced &&
      checklist.treePlaced &&
      checklist.giftsUnderTree &&
      checklist.tableAndChairsPlaced;
    const urgentChoreMode =
      this.state === 'PLAYING' &&
      corePrepDone &&
      (!this.fireplaceLit || !this.stockingsHung || !this.windowsDecorated);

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
      roadPassersby: this.roadPassersby,
      player: this.player,
      playerPoseOverride:
        this.state === 'POSTCARD'
          ? 'camera'
          : this.sittingOnPiano
          ? 'sit'
          : undefined,
      pianoPlayBeacon:
        this.state === 'CELEBRATION' && !this.pianoCompleted && !this.pianoModalOpen,
      customSnowman: this.customSnowman,
      showSnowmanEHint: this.state === 'PLAYING' && this.customSnowman.built,
      snowmanProps: this.snowmanProps,
      snowTracksActive: this.snowTracksActive,
      sleighDiscovered: this.sleighDiscovered,
      postcardFilter:
        this.state === 'POSTCARD' || (this.state === 'VICTORY' && (this.cameraFlash > 0 || this.pendingVictoryAfterFlash))
          ? this.postcardFilter
          : null,
      postcardPortraitMode:
        this.state === 'POSTCARD' || (this.state === 'VICTORY' && (this.cameraFlash > 0 || this.pendingVictoryAfterFlash)),
      cameraFlash: this.cameraFlash,
      snowflakes: this.snowflakes,
      snowballs: this.snowballs,
      embers: this.embers,
      confetti: this.confetti,
      toasts: this.toasts,
      draggingItem: this.draggingItem,
      dragWorldX: this.dragWorldX,
      dragWorldY: this.dragWorldY,
      dragValid: this.dragValid,
      selectedUid: this.selectedUid,
      highlightFireplace: urgentChoreMode && !this.fireplaceLit,
      highlightStockings: urgentChoreMode && !this.stockingsHung,
      highlightWindows: urgentChoreMode && !this.windowsDecorated,
      highlightWoodpile:
        urgentChoreMode && !this.fireplaceLit && this.player.carrying.kind !== 'log',
      urgentChoreMode,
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
      positiveOpportunity: this.positiveOpportunity,
      sleighDiscovered: this.sleighDiscovered,
      albumChallenge: this.albumChallenge,
      albumCompleted: this.albumCompleted,
      albumMatched: this.isAlbumMatched(),
      albumModalOpen: this.albumModalOpen,
      customSnowman: {
        ...this.customSnowman,
        unlockedHats: [...this.customSnowman.unlockedHats],
        unlockedNoses: [...this.customSnowman.unlockedNoses],
        unlockedScarfs: [...this.customSnowman.unlockedScarfs],
      },
      snowmanModalOpen: this.snowmanModalOpen,
      postcardFilter: this.postcardFilter,
      postcardCaption: this.postcardCaption,
      secretCrateFound: this.secretCrateFound,
      cratesOutside: this.crates.filter(
        (cr) => cr.status === 'outside' && (!cr.isSecret || cr.discovered)
      ).length,
      totalCrates: this.crates.filter((cr) => !cr.isSecret || cr.discovered).length,
      unpackedDockItems: this.furniture.filter((f) => !f.placed),
      placedCount: this.furniture.filter((f) => f.placed).length,
      selectedUid: this.selectedUid,
      draggingLabel: this.draggingItem ? this.draggingItem.label : null,
      carryingLabel,
      carryingKind: c.kind,
      playerInside: this.player.x > DOOR_X + 6,
      nearbyPrompt:
        this.state === 'PLAYING' || this.state === 'CELEBRATION'
          ? this.getNearbyPrompt()
          : null,
      checklist: this.getChecklist(),
      readyForParty: this.isReadyForParty(),
      hasPianoPlaced: this.furniture.some((f) => f.type === 'piano' && f.placed),
      pianoModalOpen: this.pianoModalOpen,
      pianoCompleted: this.pianoCompleted,
      guestsArrived: this.guests.filter((g) => g.arrived).length,
      totalGuests: this.guests.length,
      giftsOpened: this.giftsOpened,
      score: this.score,
      muted: audioEngine.isMuted(),
      musicOn: audioEngine.isMusicEnabled(),
      fusePuzzleOpen: this.fusePuzzleOpen,
    });
  }
}
