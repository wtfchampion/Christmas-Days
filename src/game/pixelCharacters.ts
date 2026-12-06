import { CharacterArchetype, CharacterPose } from './types';

interface OutfitSpec {
  topLight: string;
  topMid: string;
  topDark: string;
  trimColor?: string;
  pantsColor: string;
  pantsShade: string;
  skin: string;
  skinShade: string;
  cheeks: string;
  hair: string;
  hairHighlight: string;
  hairStyle: 'messy' | 'bun' | 'bob' | 'pigtails' | 'short' | 'beanie';
  scarfColor?: string;
  glasses?: boolean;
  beard?: boolean;
  isKid?: boolean;
  boots: string;
}

const OUTFITS: Record<Exclude<CharacterArchetype, 'cat'>, OutfitSpec> = {
  player_host: {
    topLight: '#EF4444',
    topMid: '#DC2626',
    topDark: '#991B1B',
    trimColor: '#FFF8F6',
    pantsColor: '#334155',
    pantsShade: '#1E293B',
    skin: '#FDBA74',
    skinShade: '#EA580C',
    cheeks: '#FB7185',
    hair: '#451A03',
    hairHighlight: '#78350F',
    hairStyle: 'messy',
    scarfColor: '#FFF8F6',
    boots: '#29150E',
  },
  grandma: {
    topLight: '#FFF8F6',
    topMid: '#E2E8F0',
    topDark: '#94A3B8',
    trimColor: '#DC2626',
    pantsColor: '#991B1B',
    pantsShade: '#7F1D1D',
    skin: '#FED7AA',
    skinShade: '#F97316',
    cheeks: '#FB7185',
    hair: '#CBD5E1',
    hairHighlight: '#FFFFFF',
    hairStyle: 'bun',
    glasses: true,
    scarfColor: '#DC2626',
    boots: '#451A03',
  },
  dad: {
    topLight: '#22C55E',
    topMid: '#15803D',
    topDark: '#14532D',
    trimColor: '#DC2626',
    pantsColor: '#3F3F46',
    pantsShade: '#27272A',
    skin: '#FDBA74',
    skinShade: '#EA580C',
    cheeks: '#F87171',
    hair: '#5C3317',
    hairHighlight: '#92400E',
    hairStyle: 'short',
    scarfColor: '#DC2626',
    boots: '#29150E',
  },
  mom: {
    topLight: '#F87171',
    topMid: '#DC2626',
    topDark: '#991B1B',
    trimColor: '#FFF8F6',
    pantsColor: '#1E293B',
    pantsShade: '#0F172A',
    skin: '#FED7AA',
    skinShade: '#FB923C',
    cheeks: '#FB7185',
    hair: '#78350F',
    hairHighlight: '#B45309',
    hairStyle: 'bob',
    scarfColor: '#FFF8F6',
    boots: '#3B1E11',
  },
  lily: {
    topLight: '#FFFFFF',
    topMid: '#FEE2E2',
    topDark: '#FCA5A5',
    trimColor: '#DC2626',
    pantsColor: '#B91C1C',
    pantsShade: '#7F1D1D',
    skin: '#FED7AA',
    skinShade: '#FB923C',
    cheeks: '#FB7185',
    hair: '#92400E',
    hairHighlight: '#D97706',
    hairStyle: 'pigtails',
    scarfColor: '#EF4444',
    isKid: true,
    boots: '#451A03',
  },
  uncle: {
    topLight: '#3B82F6',
    topMid: '#1D4ED8',
    topDark: '#1E3A8A',
    trimColor: '#E2E8F0',
    pantsColor: '#292524',
    pantsShade: '#1C1917',
    skin: '#FDBA74',
    skinShade: '#EA580C',
    cheeks: '#F87171',
    hair: '#64748B',
    hairHighlight: '#CBD5E1',
    hairStyle: 'beanie',
    beard: true,
    glasses: true,
    scarfColor: '#FFF8F6',
    boots: '#1C1917',
  },
  maya: {
    topLight: '#FBBF24',
    topMid: '#D97706',
    topDark: '#92400E',
    trimColor: '#FFF8F6',
    pantsColor: '#1E293B',
    pantsShade: '#0F172A',
    skin: '#FDBA74',
    skinShade: '#C2410C',
    cheeks: '#FB7185',
    hair: '#1E1B18',
    hairHighlight: '#475569',
    hairStyle: 'bob',
    scarfColor: '#DC2626',
    boots: '#29150E',
  },
  aunt_clara: {
    topLight: '#34D399',
    topMid: '#059669',
    topDark: '#065F46',
    trimColor: '#FEF08A',
    pantsColor: '#3B0764',
    pantsShade: '#1E1B4B',
    skin: '#FED7AA',
    skinShade: '#F97316',
    cheeks: '#FB7185',
    hair: '#B45309',
    hairHighlight: '#FDE68A',
    hairStyle: 'bun',
    scarfColor: '#FFF8F6',
    boots: '#29150E',
  },
  cousin_leo: {
    topLight: '#60A5FA',
    topMid: '#2563EB',
    topDark: '#1E3A8A',
    trimColor: '#FFF8F6',
    pantsColor: '#27272A',
    pantsShade: '#18181B',
    skin: '#FDBA74',
    skinShade: '#EA580C',
    cheeks: '#F87171',
    hair: '#29150E',
    hairHighlight: '#5C3521',
    hairStyle: 'messy',
    scarfColor: '#EF4444',
    boots: '#1C1917',
  },
  neighbor_sam: {
    topLight: '#FB923C',
    topMid: '#C2410C',
    topDark: '#7C2D12',
    trimColor: '#FEF08A',
    pantsColor: '#1E293B',
    pantsShade: '#0F172A',
    skin: '#FED7AA',
    skinShade: '#EA580C',
    cheeks: '#F87171',
    hair: '#451A03',
    hairHighlight: '#92400E',
    hairStyle: 'beanie',
    beard: true,
    scarfColor: '#16A34A',
    boots: '#29150E',
  },
  nora: {
    topLight: '#BAE6FD',
    topMid: '#38BDF8',
    topDark: '#0369A1',
    trimColor: '#FFF8F6',
    pantsColor: '#991B1B',
    pantsShade: '#7F1D1D',
    skin: '#FED7AA',
    skinShade: '#FB923C',
    cheeks: '#FB7185',
    hair: '#F59E0B',
    hairHighlight: '#FEF08A',
    hairStyle: 'pigtails',
    scarfColor: '#DC2626',
    isKid: true,
    boots: '#451A03',
  },
};

const OUTLINE = '#1C0D08';

/**
 * High-detail 2x pixel-outlined character renderer (uses 0.5 world units = 1px on 1120x630 canvas)
 * giving crisp Stardew-grade dark outlines, knit sweater details, expressive eyes & hair highlights.
 */
export function drawPixelCharacter(
  ctx: CanvasRenderingContext2D,
  archetype: CharacterArchetype,
  rawX: number,
  rawY: number,
  facing: -1 | 1,
  pose: CharacterPose,
  walkPhase: number,
  time: number,
  isMischievousCat = false
): void {
  const x = Math.round(rawX * 2) / 2;
  const y = Math.round(rawY * 2) / 2;

  if (archetype === 'cat') {
    drawPixelCat(ctx, x, y, facing, time, isMischievousCat);
    return;
  }

  const o = OUTFITS[archetype];
  const isMoving = pose === 'walk';
  const step = isMoving ? Math.sin(walkPhase * 2.2) : 0;
  const bob =
    pose === 'cheer'
      ? Math.abs(Math.round(Math.sin(time * 8) * 3))
      : isMoving
      ? Math.abs(Math.round(step * 2)) / 2
      : pose === 'sit'
      ? 1.5
      : 0;

  const isOutside = x < 146;
  ctx.fillStyle = isOutside ? 'rgba(147, 197, 253, 0.5)' : 'rgba(18, 8, 5, 0.38)';
  ctx.fillRect(x - 6, y - 1, 12, 3);

  const hOff = o.isKid ? 3 : 0;

  // 1. Boots & Trousers with crisp dark outline
  if (pose === 'cheer') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 6.5, y - 3.5 - bob, 4, 4);
    ctx.fillRect(x + 2.5, y - 3.5 - bob, 4, 4);
    ctx.fillStyle = o.boots;
    ctx.fillRect(x - 6, y - 3 - bob, 3, 3);
    ctx.fillRect(x + 3, y - 3 - bob, 3, 3);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 5.5, y - 8.5 - bob + hOff, 5, 5.5 - (o.isKid ? 1 : 0));
    ctx.fillRect(x + 0.5, y - 8.5 - bob + hOff, 5, 5.5 - (o.isKid ? 1 : 0));
    ctx.fillStyle = o.pantsColor;
    ctx.fillRect(x - 5, y - 8 - bob + hOff, 4, 4.5 - (o.isKid ? 1 : 0));
    ctx.fillRect(x + 1, y - 8 - bob + hOff, 4, 4.5 - (o.isKid ? 1 : 0));
  } else if (pose === 'sit') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 4.5, y - 6.5, 9, 6.5);
    ctx.fillStyle = o.pantsColor;
    ctx.fillRect(x - 4, y - 6, 8, 4);
    ctx.fillStyle = o.boots;
    ctx.fillRect(x - 4, y - 2, 3, 2);
    ctx.fillRect(x + 1, y - 2, 3, 2);
  } else {
    const lLeg = isMoving && step > 0.25 ? -1 : 0;
    const rLeg = isMoving && step < -0.25 ? -1 : 0;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 4.5, y - 8.5 + hOff, 9, 8.5 - hOff);
    ctx.fillStyle = o.pantsShade;
    ctx.fillRect(x - 4, y - 8 + hOff, 8, 5 - (o.isKid ? 1 : 0));
    ctx.fillStyle = o.pantsColor;
    ctx.fillRect(x - 4, y - 8 + hOff, 3.5, 5 - (o.isKid ? 1 : 0));
    ctx.fillRect(x + 0.5, y - 8 + hOff, 3.5, 5 - (o.isKid ? 1 : 0));
    ctx.fillStyle = o.boots;
    ctx.fillRect(x - 4, y - 3 + lLeg, 3, 3);
    ctx.fillRect(x + 1, y - 3 + rLeg, 3, 3);
  }

  // 2. Shaded Sweater / Coat Torso with 0.5u dark outline + knit pattern
  const torsoY = y - 16 - bob + hOff;
  const torsoH = 8 - (o.isKid ? 1 : 0);
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(x - 5.5, torsoY - 0.5, 11, torsoH + 1);
  ctx.fillStyle = o.topDark;
  ctx.fillRect(x - 5, torsoY, 10, torsoH);
  ctx.fillStyle = o.topMid;
  ctx.fillRect(x - 4.5, torsoY, 9, torsoH - 0.5);
  ctx.fillStyle = o.topLight;
  ctx.fillRect(x - 3.5, torsoY + 1, 5.5, torsoH - 3);

  // Subtle knit stripe / button detail
  if (o.trimColor) {
    ctx.fillStyle = o.trimColor;
    ctx.fillRect(x - 4.5, torsoY + torsoH - 2, 9, 1);
    ctx.fillRect(x - 0.5, torsoY + 1.5, 1, 1);
    ctx.fillRect(x - 0.5, torsoY + 3.5, 1, 1);
  }

  // Scarf
  if (o.scarfColor) {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 4.5, torsoY - 1.5, 9, 2.5);
    ctx.fillStyle = o.scarfColor;
    ctx.fillRect(x - 4, torsoY - 1, 8, 1.5);
    ctx.fillRect(x + facing * 1, torsoY + 0.5, 2, 3);
  }

  // 3. Arms with dark outlines
  if (pose === 'cheer') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 8.5, torsoY - 2.5, 3.5, 4.5);
    ctx.fillRect(x + 5, torsoY - 2.5, 3.5, 4.5);
    ctx.fillStyle = o.topMid;
    ctx.fillRect(x - 8, torsoY - 2, 2.5, 3.5);
    ctx.fillRect(x + 5.5, torsoY - 2, 2.5, 3.5);
    ctx.fillStyle = o.skin;
    ctx.fillRect(x - 9, torsoY - 4, 2, 2);
    ctx.fillRect(x + 7, torsoY - 4, 2, 2);
  } else if (pose === 'wave') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 7.5, torsoY + 0.5, 2.5, 5.5);
    ctx.fillStyle = o.topDark;
    ctx.fillRect(x - 7, torsoY + 1, 2, 4.5);
    const w = Math.round(Math.sin(time * 9) * 1);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x + 5, torsoY - 2.5 + w, 3.5, 4.5);
    ctx.fillStyle = o.topMid;
    ctx.fillRect(x + 5.5, torsoY - 2 + w, 2.5, 3.5);
    ctx.fillStyle = o.skin;
    ctx.fillRect(x + 6, torsoY - 4 + w, 2, 2);
  } else if (pose === 'cocoa') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x + 5, torsoY + 0.5, 2.5, 5.5);
    ctx.fillStyle = o.topDark;
    ctx.fillRect(x + 5.5, torsoY + 1, 1.5, 4.5);
    ctx.fillStyle = o.topMid;
    ctx.fillRect(x - 8, torsoY + 1, 3, 2.5);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 10.5, torsoY - 1.5, 4, 5);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(x - 10, torsoY - 1, 3, 4);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(x - 9.5, torsoY, 2, 2);
    const steam = Math.round((time * 6) % 3);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(x - 9, torsoY - 3 - steam, 1, 2);
  } else if (pose === 'eat') {
    const nibble = Math.sin(time * 9) > 0 ? -1 : 0;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x + 5, torsoY + 0.5, 2.5, 5.5);
    ctx.fillStyle = o.topDark;
    ctx.fillRect(x + 5.5, torsoY + 1, 1.5, 4.5);
    ctx.fillStyle = o.topMid;
    ctx.fillRect(x - 7.5, torsoY + nibble, 3, 3);
    // Cute Christmas sugar cookie with red icing in hand!
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 9.5, torsoY - 2 + nibble, 4, 4);
    ctx.fillStyle = '#D97706';
    ctx.fillRect(x - 9, torsoY - 1.5 + nibble, 3, 3);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(x - 8.5, torsoY - 1 + nibble, 2, 1.5);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(x - 8, torsoY - 1 + nibble, 1, 1);
  } else if (pose === 'snowball') {
    const raise = Math.round(Math.sin(time * 8) * 1.5);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 7.5, torsoY + 0.5, 2.5, 5.5);
    ctx.fillStyle = o.topDark;
    ctx.fillRect(x - 7, torsoY + 1, 1.5, 4.5);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x + 4.5, torsoY - 2.5 + raise, 3.5, 4.5);
    ctx.fillStyle = o.topMid;
    ctx.fillRect(x + 5, torsoY - 2 + raise, 2.5, 3.5);
    // Crisp white snowball in raised hand!
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x + 5.5, torsoY - 5 + raise, 3.5, 3.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + 6, torsoY - 4.5 + raise, 2.5, 2.5);
  } else if (pose === 'cook') {
    const stir = Math.round(Math.sin(time * 10) * 1.5);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x + 5, torsoY + 0.5, 2.5, 5.5);
    ctx.fillStyle = o.topDark;
    ctx.fillRect(x + 5.5, torsoY + 1, 1.5, 4.5);
    ctx.fillStyle = o.topMid;
    ctx.fillRect(x - 8, torsoY + 1, 3, 2.5);
    // Mixing bowl + wooden spoon in hands!
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 10.5, torsoY + 1, 6, 4.5);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(x - 10, torsoY + 1.5, 5, 3.5);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(x - 9.5, torsoY + 1.5, 4, 1.5);
    ctx.fillStyle = '#B45309';
    ctx.fillRect(x - 8 + stir * 0.5, torsoY - 2, 1.5, 4);
  } else if (pose === 'play_toy') {
    const playBob = Math.round(Math.sin(time * 11) * 1.5);
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 7.5, torsoY - 0.5 + playBob, 2.5, 4.5);
    ctx.fillRect(x + 5, torsoY - 0.5 - playBob, 2.5, 4.5);
    ctx.fillStyle = o.topMid;
    ctx.fillRect(x - 7, torsoY + playBob, 1.5, 3.5);
    ctx.fillRect(x + 5.5, torsoY - playBob, 1.5, 3.5);
    // Little festive painted toy train / soldier in hand!
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 10.5, torsoY - 2.5 + playBob, 4.5, 4);
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(x - 10, torsoY - 2 + playBob, 3.5, 3);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(x - 9.5, torsoY - 2 + playBob, 2, 1.5);
  } else if (pose === 'camera') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 7.5, torsoY - 1, 2.5, 4);
    ctx.fillRect(x + 5, torsoY - 1, 2.5, 4);
    ctx.fillStyle = o.topMid;
    ctx.fillRect(x - 7, torsoY - 0.5, 1.5, 3);
    ctx.fillRect(x + 5.5, torsoY - 0.5, 1.5, 3);
    // Vintage pixel camera held ready!
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(x - 4, torsoY - 4, 8, 5);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x - 3.5, torsoY - 3.5, 7, 1.5);
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(x - 1.5, torsoY - 2, 3, 2.5);
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(x + 2, torsoY - 3.5, 1.5, 1);
  } else if (pose === 'carry_crate') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 7.5, torsoY - 1.5, 3, 5.5);
    ctx.fillRect(x + 4.5, torsoY - 1.5, 3, 5.5);
    ctx.fillStyle = o.topMid;
    ctx.fillRect(x - 7, torsoY - 1, 2, 4.5);
    ctx.fillRect(x + 5, torsoY - 1, 2, 4.5);
  } else {
    const sw = isMoving ? Math.round(step * 2) / 2 : 0;
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 7.5, torsoY + 0.5 + sw, 2.5, 6);
    ctx.fillRect(x + 5, torsoY + 0.5 - sw, 2.5, 6);
    ctx.fillStyle = o.topDark;
    ctx.fillRect(x - 7, torsoY + 1 + sw, 1.5, 4.5);
    ctx.fillRect(x + 5.5, torsoY + 1 - sw, 1.5, 4.5);
    ctx.fillStyle = o.skin;
    ctx.fillRect(x - 7, torsoY + 5 + sw, 1.5, 1.5);
    ctx.fillRect(x + 5.5, torsoY + 5 - sw, 1.5, 1.5);
  }

  // 4. Crisp Outlined Head, Eyes with White Glint, Rosy Cheeks & Hair
  const headY = torsoY - 8.5;
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(x - 4.5, headY - 0.5, 9, 8);
  ctx.fillStyle = o.skinShade;
  ctx.fillRect(x - 4, headY, 8, 7);
  ctx.fillStyle = o.skin;
  ctx.fillRect(x - 3.5, headY, 7, 6);

  // Rosy cheeks
  ctx.fillStyle = o.cheeks;
  ctx.fillRect(x - 3.5, headY + 4, 1.5, 1);
  ctx.fillRect(x + 2, headY + 4, 1.5, 1);

  // Expressive eyes + tiny white eye glint
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(x - 2 + facing, headY + 2, 1.5, 2);
  ctx.fillRect(x + 1 + facing, headY + 2, 1.5, 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x - 2 + facing, headY + 2, 0.5, 0.5);
  ctx.fillRect(x + 1 + facing, headY + 2, 0.5, 0.5);

  if (o.glasses) {
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x - 2.5 + facing, headY + 1.5, 2, 0.5);
    ctx.fillRect(x + 0.5 + facing, headY + 1.5, 2, 0.5);
  }

  if (o.beard) {
    ctx.fillStyle = o.hair;
    ctx.fillRect(x - 3.5, headY + 5, 7, 2.5);
  }

  // Detailed Outlined Hair / Hat
  if (o.hairStyle === 'beanie') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 4.5, headY - 4.5, 9, 4.5);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(x - 4, headY - 4, 8, 3.5);
    ctx.fillStyle = '#FFF8F6';
    ctx.fillRect(x - 4, headY - 1, 8, 1);
    ctx.fillRect(x - 1, headY - 6, 2, 2);
  } else if (o.hairStyle === 'bun') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 4.5, headY - 2.5, 9, 3);
    ctx.fillRect(x - 2.5, headY - 4.5, 5, 2.5);
    ctx.fillStyle = o.hair;
    ctx.fillRect(x - 4, headY - 2, 8, 2.5);
    ctx.fillRect(x - 2, headY - 4, 4, 2);
    ctx.fillStyle = o.hairHighlight;
    ctx.fillRect(x - 2, headY - 1.5, 4, 1);
  } else if (o.hairStyle === 'pigtails') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 4.5, headY - 2.5, 9, 3);
    ctx.fillRect(x - 6.5, headY + 0.5, 2.5, 5.5);
    ctx.fillRect(x + 4, headY + 0.5, 2.5, 5.5);
    ctx.fillStyle = o.hair;
    ctx.fillRect(x - 4, headY - 2, 8, 2.5);
    ctx.fillRect(x - 6, headY + 1, 2, 4.5);
    ctx.fillRect(x + 4, headY + 1, 2, 4.5);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(x - 5, headY + 1, 1.5, 2.5);
    ctx.fillRect(x + 3.5, headY + 1, 1.5, 2.5);
  } else if (o.hairStyle === 'bob') {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 5.5, headY - 2.5, 11, 3.5);
    ctx.fillRect(x - 5.5, headY + 0.5, 2, 5.5);
    ctx.fillRect(x + 3.5, headY + 0.5, 2, 5.5);
    ctx.fillStyle = o.hair;
    ctx.fillRect(x - 5, headY - 2, 10, 3);
    ctx.fillRect(x - 5, headY + 1, 1.5, 4.5);
    ctx.fillRect(x + 3.5, headY + 1, 1.5, 4.5);
    ctx.fillStyle = o.hairHighlight;
    ctx.fillRect(x - 3, headY - 1.5, 5, 1);
  } else {
    ctx.fillStyle = OUTLINE;
    ctx.fillRect(x - 4.5, headY - 3.5, 9, 4);
    ctx.fillStyle = o.hair;
    ctx.fillRect(x - 4, headY - 3, 8, 3.5);
    ctx.fillStyle = o.hairHighlight;
    ctx.fillRect(x - 2.5, headY - 2.5, 4, 1);
    ctx.fillRect(x - 4, headY, 1, 2.5);
    ctx.fillRect(x + 3, headY, 1, 2.5);
  }
}

function drawPixelCat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: -1 | 1,
  time: number,
  mischievous: boolean
): void {
  ctx.fillStyle = 'rgba(15, 6, 5, 0.35)';
  ctx.fillRect(x - 5, y - 1, 10, 2);

  const wag = Math.round(Math.sin(time * (mischievous ? 11 : 5)) * 2);
  const bodyMain = mischievous ? '#F97316' : '#FFF8F6';
  const bodyShade = mischievous ? '#C2410C' : '#CBD5E1';

  ctx.fillStyle = OUTLINE;
  ctx.fillRect(x - 4.5, y - 6.5, 9, 6);
  ctx.fillStyle = bodyShade;
  ctx.fillRect(x - 4, y - 5, 8, 4.5);
  ctx.fillStyle = bodyMain;
  ctx.fillRect(x - 4, y - 6, 7, 4);

  const hx = facing > 0 ? x + 1 : x - 5;
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(hx - 0.5, y - 9.5, 6, 5);
  ctx.fillStyle = bodyMain;
  ctx.fillRect(hx, y - 9, 5, 4);
  ctx.fillRect(hx, y - 11, 1.5, 2);
  ctx.fillRect(hx + 3.5, y - 11, 1.5, 2);

  ctx.fillStyle = '#DC2626';
  ctx.fillRect(hx, y - 5, 4, 1);

  ctx.fillStyle = bodyShade;
  ctx.fillRect(facing > 0 ? x - 6 : x + 4, y - 6 + Math.min(0, wag), 2, 3);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(facing > 0 ? hx + 3 : hx + 1, y - 8, 1, 1);
}
