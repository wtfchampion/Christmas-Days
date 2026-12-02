export type GameState =
  | 'SPLASH'
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'FINALE'
  | 'VICTORY';

export type GameMode = 'festive' | 'cozy';

export type LightColorTheme = 'warm_gold' | 'red_white' | 'rainbow' | 'ice_blue';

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
  | 'gift_pile';

export interface PlacedFurniture {
  uid: string;
  type: PlaceableType;
  label: string;
  x: number;
  y: number;
  rotation: 0 | 1; // 0 = front/normal, 1 = flipped/side
  placed: boolean; // false = in unpacked dock waiting to be dragged into room!
  openedGift?: boolean;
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
  | 'cat';

export type CharacterPose =
  | 'idle'
  | 'walk'
  | 'carry_crate'
  | 'sit'
  | 'cocoa'
  | 'wave'
  | 'cheer'
  | 'fix';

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
  bubble: 'none' | 'heart' | 'tree' | 'cocoa' | 'gift' | 'alert';
  stateTimer: number;
  orbitAngle: number;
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
  guestsArrived: number;
  totalGuests: number;
  giftsOpened: boolean;
  score: number;
  muted: boolean;
  musicOn: boolean;
}
