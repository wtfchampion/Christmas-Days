import { drawPixelCharacter } from './pixelCharacters';
import {
  CharacterPose,
  ConfettiParticle,
  CustomSnowmanState,
  EmberParticle,
  FloatingToast,
  GuestNPC,
  LightColorTheme,
  PlacedFurniture,
  PlaceableType,
  PlayerState,
  PostcardFilter,
  RoadPasserby,
  SnowballParticle,
  Snowflake,
  SnowmanPropPickup,
  SupplyCrate,
} from './types';

export const WORLD_W = 560;
export const WORLD_H = 315;
export const CANVAS_SCALE = 2;
export const CANVAS_W = WORLD_W * CANVAS_SCALE;
export const CANVAS_H = WORLD_H * CANVAS_SCALE;

export const HOUSE_BOUNDS = {
  minX: 164,
  maxX: 528,
  minY: 102,
  maxY: 284,
};

export const DOOR_X = 148;
export const DOOR_Y = 152;
export const FIREPLACE_POS = { x: 335, y: 88 };
export const FUSEBOX_POS = { x: 164, y: 102 };
export const WOODPILE_POS = { x: 120, y: 128 };
export const SECRET_MOUND_POS = { x: 44, y: 248 };
export const SLEIGH_POS = { x: 30, y: 278 };

export interface StardewRenderState {
  time: number;
  camX: number;
  camY: number;
  camZoom: number;
  warmth: number;
  fireplaceLit: boolean;
  stockingsHung: boolean;
  windowsDecorated: boolean;
  lightTheme: LightColorTheme;
  powerOut: boolean;
  treeMessed: boolean;
  brokenLight: boolean;
  secretCrateFound: boolean;
  giftsOpened: boolean;
  doorOpenTimer: number;
  furniture: PlacedFurniture[];
  crates: SupplyCrate[];
  guests: GuestNPC[];
  roadPassersby: RoadPasserby[];
  player: PlayerState;
  playerPoseOverride?: CharacterPose;
  pianoPlayBeacon?: boolean;
  customSnowman: CustomSnowmanState;
  showSnowmanEHint?: boolean;
  snowmanProps: SnowmanPropPickup[];
  snowTracksActive: boolean;
  sleighDiscovered: boolean;
  postcardFilter: PostcardFilter | null;
  postcardPortraitMode?: boolean;
  cameraFlash: number;
  snowflakes: Snowflake[];
  snowballs: SnowballParticle[];
  embers: EmberParticle[];
  confetti: ConfettiParticle[];
  toasts: FloatingToast[];
  draggingItem: PlacedFurniture | null;
  dragWorldX: number;
  dragWorldY: number;
  dragValid: boolean;
  selectedUid: string | null;
  highlightFireplace?: boolean;
  highlightStockings?: boolean;
  highlightWindows?: boolean;
  highlightWoodpile?: boolean;
  urgentChoreMode?: boolean;
}

export const CHRISTMAS_CYCLE_PALETTE = [
  '#EF4444',
  '#22C55E',
  '#FACC15',
  '#3B82F6',
  '#FFF8F6',
];

export function getLightPalette(_theme?: LightColorTheme): string[] {
  return CHRISTMAS_CYCLE_PALETTE;
}

export function getItemFootprint(
  type: PlaceableType,
  rotation: 0 | 1 | 2 | 3 = 0
): { w: number; h: number } {
  const base = (() => {
    switch (type) {
      case 'tree':
        return { w: 34, h: 24 };
      case 'sofa':
        return { w: 44, h: 20 };
      case 'armchair':
        return { w: 22, h: 20 };
      case 'table':
        return { w: 36, h: 24 };
      case 'chair':
        return { w: 16, h: 16 };
      case 'rug_red':
      case 'rug_green':
        return { w: 60, h: 36 };
      case 'lamp':
        return { w: 14, h: 14 };
      case 'snowman':
        return { w: 18, h: 16 };
      case 'candy_cane':
        return { w: 14, h: 14 };
      case 'gift_pile':
        return { w: 28, h: 18 };
      case 'piano':
        return { w: 38, h: 22 };
      case 'clock':
        return { w: 16, h: 22 };
      case 'poinsettia':
        return { w: 16, h: 16 };
      case 'cocoa_cart':
        return { w: 28, h: 18 };
      case 'nutcracker':
        return { w: 14, h: 16 };
      case 'gingerbread':
        return { w: 24, h: 18 };
      case 'cookie_table':
        return { w: 34, h: 20 };
      case 'punch_table':
        return { w: 30, h: 18 };
      case 'bookshelf_xmas':
        return { w: 32, h: 20 };
      case 'hearth_bench':
        return { w: 36, h: 18 };
      case 'dinner_roast':
        return { w: 40, h: 22 };
      case 'record_player':
        return { w: 22, h: 18 };
      case 'train_set':
        return { w: 34, h: 22 };
      case 'cat_bed':
        return { w: 20, h: 14 };
      case 'snowglobe_stand':
        return { w: 16, h: 18 };
      case 'wreath_stand':
        return { w: 26, h: 16 };
    }
  })();

  if (rotation === 1 || rotation === 3) {
    if (
      type === 'sofa' ||
      type === 'table' ||
      type === 'rug_red' ||
      type === 'rug_green' ||
      type === 'piano' ||
      type === 'cocoa_cart' ||
      type === 'cookie_table' ||
      type === 'punch_table' ||
      type === 'bookshelf_xmas' ||
      type === 'hearth_bench' ||
      type === 'dinner_roast' ||
      type === 'train_set' ||
      type === 'wreath_stand'
    ) {
      return { w: base.h, h: base.w };
    }
  }
  return base;
}

export class StardewCabinRenderer {
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private cabinShellCache: HTMLCanvasElement;
  private cabinShellCtx: CanvasRenderingContext2D;
  private cabinShellReady = false;

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = WORLD_W;
    this.lightCanvas.height = WORLD_H;
    const ctx = this.lightCanvas.getContext('2d');
    if (!ctx) throw new Error('Could not create lightmap context');
    this.lightCtx = ctx;
    this.lightCtx.imageSmoothingEnabled = false;

    this.cabinShellCache = document.createElement('canvas');
    this.cabinShellCache.width = WORLD_W;
    this.cabinShellCache.height = WORLD_H;
    const sctx = this.cabinShellCache.getContext('2d');
    if (!sctx) throw new Error('Could not create shell cache context');
    this.cabinShellCtx = sctx;
    this.cabinShellCtx.imageSmoothingEnabled = false;
  }

  public warmUp(): void {
    this.ensureCabinShellCache();
  }

  public render(ctx: CanvasRenderingContext2D, s: StardewRenderState): void {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#090D1F';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.save();
    // Sharp 2x HD pixel transform centered around WORLD_W/2, WORLD_H/2
    ctx.scale(CANVAS_SCALE, CANVAS_SCALE);
    ctx.translate(WORLD_W / 2, WORLD_H / 2);
    ctx.scale(s.camZoom, s.camZoom);
    ctx.translate(-s.camX, -s.camY);

    const t = s.time;

    if (s.postcardPortraitMode) {
      this.drawPostcardPortraitScene(ctx, t, s);
      ctx.restore();
      if (s.postcardFilter) {
        this.applyPostcardFilter(ctx, s.postcardFilter);
      }
      if (s.cameraFlash > 0) {
        ctx.save();
        ctx.fillStyle = `rgba(255, 252, 245, ${Math.min(1, s.cameraFlash)})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.restore();
      }
      return;
    }

    // 1. Outdoor Snowy Front Yard & Porch (Left side x: 0..150)
    this.drawSnowyYard(ctx, t, s);

    // 2. Stardew-Style Beveled Wooden Cabin Interior (x: 146..548)
    this.drawStardewCabinShell(ctx, t, s);

    // 3. Rugs (rendered flat on floor before furniture/characters!)
    for (const item of s.furniture) {
      if (!item.placed) continue;
      if (item.type === 'rug_red' || item.type === 'rug_green') {
        this.drawPlaceableItem(ctx, item, t, s, item.uid === s.selectedUid);
      }
    }

    // 4. Optional subtle grid dots while dragging Sims-style
    if (s.draggingItem) {
      this.drawPlacementGrid(ctx);
    }

    // 5. Supply Crates in Snow
    for (const crate of s.crates) {
      if (crate.status === 'outside' && (crate.discovered ?? true)) {
        this.drawCrate(ctx, crate, t);
      }
    }

    // 5b. Collectible Snowman Props on snow
    this.drawSnowmanProps(ctx, s.snowmanProps, t);

    // 6. Y-Sorted Furniture + Yard Props (Mailbox, Lantern, Porch Rail, Pines) + Snowman + Guests + Player
    const drawables: Array<{ y: number; draw: () => void }> = [];

    drawables.push({
      y: 138,
      draw: () => this.drawYardLantern(ctx, t),
    });
    drawables.push({
      y: 170,
      draw: () => this.drawPorchSouthRail(ctx),
    });
    drawables.push({
      y: 185,
      draw: () => this.drawMailbox(ctx),
    });
    drawables.push({
      y: 218,
      draw: () => this.drawOutdoorSnowyPine(ctx, 132, 218, 0.95),
    });
    drawables.push({
      y: 278,
      draw: () => this.drawOutdoorSnowyPine(ctx, 132, 278, 0.85),
    });

    for (const item of s.furniture) {
      if (!item.placed) continue;
      if (item.type === 'rug_red' || item.type === 'rug_green') continue;
      if (s.draggingItem && s.draggingItem.uid === item.uid) continue;
      drawables.push({
        y: item.y,
        draw: () => this.drawPlaceableItem(ctx, item, t, s, item.uid === s.selectedUid),
      });
    }

    drawables.push({
      y: s.customSnowman.y,
      draw: () =>
        this.drawCustomSnowman(
          ctx,
          s.customSnowman,
          t,
          Boolean(s.showSnowmanEHint),
          Math.hypot(s.player.x - s.customSnowman.x, s.player.y - s.customSnowman.y) < 34
        ),
    });

    for (const g of s.guests) {
      if (!g.arrived && g.x < -12) continue;
      drawables.push({
        y: g.y,
        draw: () =>
          drawPixelCharacter(
            ctx,
            g.archetype,
            g.x,
            g.y,
            g.facing,
            g.pose,
            g.walkPhase,
            t,
            g.id === 'trouble_cat'
          ),
      });
    }

    drawables.push({
      y: s.player.y,
      draw: () => this.drawPlayer(ctx, s.player, t, s.playerPoseOverride),
    });

    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.draw();

    // 7. Dragged Furniture Ghost Preview (Sims-style live cursor placement!)
    if (s.draggingItem) {
      this.drawDragGhost(
        ctx,
        s.draggingItem,
        s.dragWorldX,
        s.dragWorldY,
        s.dragValid,
        t,
        s
      );
    }

    // 8. Heavy Snowfall Outside + Playful Thrown Snowballs
    this.drawOutdoorSnow(ctx, s.snowflakes);
    this.drawSnowballs(ctx, s.snowballs);

    // 9. Crafted Lighting Pass (reacts to Power Outage, Fireplace, Lamps & Light Theme!)
    this.applyLighting(ctx, t, s);

    // 9b. Un-dimmed Bright Beacons for Active Emergencies & Pending Chores
    if (s.powerOut) {
      this.drawFuseBoxBeacon(ctx, t);
    }
    if (s.brokenLight) {
      this.drawBrokenLightBeacon(ctx, t);
    }
    this.drawChoreBeacons(ctx, t, s);

    // 10. Confetti, Guest Bubbles & Toasts
    this.drawConfetti(ctx, s.confetti);
    for (const g of s.guests) {
      if (g.arrived && g.bubble !== 'none') {
        this.drawBubble(ctx, g, t);
      }
    }
    this.drawToasts(ctx, s.toasts);
    this.drawPlayerSpacePrompt(ctx, s.player, t);

    ctx.restore();

    // 11. Nostalgic Postcard Photo Filter & Camera Shutter Flash (screen space)
    if (s.postcardFilter) {
      this.applyPostcardFilter(ctx, s.postcardFilter);
    }
    if (s.cameraFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 252, 245, ${Math.min(1, s.cameraFlash)})`;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.restore();
    }
  }

  private drawSnowyYard(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    const doorOpenTimer = s.doorOpenTimer;
    const secretFound = s.secretCrateFound;

    // 1. Multi-band Winter Night Sky + Distant Aurora Hint
    ctx.fillStyle = '#070E24';
    ctx.fillRect(0, 0, 150, 34);
    ctx.fillStyle = '#0D193C';
    ctx.fillRect(0, 34, 150, 32);
    ctx.fillStyle = '#152859';
    ctx.fillRect(0, 66, 150, 34);

    // Subtle soft emerald-blue winter aurora ribbon
    ctx.fillStyle = 'rgba(52, 211, 153, 0.08)';
    ctx.fillRect(6, 20, 84, 6);
    ctx.fillRect(20, 16, 56, 4);

    // Prominent Luminous Full Winter Moon with soft glow halo & pixel craters
    const mx = 114;
    const my = 21;
    ctx.fillStyle = 'rgba(254, 249, 195, 0.12)';
    ctx.fillRect(mx - 12, my - 12, 24, 24);
    ctx.fillStyle = 'rgba(254, 249, 195, 0.22)';
    ctx.fillRect(mx - 9, my - 9, 18, 18);
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(mx - 6, my - 7, 12, 14);
    ctx.fillRect(mx - 7, my - 6, 14, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(mx - 5, my - 5, 8, 8);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(mx + 1, my - 3, 3, 2);
    ctx.fillRect(mx - 3, my + 2, 2, 2);

    // Twinkling stars in winter night sky
    for (const [sx, sy, big] of [
      [14, 12, 1], [38, 18, 0], [58, 10, 1], [82, 14, 0],
      [26, 38, 0], [92, 34, 1], [138, 14, 1], [70, 44, 0],
    ]) {
      const twinkle = Math.sin(t * 2.8 + sx) > 0;
      ctx.fillStyle = twinkle ? '#FFFBEB' : '#94A3B8';
      ctx.fillRect(sx, sy, big && twinkle ? 1.5 : 1, big && twinkle ? 1.5 : 1);
    }

    // Soft Drifting Winter Night Clouds (clipped to sky band)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 150, 74);
    ctx.clip();
    const clouds = [
      { baseX: 18, y: 24, w: 30, speed: 3.4 },
      { baseX: 84, y: 42, w: 36, speed: 2.2 },
      { baseX: 132, y: 15, w: 26, speed: 4.1 },
    ];
    for (const c of clouds) {
      const cx = ((c.baseX + t * c.speed) % 190) - 36;
      ctx.fillStyle = 'rgba(30, 58, 95, 0.72)';
      ctx.fillRect(Math.round(cx), c.y, c.w, 6);
      ctx.fillRect(Math.round(cx + 5), c.y - 4, c.w - 10, 5);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.52)';
      ctx.fillRect(Math.round(cx + 2), c.y - 1, c.w - 4, 4);
      ctx.fillRect(Math.round(cx + 7), c.y - 4, c.w - 14, 3);
      // Moonlit silver top edge
      ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
      ctx.fillRect(Math.round(cx + 8), c.y - 4, c.w - 16, 1.5);
    }
    ctx.restore();

    // Distant Snowy Forest Horizon Ridge (y: 72..98)
    ctx.fillStyle = '#1E3A5F';
    for (let hx = 0; hx < 150; hx += 10) {
      const peak = 72 + ((hx * 7) % 14);
      ctx.fillRect(hx, peak, 10, 98 - peak);
      ctx.fillStyle = '#93C5FD';
      ctx.fillRect(hx + 2, peak, 6, 2);
      ctx.fillStyle = '#1E3A5F';
    }

    // 2. Layered Deep Snowdrifts across front yard (y: 94..315)
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, 94, 150, 221);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 102, 148, 213);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 110, 144, 205);

    // Subtle contoured snowdrifts & icy shadows
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(14, 150, 42, 4);
    ctx.fillRect(58, 198, 56, 4);
    ctx.fillRect(22, 272, 66, 4);
    ctx.fillRect(88, 242, 48, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(18, 148, 34, 2);
    ctx.fillRect(62, 196, 46, 2);
    ctx.fillRect(26, 270, 56, 2);

    // Stepping-stone Winter Garden Path curving to Exterior Porch Steps (x=98)
    const stones: Array<[number, number, number, number]> = [
      [86, 149, 9, 6],
      [73, 152, 10, 6],
      [60, 155, 9, 6],
      [46, 159, 10, 6],
      [32, 163, 9, 5],
      [18, 166, 10, 5],
      // Short snowy path connecting upper snowy street lane down onto the front porch
      [122, 106, 9, 5],
      [122, 118, 9, 5],
    ];
    for (const [sx, sy, sw, sh] of stones) {
      ctx.fillStyle = '#64748B';
      ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(sx + 1, sy + 1, sw - 2, sh - 2);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(sx + 1, sy + 1, sw - 3, 1.5);
    }

    // Sparse Passersby strolling along the upper snowy lane above the fence & trees
    for (const rp of s.roadPassersby) {
      drawPixelCharacter(
        ctx,
        rp.archetype,
        rp.x,
        rp.y,
        rp.dirX,
        rp.waved ? 'wave' : 'walk',
        rp.walkPhase,
        t
      );
      if (rp.carryingLantern) {
        const lhx = Math.round(rp.x + (rp.dirX >= 0 ? 7 : -9));
        const lhy = Math.round(rp.y - 12);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(lhx, lhy, 3, 4);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(lhx + 0.5, lhy + 1, 2, 2.5);
      }
    }

    // Cozy Snow-Capped Wooden Yard Fence along top yard edge (x: 6..110, y: 96..110)
    ctx.fillStyle = '#3B1E0D';
    ctx.fillRect(6, 101, 104, 2);
    ctx.fillRect(6, 106, 104, 2);
    ctx.fillStyle = '#7C3E18';
    ctx.fillRect(6, 101, 104, 1);
    ctx.fillRect(6, 106, 104, 1);
    for (let fx = 6; fx <= 106; fx += 12) {
      ctx.fillStyle = '#1E0F0A';
      ctx.fillRect(fx - 0.5, 95.5, 5, 14.5);
      ctx.fillStyle = '#6B3E26';
      ctx.fillRect(fx, 96, 4, 13);
      ctx.fillStyle = '#A86231';
      ctx.fillRect(fx + 0.5, 96, 1.5, 13);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(fx - 0.5, 94.5, 5, 2.5);
    }

    // 3. Distant Fence-Line Snowy Evergreen Pines (Yard Pines, Lantern & Mailbox render Y-sorted in drawables)
    this.drawOutdoorSnowyPine(ctx, 24, 106, 0.95);
    this.drawOutdoorSnowyPine(ctx, 84, 100, 0.88);

    // 4. Fresh Snow Footprints Trail & Restored Old Family Sleigh (Positive Opportunity!)
    this.drawFamilySleighAndTracks(ctx, t, s);

    // Firewood Shelter Rack + Split Oak Logs + Chopping Stump & Hatchet
    const wx = WOODPILE_POS.x;
    const wy = WOODPILE_POS.y;
    const playerNearWood =
      Math.hypot(s.player.x - wx, s.player.y - wy) < 36 &&
      s.player.carrying.kind === 'none';

    // Shadow on snow
    ctx.fillStyle = 'rgba(30, 41, 59, 0.25)';
    ctx.fillRect(wx - 16, wy + 5, 32, 4);

    // Highlight border when player is nearby & ready to pick up firewood
    if (playerNearWood) {
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(wx - 13, wy - 10, 26, 17);
    }

    // Timber shelter frame with dark pixel outline
    ctx.fillStyle = '#1E0F0A';
    ctx.fillRect(wx - 12, wy - 9, 24, 15);
    ctx.fillStyle = '#4A220B';
    ctx.fillRect(wx - 11, wy - 8, 22, 13);
    // Snow-dusted roof beam
    ctx.fillStyle = '#7C3E18';
    ctx.fillRect(wx - 12, wy - 9, 24, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(wx - 12, wy - 10, 24, 2);

    // Stacked Split Firewood Logs (6 distinct logs with bark & creamy cut-wood ends!)
    const logCoords: Array<[number, number]> = [
      [wx - 9, wy],
      [wx - 3, wy],
      [wx + 3, wy],
      [wx - 6, wy - 4],
      [wx, wy - 4],
      [wx - 3, wy - 7],
    ];
    for (const [lx, ly] of logCoords) {
      ctx.fillStyle = '#1E0F0A';
      ctx.fillRect(lx - 0.5, ly - 0.5, 7, 4.5);
      ctx.fillStyle = '#5C3521';
      ctx.fillRect(lx, ly, 6, 3.5);
      // Bright cut oak face + inner wood ring
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(lx + 0.5, ly + 0.5, 3, 2.5);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(lx + 1.5, ly + 1.5, 1, 1);
    }

    // Chopping Stump + Pixel Hatchet right beside rack
    ctx.fillStyle = '#1E0F0A';
    ctx.fillRect(wx - 19, wy - 1, 7, 7);
    ctx.fillStyle = '#5C3521';
    ctx.fillRect(wx - 18, wy + 1, 5, 4);
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(wx - 18, wy, 5, 2);
    // Hatchet blade & handle
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(wx - 17, wy - 3, 3, 3);
    ctx.fillStyle = '#78350F';
    ctx.fillRect(wx - 16, wy - 6, 1.5, 4);

    // Sparkling Mystery Snowdrift Mound (Hidden Crate!)
    if (!secretFound) {
      const mx = SECRET_MOUND_POS.x;
      const my = SECRET_MOUND_POS.y;
      ctx.fillStyle = '#BFDBFE';
      ctx.fillRect(mx - 12, my - 4, 24, 9);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(mx - 10, my - 6, 20, 8);
      // Peek of gold ribbon + sparkle
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(mx - 2, my - 5, 4, 2);
      if (Math.sin(t * 6) > 0.1) {
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(mx + 6, my - 9, 2, 2);
        ctx.fillRect(mx - 8, my - 8, 2, 2);
      }
    }

    // Crafted Wooden Front Porch Deck & 3-Tier Exterior Stairs leading into Cabin Door
    this.drawFrontPorchAndStairs(ctx, t);
  }

  private drawFrontPorchAndStairs(
    ctx: CanvasRenderingContext2D,
    t: number
  ): void {
    // 1. Stone Threshold Pad at the foot of the exterior stairs
    ctx.fillStyle = '#475569';
    ctx.fillRect(93, 141, 7, 22);
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(94, 142, 5, 20);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(94, 142, 5, 2);
    ctx.fillStyle = '#64748B';
    ctx.fillRect(94, 151, 5, 1);

    // 2. Soft snow ground shadow beneath Porch & Stairs
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.fillRect(98, 163, 19, 5);
    ctx.fillRect(116, 171, 35, 4);

    // 3. Porch Under-Skirt / Foundation Apron (y: 168..173)
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(116, 167, 34, 6);
    ctx.fillStyle = '#5A2C10';
    ctx.fillRect(117, 168, 32, 4);
    for (let sx = 119; sx < 149; sx += 5) {
      ctx.fillStyle = '#3B1B09';
      ctx.fillRect(sx, 168, 1.5, 4);
    }
    // Snow drift tucked neatly along porch foundation base
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(117, 171.5, 32, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(119, 171, 14, 1.5);
    ctx.fillRect(137, 171, 11, 1.5);

    // 4. Raised Porch Timber Deck (x: 116..150, y: 134..168)
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(115, 133, 35, 36);
    const porchCols = ['#A86231', '#9C5624', '#B86E34', '#8E4D1F'];
    for (let col = 0; col < 8; col++) {
      const px = 116 + col * 4.25;
      ctx.fillStyle = porchCols[col % porchCols.length];
      ctx.fillRect(Math.round(px), 135, 4, 32);
      ctx.fillStyle = '#693716';
      ctx.fillRect(Math.round(px) + 3, 135, 1, 32);
    }
    // Warm sunlit top plank highlight & front edge bevel
    ctx.fillStyle = '#DF9F54';
    ctx.fillRect(116, 135, 33, 1.5);
    ctx.fillStyle = '#C67B42';
    ctx.fillRect(116, 165, 33, 2);
    // Festive crimson welcome mat on porch in front of doorway
    ctx.fillStyle = '#450A0A';
    ctx.fillRect(137, 143, 11, 17);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(138, 144, 9, 15);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(139, 145, 7, 1);
    ctx.fillRect(139, 157, 7, 1);

    // 5. North Porch Railing + Snow-Capped Newel Posts
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(115, 131, 34, 5);
    ctx.fillStyle = '#7C3E18';
    ctx.fillRect(116, 132, 32, 3);
    ctx.fillStyle = '#B86E34';
    ctx.fillRect(116, 132, 32, 1.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(116, 130.5, 32, 1.5);
    // North corner post
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(115, 129, 5, 10);
    ctx.fillStyle = '#9C5624';
    ctx.fillRect(116, 130, 3, 8);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(115, 128, 5, 2);

    // 6. Upgraded 3-Tier Exterior Wooden Staircase (x: 98..116, y: 138..164)
    const steps: Array<{ x: number; y: number; w: number; h: number; topCol: string; riserCol: string }> = [
      { x: 110, y: 139, w: 6, h: 23, topCol: '#B86E34', riserCol: '#693716' },
      { x: 104, y: 140, w: 6, h: 22, topCol: '#A86231', riserCol: '#5A2C10' },
      { x: 98, y: 141, w: 6, h: 21, topCol: '#9C5624', riserCol: '#4A220B' },
    ];
    for (let idx = 0; idx < steps.length; idx++) {
      const st = steps[idx];
      // Outer dark pixel outline + riser drop
      ctx.fillStyle = '#241006';
      ctx.fillRect(st.x - 1, st.y - 1, st.w + 2, st.h + 4);
      // Horizontal stair tread plank face
      ctx.fillStyle = st.topCol;
      ctx.fillRect(st.x, st.y, st.w - 1, st.h);
      // Warm left bevel highlight on each step edge so depth reads clearly
      ctx.fillStyle = '#DF9F54';
      ctx.fillRect(st.x, st.y, 1.5, st.h);
      // Plank grain seams across each tread
      ctx.fillStyle = '#703712';
      for (let py = st.y + 4; py < st.y + st.h - 1; py += 5) {
        ctx.fillRect(st.x + 1, py, st.w - 2, 1);
      }
      // Shadowed vertical riser edge on the left & bottom lip
      ctx.fillStyle = st.riserCol;
      ctx.fillRect(st.x - 1, st.y + 1, 1.5, st.h + 1);
      ctx.fillRect(st.x, st.y + st.h, st.w, 2);
      // Subtle winter frost/snow tufts along outer step corners
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(st.x, st.y, 3, 2);
      ctx.fillRect(st.x, st.y + st.h - 2, 3, 2);
    }

    // Stepped Wooden Stair Handrails / Stringers + Snow-Capped Foot Posts
    // Top rail (y=137..140)
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(97, 137, 20, 4);
    ctx.fillStyle = '#8F5127';
    ctx.fillRect(98, 138, 18, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(98, 136.5, 18, 1.5);
    // Top-foot newel post
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(96, 135, 4.5, 7);
    ctx.fillStyle = '#A86231';
    ctx.fillRect(97, 136, 2.5, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(96, 134, 4.5, 2);

    // Bottom rail (y=161..165)
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(97, 161, 20, 4);
    ctx.fillStyle = '#7C3E18';
    ctx.fillRect(98, 162, 18, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(98, 160.5, 18, 1.5);
    // Bottom-foot newel post
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(96, 159, 4.5, 8);
    ctx.fillStyle = '#9C5624';
    ctx.fillRect(97, 160, 2.5, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(96, 158, 4.5, 2);

    // Warm hanging porch lantern beside cabin doorway
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(132, 114, 6, 7);
    ctx.fillStyle = Math.sin(t * 8) > 0 ? '#FEF08A' : '#FACC15';
    ctx.fillRect(133, 115, 4, 5);
  }

  private drawPorchSouthRail(ctx: CanvasRenderingContext2D): void {
    // South porch railing + corner post drawn in Y-sorted drawables so characters depth-sort around it
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(115, 165, 34, 4.5);
    ctx.fillStyle = '#7C3E18';
    ctx.fillRect(116, 166, 32, 2.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(116, 164.5, 32, 1.5);

    // Front-left corner post with tiny festive holly ribbon
    ctx.fillStyle = '#2B1408';
    ctx.fillRect(115, 161, 5, 11);
    ctx.fillStyle = '#9C5624';
    ctx.fillRect(116, 162, 3, 9);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(115, 160, 5, 2);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(116, 163, 3, 2);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(117, 163.5, 1.5, 1.5);
  }

  private drawYardLantern(ctx: CanvasRenderingContext2D, t: number): void {
    const lx = 74;
    const ly = 138;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.28)';
    ctx.fillRect(lx - 4, ly + 2, 8, 3);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(lx - 2, ly - 1, 4, 4);
    ctx.fillRect(lx - 1, ly - 22, 2, 22);
    ctx.fillRect(lx - 3, ly - 24, 6, 3);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(lx - 3.5, ly - 31, 7, 8);
    const lGlow = Math.sin(t * 7) > -0.2 ? '#FEF08A' : '#FACC15';
    ctx.fillStyle = lGlow;
    ctx.fillRect(lx - 2, ly - 29.5, 4, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(lx - 3.5, ly - 32.5, 7, 2);
  }

  private drawMailbox(ctx: CanvasRenderingContext2D): void {
    // Positioned cleanly on the snow outside the porch apron & Y-sorted so it never clips under house floor
    const mbx = 122;
    const mby = 185;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.26)';
    ctx.fillRect(mbx - 5, mby + 1, 10, 3);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(mbx - 4, mby, 8, 2);
    // Wooden post
    ctx.fillStyle = '#241006';
    ctx.fillRect(mbx - 2, mby - 10, 4, 11);
    ctx.fillStyle = '#8F5127';
    ctx.fillRect(mbx - 1, mby - 10, 2, 10);
    // Mailbox body
    ctx.fillStyle = '#1E0F0A';
    ctx.fillRect(mbx - 6, mby - 17, 12, 8);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(mbx - 5, mby - 16, 10, 6.5);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(mbx - 4, mby - 15, 7, 2.5);
    // Front door latch + little flag + snow cap
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(mbx - 5, mby - 15, 3, 5);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(mbx + 2, mby - 19, 1.5, 4);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(mbx + 3, mby - 19, 2, 1.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(mbx - 5.5, mby - 17.5, 11, 2);
  }

  private ensureCabinShellCache(): void {
    if (this.cabinShellReady) return;
    this.cabinShellReady = true;
    const ctx = this.cabinShellCtx;
    const x0 = 150;
    const y0 = 12;
    const w = 398;
    const h = 288;

    ctx.clearRect(0, 0, WORLD_W, WORLD_H);

    // Outer Stardew Beveled Log Wall Frame
    ctx.fillStyle = '#4A220B';
    ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = '#9C5624';
    ctx.fillRect(x0 + 3, y0 + 3, w - 6, h - 6);
    ctx.fillStyle = '#B86E34';
    ctx.fillRect(x0 + 4, y0 + 4, w - 8, 3);

    const rx = x0 + 8;
    const ry = y0 + 10;
    const rw = w - 16;

    // Upper Back Wall: Grooved Honey-Walnut Panelling
    ctx.fillStyle = '#7D4520';
    ctx.fillRect(rx, ry, rw, 74);
    for (let px = rx; px < rx + rw; px += 6) {
      ctx.fillStyle = px % 12 === 0 ? '#693716' : '#8D5129';
      ctx.fillRect(px, ry, 2, 74);
    }
    ctx.fillStyle = '#4A220B';
    ctx.fillRect(rx, ry, rw, 4);
    ctx.fillRect(rx, ry + 70, rw, 5);
    ctx.fillStyle = '#A86231';
    ctx.fillRect(rx, ry + 4, rw, 2);

    // 4 Carved Wooden Pillars
    for (const px of [186, 294, 376, 504]) {
      ctx.fillStyle = '#4A220B';
      ctx.fillRect(px, ry, 12, 76);
      ctx.fillStyle = '#A86231';
      ctx.fillRect(px + 2, ry + 2, 8, 72);
      ctx.fillStyle = '#C67B42';
      ctx.fillRect(px + 3, ry + 2, 3, 72);
    }

    // Warm Stardew Honey-Oak Vertical Floorboards
    const floorCols = ['#D4944A', '#C8873E', '#DF9F54', '#BF7D36'];
    const fy = ry + 74;
    const fh = 196;
    for (let col = 0; col < Math.floor(rw / 8); col++) {
      const fx = rx + col * 8;
      ctx.fillStyle = floorCols[col % floorCols.length];
      ctx.fillRect(fx, fy, 7, fh);
      ctx.fillStyle = '#9C5C23';
      ctx.fillRect(fx + 7, fy, 1, fh);

      const brk = fy + 24 + ((col * 37) % 120);
      ctx.fillStyle = '#8F501C';
      ctx.fillRect(fx, brk, 7, 1);
      ctx.fillRect(fx, brk + 72 < fy + fh ? brk + 72 : brk - 40, 7, 1);
    }

    // Doormat inside Front Door
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(156, 138, 16, 28);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(158, 140, 12, 24);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(160, 142, 8, 20);

    // Cutout doorway gap on left cabin wall
    ctx.fillStyle = '#8F5322';
    ctx.fillRect(x0, 134, 8, 34);

    // 2 Static Bookcases flanking fireplace
    this.drawBookcase(ctx, 256, 44);
    this.drawBookcase(ctx, 392, 44);
  }

  private drawStardewCabinShell(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    this.ensureCabinShellCache();
    ctx.drawImage(this.cabinShellCache, 0, 0);

    // Front Doorway & Festive Wreath Door (drawn after cabin shell so log wall never clips the frame)
    ctx.fillStyle = '#2B160C';
    ctx.fillRect(145, 124, 11, 46);
    if (s.doorOpenTimer > 0) {
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(146, 126, 9, 42);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(147, 128, 6, 38);
    } else {
      ctx.fillStyle = '#7C4B30';
      ctx.fillRect(146, 126, 9, 42);
      ctx.fillStyle = '#9C5624';
      ctx.fillRect(147, 127, 6, 40);
      // Holiday door wreath & brass knob
      ctx.fillStyle = '#15803D';
      ctx.fillRect(148, 136, 5, 5);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(149, 140, 3, 2);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(152, 149, 1.5, 2.5);
    }

    // 2 Windows overlooking the snowy forest (x=204 & x=440)
    this.drawWindow(ctx, 204, 34, 46, 42, t, s.snowflakes, s.windowsDecorated);
    this.drawWindow(ctx, 440, 34, 46, 42, t, s.snowflakes, s.windowsDecorated);

    // Grand Brick Fireplace centered at x=310..360
    this.drawFireplace(ctx, t, s);

    // Fuse Box on left wall near door (sparks & blinks brightly when powerOut!)
    const fbx = FUSEBOX_POS.x - 6;
    const fby = 52;
    if (s.powerOut) {
      const flash = Math.sin(t * 12) > 0;
      ctx.fillStyle = flash ? '#FEF08A' : '#EF4444';
      ctx.fillRect(fbx - 2, fby - 2, 16, 21);
    }
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(fbx, fby, 12, 17);
    ctx.fillStyle = '#475569';
    ctx.fillRect(fbx + 1, fby + 1, 10, 15);
    // Breaker switches & glowing status LED
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(fbx + 2, fby + 8, 8, 6);
    ctx.fillStyle = s.powerOut
      ? Math.sin(t * 14) > 0
        ? '#FEF08A'
        : '#EF4444'
      : '#22C55E';
    ctx.fillRect(fbx + 3.5, fby + 3, 5, 3.5);
    // Tiny sparks on box when powerOut
    if (s.powerOut && Math.sin(t * 22) > 0.2) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(fbx + 2, fby + 10, 2, 1);
      ctx.fillRect(fbx + 8, fby + 12, 2, 1);
    }

    // Wall String Lights Garland across upper back wall!
    this.drawWallStringLights(ctx, t, s);

    // Wall Sconces
    for (const sx of [296, 378]) {
      ctx.fillStyle = '#4A220B';
      ctx.fillRect(sx, 38, 6, 8);
      if (!s.powerOut) {
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(sx + 1, 34, 4, 5);
      }
    }
  }

  private drawOutdoorSnowyPine(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    scale = 1
  ): void {
    const s = scale;
    // Soft snow shadow at base
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.fillRect(px - Math.round(12 * s), py + Math.round(18 * s), Math.round(24 * s), Math.round(5 * s));

    // Textured bark trunk with dark outline
    ctx.fillStyle = '#1E0F0A';
    ctx.fillRect(px - 3, py + Math.round(10 * s), 6, Math.round(11 * s));
    ctx.fillStyle = '#5C3521';
    ctx.fillRect(px - 2, py + Math.round(10 * s), 4, Math.round(10 * s));
    ctx.fillStyle = '#8F5127';
    ctx.fillRect(px - 1, py + Math.round(11 * s), 1.5, Math.round(8 * s));

    // 4 Tapered Scalloped Pine Tiers with Layered Needle Shading + Snow Caps
    const tiers = [
      { dy: Math.round(2 * s), hw: Math.round(15 * s), h: Math.round(11 * s) },
      { dy: Math.round(-7 * s), hw: Math.round(12 * s), h: Math.round(11 * s) },
      { dy: Math.round(-16 * s), hw: Math.round(9 * s), h: Math.round(10 * s) },
      { dy: Math.round(-24 * s), hw: Math.round(5.5 * s), h: Math.round(9 * s) },
    ];

    for (const tr of tiers) {
      for (let dy = 0; dy < tr.h; dy++) {
        const w = Math.max(2, Math.round(((dy + 1.5) / tr.h) * tr.hw * 2));
        const lx = px - Math.floor(w / 2);
        const yPos = py + tr.dy + dy;

        // Crisp dark evergreen outline
        ctx.fillStyle = '#062312';
        ctx.fillRect(lx - 0.5, yPos, w + 1, 1);

        // Deep pine shadow -> mid evergreen -> sunlit needle top
        ctx.fillStyle = dy >= tr.h - 2 ? '#0F3D22' : dy <= 3 ? '#15803D' : '#166534';
        ctx.fillRect(lx, yPos, w, 1);

        // Textured pine bough highlights on left/center needles
        if (dy > 2 && dy < tr.h - 2 && w >= 6) {
          ctx.fillStyle = '#22C55E';
          ctx.fillRect(lx + 1, yPos, Math.max(1, Math.floor(w * 0.3)), 1);
        }

        // Fluffy scalloped snow blankets resting on top slopes of each tier
        if (dy < 3) {
          ctx.fillStyle = dy === 0 ? '#FFFFFF' : '#DBEAFE';
          ctx.fillRect(lx, yPos, w, 1);
        } else if (dy === 3 && w >= 8) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(lx + 1, yPos, 2, 1);
          ctx.fillRect(lx + w - 3, yPos, 2, 1);
        }
      }
    }
    // Snow-tipped top spire
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px - 1, py + Math.round(-25 * s), 2, 2);
  }

  private drawBookcase(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    // 1. Crisp outer walnut outline + carved cornice crown + stubby feet
    ctx.fillStyle = '#241006';
    ctx.fillRect(x - 1, y - 1, 36, 54);
    // Stubby wooden feet
    ctx.fillRect(x + 2, y + 52, 5, 2);
    ctx.fillRect(x + 27, y + 52, 5, 2);

    // Carved cornice header molding
    ctx.fillStyle = '#8F5127';
    ctx.fillRect(x, y, 34, 4);
    ctx.fillStyle = '#B86E34';
    ctx.fillRect(x + 1, y + 0.5, 32, 1.5);
    ctx.fillStyle = '#4A220B';
    ctx.fillRect(x + 1, y + 3.5, 32, 1);

    // Side beveled oak stiles with vertical woodgrain
    ctx.fillStyle = '#9C5624';
    ctx.fillRect(x, y + 4, 34, 48);
    ctx.fillStyle = '#B86E34';
    ctx.fillRect(x + 1, y + 4, 1.5, 47);
    ctx.fillRect(x + 31.5, y + 4, 1.5, 47);

    // Recessed interior backing with subtle vertical planks
    ctx.fillStyle = '#36180B';
    ctx.fillRect(x + 3, y + 5, 28, 45);
    for (let px = x + 6; px < x + 30; px += 5) {
      ctx.fillStyle = '#472110';
      ctx.fillRect(px, y + 5, 1, 45);
    }

    // 3 Detailed Shelves with varied books, spine bands, leaning tome & cozy props
    const spinePalettes = [
      { body: '#DC2626', light: '#EF4444', band: '#FEF08A' },
      { body: '#15803D', light: '#22C55E', band: '#FFF8F6' },
      { body: '#2563EB', light: '#60A5FA', band: '#FACC15' },
      { body: '#FFF8F6', light: '#FFFFFF', band: '#DC2626' },
      { body: '#B45309', light: '#F59E0B', band: '#FEF9C3' },
      { body: '#7C2D12', light: '#EA580C', band: '#FDE68A' },
    ];

    for (let row = 0; row < 3; row++) {
      const shelfY = y + 18 + row * 15;
      // Top shadow inside compartment
      ctx.fillStyle = '#241006';
      ctx.fillRect(x + 3, shelfY - 13, 28, 1.5);

      // Draw books + special cozy props on each shelf
      for (let k = 0; k < 6; k++) {
        const bx = x + 4 + k * 4.5;
        // Shelf 1 slot 5: little golden snowglobe/candle prop!
        if (row === 0 && k === 5) {
          ctx.fillStyle = '#78350F';
          ctx.fillRect(bx, shelfY - 3, 4, 3);
          ctx.fillStyle = '#BAE6FD';
          ctx.fillRect(bx + 0.5, shelfY - 7, 3, 4);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bx + 1, shelfY - 6, 1, 1);
          continue;
        }
        // Shelf 2 slot 0: tiny winter holly pot!
        if (row === 1 && k === 0) {
          ctx.fillStyle = '#9A442E';
          ctx.fillRect(bx + 0.5, shelfY - 4, 3.5, 4);
          ctx.fillStyle = '#16A34A';
          ctx.fillRect(bx, shelfY - 7, 4.5, 3);
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(bx + 1.5, shelfY - 6, 1.5, 1.5);
          continue;
        }
        // Shelf 3 slot 4-5: stacked horizontal books + scroll!
        if (row === 2 && k === 4) {
          ctx.fillStyle = '#1E0F0A';
          ctx.fillRect(bx, shelfY - 6, 8, 6);
          ctx.fillStyle = '#15803D';
          ctx.fillRect(bx + 0.5, shelfY - 3, 7, 2.5);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(bx + 1, shelfY - 5.5, 6, 2);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(bx + 2, shelfY - 4.5, 4, 1);
          break;
        }

        const pal = spinePalettes[(k + row * 2) % spinePalettes.length];
        const bh = 8 + ((k + row) % 4);
        const bw = 3.5;

        // Crisp dark outline + colored spine + highlight edge + gold title band
        ctx.fillStyle = '#1E0F0A';
        ctx.fillRect(bx - 0.5, shelfY - bh - 0.5, bw + 1, bh + 0.5);
        ctx.fillStyle = pal.body;
        ctx.fillRect(bx, shelfY - bh, bw, bh);
        ctx.fillStyle = pal.light;
        ctx.fillRect(bx, shelfY - bh, 1, bh);
        ctx.fillStyle = pal.band;
        ctx.fillRect(bx + 0.5, shelfY - bh + 2, bw - 1, 1.5);
      }

      // Beveled wooden shelf plank
      ctx.fillStyle = '#241006';
      ctx.fillRect(x + 2, shelfY + 2, 30, 1);
      ctx.fillStyle = '#7C3E18';
      ctx.fillRect(x + 2, shelfY, 30, 2);
      ctx.fillStyle = '#B86E34';
      ctx.fillRect(x + 2, shelfY, 30, 1);
    }
  }

  private drawWindow(
    ctx: CanvasRenderingContext2D,
    wx: number,
    wy: number,
    ww: number,
    wh: number,
    t: number,
    snowflakes: Snowflake[],
    decorated: boolean
  ): void {
    // Deep beveled timber window frame + exterior snow sill
    ctx.fillStyle = '#241006';
    ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
    ctx.fillStyle = '#6B3E26';
    ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
    ctx.fillStyle = '#9C5624';
    ctx.fillRect(wx - 2, wy - 2, ww + 4, 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();

    // Moonlit snowy pine skyline visible outside window
    ctx.fillStyle = '#0D193C';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(wx + 4, wy + 18, 8, 16);
    ctx.fillRect(wx + 32, wy + 15, 10, 19);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(wx, wy + wh - 10, ww, 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(wx, wy + wh - 10, ww, 2);

    for (const f of snowflakes) {
      const fx = wx + ((f.x + wx) % ww);
      const fy = wy + (f.y % wh);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(fx), Math.round(fy), f.size, f.size);
    }

    // Subtle frosty diagonal glass reflection streaks
    ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
    ctx.fillRect(wx + 4, wy + 4, 2, 10);
    ctx.fillRect(wx + 7, wy + 4, 1, 6);
    ctx.restore();

    // Inner mullions
    ctx.fillStyle = '#3B1E0D';
    ctx.fillRect(wx + Math.floor(ww / 2) - 1.5, wy, 3, wh);
    ctx.fillRect(wx, wy + Math.floor(wh / 2) - 1.5, ww, 3);
    ctx.fillStyle = '#8F5127';
    ctx.fillRect(wx + Math.floor(ww / 2) - 0.5, wy, 1, wh);
    ctx.fillRect(wx, wy + Math.floor(wh / 2) - 0.5, ww, 1);

    // Bottom interior wooden windowsill
    ctx.fillStyle = '#241006';
    ctx.fillRect(wx - 5, wy + wh + 2, ww + 10, 4);
    ctx.fillStyle = '#B86E34';
    ctx.fillRect(wx - 4, wy + wh + 2, ww + 8, 2);

    if (decorated) {
      // 1. Brass Curtain Rod + Golden Finials across top
      ctx.fillStyle = '#241006';
      ctx.fillRect(wx - 8, wy - 5.5, ww + 16, 3);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(wx - 7, wy - 5, ww + 14, 2);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(wx - 9, wy - 5.5, 2.5, 3);
      ctx.fillRect(wx + ww + 6.5, wy - 5.5, 2.5, 3);

      // 2. Draped Velvet Crimson Curtains (gathered hourglass shape with gold tie-backs & white trim!)
      for (const isRight of [false, true]) {
        const baseOuterX = isRight ? wx + ww + 5 : wx - 5;
        for (let row = 0; row < wh + 3; row++) {
          const cy = wy - 3 + row;
          // Hourglass taper: wide at top & bottom, cinched at tie-back waist (row ~22)
          const waistDist = Math.abs(row - 23);
          const curW = row < 7 ? 12 : Math.round(6 + (waistDist / 23) * 5.5);
          const xStart = isRight ? baseOuterX - curW : baseOuterX;

          // Dark velvet outline
          ctx.fillStyle = '#241006';
          ctx.fillRect(xStart - 0.5, cy, curW + 1, 1);
          // Rich crimson fold base
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(xStart, cy, curW, 1);
          // Pleated fabric highlight ridges
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(xStart + 1.5, cy, Math.max(1, curW - 3), 1);
          if (curW >= 8) {
            ctx.fillStyle = '#F87171';
            ctx.fillRect(xStart + (isRight ? curW - 3.5 : 2.5), cy, 1.5, 1);
          }
          // Crisp snowy white lace edge along inner curtain border
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(isRight ? xStart : xStart + curW - 1.5, cy, 1.5, 1);
        }

        // Golden Ribbon Tie-Back Bow at the pinched waist!
        const tieY = wy + 20;
        const tieX = isRight ? baseOuterX - 7 : baseOuterX - 0.5;
        ctx.fillStyle = '#78350F';
        ctx.fillRect(tieX - 0.5, tieY - 0.5, 8.5, 3);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(tieX, tieY, 7.5, 2);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(tieX + 2, tieY, 3, 1);
      }

      // 3. Scalloped Festive Top Valance Pelmet with White Pom-Pom Fringe
      ctx.fillStyle = '#241006';
      ctx.fillRect(wx - 5, wy - 4, ww + 10, 7.5);
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(wx - 4, wy - 3.5, ww + 8, 6);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(wx - 3, wy - 3, ww + 6, 4);
      for (let sx = wx - 4; sx < wx + ww + 3; sx += 5) {
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(sx, wy + 2, 4, 2);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(sx + 1, wy + 3.5, 2, 1.5);
      }

      // 4. Lush Festive Holly Wreath with Red Ribbon Bow in center glass
      const wcx = wx + Math.floor(ww / 2);
      const wcy = wy + 12;
      ctx.fillStyle = '#062312';
      ctx.fillRect(wcx - 5.5, wcy - 5.5, 11, 11);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(wcx - 4.5, wcy - 4.5, 9, 9);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(wcx - 3.5, wcy - 4.5, 4, 2);
      ctx.fillStyle = '#0D193C';
      ctx.fillRect(wcx - 2, wcy - 2, 4, 4);
      // Red ribbon bow & holly berries
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(wcx - 2, wcy + 3, 4, 2.5);
      ctx.fillRect(wcx - 3, wcy + 5, 2, 2);
      ctx.fillRect(wcx + 1, wcy + 5, 2, 2);
      ctx.fillRect(wcx - 3.5, wcy - 1, 1.5, 1.5);
      ctx.fillRect(wcx + 2, wcy - 2.5, 1.5, 1.5);
      if (Math.sin(t * 4) > 0) {
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(wcx - 3, wcy - 3, 1, 1);
        ctx.fillRect(wcx + 2, wcy + 1, 1, 1);
      }
    }
  }

  private drawFireplace(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    const fx = 308;
    const fw = 54;
    // Brick Chimney Breast
    ctx.fillStyle = '#5C2E20';
    ctx.fillRect(fx, 20, fw, 76);
    for (let r = 0; r < 9; r++) {
      const sy = 22 + r * 8;
      for (let c = 0; c < 4; c++) {
        const sx = fx + 2 + c * 13 + (r % 2) * 3;
        const sw = Math.min(11, fx + fw - 2 - sx);
        if (sw < 3) continue;
        ctx.fillStyle = (r + c) % 2 === 0 ? '#9A442E' : '#853927';
        ctx.fillRect(sx, sy, sw, 6);
      }
    }

    // Mantle shelf
    ctx.fillStyle = '#4A220B';
    ctx.fillRect(fx - 4, 60, fw + 8, 6);
    ctx.fillStyle = '#B86E34';
    ctx.fillRect(fx - 3, 61, fw + 6, 3);

    // Hanging Christmas Stockings!
    if (s.stockingsHung) {
      for (let i = 0; i < 4; i++) {
        const sx = fx + 6 + i * 12;
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(sx, 66, 5, 2);
        ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#16A34A';
        ctx.fillRect(sx + 1, 68, 3, 5);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(sx + 1, 72, 5, 2);
      }
    }

    // Firebox opening
    ctx.fillStyle = '#180E0D';
    ctx.fillRect(fx + 10, 70, 34, 26);

    // Stone Hearth Apron
    ctx.fillStyle = '#78716C';
    ctx.fillRect(fx + 2, 95, fw - 4, 8);

    // Logs & Flames (if lit!)
    ctx.fillStyle = '#451A03';
    ctx.fillRect(fx + 15, 89, 24, 4);
    if (s.fireplaceLit) {
      const power = Math.max(0.2, s.warmth / 100);
      const fh = Math.round(7 + power * 12);
      for (let i = 0; i < 4; i++) {
        const bx = fx + 16 + i * 6;
        const h = fh + Math.round(Math.sin(t * 12 + i) * 2);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(bx - 1, 91 - h, 5, h);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(bx, 91 - Math.round(h * 0.6), 3, Math.round(h * 0.6));
      }
    }

    for (const e of s.embers) {
      ctx.globalAlpha = Math.max(0, e.life / e.maxLife);
      ctx.fillStyle = e.color;
      ctx.fillRect(Math.round(e.x), Math.round(e.y), 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  private drawWallStringLights(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    const pal = CHRISTMAS_CYCLE_PALETTE;
    const cyclePhase = Math.floor(t * 2.2);
    for (let lx = 166; lx < 524; lx += 8) {
      const sag = Math.round(Math.sin(((lx - 166) % 64) / 64 * Math.PI) * 4);
      const ly = 26 + sag;
      ctx.fillStyle = '#14532D';
      ctx.fillRect(lx, ly, 8, 2);

      // If brokenLight event is active, the right segment (lx > 406) snaps & sparks visibly!
      const isBrokenSegment = s.brokenLight && lx > 406;
      if (s.powerOut || isBrokenSegment) {
        if (isBrokenSegment) {
          // Burnt dark bulb + dangling wire hint
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(lx + 2, ly + 2, 3, 3);
          if ((lx === 414 || lx === 454 || lx === 494) && Math.sin(t * 16 + lx) > 0) {
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(lx + 1, ly + 3, 2, 2);
            ctx.fillStyle = '#EF4444';
            ctx.fillRect(lx + 3, ly + 5, 1.5, 1.5);
          }
        }
        continue;
      }
      const blink = Math.sin(t * 5 + lx * 0.3) > -0.45;
      if (blink) {
        ctx.fillStyle = pal[(((lx / 8) | 0) + cyclePhase) % pal.length];
        ctx.fillRect(lx + 2, ly + 2, 3, 3);
      }
    }
  }

  private drawPlacementGrid(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = 'rgba(255, 248, 246, 0.16)';
    for (let x = HOUSE_BOUNDS.minX; x <= HOUSE_BOUNDS.maxX; x += 16) {
      for (let y = HOUSE_BOUNDS.minY; y <= HOUSE_BOUNDS.maxY; y += 16) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  private drawDragGhost(
    ctx: CanvasRenderingContext2D,
    item: PlacedFurniture,
    wx: number,
    wy: number,
    valid: boolean,
    t: number,
    s: StardewRenderState
  ): void {
    const fp = getItemFootprint(item.type, item.rotation);
    ctx.save();
    ctx.fillStyle = valid ? 'rgba(34, 197, 94, 0.32)' : 'rgba(239, 68, 68, 0.38)';
    ctx.strokeStyle = valid ? '#4ADE80' : '#F87171';
    ctx.lineWidth = 1;
    ctx.fillRect(Math.round(wx - fp.w / 2), Math.round(wy - fp.h + 4), fp.w, fp.h);
    ctx.strokeRect(Math.round(wx - fp.w / 2) + 0.5, Math.round(wy - fp.h + 4) + 0.5, fp.w, fp.h);
    ctx.globalAlpha = 0.85;
    this.drawPlaceableItem(ctx, { ...item, x: wx, y: wy }, t, s, true);
    ctx.restore();
  }

  private drawPlaceableItem(
    ctx: CanvasRenderingContext2D,
    item: PlacedFurniture,
    t: number,
    s: StardewRenderState,
    selected: boolean
  ): void {
    const x = Math.round(item.x);
    const y = Math.round(item.y);
    const rot = item.rotation;
    const sideways = rot === 1 || rot === 3;

    if (selected) {
      const fp = getItemFootprint(item.type, rot);
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1;
      ctx.strokeRect(
        x - Math.floor(fp.w / 2) - 1.5,
        y - fp.h + 2.5,
        fp.w + 3,
        fp.h + 2
      );
    }

    switch (item.type) {
      case 'rug_red':
      case 'rug_green': {
        const w = sideways ? 36 : 60;
        const h = sideways ? 60 : 36;
        const rx = x - Math.floor(w / 2);
        const ry = y - Math.floor(h / 2);
        const isRed = item.type === 'rug_red';
        const dark = isRed ? '#7F1D1D' : '#0B4622';
        const main = isRed ? '#B91C1C' : '#15803D';
        const inner = isRed ? '#DC2626' : '#16A34A';
        const trim = isRed ? '#FFF8F6' : '#FDE047';
        const accent = isRed ? '#FACC15' : '#FFF8F6';

        // Subtle shadow border
        ctx.fillStyle = 'rgba(18, 8, 5, 0.22)';
        ctx.fillRect(rx - 1, ry + 1, w + 2, h);

        // Woven tassels along the short ends (or top/bottom when vertical)
        if (sideways) {
          for (let tx = rx + 2; tx < rx + w - 2; tx += 3) {
            ctx.fillStyle = trim;
            ctx.fillRect(tx, ry - 2.5, 1.5, 2.5);
            ctx.fillRect(tx, ry + h, 1.5, 2.5);
          }
        } else {
          for (let ty = ry + 2; ty < ry + h - 2; ty += 3) {
            ctx.fillStyle = trim;
            ctx.fillRect(rx - 2.5, ty, 2.5, 1.5);
            ctx.fillRect(rx + w, ty, 2.5, 1.5);
          }
        }

        // Outer rug frame + woven inner bands
        ctx.fillStyle = dark;
        ctx.fillRect(rx, ry, w, h);
        ctx.fillStyle = main;
        ctx.fillRect(rx + 1, ry + 1, w - 2, h - 2);
        ctx.fillStyle = trim;
        ctx.fillRect(rx + 3, ry + 3, w - 6, h - 6);
        ctx.fillStyle = main;
        ctx.fillRect(rx + 4.5, ry + 4.5, w - 9, h - 9);
        ctx.fillStyle = inner;
        ctx.fillRect(rx + 6, ry + 6, w - 12, h - 12);

        // Corner floral motifs
        ctx.fillStyle = accent;
        ctx.fillRect(rx + 7, ry + 7, 3, 3);
        ctx.fillRect(rx + w - 10, ry + 7, 3, 3);
        ctx.fillRect(rx + 7, ry + h - 10, 3, 3);
        ctx.fillRect(rx + w - 10, ry + h - 10, 3, 3);

        // Center diamond snowflake medallion
        ctx.fillStyle = trim;
        ctx.fillRect(x - 6, y - 1, 12, 2);
        ctx.fillRect(x - 4, y - 3, 8, 6);
        ctx.fillRect(x - 1, y - 5, 2, 10);
        ctx.fillStyle = accent;
        ctx.fillRect(x - 2, y - 2, 4, 4);
        break;
      }

      case 'tree': {
        // Grand Stardew Christmas Tree with quilted skirt, tinsel garland & glowing bulbs
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 16, y - 2, 32, 6);
        // Quilted crimson & white tree skirt
        ctx.fillStyle = '#450A0A';
        ctx.fillRect(x - 13, y - 5, 26, 7);
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x - 12, y - 4, 24, 5);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 11, y - 3, 22, 1.5);

        // Trunk
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 3.5, y - 11.5, 7, 10);
        ctx.fillStyle = '#6B3E26';
        ctx.fillRect(x - 3, y - 11, 6, 9);
        ctx.fillStyle = '#9C5624';
        ctx.fillRect(x - 1, y - 11, 2, 9);

        const tiers = [
          { dy: -23, hw: 19, h: 15 },
          { dy: -35, hw: 15, h: 14 },
          { dy: -46, hw: 11, h: 13 },
          { dy: -55, hw: 7, h: 11 },
        ];
        for (const tr of tiers) {
          for (let dy = 0; dy < tr.h; dy++) {
            const w = Math.max(2, Math.round(((dy + 2) / tr.h) * tr.hw * 2));
            const lx = x - Math.floor(w / 2);
            ctx.fillStyle = '#062312';
            ctx.fillRect(lx - 0.5, y + tr.dy + dy, w + 1, 1);
            ctx.fillStyle = dy > tr.h - 3 ? '#14532D' : dy < 4 ? '#22C55E' : '#15803D';
            ctx.fillRect(lx, y + tr.dy + dy, w, 1);
            // Soft branch highlight on left sunlit half
            if (dy >= 3 && dy < tr.h - 2 && w > 6) {
              ctx.fillStyle = '#16A34A';
              ctx.fillRect(lx + 1, y + tr.dy + dy, Math.floor(w * 0.45), 1);
            }
          }
          // Pine needle fringe scallops along bottom of each tier
          for (let nx = -tr.hw + 2; nx <= tr.hw - 3; nx += 4) {
            ctx.fillStyle = '#062312';
            ctx.fillRect(x + nx - 0.5, y + tr.dy + tr.h - 0.5, 2.5, 2);
            ctx.fillStyle = '#14532D';
            ctx.fillRect(x + nx, y + tr.dy + tr.h - 1, 1.5, 1.5);
          }
        }

        // Golden beaded tinsel garland swags
        if (!s.treeMessed) {
          const garlandPts = [
            [-11, -16], [-7, -14], [-3, -13], [1, -13], [5, -14], [9, -16],
            [-8, -28], [-4, -26], [0, -25], [4, -26], [8, -28],
            [-5, -39], [-2, -37], [1, -37], [4, -39],
          ];
          for (const [gx, gy] of garlandPts) {
            ctx.fillStyle = '#FACC15';
            ctx.fillRect(x + gx, y + gy, 2, 1.5);
          }
        }

        // Ornaments & Continuous Multi-Color Cycling Christmas Lights
        const pal = CHRISTMAS_CYCLE_PALETTE;
        const cyclePhase = Math.floor(t * 2.2);
        const bulbs = [
          [-10, -16], [8, -15], [-4, -21], [6, -25],
          [-8, -32], [5, -36], [-2, -43], [3, -49], [-5, -13], [3, -19],
        ];
        for (let i = 0; i < bulbs.length; i++) {
          const [bx, by] = bulbs[i];
          const shift = s.treeMessed ? (i % 2 === 0 ? 3 : -3) : 0;
          if (!s.powerOut && !s.treeMessed) {
            const twinkle = Math.sin(t * 5 + i * 1.1) > -0.35;
            ctx.fillStyle = '#072714';
            ctx.fillRect(x + bx - 0.5, y + by - 0.5, 4, 4);
            ctx.fillStyle = twinkle ? pal[(i + cyclePhase) % pal.length] : '#B91C1C';
            ctx.fillRect(x + bx, y + by, 3, 3);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(x + bx + 0.5, y + by + 0.5, 1, 1);
          } else {
            ctx.fillStyle = i % 2 === 0 ? '#991B1B' : '#CBD5E1';
            ctx.fillRect(x + bx + shift, y + by + 2, 2, 2);
          }
        }

        if (s.treeMessed) {
          // Fallen baubles on the rug/floor
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(x - 14, y, 3.5, 3.5);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x + 11, y + 1, 3.5, 3.5);
          ctx.fillStyle = '#3B82F6';
          ctx.fillRect(x - 7, y + 2, 3, 3);

          // Unmistakable flickering warning outline & flying sparks around tree!
          const sparkFlash = Math.sin(t * 14) > 0;
          ctx.strokeStyle = sparkFlash ? '#FEF08A' : '#EF4444';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x - 20, y - 62, 40, 64);

          for (let sp = 0; sp < 6; sp++) {
            const ang = t * 5 + sp * 1.05;
            const sx = Math.round(x + Math.cos(ang) * (15 + (sp % 2) * 5));
            const sy = Math.round(y - 32 + Math.sin(ang * 1.3) * 18);
            ctx.fillStyle = sp % 2 === 0 ? '#FEF08A' : '#EF4444';
            ctx.fillRect(sx - 1, sy - 1, 3, 3);
            if (sparkFlash) {
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(sx, sy, 1.5, 1.5);
            }
          }

          // Bouncing "FIX TREE!" badge above topper
          const bob = Math.round(Math.sin(t * 7) * 2);
          ctx.fillStyle = '#140507';
          ctx.fillRect(x - 19, y - 78 + bob, 38, 12);
          ctx.fillStyle = sparkFlash ? '#FEF08A' : '#EF4444';
          ctx.fillRect(x - 18, y - 77 + bob, 36, 10);
          ctx.font = 'bold 5.5px "Silkscreen", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = sparkFlash ? '#450A0A' : '#FFFFFF';
          ctx.fillText('FIX TREE!', x, y - 69.5 + bob);
          ctx.textAlign = 'left';
        }

        // Detailed Five-Pointed Golden Topper Star
        const starOff = s.treeMessed ? (Math.sin(t * 10) > 0 ? 4 : -4) : 0;
        ctx.fillStyle = '#78350F';
        ctx.fillRect(x - 1.5 + starOff, y - 62.5, 3, 9);
        ctx.fillRect(x - 5 + starOff, y - 59.5, 10, 3);
        ctx.fillStyle = s.powerOut ? '#CA8A04' : '#FACC15';
        ctx.fillRect(x - 1 + starOff, y - 62, 2, 8);
        ctx.fillRect(x - 4.5 + starOff, y - 59, 9, 2);
        if (!s.powerOut) {
          ctx.fillStyle = '#FEF9C3';
          ctx.fillRect(x - 1 + starOff, y - 59.5, 2, 2);
        }
        break;
      }

      case 'sofa': {
        if (sideways) {
          // Vertical Side-Profile Sofa (facing Right if rot===1, Left if rot===3)
          const faceRight = rot === 1;
          ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
          ctx.fillRect(x - 10, y - 34, 20, 38);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 10, y - 39, 20, 40);
          ctx.fillStyle = '#5C2E12';
          ctx.fillRect(x - 9, y - 38, 18, 38);
          // Tall tufted backrest along left (rot===1) or right (rot===3)
          const backX = faceRight ? x - 9 : x + 2;
          const seatX = faceRight ? x - 2 : x - 9;
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(backX, y - 36, 7, 34);
          ctx.fillStyle = '#B91C1C';
          ctx.fillRect(backX + 1, y - 35, 5, 15);
          ctx.fillRect(backX + 1, y - 18, 5, 15);
          // Plush crimson seat cushions facing sideways
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(seatX, y - 34, 11, 14);
          ctx.fillRect(seatX, y - 18, 11, 14);
          ctx.fillStyle = '#F87171';
          ctx.fillRect(seatX + 1, y - 34, 9, 2);
          ctx.fillRect(seatX + 1, y - 18, 9, 2);
          // Rolled armrests at top & bottom ends
          ctx.fillStyle = '#4A220B';
          ctx.fillRect(x - 9, y - 38, 18, 4);
          ctx.fillRect(x - 9, y - 4, 18, 4);
          // Throw blanket + pillow
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(seatX + 2, y - 14, 7, 8);
          ctx.fillStyle = '#15803D';
          ctx.fillRect(seatX + 3, y - 12, 5, 2);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(seatX + 2, y - 33, 6, 6);
          break;
        }
        const backView = rot === 2;
        // Shadow + carved wooden bun legs
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 21, y - 1, 42, 4);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 19, y - 3, 4, 4);
        ctx.fillRect(x + 15, y - 3, 4, 4);

        // Mahogany frame & plush tufted backrest
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 22, y - 19, 44, 18);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 21, y - 18, 42, 16);
        ctx.fillStyle = '#8F5127';
        ctx.fillRect(x - 20, y - 18, 40, 2);

        if (backView) {
          // Facing Up/Back toward fireplace/back wall: show solid carved oak & crimson upholstered back
          ctx.fillStyle = '#7F1D1D';
          ctx.fillRect(x - 19, y - 15, 38, 11);
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(x - 18, y - 14, 36, 9);
          ctx.fillStyle = '#4A220B';
          ctx.fillRect(x - 21, y - 12, 3, 10);
          ctx.fillRect(x + 18, y - 12, 3, 10);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 14, y - 16, 8, 5);
          break;
        }

        // Tufted crimson backrest cushions
        ctx.fillStyle = '#991B1B';
        ctx.fillRect(x - 18, y - 16, 36, 9);
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x - 17, y - 15, 16, 7);
        ctx.fillRect(x + 1, y - 15, 16, 7);
        ctx.fillStyle = '#7F1D1D';
        ctx.fillRect(x - 12, y - 12, 1.5, 1.5);
        ctx.fillRect(x - 6, y - 12, 1.5, 1.5);
        ctx.fillRect(x + 5, y - 12, 1.5, 1.5);
        ctx.fillRect(x + 11, y - 12, 1.5, 1.5);

        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 17, y - 8, 16, 5);
        ctx.fillRect(x + 1, y - 8, 16, 5);
        ctx.fillStyle = '#F87171';
        ctx.fillRect(x - 16, y - 8, 14, 1.5);
        ctx.fillRect(x + 2, y - 8, 14, 1.5);

        ctx.fillStyle = '#4A220B';
        ctx.fillRect(x - 21, y - 12, 4, 10);
        ctx.fillRect(x + 17, y - 12, 4, 10);
        ctx.fillStyle = '#A86231';
        ctx.fillRect(x - 20, y - 12, 3, 2);
        ctx.fillRect(x + 17, y - 12, 3, 2);

        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 16, y - 11, 7, 9);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 15, y - 9, 5, 2);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 15, y - 5, 5, 1.5);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(x + 9, y - 13, 6, 5);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x + 10, y - 12, 4, 3);
        break;
      }

      case 'armchair': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 11, y - 1, 22, 4);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 9, y - 3, 3, 3.5);
        ctx.fillRect(x + 6, y - 3, 3, 3.5);

        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 11.5, y - 18.5, 23, 17);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 10.5, y - 17.5, 21, 15);
        if (rot === 2) {
          ctx.fillStyle = '#7F1D1D';
          ctx.fillRect(x - 9.5, y - 16, 19, 12);
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(x - 8, y - 14.5, 16, 9);
          break;
        }
        if (sideways) {
          const faceRight = rot === 1;
          const backX = faceRight ? x - 10 : x + 4;
          const seatX = faceRight ? x - 4 : x - 10;
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(backX, y - 16, 6, 12);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(seatX, y - 11, 13, 7);
          ctx.fillStyle = '#F87171';
          ctx.fillRect(seatX + 1, y - 11, 11, 2);
          ctx.fillStyle = '#8F5127';
          ctx.fillRect(x - 10.5, y - 15, 21, 3);
          ctx.fillRect(x - 10.5, y - 5, 21, 3);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(faceRight ? x - 4 : x - 1, y - 14, 5, 4);
          break;
        }
        ctx.fillStyle = '#991B1B';
        ctx.fillRect(x - 9, y - 16, 18, 11);
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x - 7.5, y - 15, 15, 8);
        ctx.fillStyle = '#8F5127';
        ctx.fillRect(x - 10.5, y - 10, 3, 7);
        ctx.fillRect(x + 7.5, y - 10, 3, 7);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 6, y - 8, 13, 5);
        ctx.fillStyle = '#F87171';
        ctx.fillRect(x - 5, y - 8, 11, 1.5);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x + 1, y - 13, 5, 5);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x + 2, y - 11, 3, 1.5);
        break;
      }

      case 'table': {
        if (sideways) {
          ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
          ctx.fillRect(x - 12, y - 31, 24, 34);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 10, y - 7, 3.5, 8);
          ctx.fillRect(x + 6.5, y - 7, 3.5, 8);
          ctx.fillRect(x - 12, y - 33, 24, 29);
          ctx.fillStyle = '#7C3E18';
          ctx.fillRect(x - 11, y - 7, 22, 2);
          ctx.fillStyle = '#A86231';
          ctx.fillRect(x - 11, y - 32, 22, 25);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 5, y - 30, 10, 21);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 5, y - 27, 10, 2);
          ctx.fillRect(x - 5, y - 13, 10, 2);
          const tblCookies = item.cookiesLeft ?? 6;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x - 3, y - 16, 6, 5);
          if (tblCookies > 0) {
            ctx.fillStyle = '#B45309';
            ctx.fillRect(x - 2, y - 15, 2, 2);
            ctx.fillRect(x + 0.5, y - 14, 2, 2);
          }
          ctx.fillStyle = '#15803D';
          ctx.fillRect(x - 3, y - 22, 6, 2);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 1, y - 24, 2, 2);
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(x - 1, y - 26, 2, 2);
          break;
        }
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 17, y - 1, 34, 4);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 15.5, y - 7, 4.5, 8);
        ctx.fillRect(x + 11, y - 7, 4.5, 8);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 14.5, y - 6, 2.5, 6);
        ctx.fillRect(x + 12, y - 6, 2.5, 6);

        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 18, y - 20, 36, 15);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x - 17, y - 8, 34, 2);
        ctx.fillStyle = '#A86231';
        ctx.fillRect(x - 17, y - 19, 34, 11);
        ctx.fillStyle = '#8F5127';
        ctx.fillRect(x - 17, y - 15, 34, 1);
        ctx.fillRect(x - 17, y - 11, 34, 1);

        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 14, y - 17, 28, 7);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 10, y - 17, 2, 7);
        ctx.fillRect(x + 8, y - 17, 2, 7);

        const tblCookies = item.cookiesLeft ?? 6;
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x + 3, y - 16.5, 8, 5.5);
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(x + 3, y - 12, 8, 1);
        if (tblCookies > 0) {
          ctx.fillStyle = '#B45309';
          ctx.fillRect(x + 4, y - 16, 2.5, 2.5);
          if (tblCookies >= 3) ctx.fillRect(x + 7, y - 16, 2.5, 2.5);
          if (tblCookies >= 5) {
            ctx.fillStyle = '#EF4444';
            ctx.fillRect(x + 5.5, y - 14.5, 2.5, 2);
          }
        } else {
          ctx.fillStyle = '#D97706';
          ctx.fillRect(x + 5, y - 14, 1, 1);
          ctx.fillRect(x + 8, y - 15, 1, 1);
        }
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 10, y - 16, 3, 3);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 9.5, y - 16, 2, 1);
        ctx.fillRect(x - 7, y - 14, 2.5, 2.5);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 3, y - 14, 6, 2);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 1.5, y - 16, 3, 2);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 1, y - 19.5, 2, 3.5);
        if (!s.powerOut || Math.sin(t * 9) > -0.8) {
          const flick = Math.sin(t * 14) > 0 ? 0 : 0.5;
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(x - 1 + flick, y - 21.5, 2, 2);
        }
        break;
      }

      case 'chair': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.3)';
        ctx.fillRect(x - 6, y - 1, 12, 3);
        if (sideways) {
          const faceRight = rot === 1;
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 6, y - 14.5, 12, 15);
          // Vertical backrest on left (rot===1) or right (rot===3)
          ctx.fillStyle = '#5C2E12';
          ctx.fillRect(faceRight ? x - 5 : x + 2, y - 14, 3, 10);
          ctx.fillStyle = '#A86231';
          ctx.fillRect(faceRight ? x - 5 : x + 2, y - 14, 3, 2);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(faceRight ? x - 2 : x - 5, y - 7, 7, 4);
          ctx.fillStyle = '#F87171';
          ctx.fillRect(faceRight ? x - 1 : x - 4, y - 7, 5, 1.5);
          ctx.fillStyle = '#4A220B';
          ctx.fillRect(x - 4.5, y - 3, 2, 3);
          ctx.fillRect(x + 2.5, y - 3, 2, 3);
          break;
        }
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 6.5, y - 14.5, 13, 15);
        if (rot === 2) {
          // Backrest facing camera
          ctx.fillStyle = '#5C2E12';
          ctx.fillRect(x - 5.5, y - 14, 11, 11);
          ctx.fillStyle = '#A86231';
          ctx.fillRect(x - 5.5, y - 14, 11, 2);
          ctx.fillRect(x - 4, y - 11, 2, 7);
          ctx.fillRect(x - 1, y - 11, 2, 7);
          ctx.fillRect(x + 2, y - 11, 2, 7);
          break;
        }
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 5.5, y - 14, 11, 8);
        ctx.fillStyle = '#A86231';
        ctx.fillRect(x - 5.5, y - 14, 11, 2);
        ctx.fillRect(x - 4, y - 12, 2, 5);
        ctx.fillRect(x - 1, y - 12, 2, 5);
        ctx.fillRect(x + 2, y - 12, 2, 5);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 5, y - 7, 10, 4);
        ctx.fillStyle = '#F87171';
        ctx.fillRect(x - 4, y - 7, 8, 1.5);
        ctx.fillStyle = '#4A220B';
        ctx.fillRect(x - 5, y - 3, 2.5, 3);
        ctx.fillRect(x + 2.5, y - 3, 2.5, 3);
        break;
      }

      case 'lamp': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.32)';
        ctx.fillRect(x - 5, y - 1, 10, 3);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 5, y - 3, 10, 4);
        ctx.fillRect(x - 1.5, y - 17, 3, 14);
        ctx.fillRect(x - 6.5, y - 27.5, 13, 11);
        // Turned mahogany pedestal + brass collar
        ctx.fillStyle = '#6B3E26';
        ctx.fillRect(x - 4, y - 2.5, 8, 2.5);
        ctx.fillRect(x - 1, y - 17, 2, 14.5);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 2, y - 17.5, 4, 2);
        ctx.fillRect(x - 1, y - 29, 2, 2); // brass finial

        // Pleated warm fabric lampshade with crimson trim & gold fringe
        ctx.fillStyle = s.powerOut ? '#94A3B8' : '#FEF9C3';
        ctx.fillRect(x - 5.5, y - 26, 11, 8.5);
        ctx.fillStyle = s.powerOut ? '#CBD5E1' : '#FDE047';
        ctx.fillRect(x - 3, y - 25, 1.5, 7);
        ctx.fillRect(x + 1.5, y - 25, 1.5, 7);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 6, y - 27, 12, 2);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 5.5, y - 18, 11, 1.5);
        break;
      }

      case 'snowman': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.32)';
        ctx.fillRect(x - 6, y - 1, 12, 3);
        // Outlined double-sphere silhouette
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(x - 7, y - 10, 14, 10.5);
        ctx.fillRect(x - 5, y - 18, 10, 8.5);
        // Snowy shading + crisp white highlight
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(x - 6, y - 9, 12, 9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 5.5, y - 9.5, 10, 8.5);
        ctx.fillRect(x - 4, y - 17, 8, 7.5);
        // Coal buttons + Twig arms
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(x - 0.5, y - 6.5, 1.5, 1.5);
        ctx.fillRect(x - 0.5, y - 4, 1.5, 1.5);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 8, y - 9, 2.5, 1.5);
        ctx.fillRect(x + 5.5, y - 9, 2.5, 1.5);
        // Striped red/white scarf + hanging tail
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 4.5, y - 10.5, 9, 2.5);
        ctx.fillRect(x + 1, y - 8, 2.5, 4);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 2, y - 10.5, 2, 2.5);
        // Face + carrot nose + top hat with holly berry
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(x - 2.5, y - 15, 1.2, 1.2);
        ctx.fillRect(x + 1, y - 15, 1.2, 1.2);
        ctx.fillStyle = '#F97316';
        ctx.fillRect(x, y - 13.5, 3, 1.5);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(x - 4.5, y - 18.5, 9, 2);
        ctx.fillRect(x - 3, y - 22.5, 6, 4);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 3, y - 19.5, 6, 1);
        ctx.fillStyle = '#16A34A';
        ctx.fillRect(x + 1, y - 21, 2, 2);
        break;
      }

      case 'candy_cane': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.32)';
        ctx.fillRect(x - 5, y - 1, 10, 3);
        // Little brass/crimson floor stand
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 4.5, y - 3, 9, 3.5);
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x - 4, y - 2.5, 8, 2.5);
        // Outlined tall giant candy cane hook
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 2.5, y - 22.5, 9, 4.5);
        ctx.fillRect(x - 2.5, y - 20, 5, 18);
        ctx.fillRect(x + 2, y - 20, 4.5, 5);
        // White glossy sugar shaft
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 2, y - 20, 4, 17.5);
        ctx.fillRect(x - 2, y - 22, 8, 3.5);
        ctx.fillRect(x + 2.5, y - 19.5, 3.5, 4);
        // Peppermint red diagonal stripes
        ctx.fillStyle = '#DC2626';
        for (let cy = y - 19; cy < y - 3; cy += 4.5) {
          ctx.fillRect(x - 2, cy, 4, 2);
        }
        ctx.fillRect(x + 0.5, y - 22, 2.5, 3.5);
        ctx.fillRect(x + 2.5, y - 17.5, 3.5, 2);
        // Festive green velvet bow at stem neck
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 3.5, y - 14, 7, 2.5);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 0.5, y - 14, 1.5, 2.5);
        break;
      }

      case 'gift_pile': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.36)';
        ctx.fillRect(x - 13, y - 1, 26, 3.5);
        if (s.giftsOpened) {
          // Open boxes + colorful wrapping tissue & teddy peeking out!
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 13, y - 8, 12, 8.5);
          ctx.fillRect(x + 1, y - 9, 12, 9.5);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 12, y - 7, 10, 7);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x + 2, y - 8, 10, 8);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(x - 10, y - 10, 6, 3);
          ctx.fillStyle = '#92400E'; // cute plush peeking out
          ctx.fillRect(x + 4, y - 12, 5, 4);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 15, y - 5, 5, 2);
          ctx.fillRect(x + 10, y - 5, 5, 2);
        } else {
          // Back tall cream box with crimson ribbon + gold bow
          ctx.fillStyle = '#241006';
          ctx.fillRect(x, y - 15, 13, 14.5);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x + 1, y - 14, 11, 13);
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(x + 1, y - 11.5, 11, 1.5); // lid overhang shadow
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x + 5.5, y - 14, 2, 13);
          ctx.fillRect(x + 1, y - 9, 11, 2);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x + 4, y - 16, 5, 2);

          // Left crimson box with white ribbon
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 13, y - 11, 12, 11);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 12, y - 10, 10, 9.5);
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(x - 12, y - 7.5, 10, 1);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 8, y - 10, 2, 9.5);
          ctx.fillRect(x - 10, y - 12, 6, 2);

          // Front emerald box with golden bow
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 5, y - 7, 10, 7.5);
          ctx.fillStyle = '#15803D';
          ctx.fillRect(x - 4, y - 6, 8, 6);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 0.5, y - 6, 1.5, 6);
          ctx.fillRect(x - 2.5, y - 7.5, 5, 1.5);
        }
        break;
      }

      case 'piano': {
        if (sideways) {
          const faceRight = rot === 1;
          ctx.fillStyle = 'rgba(18, 8, 5, 0.4)';
          ctx.fillRect(x - 11, y - 33, 22, 36);
          const cabX = faceRight ? x - 11 : x;
          const keyX = faceRight ? x - 1 : x - 7;
          const benchX = faceRight ? x + 5 : x - 11;
          // Upright cabinet vertically
          ctx.fillStyle = '#241006';
          ctx.fillRect(cabX, y - 36, 12, 35);
          ctx.fillStyle = '#5C2E12';
          ctx.fillRect(cabX + 1, y - 35, 10, 33);
          // Vertical ivory & ebony keyboard strip
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(keyX, y - 31, 6, 26);
          ctx.fillStyle = '#0F172A';
          for (let ky = y - 29; ky < y - 7; ky += 4) {
            ctx.fillRect(keyX + 1, ky, 3, 1.5);
          }
          // Velvet bench beside keyboard
          ctx.fillStyle = '#241006';
          ctx.fillRect(benchX, y - 26, 6, 16);
          ctx.fillStyle = '#B91C1C';
          ctx.fillRect(benchX + 1, y - 25, 4, 14);
          if (s.pianoPlayBeacon) {
            const bob = Math.round(Math.sin(t * 6) * 2);
            ctx.fillStyle = '#140507';
            ctx.fillRect(x - 19, y - 47 + bob, 38, 12);
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(x - 18, y - 46 + bob, 36, 10);
            ctx.font = 'bold 5.5px "Silkscreen", monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#7F1D1D';
            ctx.fillText('PLAY PIANO!', x, y - 38.5 + bob);
            ctx.textAlign = 'left';
          }
          break;
        }
        const flip = rot === 2;
        ctx.fillStyle = 'rgba(18, 8, 5, 0.4)';
        ctx.fillRect(x - 18, y - 1, 36, 4);
        // Upright Mahogany Piano Body
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 18, y - 26, 36, 25);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 17, y - 25, 34, 23);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x - 15, y - 23, 30, 10);
        // Top beveled cornice + holly sprig garland
        ctx.fillStyle = '#A86231';
        ctx.fillRect(x - 18, y - 25.5, 36, 2);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 10, y - 23, 20, 2);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 6, y - 23, 2, 2);
        ctx.fillRect(x + 4, y - 23, 2, 2);
        // Open cream music sheets + brass candle on top
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 6, y - 21, 12, 6);
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(x - 5, y - 19.5, 4, 1);
        ctx.fillRect(x + 1, y - 19.5, 4, 1);
        ctx.fillRect(x - 5, y - 17.5, 4, 1);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(flip ? x - 14 : x + 12, y - 28, 2, 2.5);
        if (!s.powerOut || Math.sin(t * 10) > -0.7) {
          ctx.fillStyle = '#FDE047';
          ctx.fillRect(flip ? x - 14 : x + 12, y - 30, 2, 2);
        }
        if (!flip) {
          ctx.fillStyle = '#1E0F0A';
          ctx.fillRect(x - 16, y - 14, 32, 5);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 15, y - 13, 30, 3.5);
          ctx.fillStyle = '#0F172A';
          for (let kx = x - 13; kx < x + 13; kx += 4) {
            ctx.fillRect(kx, y - 13, 1.5, 2);
          }
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 3, y - 3, 1.5, 2);
          ctx.fillRect(x + 1.5, y - 3, 1.5, 2);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 10, y - 5, 20, 6);
          ctx.fillStyle = '#B91C1C';
          ctx.fillRect(x - 9, y - 4.5, 18, 2.5);
          ctx.fillStyle = '#7C3E18';
          ctx.fillRect(x - 8, y - 2, 2, 3);
          ctx.fillRect(x + 6, y - 2, 2, 3);
        }

        // Bouncing golden music-note beacon when everyone is gathered & ready to play piano!
        if (s.pianoPlayBeacon) {
          const bob = Math.round(Math.sin(t * 6) * 2);
          ctx.fillStyle = '#140507';
          ctx.fillRect(x - 19, y - 43 + bob, 38, 12);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(x - 18, y - 42 + bob, 36, 10);
          ctx.font = 'bold 5.5px "Silkscreen", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#7F1D1D';
          ctx.fillText('PLAY PIANO!', x, y - 34.5 + bob);
          ctx.textAlign = 'left';
        }
        break;
      }

      case 'clock': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.36)';
        ctx.fillRect(x - 7, y - 1, 14, 3);
        // Tall Oak Grandfather Clock Silhouette
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 7, y - 32, 14, 32);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 6, y - 31, 12, 30);
        ctx.fillStyle = '#8F5127';
        ctx.fillRect(x - 5, y - 30, 10, 2);
        // Brass top spire finial + holly trim
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 1, y - 34, 2, 2.5);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 4, y - 31, 8, 1.5);
        // Circular cream clock face & hands
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 4, y - 27, 8, 7);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(x - 0.5, y - 25.5, 1, 2.5);
        ctx.fillRect(x - 0.5, y - 23.5, 2.5, 1);
        // Glass pendulum case with gently swinging golden brass bob
        ctx.fillStyle = '#1E0F0A';
        ctx.fillRect(x - 3.5, y - 18, 7, 13);
        const swing = Math.round(Math.sin(t * 3.1) * 1.5);
        ctx.fillStyle = '#B45309';
        ctx.fillRect(x + swing * 0.5, y - 17, 1, 9);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 1.5 + swing, y - 9.5, 3, 3);
        break;
      }

      case 'poinsettia': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.3)';
        ctx.fillRect(x - 6, y - 1, 12, 3);
        // Decorative festive red & gold ceramic pot
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 5.5, y - 8, 11, 8);
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x - 4.5, y - 7, 9, 6);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 5.5, y - 8, 11, 2);
        // Deep emerald green leaves
        ctx.fillStyle = '#062312';
        ctx.fillRect(x - 8, y - 16, 16, 9);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 7, y - 15, 14, 7);
        // Crimson star-shaped poinsettia blooms
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 6, y - 14, 5, 4);
        ctx.fillRect(x + 1, y - 14, 5, 4);
        ctx.fillRect(x - 3, y - 17, 6, 4);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(x - 4.5, y - 13, 3, 2);
        ctx.fillRect(x + 1.5, y - 13, 3, 2);
        ctx.fillRect(x - 1.5, y - 16, 3, 2);
        // Golden yellow center florets
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 3.5, y - 12.5, 1.5, 1.5);
        ctx.fillRect(x + 2, y - 12.5, 1.5, 1.5);
        ctx.fillRect(x - 0.5, y - 15, 1.5, 1.5);
        break;
      }

      case 'cocoa_cart': {
        if (sideways) {
          ctx.fillStyle = 'rgba(18, 8, 5, 0.36)';
          ctx.fillRect(x - 9, y - 27, 18, 29);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 9, y - 28, 18, 27);
          ctx.fillStyle = '#7C3E18';
          ctx.fillRect(x - 8, y - 27, 16, 25);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 7, y - 26, 14, 22);
          ctx.fillStyle = '#DC2626';
          for (let cy = y - 25; cy < y - 6; cy += 5) {
            ctx.fillRect(x - 7, cy, 14, 2.5);
          }
          const ky = rot === 1 ? y - 24 : y - 14;
          ctx.fillStyle = '#B45309';
          ctx.fillRect(x - 3.5, ky, 7, 7);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 1.5, ky - 1.5, 3, 1.5);
          const my = rot === 1 ? y - 11 : y - 23;
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 3, my, 3, 3);
          ctx.fillStyle = '#15803D';
          ctx.fillRect(x + 1, my, 3, 3);
          break;
        }
        const flip = rot === 2;
        ctx.fillStyle = 'rgba(18, 8, 5, 0.36)';
        ctx.fillRect(x - 13, y - 1, 26, 3.5);
        // Wooden sideboard cart frame + brass wheels
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 13.5, y - 17, 27, 15.5);
        ctx.fillRect(x - 12, y - 3, 4, 4);
        ctx.fillRect(x + 8, y - 3, 4, 4);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x - 12.5, y - 16, 25, 13.5);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 10, y - 10, 20, 6);
        // Lower shelf mugs & marshmallow jar
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 8, y - 9, 4, 4);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 2, y - 8, 3, 3);
        ctx.fillRect(x + 3, y - 8, 3, 3);
        // Red & white checkered counter cloth
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 12.5, y - 16, 25, 3);
        ctx.fillStyle = '#DC2626';
        for (let cx = x - 11; cx < x + 11; cx += 4) {
          ctx.fillRect(cx, y - 16, 2, 3);
        }
        // Copper hot cocoa kettle / samovar with gentle steam
        const kx = flip ? x + 3 : x - 9;
        ctx.fillStyle = '#241006';
        ctx.fillRect(kx - 0.5, y - 23.5, 8, 8);
        ctx.fillStyle = '#B45309';
        ctx.fillRect(kx, y - 23, 7, 7);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(kx + 1, y - 22, 2, 5);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(kx + 2, y - 24.5, 3, 1.5);
        // Rising steam pixels
        const st = Math.floor(t * 4) % 3;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.fillRect(kx + 2, y - 26 - st, 1.5, 1.5);
        ctx.fillRect(kx + 4, y - 27 - ((st + 1) % 3), 1.5, 1.5);
        // Tray of festive mugs on other side
        const mx = flip ? x - 9 : x + 2;
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(mx, y - 19, 3, 3);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(mx + 4, y - 19, 3, 3);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(mx + 0.5, y - 19.5, 2, 1);
        break;
      }

      case 'nutcracker': {
        const flip = item.rotation === 1;
        ctx.fillStyle = 'rgba(18, 8, 5, 0.34)';
        ctx.fillRect(x - 5, y - 1, 10, 3);
        // Pedestal base
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 5.5, y - 3.5, 11, 4);
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x - 5, y - 3, 10, 2.5);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 5, y - 3, 10, 1);
        // Silhouette
        ctx.fillStyle = '#1E0F0A';
        ctx.fillRect(x - 4.5, y - 24.5, 9, 21.5);
        // Boots & white trousers
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(x - 3.5, y - 7, 3, 4);
        ctx.fillRect(x + 0.5, y - 7, 3, 4);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 3.5, y - 10, 7, 3);
        // Crimson soldier coat + gold belt & buttons + epaulets
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 4, y - 16, 8, 6);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 4.5, y - 16, 2, 2);
        ctx.fillRect(x + 2.5, y - 16, 2, 2);
        ctx.fillRect(x - 4, y - 11.5, 8, 1.5);
        ctx.fillRect(x - 0.5, y - 15, 1, 3);
        // Face & snowy beard
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(x - 3, y - 20, 6, 4);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 3, y - 18, 6, 3);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(flip ? x - 2 : x - 1.5, y - 19.5, 1, 1);
        ctx.fillRect(flip ? x + 0.5 : x + 1, y - 19.5, 1, 1);
        // Tall black & gold shako hat
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(x - 3.5, y - 24, 7, 4.5);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 1, y - 23.5, 2, 2);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(x - 0.5, y - 25.5, 1.5, 2);
        break;
      }

      case 'gingerbread': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.36)';
        ctx.fillRect(x - 11, y - 1, 22, 3.5);
        // Cozy oak side table with snowy doily runner
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 11, y - 10, 22, 9.5);
        ctx.fillStyle = '#6B3E26';
        ctx.fillRect(x - 10, y - 9, 20, 5);
        ctx.fillStyle = '#4A220B';
        ctx.fillRect(x - 9, y - 4, 3, 4.5);
        ctx.fillRect(x + 6, y - 4, 3, 4.5);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 9, y - 9, 18, 2.5);

        // Frosted Gingerbread House perched on table
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 8, y - 22, 16, 13);
        ctx.fillStyle = '#B45309';
        ctx.fillRect(x - 7, y - 18, 14, 9);
        // Icing snow-frosted pitched roof
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 8.5, y - 20, 17, 3);
        ctx.fillRect(x - 6, y - 22.5, 12, 3);
        ctx.fillRect(x - 3, y - 24.5, 6, 2.5);
        // Gumdrops & glowing sugar window & door
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 6, y - 19.5, 2, 2);
        ctx.fillRect(x + 4, y - 19.5, 2, 2);
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(x - 1, y - 22, 2, 2);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(x - 5, y - 15, 3, 3);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x + 1, y - 15, 4, 6);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x + 1, y - 15.5, 4, 1);
        break;
      }

      case 'cookie_table': {
        const count = item.cookiesLeft ?? 8;
        if (sideways) {
          ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
          ctx.fillRect(x - 10, y - 32, 20, 34);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 10, y - 34, 20, 33);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 9, y - 33, 18, 31);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 7, y - 31, 14, 27);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x - 5, y - 27, 10, 19);
          for (let ci = 0; ci < count && ci < 8; ci++) {
            const cx = ci % 2 === 0 ? -3 : 1;
            const cy = -25 + Math.floor(ci / 2) * 4.5;
            ctx.fillStyle = ci % 2 === 0 ? '#D97706' : '#B45309';
            ctx.fillRect(x + cx, y + cy, 2.5, 2.5);
          }
          break;
        }
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 16, y - 1, 32, 4);
        // Oak legs
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 14, y - 7, 4, 8);
        ctx.fillRect(x + 10, y - 7, 4, 8);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 13, y - 6, 2, 6);
        ctx.fillRect(x + 11, y - 6, 2, 6);

        // Table surface + festive scalloped lace tablecloth
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 17, y - 18, 34, 13);
        ctx.fillStyle = '#991B1B';
        ctx.fillRect(x - 16, y - 17, 32, 11);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 15, y - 16, 30, 8);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 14, y - 15, 28, 6);

        // Large snowy porcelain cookie tray in center
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(x - 10, y - 17.5, 20, 8.5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 9, y - 17, 18, 7.5);

        // Render up to 8 individual festive Christmas cookies (eaten down gradually by guests!)
        const cookieCoords = [
          [-7, -16], [-3, -16], [1, -16], [5, -16],
          [-7, -13], [-3, -13], [1, -13], [5, -13],
        ];
        for (let ci = 0; ci < count && ci < cookieCoords.length; ci++) {
          const [cx, cy] = cookieCoords[ci];
          ctx.fillStyle = '#92400E';
          ctx.fillRect(x + cx - 0.5, y + cy - 0.5, 3.5, 3);
          ctx.fillStyle = ci % 2 === 0 ? '#D97706' : '#B45309';
          ctx.fillRect(x + cx, y + cy, 2.5, 2);
          ctx.fillStyle = ci % 3 === 0 ? '#EF4444' : ci % 3 === 1 ? '#22C55E' : '#FFF8F6';
          ctx.fillRect(x + cx + 0.5, y + cy + 0.5, 1.5, 1);
        }
        if (count === 0) {
          // Tiny crumbs & sparkle to remind player they can refill!
          ctx.fillStyle = '#D97706';
          ctx.fillRect(x - 4, y - 14, 1.5, 1.5);
          ctx.fillRect(x + 2, y - 13, 1.5, 1.5);
          ctx.fillRect(x + 5, y - 15, 1, 1);
        }

        // Two little glasses of warm milk at sides
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(x - 14, y - 16, 3, 4);
        ctx.fillRect(x + 11, y - 16, 3, 4);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 13.5, y - 15.5, 2, 3);
        ctx.fillRect(x + 11.5, y - 15.5, 2, 3);
        break;
      }

      case 'punch_table': {
        const slices = item.cookiesLeft ?? 6;
        if (sideways) {
          ctx.fillStyle = 'rgba(18, 8, 5, 0.36)';
          ctx.fillRect(x - 9, y - 29, 18, 31);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 9, y - 30, 18, 29);
          ctx.fillStyle = '#7C3E18';
          ctx.fillRect(x - 8, y - 29, 16, 27);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 6, y - 27, 12, 23);
          ctx.fillStyle = '#BAE6FD';
          ctx.fillRect(x - 4.5, y - 25, 9, 8);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 3.5, y - 24, 7, 6);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x - 4.5, y - 14, 9, 8);
          for (let si = 0; si < Math.min(slices, 4); si++) {
            ctx.fillStyle = '#5C2E12';
            ctx.fillRect(x - 3 + (si % 2) * 3.5, y - 13 + Math.floor(si / 2) * 3.5, 2.5, 2.5);
          }
          break;
        }
        ctx.fillStyle = 'rgba(18, 8, 5, 0.36)';
        ctx.fillRect(x - 14, y - 1, 28, 3.5);
        // Mahogany sideboard legs
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 12, y - 6, 3.5, 7);
        ctx.fillRect(x + 8.5, y - 6, 3.5, 7);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 14.5, y - 17, 29, 12);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x - 13.5, y - 16, 27, 10);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 12, y - 15, 24, 6);

        // Crystal cranberry punch bowl + gold ladle on left
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(x - 11, y - 19, 10, 6);
        ctx.fillStyle = '#BAE6FD';
        ctx.fillRect(x - 10, y - 18.5, 8, 5);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 9.5, y - 17.5, 7, 3);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 4, y - 21, 1.5, 3.5);

        // Holiday Yule Log / Cake slices platter on right
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(x + 1, y - 16, 10, 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x + 1.5, y - 15.5, 9, 5);
        for (let si = 0; si < Math.min(slices, 5); si++) {
          ctx.fillStyle = '#5C2E12';
          ctx.fillRect(x + 2 + si * 1.8, y - 15, 1.5, 3.5);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x + 2 + si * 1.8, y - 15.5, 1.5, 1);
        }
        break;
      }

      case 'bookshelf_xmas': {
        if (sideways) {
          ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
          ctx.fillRect(x - 8, y - 32, 16, 34);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 8, y - 34, 16, 34);
          ctx.fillStyle = '#7C3E18';
          ctx.fillRect(x - 7, y - 33, 14, 32);
          ctx.fillStyle = '#15803D';
          ctx.fillRect(x - 8, y - 35, 16, 3);
          const sCols = ['#DC2626', '#16A34A', '#2563EB', '#FACC15'];
          for (let row = 0; row < 3; row++) {
            const sy = y - 28 + row * 9;
            ctx.fillStyle = '#2A1208';
            ctx.fillRect(x - 5, sy, 10, 7);
            for (let b = 0; b < 3; b++) {
              ctx.fillStyle = sCols[(b + row) % sCols.length];
              ctx.fillRect(x - 4 + b * 3, sy + 1, 2.2, 6);
            }
          }
          break;
        }
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 15, y - 1, 30, 4);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 15, y - 34, 30, 34);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x - 14, y - 33, 28, 32);
        // Pine garland draped on top cornice
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 15, y - 35, 30, 3);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 10, y - 34, 2, 2);
        ctx.fillRect(x, y - 34, 2, 2);
        ctx.fillRect(x + 8, y - 34, 2, 2);
        // 3 dark shelf niches filled with colorful holiday books
        const bookCols = ['#DC2626', '#16A34A', '#2563EB', '#FACC15', '#FFF8F6', '#B45309'];
        for (let row = 0; row < 3; row++) {
          const sy = y - 28 + row * 9;
          ctx.fillStyle = '#2A1208';
          ctx.fillRect(x - 12, sy, 24, 7);
          for (let b = 0; b < 5; b++) {
            const bh = 5 + ((b + row) % 2);
            ctx.fillStyle = bookCols[(b + row * 2) % bookCols.length];
            ctx.fillRect(x - 11 + b * 4.5, sy + 7 - bh, 3.5, bh);
          }
        }
        break;
      }

      case 'hearth_bench': {
        if (sideways) {
          ctx.fillStyle = 'rgba(18, 8, 5, 0.36)';
          ctx.fillRect(x - 9, y - 32, 18, 34);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 8, y - 34, 16, 34);
          ctx.fillStyle = '#5C2E12';
          ctx.fillRect(x - 7, y - 33, 14, 32);
          ctx.fillStyle = '#991B1B';
          ctx.fillRect(x - 6, y - 31, 12, 28);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 4, y - 30, 8, 26);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 5, y - 32, 10, 4);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(x - 5, y - 6, 10, 4);
          ctx.fillStyle = '#15803D';
          ctx.fillRect(x - 5, y - 20, 10, 8);
          break;
        }
        ctx.fillStyle = 'rgba(18, 8, 5, 0.36)';
        ctx.fillRect(x - 17, y - 1, 34, 4);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 17, y - 13, 34, 12);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 16, y - 11, 32, 8);
        ctx.fillStyle = '#991B1B';
        ctx.fillRect(x - 15, y - 12, 30, 6);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 14, y - 12, 28, 3);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 15, y - 14, 4, 4);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(x + 11, y - 14, 4, 4);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 4, y - 12, 8, 6);
        ctx.fillStyle = '#4A220B';
        ctx.fillRect(x - 14, y - 3, 3, 4);
        ctx.fillRect(x + 11, y - 3, 3, 4);
        break;
      }

      case 'dinner_roast': {
        const slices = item.cookiesLeft ?? 6;
        if (sideways) {
          ctx.fillStyle = 'rgba(18, 8, 5, 0.4)';
          ctx.fillRect(x - 11, y - 35, 22, 38);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 11, y - 37, 22, 36);
          ctx.fillStyle = '#7C3E18';
          ctx.fillRect(x - 10, y - 36, 20, 34);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 5, y - 34, 10, 30);
          ctx.fillStyle = '#B91C1C';
          ctx.fillRect(x - 2, y - 34, 4, 30);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(x - 4, y - 24, 8, 10);
          if (slices > 0) {
            ctx.fillStyle = '#B45309';
            ctx.fillRect(x - 3, y - 23, 6, 8);
            ctx.fillStyle = '#D97706';
            ctx.fillRect(x - 2, y - 22, 4, 5);
          }
          const flameV = Math.sin(t * 11) > 0 ? '#FEF08A' : '#FACC15';
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 1, y - 32, 2, 3);
          ctx.fillRect(x - 1, y - 10, 2, 3);
          ctx.fillStyle = flameV;
          ctx.fillRect(x - 1, y - 34, 2, 2);
          ctx.fillRect(x - 1, y - 12, 2, 2);
          break;
        }
        ctx.fillStyle = 'rgba(18, 8, 5, 0.4)';
        ctx.fillRect(x - 19, y - 1, 38, 4.5);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 16, y - 8, 4, 9);
        ctx.fillRect(x + 12, y - 8, 4, 9);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 20, y - 19, 40, 14);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x - 19, y - 18, 38, 12);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 17, y - 17, 34, 8);
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x - 17, y - 14, 34, 2);
        ctx.fillStyle = '#CBD5E1';
        ctx.fillRect(x - 7, y - 19, 14, 7);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 6, y - 18.5, 12, 6);
        if (slices > 0) {
          ctx.fillStyle = '#B45309';
          ctx.fillRect(x - 4.5, y - 20, 9, 5);
          ctx.fillStyle = '#D97706';
          ctx.fillRect(x - 3, y - 21, 6, 3.5);
          ctx.fillStyle = '#16A34A';
          ctx.fillRect(x - 5.5, y - 17, 2, 1.5);
          ctx.fillRect(x + 3.5, y - 17, 2, 1.5);
        }
        const flame = Math.sin(t * 11) > 0 ? '#FEF08A' : '#FACC15';
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 14, y - 21, 2, 4);
        ctx.fillRect(x + 12, y - 21, 2, 4);
        ctx.fillStyle = flame;
        ctx.fillRect(x - 14, y - 23, 2, 2);
        ctx.fillRect(x + 12, y - 23, 2, 2);
        break;
      }

      case 'record_player': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.35)';
        ctx.fillRect(x - 10, y - 1, 20, 3.5);
        // Mahogany cabinet stand
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 10, y - 17, 20, 16);
        ctx.fillStyle = '#6B3E26';
        ctx.fillRect(x - 9, y - 16, 18, 13);
        ctx.fillStyle = '#4A220B';
        ctx.fillRect(x - 7, y - 10, 14, 5);
        // Spinning vinyl record
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(x - 6, y - 18, 9, 3);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 2.5 + (Math.floor(t * 4) % 2), y - 18, 2, 1.5);
        // Shining Brass Gramophone Horn
        ctx.fillStyle = '#B45309';
        ctx.fillRect(x + 2, y - 22, 3, 5);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x + 1, y - 27, 7, 6);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(x + 2, y - 26, 4, 3);
        // Floating animated musical note
        if (Math.sin(t * 4) > 0.1) {
          const ny = Math.round(Math.sin(t * 5) * 1.5);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(x + 5, y - 32 + ny, 2, 3);
          ctx.fillRect(x + 6, y - 33 + ny, 2, 1.5);
        }
        break;
      }

      case 'train_set': {
        if (sideways) {
          ctx.fillStyle = 'rgba(18, 8, 5, 0.3)';
          ctx.fillRect(x - 10, y - 31, 20, 33);
          ctx.fillStyle = '#15803D';
          ctx.fillRect(x - 10, y - 32, 20, 32);
          ctx.fillStyle = '#F8FAFC';
          ctx.fillRect(x - 8, y - 30, 16, 28);
          ctx.fillStyle = '#475569';
          ctx.fillRect(x - 6, y - 28, 12, 24);
          ctx.fillStyle = '#E2E8F0';
          ctx.fillRect(x - 3.5, y - 24, 7, 16);
          ctx.fillStyle = '#15803D';
          ctx.fillRect(x - 2, y - 19, 4, 5);
          const ang = t * 2.2;
          const tx = Math.round(x + Math.cos(ang) * 4);
          const ty = Math.round(y - 16 + Math.sin(ang) * 10);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(tx - 2, ty - 2, 4, 5);
          break;
        }
        ctx.fillStyle = 'rgba(18, 8, 5, 0.3)';
        ctx.fillRect(x - 16, y - 1, 32, 4);
        // Snowy evergreen diorama board & oval rail track
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 16, y - 16, 32, 16);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(x - 14, y - 14, 28, 12);
        ctx.fillStyle = '#475569';
        ctx.fillRect(x - 12, y - 13, 24, 10);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(x - 9, y - 10.5, 18, 5);
        // Tiny Christmas pine in center of track
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 2, y - 12, 4, 5);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 0.5, y - 13, 1, 1);
        // Chugging red locomotive orbiting the track!
        const ang = t * 2.2;
        const tx = Math.round(x + Math.cos(ang) * 10);
        const ty = Math.round(y - 8 + Math.sin(ang) * 4);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(tx - 3, ty - 3, 6, 4);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(tx - 2.5, ty - 2.5, 5, 3);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(tx + 1, ty - 4, 1.5, 1.5);
        break;
      }

      case 'cat_bed': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.28)';
        ctx.fillRect(x - 9, y - 1, 18, 3);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 9, y - 9, 18, 9);
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(x - 8, y - 8, 16, 7);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 6, y - 6.5, 12, 4.5);
        ctx.fillStyle = '#FECACA';
        ctx.fillRect(x - 4, y - 5.5, 8, 2.5);
        // Little golden ball of yarn beside cushion
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x + 6, y - 5, 3.5, 3.5);
        break;
      }

      case 'snowglobe_stand': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.34)';
        ctx.fillRect(x - 7, y - 1, 14, 3);
        // Carved mahogany pedestal
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 6, y - 12, 12, 12);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x - 5, y - 11, 10, 10);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 4, y - 12, 8, 2);
        // Glowing glass snowglobe orb with mini cabin & swirling snow
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(x - 6, y - 24, 12, 12);
        ctx.fillStyle = '#BAE6FD';
        ctx.fillRect(x - 5, y - 23, 10, 10);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 2, y - 19, 4, 4);
        ctx.fillStyle = '#FFFFFF';
        const f1 = Math.floor(t * 4) % 4;
        ctx.fillRect(x - 3, y - 22 + f1, 1.5, 1.5);
        ctx.fillRect(x + 2, y - 19 - (f1 % 3), 1.5, 1.5);
        break;
      }

      case 'wreath_stand': {
        if (sideways) {
          ctx.fillStyle = 'rgba(18, 8, 5, 0.34)';
          ctx.fillRect(x - 6, y - 24, 12, 26);
          ctx.fillStyle = '#241006';
          ctx.fillRect(x - 3, y - 29, 6, 28);
          ctx.fillStyle = '#7C3E18';
          ctx.fillRect(x - 2, y - 28, 4, 26);
          ctx.fillStyle = '#15803D';
          ctx.fillRect(x - 5, y - 31, 10, 20);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 2, y - 22, 4, 4);
          break;
        }
        ctx.fillStyle = 'rgba(18, 8, 5, 0.34)';
        ctx.fillRect(x - 12, y - 1, 24, 3.5);
        // Twin wooden arch posts
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 11, y - 26, 4, 26);
        ctx.fillRect(x + 7, y - 26, 4, 26);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x - 10, y - 25, 2, 24);
        ctx.fillRect(x + 8, y - 25, 2, 24);
        // Evergreen garland arch & twinkling lights
        ctx.fillStyle = '#062312';
        ctx.fillRect(x - 12, y - 30, 24, 7);
        ctx.fillStyle = '#15803D';
        ctx.fillRect(x - 11, y - 29, 22, 5);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 2, y - 29, 4, 3.5);
        if (!s.powerOut) {
          const pal = CHRISTMAS_CYCLE_PALETTE;
          const cyc = Math.floor(t * 2.4);
          ctx.fillStyle = pal[cyc % pal.length];
          ctx.fillRect(x - 8, y - 27, 2, 2);
          ctx.fillStyle = pal[(cyc + 2) % pal.length];
          ctx.fillRect(x + 6, y - 27, 2, 2);
        }
        break;
      }
    }
  }

  private drawCrate(
    ctx: CanvasRenderingContext2D,
    crate: SupplyCrate,
    t: number
  ): void {
    const cx = Math.round(crate.x);
    const cy = Math.round(crate.y);
    ctx.fillStyle = 'rgba(96, 165, 250, 0.45)';
    ctx.fillRect(cx - 8, cy + 1, 16, 3);

    ctx.fillStyle = '#1E0F0A';
    ctx.fillRect(cx - 8.5, cy - 13.5, 17, 15);
    ctx.fillStyle = crate.isSecret ? '#B45309' : '#7F1D1D';
    ctx.fillRect(cx - 8, cy - 12, 16, 13);
    ctx.fillStyle = crate.isSecret ? '#F59E0B' : '#DC2626';
    ctx.fillRect(cx - 7, cy - 11, 14, 11);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(cx - 1, cy - 11, 2, 11);
    ctx.fillRect(cx - 7, cy - 6, 14, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 8, cy - 13, 16, 2);

    const bob = Math.sin(t * 5 + cx) > 0 ? 1 : 0;
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(cx - 1, cy - 17 - bob, 2, 2);
  }

  private drawPlayer(
    ctx: CanvasRenderingContext2D,
    p: PlayerState,
    t: number,
    poseOverride?: CharacterPose
  ): void {
    const moving = Math.hypot(p.vx, p.vy) > 4;
    const pose =
      poseOverride ||
      (p.carrying.kind !== 'none' ? 'carry_crate' : moving ? 'walk' : 'idle');
    drawPixelCharacter(
      ctx,
      'player_host',
      p.x,
      p.y,
      p.facing,
      pose,
      p.walkPhase,
      t
    );
    if (p.carrying.kind === 'crate') {
      const cx = Math.round(p.x);
      const cy = Math.round(p.y - 28);
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(cx - 7, cy - 8, 14, 10);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(cx - 6, cy - 7, 12, 8);
      ctx.fillStyle = '#FFF8F6';
      ctx.fillRect(cx - 1, cy - 7, 2, 8);
      ctx.fillRect(cx - 6, cy - 4, 12, 2);
    } else if (p.carrying.kind === 'log') {
      const cx = Math.round(p.x);
      const cy = Math.round(p.y - 27);
      // Outlined bundle of two oak firewood logs in player's arms
      ctx.fillStyle = '#1E0F0A';
      ctx.fillRect(cx - 7.5, cy - 6.5, 15, 8);
      ctx.fillStyle = '#5C3521';
      ctx.fillRect(cx - 7, cy - 3, 14, 4);
      ctx.fillRect(cx - 6, cy - 6, 12, 3.5);
      // Bright cut-wood ends + dark grain ring
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(cx - 6.5, cy - 2.5, 3, 3);
      ctx.fillRect(cx - 5.5, cy - 5.5, 2.5, 2.5);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(cx - 5.5, cy - 1.5, 1, 1);
      // Twine strap around logs
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(cx, cy - 6, 1.5, 7);
    }
  }

  private drawOutdoorSnow(ctx: CanvasRenderingContext2D, flakes: Snowflake[]): void {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 150, WORLD_H);
    ctx.clip();
    for (const f of flakes) {
      const fx = Math.round((f.x * 1.1) % 150);
      const fy = Math.round((f.y * 4) % WORLD_H);
      ctx.fillStyle = f.layer === 2 ? '#FFFFFF' : 'rgba(226,232,240,0.8)';
      ctx.fillRect(fx, fy, f.size, f.size);
    }
    ctx.restore();
  }

  private applyLighting(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    const lctx = this.lightCtx;
    const baseDark = s.powerOut ? 0.68 : 0.28;

    lctx.globalCompositeOperation = 'source-over';
    lctx.clearRect(0, 0, WORLD_W, WORLD_H);
    lctx.fillStyle = `rgba(8, 12, 28, ${baseDark})`;
    lctx.fillRect(0, 0, WORLD_W, WORLD_H);

    lctx.globalCompositeOperation = 'destination-out';

    // Porch lantern always cuts darkness outside
    const pg = lctx.createRadialGradient(130, 120, 6, 120, 152, 95);
    pg.addColorStop(0, 'rgba(0,0,0,0.9)');
    pg.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = pg;
    lctx.beginPath();
    lctx.arc(120, 152, 95, 0, Math.PI * 2);
    lctx.fill();

    // Yard cast-iron lantern post cutout (74, 111)
    const yg = lctx.createRadialGradient(74, 111, 4, 74, 111, 46);
    yg.addColorStop(0, 'rgba(0,0,0,0.88)');
    yg.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = yg;
    lctx.beginPath();
    lctx.arc(74, 111, 46, 0, Math.PI * 2);
    lctx.fill();

    // Fireplace warm pool
    if (s.fireplaceLit) {
      const fr = 120 + (s.warmth / 100) * 90;
      const fg = lctx.createRadialGradient(335, 92, 14, 335, 118, fr);
      fg.addColorStop(0, 'rgba(0,0,0,1)');
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = fg;
      lctx.beginPath();
      lctx.arc(335, 118, fr, 0, Math.PI * 2);
      lctx.fill();
    }

    // Fuse Box cuts darkness completely when power is out so player spots it immediately
    if (s.powerOut) {
      const fbCut = lctx.createRadialGradient(164, 60, 10, 164, 60, 62);
      fbCut.addColorStop(0, 'rgba(0,0,0,1)');
      fbCut.addColorStop(0.55, 'rgba(0,0,0,0.85)');
      fbCut.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = fbCut;
      lctx.beginPath();
      lctx.arc(164, 60, 62, 0, Math.PI * 2);
      lctx.fill();
    }

    // Broken Wall String Lights cut darkness on right back wall so player spots them right away!
    if (s.brokenLight) {
      const blCut = lctx.createRadialGradient(462, 42, 12, 462, 42, 74);
      blCut.addColorStop(0, 'rgba(0,0,0,1)');
      blCut.addColorStop(0.6, 'rgba(0,0,0,0.85)');
      blCut.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = blCut;
      lctx.beginPath();
      lctx.arc(462, 42, 74, 0, Math.PI * 2);
      lctx.fill();
    }

    // Clear darkness gently over unfinished windows / fireplace / woodpile at end-game
    if (s.urgentChoreMode) {
      const choreSpots: Array<[number, number]> = [];
      if (s.highlightFireplace || s.highlightStockings) choreSpots.push([335, 82]);
      if (s.highlightWindows) {
        choreSpots.push([227, 56], [463, 56]);
      }
      if (s.highlightWoodpile) choreSpots.push([WOODPILE_POS.x, WOODPILE_POS.y]);
      for (const [cx, cy] of choreSpots) {
        const cg = lctx.createRadialGradient(cx, cy, 8, cx, cy, 46);
        cg.addColorStop(0, 'rgba(0,0,0,0.85)');
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.fillStyle = cg;
        lctx.beginPath();
        lctx.arc(cx, cy, 46, 0, Math.PI * 2);
        lctx.fill();
      }
    }

    // Placed Lamps & Tree Lights cut darkness if Power is ON
    if (!s.powerOut) {
      for (const item of s.furniture) {
        if (!item.placed) continue;
        if (item.type === 'lamp' || item.type === 'tree') {
          const rad = item.type === 'tree' ? 95 : 70;
          const lg = lctx.createRadialGradient(item.x, item.y - 16, 8, item.x, item.y - 16, rad);
          lg.addColorStop(0, 'rgba(0,0,0,0.92)');
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          lctx.fillStyle = lg;
          lctx.beginPath();
          lctx.arc(item.x, item.y - 16, rad, 0, Math.PI * 2);
          lctx.fill();
        }
      }
    }

    ctx.drawImage(this.lightCanvas, 0, 0);

    // Additive warm firelight & colored tree glow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Bright pulsing beacon halo around Fuse Box during Power Outage
    if (s.powerOut) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 10);
      const rad = 42 + pulse * 18;
      const fbHalo = ctx.createRadialGradient(164, 60, 3, 164, 60, rad);
      fbHalo.addColorStop(0, `rgba(254, 240, 138, ${0.42 + pulse * 0.36})`);
      fbHalo.addColorStop(0.45, `rgba(239, 68, 68, ${0.22 + pulse * 0.24})`);
      fbHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fbHalo;
      ctx.beginPath();
      ctx.arc(164, 60, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bright pulsing halo around Broken Wall String Lights on right back wall
    if (s.brokenLight) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 11);
      const rad = 48 + pulse * 18;
      const blHalo = ctx.createRadialGradient(462, 36, 4, 462, 36, rad);
      blHalo.addColorStop(0, `rgba(254, 240, 138, ${0.38 + pulse * 0.34})`);
      blHalo.addColorStop(0.5, `rgba(239, 68, 68, ${0.18 + pulse * 0.2})`);
      blHalo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = blHalo;
      ctx.beginPath();
      ctx.arc(462, 36, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Yard lantern warm golden pool
    const ylGlow = ctx.createRadialGradient(74, 111, 3, 74, 111, 28);
    ylGlow.addColorStop(0, 'rgba(253, 224, 71, 0.24)');
    ylGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ylGlow;
    ctx.beginPath();
    ctx.arc(74, 111, 28, 0, Math.PI * 2);
    ctx.fill();

    if (s.fireplaceLit) {
      const flicker = 1 + Math.sin(t * 10) * 0.05;
      const rad = 115 * flicker;
      const wb = ctx.createRadialGradient(335, 88, 6, 335, 112, rad);
      wb.addColorStop(0, 'rgba(255, 180, 70, 0.28)');
      wb.addColorStop(0.5, 'rgba(249, 115, 22, 0.12)');
      wb.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = wb;
      ctx.beginPath();
      ctx.arc(335, 112, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Clearly visible yet tasteful golden breathing glow on unfinished windows / fireplace / woodpile at end-game
    if (s.urgentChoreMode) {
      const breathe = 0.5 + 0.5 * Math.sin(t * 3.0);
      const drawSubtleHalo = (hx: number, hy: number, baseR: number) => {
        const r = baseR + breathe * 7;
        const g = ctx.createRadialGradient(hx, hy, 3, hx, hy, r);
        g.addColorStop(0, `rgba(254, 240, 138, ${0.20 + breathe * 0.20})`);
        g.addColorStop(0.55, `rgba(251, 191, 36, ${0.10 + breathe * 0.12})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(hx, hy, r, 0, Math.PI * 2);
        ctx.fill();
      };
      if (s.highlightWindows) {
        drawSubtleHalo(227, 55, 32);
        drawSubtleHalo(463, 55, 32);
      }
      if (s.highlightFireplace || s.highlightStockings) {
        drawSubtleHalo(335, 80, 34);
      }
      if (s.highlightWoodpile) {
        drawSubtleHalo(WOODPILE_POS.x, WOODPILE_POS.y - 2, 26);
      }
    }

    if (!s.powerOut) {
      const cycle = Math.floor(t * 2.2) % 3;
      const glowCol =
        cycle === 0
          ? 'rgba(253, 224, 71, 0.17)'
          : cycle === 1
          ? 'rgba(248, 113, 113, 0.15)'
          : 'rgba(74, 222, 128, 0.15)';
      for (const item of s.furniture) {
        if (!item.placed) continue;
        if (item.type === 'tree') {
          if (s.treeMessed) {
            const p = 0.5 + 0.5 * Math.sin(t * 12);
            const tg = ctx.createRadialGradient(item.x, item.y - 30, 4, item.x, item.y - 30, 56);
            tg.addColorStop(0, `rgba(254, 240, 138, ${0.28 + p * 0.25})`);
            tg.addColorStop(0.5, `rgba(239, 68, 68, ${0.14 + p * 0.16})`);
            tg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = tg;
            ctx.beginPath();
            ctx.arc(item.x, item.y - 30, 56, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const tg = ctx.createRadialGradient(item.x, item.y - 30, 6, item.x, item.y - 30, 65);
            tg.addColorStop(0, glowCol);
            tg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = tg;
            ctx.beginPath();
            ctx.arc(item.x, item.y - 30, 65, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (item.type === 'lamp' || item.type === 'snowglobe_stand') {
          const lg = ctx.createRadialGradient(item.x, item.y - 20, 4, item.x, item.y - 20, 48);
          lg.addColorStop(0, item.type === 'snowglobe_stand' ? 'rgba(186, 230, 253, 0.2)' : 'rgba(254, 240, 138, 0.24)');
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(item.x, item.y - 20, 48, 0, Math.PI * 2);
          ctx.fill();
        } else if (item.type === 'table' || item.type === 'piano' || item.type === 'dinner_roast') {
          const cy = item.type === 'piano' ? item.y - 22 : item.y - 20;
          const isPianoBeacon = item.type === 'piano' && Boolean(s.pianoPlayBeacon);
          const rad = isPianoBeacon ? 48 + Math.sin(t * 5) * 8 : 26;
          const cg = ctx.createRadialGradient(item.x, cy, 3, item.x, cy, rad);
          cg.addColorStop(0, isPianoBeacon ? 'rgba(254, 240, 138, 0.42)' : 'rgba(253, 224, 71, 0.14)');
          cg.addColorStop(0.55, isPianoBeacon ? 'rgba(250, 204, 21, 0.18)' : 'rgba(253, 224, 71, 0.05)');
          cg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(item.x, cy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }

  private drawConfetti(ctx: CanvasRenderingContext2D, confetti: ConfettiParticle[]): void {
    for (const c of confetti) {
      ctx.globalAlpha = Math.max(0, Math.min(1, c.life));
      ctx.fillStyle = c.color;
      ctx.fillRect(Math.round(c.x), Math.round(c.y), c.size, c.size);
    }
    ctx.globalAlpha = 1;
  }

  private drawBubble(ctx: CanvasRenderingContext2D, g: GuestNPC, t: number): void {
    const bob = Math.round(Math.sin(t * 5 + g.x) * 1);
    const bx = Math.round(g.x) - 7;
    const by = Math.round(g.y) - (g.archetype === 'cat' ? 22 : 38) + bob;

    ctx.fillStyle = '#991B1B';
    ctx.fillRect(bx - 1, by - 1, 16, 13);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(bx, by, 14, 11);

    if (g.bubble === 'heart') {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(bx + 4, by + 3, 2, 2);
      ctx.fillRect(bx + 8, by + 3, 2, 2);
      ctx.fillRect(bx + 3, by + 4, 8, 3);
      ctx.fillRect(bx + 5, by + 7, 4, 2);
    } else if (g.bubble === 'tree') {
      ctx.fillStyle = '#15803D';
      ctx.fillRect(bx + 5, by + 3, 4, 5);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(bx + 6, by + 2, 2, 1);
    } else if (g.bubble === 'cocoa') {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(bx + 4, by + 4, 5, 5);
    } else if (g.bubble === 'gift') {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(bx + 4, by + 3, 6, 6);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(bx + 6, by + 3, 2, 6);
    } else if (g.bubble === 'alert') {
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(bx + 6, by + 2, 2, 5);
      ctx.fillRect(bx + 6, by + 8, 2, 2);
    } else if (g.bubble === 'cookie') {
      ctx.fillStyle = '#78350F';
      ctx.fillRect(bx + 4, by + 3, 6, 5);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(bx + 4.5, by + 3.5, 5, 4);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(bx + 6, by + 4.5, 2, 1.5);
    } else if (g.bubble === 'snow') {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(bx + 6, by + 2, 2, 7);
      ctx.fillRect(bx + 3.5, by + 4.5, 7, 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx + 6, by + 4.5, 2, 2);
    } else if (g.bubble === 'music') {
      ctx.fillStyle = '#B45309';
      ctx.fillRect(bx + 5, by + 3, 4, 1.5);
      ctx.fillRect(bx + 5, by + 3, 1.5, 5);
      ctx.fillRect(bx + 8, by + 3, 1.5, 4.5);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(bx + 4, by + 6.5, 2.5, 2);
      ctx.fillRect(bx + 7, by + 6, 2.5, 2);
    } else if (g.bubble === 'toy') {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(bx + 4, by + 4, 6, 4);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(bx + 5, by + 2.5, 4, 2);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(bx + 4.5, by + 7.5, 1.5, 1.5);
      ctx.fillRect(bx + 8, by + 7.5, 1.5, 1.5);
    } else if (g.bubble === 'album') {
      ctx.fillStyle = '#78350F';
      ctx.fillRect(bx + 3.5, by + 2.5, 7, 6);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(bx + 4.5, by + 3.5, 5, 4);
      ctx.fillStyle = '#B45309';
      ctx.fillRect(bx + 5.5, by + 4.5, 3, 2);
    } else if (g.bubble === 'sleigh') {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(bx + 3.5, by + 4, 7, 3);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(bx + 3, by + 7, 8, 1.5);
    } else if (g.bubble === 'camera') {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(bx + 3.5, by + 3.5, 7, 5);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(bx + 5.5, by + 4.5, 3, 3);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(bx + 8.5, by + 4, 1.5, 1);
    }
  }

  private drawSnowballs(ctx: CanvasRenderingContext2D, balls: SnowballParticle[]): void {
    for (const b of balls) {
      const bx = Math.round(b.x);
      const by = Math.round(b.y);
      ctx.fillStyle = 'rgba(30, 41, 59, 0.28)';
      ctx.fillRect(bx - 1.5, by, 3, 1.5);
      const sy = Math.round(b.y - b.z);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(bx - 2, sy - 2, 4, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx - 1.5, sy - 1.5, 3, 3);
    }
  }

  private drawToasts(ctx: CanvasRenderingContext2D, toasts: FloatingToast[]): void {
    ctx.font = 'bold 7px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    for (const toast of toasts) {
      ctx.globalAlpha = Math.max(0, Math.min(1, toast.life / toast.maxLife));
      ctx.fillStyle = '#090D1F';
      ctx.fillText(toast.text, Math.round(toast.x) + 0.75, Math.round(toast.y) + 0.75);
      ctx.fillStyle = toast.color;
      ctx.fillText(toast.text, Math.round(toast.x), Math.round(toast.y));
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  private drawPlayerSpacePrompt(
    ctx: CanvasRenderingContext2D,
    p: PlayerState,
    t: number
  ): void {
    const insideWithCrate = p.carrying.kind === 'crate' && p.x > DOOR_X + 6;
    const atFireplaceWithLog =
      p.carrying.kind === 'log' && Math.hypot(p.x - FIREPLACE_POS.x, p.y - 110) < 44;

    if (!insideWithCrate && !atFireplaceWithLog) return;

    const blink = Math.sin(t * 10) > 0;
    const bob = Math.round(Math.sin(t * 6) * 1.5);
    const px = Math.round(p.x);
    const py = Math.round(p.y - 48 + bob);
    const w = 52;
    const h = 13;
    const bx = px - Math.floor(w / 2);

    // Dark pixel keycap border + drop shadow
    ctx.fillStyle = '#140507';
    ctx.fillRect(bx - 1, py - 1, w + 2, h + 3);

    // Blinking festive gold / white keycap face
    ctx.fillStyle = blink ? '#FEF08A' : '#FFF8F6';
    ctx.fillRect(bx, py, w, h);

    // Red bottom keycap bevel lip
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(bx, py + h - 2, w, 2);

    // Small downward pointer arrow
    ctx.fillStyle = '#140507';
    ctx.fillRect(px - 2, py + h + 1, 4, 2);
    ctx.fillStyle = blink ? '#FEF08A' : '#FFF8F6';
    ctx.fillRect(px - 1, py + h + 1, 2, 1.5);

    // Crisp pixel prompt text
    ctx.font = 'bold 6px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#450A0A';
    ctx.fillText('CLICK SPACE!', px, py + 8);
    ctx.textAlign = 'left';
  }

  private drawFuseBoxBeacon(ctx: CanvasRenderingContext2D, t: number): void {
    const cx = FUSEBOX_POS.x;
    const flash = Math.sin(t * 12) > 0;
    const bob = Math.round(Math.sin(t * 7) * 2);

    // Crisp flashing border around the Fuse Box itself (un-dimmed)
    ctx.strokeStyle = flash ? '#FEF08A' : '#EF4444';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - 8.5, 49.5, 17, 22);

    // Electric spark crosshairs blinking around box
    if (Math.sin(t * 18) > -0.2) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 11, 56, 2, 1.5);
      ctx.fillRect(cx + 9, 61, 2, 1.5);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(cx - 10, 64, 1.5, 1.5);
      ctx.fillRect(cx + 9, 53, 1.5, 1.5);
    }

    // Floating bright "FIX FUSE!" arrow pill above Fuse Box
    const py = 30 + bob;
    ctx.fillStyle = '#140507';
    ctx.fillRect(cx - 21, py - 1, 42, 12);
    ctx.fillStyle = flash ? '#FEF08A' : '#EF4444';
    ctx.fillRect(cx - 20, py, 40, 10);
    // Downward pointer triangle
    ctx.fillStyle = '#140507';
    ctx.fillRect(cx - 2.5, py + 11, 5, 2);
    ctx.fillStyle = flash ? '#FEF08A' : '#EF4444';
    ctx.fillRect(cx - 1.5, py + 10, 3, 2);

    ctx.font = 'bold 5.5px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = flash ? '#450A0A' : '#FFFFFF';
    ctx.fillText('FIX FUSE!', cx, py + 7.5);
    ctx.textAlign = 'left';
  }

  private drawBrokenLightBeacon(ctx: CanvasRenderingContext2D, t: number): void {
    const cx = 462;
    const flash = Math.sin(t * 12) > 0;
    const bob = Math.round(Math.sin(t * 7) * 2);

    // Crisp flashing border around the snapped right-wall string light strand
    ctx.strokeStyle = flash ? '#FEF08A' : '#EF4444';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(404.5, 19.5, 118, 19);

    // Crackling sparks around snapped bulb
    if (Math.sin(t * 19) > -0.25) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(415, 24, 2, 2);
      ctx.fillRect(462, 23, 2, 2);
      ctx.fillStyle = '#FEF08A';
      ctx.fillRect(435, 31, 2, 2);
      ctx.fillRect(492, 27, 2, 2);
    }

    // Floating bright "FIX LIGHT!" arrow pill pointing up at the right-wall lights
    const py = 46 + bob;
    ctx.fillStyle = '#140507';
    ctx.fillRect(cx - 23, py - 1, 46, 12);
    ctx.fillStyle = flash ? '#FEF08A' : '#EF4444';
    ctx.fillRect(cx - 22, py, 44, 10);
    // Upward pointer triangle
    ctx.fillStyle = '#140507';
    ctx.fillRect(cx - 2.5, py - 3, 5, 2);
    ctx.fillStyle = flash ? '#FEF08A' : '#EF4444';
    ctx.fillRect(cx - 1.5, py - 2, 3, 2);

    ctx.font = 'bold 5.5px "Silkscreen", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = flash ? '#450A0A' : '#FFFFFF';
    ctx.fillText('FIX LIGHT!', cx, py + 7.5);
    ctx.textAlign = 'left';
  }

  private drawChoreBeacons(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    // Gentle yet unmistakable golden rim shimmer & twinkling 4-point star sparkles at end-game
    if (!s.urgentChoreMode) return;

    const breathe = 0.5 + 0.5 * Math.sin(t * 3.4);

    const drawSubtleRim = (rx: number, ry: number, rw: number, rh: number) => {
      ctx.save();
      ctx.strokeStyle = `rgba(254, 240, 138, ${0.26 + breathe * 0.44})`;
      ctx.lineWidth = 1.25;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.restore();
    };

    const drawStarGlints = (spots: Array<[number, number, number]>) => {
      for (const [sx, sy, phase] of spots) {
        const wave = 0.5 + 0.5 * Math.sin(t * 3.6 + phase);
        if (wave < 0.15) continue;
        const px = Math.round(sx);
        const py = Math.round(sy);
        ctx.save();
        ctx.globalAlpha = 0.3 + wave * 0.7;
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(px - 2, py, 5, 1);
        ctx.fillRect(px, py - 2, 1, 5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px, py, 1.5, 1.5);
        ctx.restore();
      }
    };

    if (s.highlightWindows) {
      drawSubtleRim(203, 33, 48, 44);
      drawSubtleRim(439, 33, 48, 44);
      drawStarGlints([
        [227, 55, 0.2],
        [211, 41, 1.6],
        [242, 67, 2.9],
        [463, 55, 0.9],
        [447, 41, 2.1],
        [478, 67, 3.4],
      ]);
    }

    if (s.highlightWoodpile) {
      drawSubtleRim(WOODPILE_POS.x - 13, WOODPILE_POS.y - 10, 26, 17);
      drawStarGlints([
        [WOODPILE_POS.x, WOODPILE_POS.y - 6, 0.5],
        [WOODPILE_POS.x - 7, WOODPILE_POS.y, 2.0],
        [WOODPILE_POS.x + 7, WOODPILE_POS.y - 2, 3.3],
      ]);
    }

    if (s.highlightFireplace || s.highlightStockings) {
      drawSubtleRim(309, 60, 52, 41);
      drawStarGlints([
        [335, 76, 0.4],
        [318, 68, 1.8],
        [351, 68, 2.9],
      ]);
    }
  }

  private drawSnowmanProps(
    ctx: CanvasRenderingContext2D,
    props: SnowmanPropPickup[],
    t: number
  ): void {
    for (const p of props) {
      if (p.collected) continue;
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      const bob = Math.sin(t * 5 + px) > 0 ? -1 : 0;

      // Soft snowy highlight ring
      ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.fillRect(px - 6, py - 3, 12, 5);

      if (p.kind === 'hat') {
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(px - 5, py - 3 + bob, 10, 2);
        ctx.fillRect(px - 3, py - 7 + bob, 6, 4);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(px - 3, py - 4 + bob, 6, 1);
      } else if (p.kind === 'nose') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px - 4, py - 4 + bob, 8, 2.5);
        ctx.fillRect(px + 2, py - 2 + bob, 2, 2.5);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(px - 3, py - 4 + bob, 2, 2.5);
        ctx.fillRect(px + 1, py - 4 + bob, 2, 2.5);
      } else {
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(px - 5, py - 3 + bob, 10, 2.5);
        ctx.fillRect(px + 2, py - 1 + bob, 2.5, 4);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(px - 2, py - 3 + bob, 2, 2.5);
      }

      if (Math.sin(t * 7 + px) > 0.2) {
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(px - 1, py - 9 + bob, 2, 2);
      }
    }
  }

  private drawCustomSnowman(
    ctx: CanvasRenderingContext2D,
    cm: CustomSnowmanState,
    t: number,
    showEHint = false,
    isPlayerNear = false
  ): void {
    const sx = Math.round(cm.x);
    const sy = Math.round(cm.y);

    if (!cm.built) {
      // Growing rolling snowball!
      const prog = Math.max(0, Math.min(100, cm.rollProgress));
      const r = 3.5 + (prog / 100) * 6;
      const d = Math.round(r * 2);
      ctx.fillStyle = 'rgba(30, 41, 59, 0.25)';
      ctx.fillRect(sx - Math.round(r), sy - 1, d, 3);

      ctx.fillStyle = '#1E293B';
      ctx.fillRect(sx - Math.round(r) - 1, sy - d, d + 2, d + 1);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(sx - Math.round(r), sy - d + 1, d, d - 1);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - Math.round(r), sy - d + 1, Math.max(3, d - 2), Math.max(3, d - 3));

      // Gentle indicator above snowball
      const bob = Math.round(Math.sin(t * 5) * 1.5);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(sx - 12, sy - d - 10 + bob, 24, 7);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(sx - 11, sy - d - 9 + bob, 22, 5);
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(sx - 10, sy - d - 8 + bob, Math.round((prog / 100) * 20), 3);
      return;
    }

    // Built Custom Snowman with personalized Hat, Nose & Scarf!
    ctx.fillStyle = 'rgba(30, 41, 59, 0.25)';
    ctx.fillRect(sx - 8, sy + 1, 16, 3);

    // Outline & 3-tier plump body
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(sx - 7, sy - 9, 14, 10);
    ctx.fillRect(sx - 6, sy - 15, 12, 7);
    ctx.fillRect(sx - 4.5, sy - 22, 9, 7.5);

    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(sx - 6, sy - 8, 12, 8.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx - 5.5, sy - 8, 10.5, 8);
    ctx.fillRect(sx - 5, sy - 14.5, 10, 6.5);
    ctx.fillRect(sx - 4, sy - 21.5, 8, 7);

    // Coal buttons & Twig arms
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(sx - 0.5, sy - 6.5, 1.5, 1.5);
    ctx.fillRect(sx - 0.5, sy - 3.5, 1.5, 1.5);
    ctx.fillStyle = '#5C2E12';
    ctx.fillRect(sx - 9, sy - 12, 3.5, 1.5);
    ctx.fillRect(sx + 5.5, sy - 12, 3.5, 1.5);

    // Coal eyes & smile
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(sx - 2, sy - 19.5, 1, 1);
    ctx.fillRect(sx + 1, sy - 19.5, 1, 1);

    // Scarf (classic or extra-long trailing scarf!)
    if (cm.scarf === 'classic') {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 4.5, sy - 15, 9, 2);
      ctx.fillRect(sx + 1.5, sy - 13, 2, 4);
      ctx.fillStyle = '#FFF8F6';
      ctx.fillRect(sx - 2, sy - 15, 2, 2);
    } else if (cm.scarf === 'extra_long') {
      const flutter = Math.round(Math.sin(t * 5) * 1);
      ctx.fillStyle = '#140507';
      ctx.fillRect(sx - 5, sy - 15.5, 10, 3);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 4.5, sy - 15, 9, 2.5);
      // Super long flowing tail draped out onto the snow!
      ctx.fillRect(sx + 2, sy - 13, 3, 11);
      ctx.fillRect(sx + 4, sy - 4 + flutter * 0.5, 6, 2.5);
      ctx.fillRect(sx + 9, sy - 3 + flutter, 4, 2);
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(sx - 2.5, sy - 15, 2, 2.5);
      ctx.fillRect(sx + 2, sy - 9, 3, 2);
      ctx.fillRect(sx + 6, sy - 4 + flutter * 0.5, 2, 2.5);
      ctx.fillStyle = '#FFF8F6';
      ctx.fillRect(sx + 2, sy - 12, 3, 1.5);
      ctx.fillRect(sx + 12, sy - 3 + flutter, 1.5, 2);
    }

    // Nose (Carrot or Candy Cane!)
    if (cm.nose === 'candy_cane') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx, sy - 18, 4.5, 2);
      ctx.fillRect(sx + 3, sy - 16, 1.5, 2);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx + 1, sy - 18, 1.5, 2);
      ctx.fillRect(sx + 3.5, sy - 17, 1, 2);
    } else {
      ctx.fillStyle = '#F97316';
      ctx.fillRect(sx, sy - 17.5, 3.5, 1.5);
    }

    // Hat (Tilted Top Hat or Cozy Beanie!)
    if (cm.hat === 'tilted_tophat') {
      // Jaunty tilted top hat!
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(sx - 4, sy - 23, 9, 2);
      ctx.fillRect(sx - 2, sy - 27, 6, 4.5);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 2, sy - 24, 6, 1.5);
      ctx.fillStyle = '#16A34A';
      ctx.fillRect(sx + 2.5, sy - 25.5, 2, 2);
    } else if (cm.hat === 'cozy_beanie') {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 4.5, sy - 24, 9, 3);
      ctx.fillStyle = '#FFF8F6';
      ctx.fillRect(sx - 5, sy - 22, 9.5, 1.5);
      ctx.fillRect(sx - 2, sy - 26, 3, 2);
    }

    // Crisp floating [E] customization keycap badge above the snowman's head
    if (showEHint) {
      const bob = Math.round(Math.sin(t * 4.5) * 1);
      const topY = (cm.hat !== 'none' ? sy - 39 : sy - 35) + bob;
      ctx.fillStyle = '#140507';
      ctx.fillRect(sx - 6, topY - 1, 12, 12);
      ctx.fillStyle = isPlayerNear ? '#FEF08A' : '#FFF8F6';
      ctx.fillRect(sx - 5, topY, 10, 10);
      ctx.fillStyle = isPlayerNear ? '#F59E0B' : '#94A3B8';
      ctx.fillRect(sx - 5, topY + 8, 10, 2);
      ctx.fillStyle = '#140507';
      ctx.fillRect(sx - 1.5, topY + 10, 3, 1.5);
      ctx.font = 'bold 6px "Silkscreen", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = isPlayerNear ? '#7C2D12' : '#1E293B';
      ctx.fillText('E', sx + 0.5, topY + 7);
      ctx.textAlign = 'left';
    }
  }

  private drawFamilySleighAndTracks(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    const sx = SLEIGH_POS.x;
    const sy = SLEIGH_POS.y;

    if (s.snowTracksActive && !s.sleighDiscovered) {
      // Curving glowing footprint trail across snow toward the buried family sleigh!
      const tracks: Array<[number, number]> = [
        [104, 166], [92, 178], [80, 194], [68, 212], [58, 232], [46, 252], [36, 268],
      ];
      for (let i = 0; i < tracks.length; i++) {
        const [fx, fy] = tracks[i];
        const pulse = Math.sin(t * 5 - i * 0.7) > 0;
        ctx.fillStyle = pulse ? '#93C5FD' : '#64748B';
        ctx.fillRect(fx, fy, 2.5, 1.5);
        ctx.fillRect(fx + 3, fy + 3, 2.5, 1.5);
      }

      // Snow-covered bump peeking out with golden sleigh runner tip!
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(sx - 14, sy - 6, 28, 10);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx - 12, sy - 8, 24, 9);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx + 10, sy - 2, 5, 2);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 4, sy - 6, 6, 3);
      if (Math.sin(t * 6) > 0) {
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(sx - 1, sy - 12, 2.5, 2.5);
      }
      return;
    }

    if (s.sleighDiscovered) {
      // Restored Vintage Red & Gold Family Sleigh!
      ctx.fillStyle = 'rgba(30, 41, 59, 0.3)';
      ctx.fillRect(sx - 16, sy + 2, 32, 4);
      // Curved golden runners
      ctx.fillStyle = '#B45309';
      ctx.fillRect(sx - 15, sy + 1, 30, 2);
      ctx.fillRect(sx + 12, sy - 3, 3, 5);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx - 15, sy, 29, 1.5);
      ctx.fillRect(sx - 10, sy - 3, 2, 3);
      ctx.fillRect(sx + 6, sy - 3, 2, 3);
      // Crimson painted sleigh body
      ctx.fillStyle = '#1E0F0A';
      ctx.fillRect(sx - 14, sy - 12, 26, 11);
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(sx - 13, sy - 11, 24, 9);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(sx - 12, sy - 10, 21, 7);
      // Gold trim & cozy checkered blanket + holly
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx - 13, sy - 11, 24, 1.5);
      ctx.fillStyle = '#FFF8F6';
      ctx.fillRect(sx - 8, sy - 9, 9, 4);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(sx + 4, sy - 8, 5, 3);
    }
  }

  private applyPostcardFilter(
    ctx: CanvasRenderingContext2D,
    filter: PostcardFilter
  ): void {
    ctx.save();
    if (filter === 'warm_memory') {
      ctx.fillStyle = 'rgba(255, 208, 140, 0.14)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    } else if (filter === 'vintage_sepia') {
      ctx.fillStyle = 'rgba(160, 110, 62, 0.25)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    } else if (filter === 'golden_film') {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.12)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    } else if (filter === 'crisp_night') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.10)';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // Subtle nostalgic vignette around canvas borders
    const vg = ctx.createRadialGradient(
      CANVAS_W / 2,
      CANVAS_H / 2,
      CANVAS_W * 0.3,
      CANVAS_W / 2,
      CANVAS_H / 2,
      CANVAS_W * 0.65
    );
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, filter === 'vintage_sepia' ? 'rgba(42, 20, 8, 0.36)' : 'rgba(18, 5, 7, 0.28)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.restore();
  }

  private drawPostcardPortraitScene(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    // Eye-Level Third-Person Family Portrait Scene (modeled after warm festive living-room studio portrait!)
    // 1. Deep Rustic Walnut Cabin Wood Wall Backdrop
    ctx.fillStyle = '#2B150C';
    ctx.fillRect(0, 0, WORLD_W, 240);
    for (let px = 0; px < WORLD_W; px += 18) {
      ctx.fillStyle = (px / 18) % 2 === 0 ? '#381B10' : '#26120A';
      ctx.fillRect(px, 0, 16, 240);
      ctx.fillStyle = '#1E0D07';
      ctx.fillRect(px + 16, 0, 2, 240);
    }

    // 2. Centered Large Red-Framed Snowy Winter Window (x: 184..376, y: 16..188)
    const wx = 184;
    const wy = 16;
    const ww = 192;
    const wh = 164;
    // Deep forest snowfall outside window glass
    ctx.fillStyle = '#0F1E3D';
    ctx.fillRect(wx + 6, wy + 6, ww - 12, wh - 12);
    ctx.fillStyle = '#1E3A5F';
    ctx.fillRect(wx + 6, wy + 72, ww - 12, wh - 78);
    // Snowy pines outside glass
    for (const [px, py, sc] of [
      [wx + 32, wy + 128, 1.35],
      [wx + 68, wy + 118, 1.1],
      [wx + 126, wy + 124, 1.25],
      [wx + 162, wy + 132, 1.15],
    ]) {
      this.drawOutdoorSnowyPine(ctx, px, py, sc);
    }
    // Twinkling window snow
    for (let i = 0; i < 24; i++) {
      const fx = wx + 10 + ((i * 37 + Math.floor(t * 12)) % (ww - 20));
      const fy = wy + 10 + ((i * 29 + Math.floor(t * 18)) % (wh - 24));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(fx, fy, 2, 2);
    }
    // Painted Crimson Window Frame + Center Mullion & Panes
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(wx, wy, ww, 8);
    ctx.fillRect(wx, wy + wh - 8, ww, 8);
    ctx.fillRect(wx, wy, 8, wh);
    ctx.fillRect(wx + ww - 8, wy, 8, wh);
    ctx.fillRect(wx + ww / 2 - 4, wy, 8, wh);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(wx + 2, wy + 2, ww - 4, 4);
    ctx.fillRect(wx + 2, wy + wh - 6, ww - 4, 4);
    ctx.fillRect(wx + 2, wy + 2, 4, wh - 4);
    ctx.fillRect(wx + ww - 6, wy + 2, 4, wh - 4);
    ctx.fillRect(wx + ww / 2 - 2, wy + 2, 4, wh - 4);
    // Horizontal crossbars
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(wx + 4, wy + 66, ww - 8, 4);
    ctx.fillRect(wx + 4, wy + 116, ww - 8, 4);

    // 3. Red Velvet Drapes + Rustic Wooden Ladder & Glowing Red Lantern on Left (x: 16..182)
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(148, 0, 38, 224);
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(154, 0, 12, 224);
    ctx.fillRect(172, 0, 10, 224);
    // Wooden ladder leaning on left wall with plaid throw & glowing lantern
    ctx.fillStyle = '#4A220B';
    ctx.fillRect(88, 10, 8, 218);
    ctx.fillRect(132, 10, 8, 218);
    for (let ry = 36; ry < 210; ry += 38) {
      ctx.fillStyle = '#6B3E26';
      ctx.fillRect(92, ry, 42, 6);
    }
    // Tartan blanket draped over ladder rung
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(94, 72, 38, 36);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(94, 84, 38, 6);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(108, 72, 3, 36);
    // Hanging red barn lantern on top rung
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(66, 26, 20, 26);
    ctx.fillStyle = Math.sin(t * 9) > -0.3 ? '#FEF08A' : '#FACC15';
    ctx.fillRect(70, 33, 12, 14);

    // Plaid cushioned window bench + red reindeer pillow below window
    ctx.fillStyle = '#7F1D1D';
    ctx.fillRect(wx - 4, wy + wh - 2, ww + 8, 32);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(wx, wy + wh, ww, 14);
    ctx.fillStyle = '#FFF8F6';
    for (let cx = wx + 8; cx < wx + ww - 8; cx += 18) {
      ctx.fillRect(cx, wy + wh, 6, 14);
    }
    // Reindeer throw pillow on left sill
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(wx + 8, wy + wh - 26, 24, 24);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(wx + 14, wy + wh - 20, 12, 12);

    // 4. Left Cozy Mini Pine Tree & Wrapped Gifts (x: 56..158)
    this.drawOutdoorSnowyPine(ctx, 74, 174, 2.2);
    // Twinkling warm lights on left tree
    const pal = CHRISTMAS_CYCLE_PALETTE;
    const cyc = Math.floor(t * 2.2);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = pal[(i + cyc) % pal.length];
      ctx.fillRect(58 + (i % 3) * 14, 134 + Math.floor(i / 3) * 18, 3.5, 3.5);
    }
    // Kraft gift box with red ribbon + red barn lantern on left floor
    ctx.fillStyle = '#A16207';
    ctx.fillRect(56, 210, 44, 34);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(58, 212, 40, 30);
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(75, 210, 6, 34);
    ctx.fillRect(56, 224, 44, 5);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(118, 202, 16, 24);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(122, 209, 8, 10);

    // 5. Grand Glowing Right Christmas Tree & Gift Pile (x: 392..546)
    const tx = 472;
    const ty = 236;
    const treeTiers = [
      { dy: -74, hw: 78, h: 52 },
      { dy: -122, hw: 62, h: 48 },
      { dy: -164, hw: 46, h: 44 },
      { dy: -200, hw: 30, h: 38 },
      { dy: -228, hw: 16, h: 28 },
    ];
    for (const tr of treeTiers) {
      for (let dy = 0; dy < tr.h; dy++) {
        const w = Math.max(4, Math.round(((dy + 2) / tr.h) * tr.hw * 2));
        const lx = tx - Math.floor(w / 2);
        ctx.fillStyle = dy > tr.h - 4 ? '#062312' : dy < 6 ? '#16A34A' : '#14532D';
        ctx.fillRect(lx, ty + tr.dy + dy, w, 1);
      }
    }
    // Warm golden & festive bokeh string lights + ornaments across big right tree
    for (let i = 0; i < 28; i++) {
      const row = i % 5;
      const spread = 14 + row * 12;
      const ox = tx - spread + ((i * 23) % (spread * 2));
      const oy = ty - 208 + i * 6.5;
      ctx.fillStyle = i % 3 === 0 ? '#FEF08A' : pal[(i + cyc) % pal.length];
      ctx.fillRect(ox, oy, 4, 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(ox + 1, oy + 1, 1.5, 1.5);
    }
    // Golden star topper
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(tx - 4, ty - 238, 8, 12);
    ctx.fillRect(tx - 10, ty - 234, 20, 6);
    // Wrapped gifts on right
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(436, 212, 46, 30);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(456, 212, 6, 30);
    ctx.fillRect(436, 224, 46, 5);
    ctx.fillStyle = '#15803D';
    ctx.fillRect(488, 220, 38, 24);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(504, 220, 5, 24);

    // 6. Warm Wooden Plank Floor Foreground (y: 238..315)
    for (let fx = 0; fx < WORLD_W; fx += 40) {
      ctx.fillStyle = (fx / 40) % 2 === 0 ? '#6B3E26' : '#5C3521';
      ctx.fillRect(fx, 238, 38, 77);
      ctx.fillStyle = '#3B1E0D';
      ctx.fillRect(fx + 38, 238, 2, 77);
    }

    // 7. Braided Woven Jute Rug & Red Tartan Plaid Blanket in Foreground Center!
    ctx.fillStyle = '#451A03';
    ctx.fillRect(88, 250, 384, 48);
    ctx.fillStyle = '#C29B61';
    ctx.fillRect(92, 253, 376, 42);
    ctx.fillStyle = '#D6B37C';
    for (let rx = 96; rx < 462; rx += 8) {
      ctx.fillRect(rx, 255, 5, 38);
    }
    // Rich Red & Green Tartan Blanket layered on top of woven rug
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(142, 260, 276, 30);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(146, 262, 268, 26);
    ctx.fillStyle = '#14532D';
    for (let bx = 158; bx < 406; bx += 28) {
      ctx.fillRect(bx, 262, 6, 26);
    }
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(146, 274, 268, 2);

    // Optional earned keepsakes tucked neatly beside blanket (Custom Snowman mini / Sleigh badge)
    if (s.customSnowman.built) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(114, 240, 14, 14);
      ctx.fillRect(116, 228, 10, 12);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(115, 238, 12, 3);
    }

    // 8. Eye-Level Seated Family Portrait Group (centered snugly on rug & plaid blanket!)
    const flashCheer = s.cameraFlash > 0 || Math.sin(t * 2.5) > 0.6;
    const poseFor = (idx: number): CharacterPose =>
      flashCheer && idx % 2 === 0 ? 'wave' : 'sit';

    const portraitLineup: Array<{
      archetype: GuestNPC['archetype'];
      px: number;
      py: number;
      scale: number;
      facing: -1 | 1;
    }> = [
      // Back row standing behind the tartan blanket (friends & family from neighborhood + cabin)
      { archetype: 'neighbor_sam', px: 162, py: 246, scale: 2.1, facing: 1 },
      { archetype: 'dad', px: 206, py: 244, scale: 2.15, facing: 1 },
      { archetype: 'aunt_clara', px: 254, py: 246, scale: 2.15, facing: 1 },
      { archetype: 'mom', px: 304, py: 246, scale: 2.15, facing: -1 },
      { archetype: 'cousin_leo', px: 352, py: 244, scale: 2.15, facing: -1 },
      { archetype: 'uncle', px: 398, py: 246, scale: 2.1, facing: -1 },
      // Front row seated on the braided rug & tartan plaid blanket
      { archetype: 'grandma', px: 184, py: 274, scale: 2.25, facing: 1 },
      { archetype: 'lily', px: 230, py: 278, scale: 2.2, facing: 1 },
      { archetype: 'player_host', px: 280, py: 274, scale: 2.35, facing: 1 },
      { archetype: 'nora', px: 330, py: 278, scale: 2.2, facing: -1 },
      { archetype: 'maya', px: 376, py: 274, scale: 2.25, facing: -1 },
    ];

    for (let i = 0; i < portraitLineup.length; i++) {
      const m = portraitLineup[i];
      ctx.save();
      ctx.translate(m.px, m.py);
      ctx.scale(m.scale, m.scale);
      drawPixelCharacter(ctx, m.archetype, 0, 0, m.facing, i < 6 ? (flashCheer && i % 2 === 0 ? 'wave' : 'cheer') : poseFor(i), 0, t);
      ctx.restore();
    }

    // Mittens the Cabin Cat curled warmly in front on the tartan blanket!
    ctx.save();
    ctx.translate(280, 290);
    ctx.scale(2.05, 2.05);
    drawPixelCharacter(ctx, 'cat', 0, 0, 1, 'idle', 0, t, false);
    ctx.restore();

    // Soft cozy vignette lighting pool framing the center portrait
    const pg = ctx.createRadialGradient(280, 185, 60, 280, 185, 320);
    pg.addColorStop(0, 'rgba(254, 240, 138, 0.08)');
    pg.addColorStop(0.65, 'rgba(0,0,0,0)');
    pg.addColorStop(1, 'rgba(12, 5, 4, 0.42)');
    ctx.fillStyle = pg;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  }
}
