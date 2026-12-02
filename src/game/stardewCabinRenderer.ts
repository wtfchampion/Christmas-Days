import { drawPixelCharacter } from './pixelCharacters';
import {
  ConfettiParticle,
  EmberParticle,
  FloatingToast,
  GuestNPC,
  LightColorTheme,
  PlacedFurniture,
  PlaceableType,
  PlayerState,
  Snowflake,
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
  player: PlayerState;
  snowflakes: Snowflake[];
  embers: EmberParticle[];
  confetti: ConfettiParticle[];
  toasts: FloatingToast[];
  draggingItem: PlacedFurniture | null;
  dragWorldX: number;
  dragWorldY: number;
  dragValid: boolean;
  selectedUid: string | null;
}

export function getLightPalette(theme: LightColorTheme): string[] {
  switch (theme) {
    case 'warm_gold':
      return ['#FEF08A', '#FACC15', '#FB923C'];
    case 'red_white':
      return ['#EF4444', '#FFFFFF', '#FCA5A5'];
    case 'rainbow':
      return ['#EF4444', '#22C55E', '#3B82F6', '#FACC15'];
    case 'ice_blue':
      return ['#BAE6FD', '#FFFFFF', '#60A5FA'];
  }
}

export function getItemFootprint(type: PlaceableType): { w: number; h: number } {
  switch (type) {
    case 'tree':
      return { w: 34, h: 24 };
    case 'sofa':
      return { w: 42, h: 20 };
    case 'armchair':
      return { w: 22, h: 20 };
    case 'table':
      return { w: 34, h: 24 };
    case 'chair':
      return { w: 16, h: 16 };
    case 'rug_red':
    case 'rug_green':
      return { w: 58, h: 36 };
    case 'lamp':
      return { w: 14, h: 14 };
    case 'snowman':
      return { w: 18, h: 16 };
    case 'candy_cane':
      return { w: 14, h: 14 };
    case 'gift_pile':
      return { w: 28, h: 18 };
  }
}

export class StardewCabinRenderer {
  private lightCanvas: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;

  constructor() {
    this.lightCanvas = document.createElement('canvas');
    this.lightCanvas.width = WORLD_W;
    this.lightCanvas.height = WORLD_H;
    const ctx = this.lightCanvas.getContext('2d');
    if (!ctx) throw new Error('Could not create lightmap context');
    this.lightCtx = ctx;
    this.lightCtx.imageSmoothingEnabled = false;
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

    // 6. Y-Sorted Furniture + Fireplace Flames + Characters + Guests + Cat
    const drawables: Array<{ y: number; draw: () => void }> = [];

    for (const item of s.furniture) {
      if (!item.placed) continue;
      if (item.type === 'rug_red' || item.type === 'rug_green') continue;
      if (s.draggingItem && s.draggingItem.uid === item.uid) continue;
      drawables.push({
        y: item.y,
        draw: () => this.drawPlaceableItem(ctx, item, t, s, item.uid === s.selectedUid),
      });
    }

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
      draw: () => this.drawPlayer(ctx, s.player, t),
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

    // 8. Heavy Snowfall Outside
    this.drawOutdoorSnow(ctx, s.snowflakes);

    // 9. Crafted Lighting Pass (reacts to Power Outage, Fireplace, Lamps & Light Theme!)
    this.applyLighting(ctx, t, s);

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
  }

  private drawSnowyYard(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    const doorOpenTimer = s.doorOpenTimer;
    const secretFound = s.secretCrateFound;
    // Winter night sky
    ctx.fillStyle = '#0B1430';
    ctx.fillRect(0, 0, 150, 56);
    ctx.fillStyle = '#14234B';
    ctx.fillRect(0, 56, 150, 52);

    // Stars & crescent moon
    ctx.fillStyle = '#FEF9C3';
    ctx.fillRect(20, 16, 8, 8);
    ctx.fillStyle = '#0B1430';
    ctx.fillRect(23, 15, 6, 6);
    for (const [sx, sy] of [[44, 14], [72, 22], [98, 12], [122, 26], [56, 40]]) {
      ctx.fillStyle = Math.sin(t * 3 + sx) > 0 ? '#FFFFFF' : '#94A3B8';
      ctx.fillRect(sx, sy, 1, 1);
    }

    // Deep snowdrifts across front yard (y: 94..315)
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, 94, 150, 221);
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(0, 102, 146, 213);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 112, 140, 203);

    // Shaded snow ridges
    ctx.fillStyle = '#DBEAFE';
    ctx.fillRect(8, 150, 48, 4);
    ctx.fillRect(62, 198, 54, 4);
    ctx.fillRect(16, 272, 76, 4);

    // Snowy Pines in yard
    for (const [px, py] of [
      [22, 102],
      [82, 92],
      [20, 206],
    ]) {
      ctx.fillStyle = '#3B2012';
      ctx.fillRect(px - 2, py + 12, 4, 10);
      for (let tier = 0; tier < 3; tier++) {
        const w = 14 + tier * 6;
        const ty = py - 12 + tier * 9;
        ctx.fillStyle = '#14532D';
        ctx.fillRect(px - Math.floor(w / 2), ty, w, 9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(px - Math.floor(w / 2), ty, w, 2);
      }
    }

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

    // Gentle bouncing indicator above woodpile when fireplace is still cold
    if (!s.fireplaceLit && s.player.carrying.kind === 'none') {
      const bob = Math.round(Math.sin(t * 5) * 1.5);
      ctx.fillStyle = '#1E0F0A';
      ctx.fillRect(wx - 2.5, wy - 17.5 + bob, 5, 5);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(wx - 2, wy - 17 + bob, 4, 4);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(wx - 1, wy - 16 + bob, 2, 2);
    }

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

    // Wooden Front Porch & Steps leading into Cabin Door
    ctx.fillStyle = '#6B3E26';
    ctx.fillRect(116, 134, 34, 34);
    ctx.fillStyle = '#8F5322';
    ctx.fillRect(118, 136, 30, 30);
    ctx.fillStyle = '#4A2B18';
    ctx.fillRect(108, 142, 8, 22);
    // Warm porch lantern
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(128, 114, 6, 7);
    ctx.fillStyle = Math.sin(t * 8) > 0 ? '#FEF08A' : '#FACC15';
    ctx.fillRect(129, 115, 4, 5);

    // Front Doorway (x=146..156, y=126..170)
    ctx.fillStyle = '#2B160C';
    ctx.fillRect(144, 124, 12, 46);
    if (doorOpenTimer > 0) {
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(145, 126, 10, 42);
    } else {
      ctx.fillStyle = '#7C4B30';
      ctx.fillRect(145, 126, 9, 42);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(147, 136, 5, 5);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(148, 140, 3, 2);
    }
  }

  private drawStardewCabinShell(
    ctx: CanvasRenderingContext2D,
    t: number,
    s: StardewRenderState
  ): void {
    const x0 = 150;
    const y0 = 12;
    const w = 398;
    const h = 288;

    // Outer Stardew Beveled Log Wall Frame
    ctx.fillStyle = '#4A220B';
    ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = '#9C5624';
    ctx.fillRect(x0 + 3, y0 + 3, w - 6, h - 6);
    ctx.fillStyle = '#B86E34';
    ctx.fillRect(x0 + 4, y0 + 4, w - 8, 3);

    // Inner Room Bounds
    const rx = x0 + 8;
    const ry = y0 + 10;
    const rw = w - 16;

    // Upper Back Wall: Grooved Honey-Walnut Panelling (y: 22..96)
    ctx.fillStyle = '#7D4520';
    ctx.fillRect(rx, ry, rw, 74);
    for (let px = rx; px < rx + rw; px += 6) {
      ctx.fillStyle = px % 12 === 0 ? '#693716' : '#8D5129';
      ctx.fillRect(px, ry, 2, 74);
    }
    // Top & bottom wall molding
    ctx.fillStyle = '#4A220B';
    ctx.fillRect(rx, ry, rw, 4);
    ctx.fillRect(rx, ry + 70, rw, 5);
    ctx.fillStyle = '#A86231';
    ctx.fillRect(rx, ry + 4, rw, 2);

    // 4 Carved Wooden Pillars (Stardew signature!)
    for (const px of [186, 294, 376, 504]) {
      ctx.fillStyle = '#4A220B';
      ctx.fillRect(px, ry, 12, 76);
      ctx.fillStyle = '#A86231';
      ctx.fillRect(px + 2, ry + 2, 8, 72);
      ctx.fillStyle = '#C67B42';
      ctx.fillRect(px + 3, ry + 2, 3, 72);
    }

    // Warm Stardew Honey-Oak Vertical Floorboards (y: 96..292)
    const floorCols = ['#D4944A', '#C8873E', '#DF9F54', '#BF7D36'];
    const fy = ry + 74;
    const fh = 196;
    for (let col = 0; col < Math.floor(rw / 8); col++) {
      const fx = rx + col * 8;
      ctx.fillStyle = floorCols[col % floorCols.length];
      ctx.fillRect(fx, fy, 7, fh);
      ctx.fillStyle = '#9C5C23';
      ctx.fillRect(fx + 7, fy, 1, fh);

      // Staggered horizontal plank breaks
      const brk = fy + 24 + ((col * 37) % 120);
      ctx.fillStyle = '#8F501C';
      ctx.fillRect(fx, brk, 7, 1);
      ctx.fillRect(fx, brk + 72 < fy + fh ? brk + 72 : brk - 40, 7, 1);
    }

    // Doormat inside Front Door (x=158, y=138..164)
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(156, 138, 16, 28);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(158, 140, 12, 24);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(160, 142, 8, 20);

    // Cutout doorway gap on left cabin wall
    ctx.fillStyle = '#8F5322';
    ctx.fillRect(x0, 134, 8, 34);

    // 2 Bookcases flanking fireplace (just like Stardew image!)
    this.drawBookcase(ctx, 256, 44);
    this.drawBookcase(ctx, 392, 44);

    // 2 Windows overlooking the snowy forest (x=204 & x=440)
    this.drawWindow(ctx, 204, 34, 46, 42, t, s.snowflakes, s.windowsDecorated);
    this.drawWindow(ctx, 440, 34, 46, 42, t, s.snowflakes, s.windowsDecorated);

    // Grand Brick Fireplace centered at x=310..360
    this.drawFireplace(ctx, t, s);

    // Fuse Box on left wall near door (sparks when powerOut!)
    const fbx = FUSEBOX_POS.x - 6;
    const fby = 54;
    ctx.fillStyle = '#334155';
    ctx.fillRect(fbx, fby, 12, 16);
    ctx.fillStyle = '#475569';
    ctx.fillRect(fbx + 1, fby + 1, 10, 14);
    ctx.fillStyle = s.powerOut
      ? Math.sin(t * 16) > 0
        ? '#EF4444'
        : '#FEF08A'
      : '#22C55E';
    ctx.fillRect(fbx + 4, fby + 4, 4, 3);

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

  private drawBookcase(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.fillStyle = '#4A220B';
    ctx.fillRect(x, y, 34, 52);
    ctx.fillStyle = '#8F5127';
    ctx.fillRect(x + 2, y + 2, 30, 48);
    const colors = ['#DC2626', '#FFF8F6', '#16A34A', '#FACC15', '#3B82F6'];
    for (let row = 0; row < 3; row++) {
      const sy = y + 14 + row * 15;
      ctx.fillStyle = '#4A220B';
      ctx.fillRect(x + 2, sy, 30, 2);
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = colors[(k + row * 2) % colors.length];
        ctx.fillRect(x + 4 + k * 4, sy - 9 - ((k + row) % 3), 3, 9 + ((k + row) % 3));
      }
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
    ctx.fillStyle = '#3B1E0D';
    ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);

    ctx.save();
    ctx.beginPath();
    ctx.rect(wx, wy, ww, wh);
    ctx.clip();

    ctx.fillStyle = '#0F1B3D';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(wx, wy + wh - 10, ww, 10);

    for (const f of snowflakes) {
      const fx = wx + ((f.x + wx) % ww);
      const fy = wy + (f.y % wh);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(Math.round(fx), Math.round(fy), f.size, f.size);
    }
    ctx.restore();

    ctx.fillStyle = '#6B3E26';
    ctx.fillRect(wx + Math.floor(ww / 2) - 1, wy, 2, wh);
    ctx.fillRect(wx, wy + Math.floor(wh / 2) - 1, ww, 2);

    if (decorated) {
      // Red & White Checkered Curtains + Wreath
      for (const cx of [wx - 4, wx + ww - 5]) {
        for (let cy = wy - 1; cy < wy + wh + 2; cy += 3) {
          for (let px = 0; px < 9; px += 3) {
            ctx.fillStyle = ((px / 3 + cy / 3) | 0) % 2 === 0 ? '#DC2626' : '#FFF8F6';
            ctx.fillRect(cx + px, cy, 3, 3);
          }
        }
      }
      const wcx = wx + Math.floor(ww / 2);
      ctx.fillStyle = '#15803D';
      ctx.fillRect(wcx - 4, wy + 8, 8, 8);
      ctx.fillStyle = '#0F1B3D';
      ctx.fillRect(wcx - 2, wy + 10, 4, 4);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(wcx - 1, wy + 15, 3, 2);
      if (Math.sin(t * 4) > 0) {
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(wcx - 3, wy + 9, 1, 1);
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
    const pal = getLightPalette(s.lightTheme);
    for (let lx = 166; lx < 524; lx += 8) {
      const sag = Math.round(Math.sin(((lx - 166) % 64) / 64 * Math.PI) * 4);
      const ly = 26 + sag;
      ctx.fillStyle = '#14532D';
      ctx.fillRect(lx, ly, 8, 2);

      // If brokenLight event is active, the right segment (lx > 410) is broken/dark!
      const isBrokenSegment = s.brokenLight && lx > 406;
      if (s.powerOut || isBrokenSegment) {
        if (isBrokenSegment && lx === 414 && Math.sin(t * 14) > 0) {
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(lx + 2, ly + 2, 2, 2);
        }
        continue;
      }
      const blink = Math.sin(t * 5 + lx * 0.3) > -0.4;
      if (blink) {
        ctx.fillStyle = pal[((lx / 8) | 0) % pal.length];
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
    const fp = getItemFootprint(item.type);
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

    if (selected) {
      const fp = getItemFootprint(item.type);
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
        const w = 58;
        const h = 36;
        const rx = x - Math.floor(w / 2);
        const ry = y - Math.floor(h / 2);
        const main = item.type === 'rug_red' ? '#B91C1C' : '#15803D';
        const border = item.type === 'rug_red' ? '#FFF8F6' : '#FDE047';
        const inner = item.type === 'rug_red' ? '#DC2626' : '#16A34A';
        ctx.fillStyle = main;
        ctx.fillRect(rx, ry, w, h);
        ctx.fillStyle = border;
        ctx.fillRect(rx + 3, ry + 3, w - 6, h - 6);
        ctx.fillStyle = inner;
        ctx.fillRect(rx + 5, ry + 5, w - 10, h - 10);
        ctx.fillStyle = border;
        ctx.fillRect(x - 4, y - 2, 8, 4);
        break;
      }

      case 'tree': {
        // Stardew-style Grand Christmas Tree with dark pine outlines & rich shading
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 15, y - 2, 30, 6);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 3.5, y - 10.5, 7, 11);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 3, y - 10, 6, 10);

        const tiers = [
          { dy: -22, hw: 18, h: 14 },
          { dy: -34, hw: 14, h: 14 },
          { dy: -45, hw: 10, h: 13 },
          { dy: -54, hw: 6, h: 11 },
        ];
        for (const tr of tiers) {
          for (let dy = 0; dy < tr.h; dy++) {
            const w = Math.max(2, Math.round(((dy + 2) / tr.h) * tr.hw * 2));
            const lx = x - Math.floor(w / 2);
            // Dark pixel outline left/right & bottom edge
            ctx.fillStyle = '#072714';
            ctx.fillRect(lx - 0.5, y + tr.dy + dy, w + 1, 1);
            ctx.fillStyle = dy > tr.h - 3 ? '#14532D' : dy < 4 ? '#22C55E' : '#166534';
            ctx.fillRect(lx, y + tr.dy + dy, w, 1);
          }
        }

        // Ornaments & Fairy Lights with crisp highlight
        const pal = getLightPalette(s.lightTheme);
        const bulbs = [
          [-9, -15], [7, -14], [-4, -22], [6, -26],
          [-7, -32], [5, -36], [-2, -43], [3, -48],
        ];
        for (let i = 0; i < bulbs.length; i++) {
          const [bx, by] = bulbs[i];
          const shift = s.treeMessed ? ((i % 2 === 0 ? 3 : -3)) : 0;
          if (!s.powerOut && !s.treeMessed) {
            ctx.fillStyle = '#072714';
            ctx.fillRect(x + bx - 0.5, y + by - 0.5, 4, 4);
            ctx.fillStyle = pal[i % pal.length];
            ctx.fillRect(x + bx, y + by, 3, 3);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(x + bx + 0.5, y + by + 0.5, 1, 1);
          } else {
            ctx.fillStyle = i % 2 === 0 ? '#991B1B' : '#CBD5E1';
            ctx.fillRect(x + bx + shift, y + by + 2, 2, 2);
          }
        }

        if (s.treeMessed) {
          ctx.fillStyle = '#EF4444';
          ctx.fillRect(x - 14, y, 3, 3);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x + 11, y + 1, 3, 3);
        }

        const starOff = s.treeMessed ? 3 : 0;
        ctx.fillStyle = '#78350F';
        ctx.fillRect(x - 1.5 + starOff, y - 61.5, 3, 8);
        ctx.fillRect(x - 4.5 + starOff, y - 58.5, 9, 3);
        ctx.fillStyle = s.powerOut ? '#CA8A04' : '#FEF08A';
        ctx.fillRect(x - 1 + starOff, y - 61, 2, 7);
        ctx.fillRect(x - 4 + starOff, y - 58, 8, 2);
        break;
      }

      case 'sofa': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 20, y - 2, 40, 5);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 21, y - 17, 42, 18);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 20, y - 16, 40, 16);
        ctx.fillStyle = '#9A442E';
        ctx.fillRect(x - 17, y - 14, 34, 11);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 15, y - 11, 14, 7);
        ctx.fillRect(x + 1, y - 11, 14, 7);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(x - 14, y - 11, 12, 2);
        ctx.fillRect(x + 2, y - 11, 12, 2);
        ctx.fillStyle = '#7C3E18';
        ctx.fillRect(x - 20, y - 10, 4, 10);
        ctx.fillRect(x + 16, y - 10, 4, 10);
        break;
      }

      case 'armchair': {
        const flip = item.rotation === 1;
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 11, y - 2, 22, 4);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 11, y - 17, 22, 18);
        ctx.fillStyle = '#5C2E12';
        ctx.fillRect(x - 10, y - 16, 20, 16);
        ctx.fillStyle = '#A86231';
        ctx.fillRect(x - 8, y - 14, 16, 12);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(flip ? x - 7 : x - 5, y - 9, 12, 6);
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(flip ? x - 6 : x - 4, y - 9, 10, 2);
        break;
      }

      case 'table': {
        ctx.fillStyle = 'rgba(18, 8, 5, 0.38)';
        ctx.fillRect(x - 16, y - 1, 32, 4);
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 17, y - 19, 34, 15);
        ctx.fillStyle = '#4A220B';
        ctx.fillRect(x - 14, y - 6, 4, 7);
        ctx.fillRect(x + 10, y - 6, 4, 7);
        ctx.fillStyle = '#9C5624';
        ctx.fillRect(x - 16, y - 18, 32, 13);
        ctx.fillStyle = '#FFF8F6';
        ctx.fillRect(x - 13, y - 16, 26, 9);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 8, y - 16, 3, 9);
        ctx.fillRect(x + 5, y - 16, 3, 9);
        ctx.fillStyle = '#B45309';
        ctx.fillRect(x - 3, y - 14, 6, 4);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(x - 1, y - 13, 2, 2);
        break;
      }

      case 'chair': {
        const flip = item.rotation === 1;
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 6.5, y - 12.5, 13, 13);
        ctx.fillStyle = '#4A220B';
        ctx.fillRect(x - 6, y - 12, 12, 12);
        ctx.fillStyle = '#A86231';
        ctx.fillRect(x - 5, y - 11, 10, 6);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(flip ? x - 5 : x - 4, y - 6, 9, 4);
        break;
      }

      case 'lamp': {
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 4.5, y - 2.5, 9, 4);
        ctx.fillRect(x - 5.5, y - 25.5, 11, 10);
        ctx.fillStyle = '#4A220B';
        ctx.fillRect(x - 4, y - 2, 8, 3);
        ctx.fillRect(x - 1, y - 16, 2, 14);
        ctx.fillStyle = s.powerOut ? '#CBD5E1' : '#FEF9C3';
        ctx.fillRect(x - 5, y - 24, 10, 8);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 5, y - 25, 10, 2);
        break;
      }

      case 'snowman': {
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(x - 6.5, y - 9.5, 13, 10);
        ctx.fillRect(x - 4.5, y - 17, 9, 8);
        ctx.fillStyle = '#DBEAFE';
        ctx.fillRect(x - 6, y - 8, 12, 8);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 5, y - 9, 10, 8);
        ctx.fillRect(x - 4, y - 16, 8, 7);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(x - 4, y - 10, 8, 2);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(x - 4, y - 18, 8, 2);
        ctx.fillRect(x - 3, y - 22, 6, 4);
        ctx.fillStyle = '#F97316';
        ctx.fillRect(x, y - 13, 2, 1);
        break;
      }

      case 'candy_cane': {
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 2.5, y - 20.5, 8, 3.5);
        ctx.fillRect(x - 2.5, y - 18, 5, 18.5);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x - 2, y - 18, 4, 18);
        ctx.fillRect(x - 2, y - 20, 7, 3);
        ctx.fillStyle = '#DC2626';
        for (let cy = y - 18; cy < y; cy += 5) {
          ctx.fillRect(x - 2, cy, 4, 2);
        }
        ctx.fillRect(x + 2, y - 20, 3, 3);
        break;
      }

      case 'gift_pile': {
        ctx.fillStyle = '#241006';
        ctx.fillRect(x - 12.5, y - 11.5, 25, 12);
        if (s.giftsOpened) {
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 12, y - 6, 10, 6);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x + 2, y - 6, 10, 6);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x - 14, y - 9, 6, 2);
          ctx.fillRect(x + 6, y - 9, 6, 2);
        } else {
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x - 12, y - 9, 10, 9);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x - 8, y - 9, 2, 9);
          ctx.fillStyle = '#FFF8F6';
          ctx.fillRect(x + 1, y - 11, 11, 11);
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(x + 6, y - 11, 2, 11);
          ctx.fillStyle = '#16A34A';
          ctx.fillRect(x - 4, y - 6, 9, 7);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(x, y - 6, 1, 7);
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

  private drawPlayer(ctx: CanvasRenderingContext2D, p: PlayerState, t: number): void {
    const moving = Math.hypot(p.vx, p.vy) > 4;
    const pose =
      p.carrying.kind !== 'none' ? 'carry_crate' : moving ? 'walk' : 'idle';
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

    if (!s.powerOut) {
      const pal = getLightPalette(s.lightTheme);
      for (const item of s.furniture) {
        if (!item.placed) continue;
        if (item.type === 'tree' && !s.treeMessed) {
          const glowCol = pal[0] === '#BAE6FD' ? 'rgba(147, 197, 253, 0.16)' : 'rgba(253, 224, 71, 0.16)';
          const tg = ctx.createRadialGradient(item.x, item.y - 30, 6, item.x, item.y - 30, 65);
          tg.addColorStop(0, glowCol);
          tg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = tg;
          ctx.beginPath();
          ctx.arc(item.x, item.y - 30, 65, 0, Math.PI * 2);
          ctx.fill();
        } else if (item.type === 'lamp') {
          const lg = ctx.createRadialGradient(item.x, item.y - 20, 4, item.x, item.y - 20, 46);
          lg.addColorStop(0, 'rgba(254, 240, 138, 0.22)');
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(item.x, item.y - 20, 46, 0, Math.PI * 2);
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
}
