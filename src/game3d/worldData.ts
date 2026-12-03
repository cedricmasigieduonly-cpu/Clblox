export type AvatarStyleId = 'blue' | 'green' | 'amber';

export interface AvatarStyle {
  id: AvatarStyleId;
  label: string;
  shirtHex: number;
  pantsHex: number;
  capHex: number;
  skinHex: number;
  swatchClass: string;
}

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: number;
  kind: 'grass' | 'stone' | 'obby' | 'moving' | 'summit';
  moveAxis?: 'x' | 'z';
  moveRange?: number;
  moveSpeed?: number;
}

export interface CheckpointDef {
  id: string;
  index: number;
  label: string;
  x: number;
  y: number;
  z: number;
}

export interface TycoonStationDef {
  id: 'pump' | 'filter' | 'biopori' | 'tower';
  title: string;
  sdgTag: string;
  cost: number;
  padX: number;
  padY: number;
  padZ: number;
  buildX: number;
  buildY: number;
  buildZ: number;
  description: string;
}

export interface CrystalDef {
  id: string;
  x: number;
  y: number;
  z: number;
  value: number;
}

export const AVATAR_STYLES: AvatarStyle[] = [
  {
    id: 'blue',
    label: 'Inovator Biru',
    shirtHex: 0x0284c7,
    pantsHex: 0x1e293b,
    capHex: 0x38bdf8,
    skinHex: 0xfcd34d,
    swatchClass: 'bg-sky-600',
  },
  {
    id: 'green',
    label: 'Penjaga Hijau',
    shirtHex: 0x059669,
    pantsHex: 0x334155,
    capHex: 0x34d399,
    skinHex: 0xfde68a,
    swatchClass: 'bg-emerald-600',
  },
  {
    id: 'amber',
    label: 'Insinyur Surya',
    shirtHex: 0xd97706,
    pantsHex: 0x1f2937,
    capHex: 0xfbbf24,
    skinHex: 0xfcd34d,
    swatchClass: 'bg-amber-600',
  },
];

export const PLATFORMS: PlatformDef[] = [
  // Main Starting Island (Spawn & Tycoon Village Plaza)
  { id: 'spawn-island', x: 0, y: -1, z: 0, w: 22, h: 2, d: 22, color: 0x4ade80, kind: 'grass' },
  { id: 'plaza-pad', x: 0, y: 0.05, z: 0, w: 12, h: 0.2, d: 12, color: 0xcbd5e1, kind: 'stone' },

  // Obby Path 1: Crossing the Polluted River (Z negative direction)
  { id: 'obby-1', x: 0, y: 0.3, z: -13.5, w: 4, h: 0.8, d: 3.5, color: 0x38bdf8, kind: 'obby' },
  { id: 'obby-2', x: 3.5, y: 0.9, z: -18, w: 3.5, h: 0.8, d: 3.5, color: 0x60a5fa, kind: 'obby' },
  {
    id: 'obby-move-1',
    x: 0,
    y: 1.4,
    z: -23,
    w: 4,
    h: 0.8,
    d: 3.5,
    color: 0xfbbf24,
    kind: 'moving',
    moveAxis: 'x',
    moveRange: 4.5,
    moveSpeed: 1.4,
  },
  // Mid Checkpoint Island (Filter Research Isle)
  { id: 'mid-island', x: 0, y: 0.5, z: -31, w: 12, h: 2, d: 10, color: 0x4ade80, kind: 'grass' },

  // Obby Path 2: Ascending to the SDG 6 Summit Tower (X positive then Z positive)
  { id: 'stair-1', x: 8.5, y: 2.0, z: -31, w: 3.6, h: 0.8, d: 3.6, color: 0x34d399, kind: 'obby' },
  {
    id: 'obby-move-2',
    x: 13.5,
    y: 2.8,
    z: -27.5,
    w: 3.6,
    h: 0.8,
    d: 3.6,
    color: 0xfbbf24,
    kind: 'moving',
    moveAxis: 'z',
    moveRange: 3.2,
    moveSpeed: 1.6,
  },
  { id: 'stair-2', x: 14, y: 3.8, z: -20, w: 4, h: 0.8, d: 4, color: 0x38bdf8, kind: 'obby' },
  { id: 'stair-3', x: 14, y: 5.0, z: -14, w: 4, h: 0.8, d: 4, color: 0x818cf8, kind: 'obby' },

  // Summit Island (SDG 6 Clean Water Beacon)
  { id: 'summit-island', x: 14, y: 5.6, z: -5.5, w: 9, h: 1.4, d: 9, color: 0xfef08a, kind: 'summit' },
];

export const CHECKPOINTS: CheckpointDef[] = [
  { id: 'cp-0', index: 0, label: 'Alun-Alun Awal', x: 0, y: 0.15, z: 4 },
  { id: 'cp-1', index: 1, label: 'Pulau Riset Filter', x: 0, y: 1.5, z: -31 },
  { id: 'cp-2', index: 2, label: 'Puncak SDG 6 2030', x: 14, y: 6.3, z: -5.5 },
];

export const TYCOON_STATIONS: TycoonStationDef[] = [
  {
    id: 'pump',
    title: 'Pompa Mata Air',
    sdgTag: 'Target 6.1',
    cost: 40,
    padX: -6.5,
    padY: 0.08,
    padZ: 2.5,
    buildX: -8.5,
    buildY: 0,
    buildZ: 2.5,
    description: 'Memompa air baku menuju jaringan filtrasi sekolah secara stabil.',
  },
  {
    id: 'filter',
    title: 'Kolom Silika & Karbon',
    sdgTag: 'Target 6.3',
    cost: 65,
    padX: -6.5,
    padY: 0.08,
    padZ: -3.5,
    buildX: -8.5,
    buildY: 0,
    buildZ: -3.5,
    description: 'Menyaring lumpur, bau, dan residu limbah rumah tangga.',
  },
  {
    id: 'biopori',
    title: 'Taman Biopori',
    sdgTag: 'Target 6.6',
    cost: 80,
    padX: 6.5,
    padY: 0.08,
    padZ: -3.5,
    buildX: 8.5,
    buildY: 0,
    buildZ: -3.5,
    description: 'Memulihkan resapan air tanah dan ekosistem hijau sekolah.',
  },
  {
    id: 'tower',
    title: 'Menara Air Minum UV',
    sdgTag: 'Target 6.1 & 6.2',
    cost: 100,
    padX: 6.5,
    padY: 0.08,
    padZ: 2.5,
    buildX: 8.5,
    buildY: 0,
    buildZ: 2.5,
    description: 'Menyediakan air minum aman bebas bakteri untuk seluruh warga.',
  },
];

export const INITIAL_CRYSTALS: CrystalDef[] = [
  // Easy starter crystals around spawn plaza
  { id: 'c1', x: -3.5, y: 1.0, z: -2.5, value: 20 },
  { id: 'c2', x: 3.5, y: 1.0, z: -2.5, value: 20 },
  { id: 'c3', x: 0, y: 1.0, z: -7.5, value: 25 },
  // Obby 1 crystals
  { id: 'c4', x: 0, y: 1.5, z: -13.5, value: 25 },
  { id: 'c5', x: 3.5, y: 2.1, z: -18, value: 30 },
  { id: 'c6', x: 0, y: 2.6, z: -23, value: 35 },
  // Mid island crystals
  { id: 'c7', x: -3.5, y: 2.3, z: -31, value: 30 },
  { id: 'c8', x: 3.5, y: 2.3, z: -31, value: 30 },
  // Obby 2 crystals
  { id: 'c9', x: 8.5, y: 3.2, z: -31, value: 35 },
  { id: 'c10', x: 14, y: 5.0, z: -20, value: 40 },
  { id: 'c11', x: 14, y: 6.2, z: -14, value: 45 },
];
