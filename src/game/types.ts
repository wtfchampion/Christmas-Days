export type GameState =
  | 'SPLASH'
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'FINALE'
  | 'CELEBRATION'
  | 'POSTCARD'
  | 'VICTORY';

export type GameMode = 'festive' | 'cozy';

export type LightColorTheme = 'warm_gold' | 'red_white' | 'rainbow' | 'ice_blue';

export type PostcardFilter = 'warm_memory' | 'vintage_sepia' | 'golden_film' | 'crisp_night';

export type SnowmanHat = 'none' | 'tilted_tophat' | 'cozy_beanie';
export type SnowmanNose = 'carrot' | 'candy_cane';
export type SnowmanScarf = 'none' | 'classic' | 'extra_long';

export interface CustomSnowmanState {
  x: number;
  y: number;
  rollProgress: number; // 0..100
  built: boolean;
  hat: SnowmanHat;
  nose: SnowmanNose;
  scarf: SnowmanScarf;
  unlockedHats: SnowmanHat[];
  unlockedNoses: SnowmanNose[];
  unlockedScarfs: SnowmanScarf[];
}

export interface SnowmanPropPickup {
  id: string;
  label: string;
  kind: 'hat' | 'nose' | 'scarf';
  value: SnowmanHat | SnowmanNose | SnowmanScarf;
  x: number;
  y: number;
  collected: boolean;
}

export type PositiveOpportunityKind = 'none' | 'snow_tracks_sleigh' | 'grandma_album';

export interface FamilyAlbumChallenge {
  id: string;
  title: string;
  subtitle: string;
  requiresFireplace: boolean;
  requiresTree: boolean;
  requiresSeating: boolean;
  requiresTreatTable: boolean;
}

export type PlaceableType =
  | 'tree'
  | 'sofa'
  | 'armchair'
  | 'table'
  | 'chair'
  | 'rug_red'
  | 'rug_green'
  | 'lamp'
  | 'snowman'
  | 'candy_cane'
  | 'gift_pile'
  | 'piano'
  | 'clock'
  | 'poinsettia'
  | 'cocoa_cart'
  | 'nutcracker'
  | 'gingerbread'
  | 'cookie_table'
  | 'punch_table'
  | 'bookshelf_xmas'
  | 'hearth_bench'
  | 'dinner_roast'
  | 'record_player'
  | 'train_set'
  | 'cat_bed'
  | 'snowglobe_stand'
  | 'wreath_stand';

export interface PlacedFurniture {
  uid: string;
  type: PlaceableType;
  label: string;
  x: number;
  y: number;
  rotation: 0 | 1 | 2 | 3; // 0 = front/down, 1 = right, 2 = back/up, 3 = left
  placed: boolean; // false = in unpacked dock waiting to be dragged into room!
  openedGift?: boolean;
  cookiesLeft?: number;
  maxCookies?: number;
}

export interface SupplyCrate {
  id: string;
  label: string;
  x: number;
  y: number;
  status: 'outside' | 'carried' | 'opened';
  unlocks: Array<{ type: PlaceableType; label: string }>;
  isSecret?: boolean;
  discovered?: boolean;
}

export type RandomEventKind =
  | 'none'
  | 'power_out'
  | 'cat_tree_mess'
  | 'broken_light';

export type CharacterArchetype =
  | 'player_host'
  | 'grandma'
  | 'dad'
  | 'mom'
  | 'lily'
  | 'uncle'
  | 'maya'
  | 'aunt_clara'
  | 'cousin_leo'
  | 'neighbor_sam'
  | 'nora'
  | 'cat';

export type CharacterPose =
  | 'idle'
  | 'walk'
  | 'carry_crate'
  | 'sit'
  | 'cocoa'
  | 'wave'
  | 'cheer'
  | 'fix'
  | 'eat'
  | 'snowball'
  | 'cook'
  | 'play_toy'
  | 'camera';

export interface GuestNPC {
  id: string;
  name: string;
  archetype: CharacterArchetype;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  facing: -1 | 1;
  walkPhase: number;
  pose: CharacterPose;
  arrived: boolean;
  bubble:
    | 'none'
    | 'heart'
    | 'tree'
    | 'cocoa'
    | 'gift'
    | 'alert'
    | 'cookie'
    | 'snow'
    | 'music'
    | 'toy'
    | 'album'
    | 'sleigh'
    | 'camera';
  stateTimer: number;
  orbitAngle: number;
  activity?: string;
  targetUid?: string;
}

export interface RoadPasserby {
  id: string;
  archetype: Exclude<CharacterArchetype, 'player_host' | 'cat'>;
  x: number;
  y: number;
  dirX: -1 | 1; // 1 = walking right toward cabin, -1 = walking left
  speed: number;
  walkPhase: number;
  carryingLantern: boolean;
  waved: boolean;
}

export interface SnowballParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  vz: number;
  life: number;
}

export type CarriedThing =
  | { kind: 'none' }
  | { kind: 'crate'; crateId: string; label: string }
  | { kind: 'log' };

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: -1 | 1;
  walkPhase: number;
  carrying: CarriedThing;
  clickTarget: { x: number; y: number } | null;
}

export interface Snowflake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: 1 | 2;
  layer: 0 | 1 | 2;
}

export interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: 1 | 2;
}

export interface FloatingToast {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface DesignChecklist {
  furnitureMoved: boolean;
  treePlaced: boolean;
  stockingsHung: boolean;
  lightsChosen: boolean;
  windowsDecorated: boolean;
  fireplaceLit: boolean;
  giftsUnderTree: boolean;
  tableAndChairsPlaced: boolean;
}

export interface HudSnapshot {
  state: GameState;
  mode: GameMode;
  warmth: number;
  fireplaceLit: boolean;
  stockingsHung: boolean;
  windowsDecorated: boolean;
  lightTheme: LightColorTheme;
  powerOut: boolean;
  treeMessed: boolean;
  brokenLight: boolean;
  activeEvent: RandomEventKind;
  positiveOpportunity: PositiveOpportunityKind;
  sleighDiscovered: boolean;
  albumChallenge: FamilyAlbumChallenge | null;
  albumCompleted: boolean;
  albumMatched: boolean;
  albumModalOpen: boolean;
  customSnowman: CustomSnowmanState;
  snowmanModalOpen: boolean;
  postcardFilter: PostcardFilter;
  postcardCaption: string;
  secretCrateFound: boolean;
  cratesOutside: number;
  totalCrates: number;
  unpackedDockItems: PlacedFurniture[];
  placedCount: number;
  selectedUid: string | null;
  draggingLabel: string | null;
  carryingLabel: string;
  carryingKind: CarriedThing['kind'];
  playerInside: boolean;
  nearbyPrompt: string | null;
  checklist: DesignChecklist;
  readyForParty: boolean;
  hasPianoPlaced: boolean;
  pianoModalOpen: boolean;
  pianoCompleted: boolean;
  guestsArrived: number;
  totalGuests: number;
  giftsOpened: boolean;
  score: number;
  muted: boolean;
  musicOn: boolean;
  fusePuzzleOpen: boolean;
}
