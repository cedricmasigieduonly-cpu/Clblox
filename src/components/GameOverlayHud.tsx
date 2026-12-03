import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Coins,
  Compass,
  Droplets,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState, type MutableRefObject } from 'react';
import type { VirtualInputState } from '../game3d/RobloxWorldCanvas';
import {
  AVATAR_STYLES,
  INITIAL_CRYSTALS,
  TYCOON_STATIONS,
  type AvatarStyleId,
  type TycoonStationDef,
} from '../game3d/worldData';

interface TopHudBarProps {
  coins: number;
  builtStations: string[];
  crystalsCount: number;
  score: number;
  checkpointLabel: string;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
}

export function TopHudBar({
  coins,
  builtStations,
  crystalsCount,
  score,
  checkpointLabel,
  muted,
  onToggleMute,
  onPause,
}: TopHudBarProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-20 flex justify-center px-4">
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-700/90 bg-slate-900/90 px-4 py-2.5 text-slate-100 shadow-lg max-w-4xl w-full">
        <div className="flex flex-wrap items-center gap-5">
          <span className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            TirtaBlox
          </span>

          <div className="flex items-center gap-1.5 text-xs">
            <Coins className="h-4 w-4 text-amber-400 shrink-0" />
            <span className="text-slate-400">Koin:</span>
            <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">{coins}</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <Droplets className="h-4 w-4 text-sky-400 shrink-0" />
            <span className="text-slate-400">Stasiun SDG 6:</span>
            <span className="font-mono text-sm font-bold text-sky-300 tabular-nums">
              {builtStations.length}/{TYCOON_STATIONS.length}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs">
            <Flag className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span className="text-slate-300 truncate max-w-[140px]">{checkpointLabel}</span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-xs">
            <span className="text-slate-400">Kristal:</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {crystalsCount}/{INITIAL_CRYSTALS.length}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-slate-400">Skor:</span>
            <span className="font-mono font-semibold text-white tabular-nums">{score}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Aktifkan suara' : 'Bisukan suara'}
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4 text-slate-400" /> : <Volume2 className="h-4 w-4 text-sky-400" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Pause className="h-3.5 w-3.5" />
            <span>Jeda</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface BottomControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  avatarStyleId: AvatarStyleId;
  onChangeAvatarStyle: (id: AvatarStyleId) => void;
  coins: number;
  builtStations: string[];
  nearPad: TycoonStationDef | null;
  statusMessage: string | null;
  virtualInputRef: MutableRefObject<VirtualInputState>;
}

export function BottomControlDock({
  collapsed,
  onToggleCollapse,
  avatarStyleId,
  onChangeAvatarStyle,
  coins,
  builtStations,
  nearPad,
  statusMessage,
  virtualInputRef,
}: BottomControlDockProps) {
  const [activeTab, setActiveTab] = useState<'kontrol' | 'misi' | 'avatar'>('misi');

  const setMove = (x: number, z: number) => {
    virtualInputRef.current.moveX = x;
    virtualInputRef.current.moveZ = z;
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center px-3">
      {/* Contextual Toast or Pad Prompt */}
      {(nearPad || statusMessage) && (
        <div className="pointer-events-auto mb-2 rounded-lg border border-sky-500/60 bg-slate-900/95 px-4 py-2 text-center text-xs font-medium text-slate-100 shadow-lg">
          {nearPad ? (
            coins >= nearPad.cost ? (
              <span>
                Membangun <strong>{nearPad.title}</strong> ({nearPad.cost} Koin)...
              </span>
            ) : (
              <span>
                Pad <strong>{nearPad.title}</strong> ({nearPad.sdgTag}) butuh{' '}
                <strong className="font-mono text-amber-300 tabular-nums">
                  {nearPad.cost - coins} Koin
                </strong>{' '}
                lagi. Kumpulkan kristal di lintasan Obby!
              </span>
            )
          ) : (
            <span>{statusMessage}</span>
          )}
        </div>
      )}

      {/* Collapse Toggle Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-700 bg-slate-900/95 px-3.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Tampilkan Kontrol (H)</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            <span>Sembunyikan Kontrol (H)</span>
          </>
        )}
      </button>

      {!collapsed && (
        <div
          className="pointer-events-auto w-full rounded-xl border border-slate-700/90 bg-slate-900/92 p-3 text-slate-100 shadow-2xl"
          style={{ maxWidth: 'min(880px, 95vw)' }}
        >
          {/* Compact Dock Header Tabs + Quick Camera/Respawn */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setActiveTab('misi')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'misi' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Misi Bangunan
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('kontrol')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'kontrol' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Kontrol Sentuh
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('avatar')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'avatar' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Gaya Avatar
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="hidden md:inline">
                WASD Gerak · Spasi Lompat · Shift Lari · Seret Mouse Kamera
              </span>
              <button
                type="button"
                onClick={() => {
                  virtualInputRef.current.cameraResetRequested = true;
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700 whitespace-nowrap cursor-pointer"
              >
                <Compass className="h-3.5 w-3.5 text-sky-400" />
                <span>Reset Kamera</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  virtualInputRef.current.respawnRequested = true;
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
                <span>Ke Checkpoint</span>
              </button>
            </div>
          </div>

          {/* Dock Tab Body */}
          <div className="mt-2.5">
            {activeTab === 'misi' && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TYCOON_STATIONS.map((st) => {
                  const built = builtStations.includes(st.id);
                  return (
                    <div
                      key={st.id}
                      className={`rounded-lg border px-2.5 py-2 text-xs ${
                        built
                          ? 'border-emerald-500/60 bg-emerald-950/60 text-emerald-100'
                          : 'border-slate-700 bg-slate-800/70 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[10px] text-sky-300">{st.sdgTag}</span>
                        {built ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <span className="font-mono text-[11px] font-semibold text-amber-300 tabular-nums">
                            {st.cost} Koin
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate font-semibold text-white">{st.title}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'kontrol' && (
              <div className="flex items-center justify-between gap-4 px-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onPointerDown={() => setMove(-1, 0)}
                    onPointerUp={() => setMove(0, 0)}
                    onPointerLeave={() => setMove(0, 0)}
                    aria-label="Gerak Kiri"
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-600 bg-slate-800 text-white active:bg-sky-600 cursor-pointer"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onPointerDown={() => setMove(0, -1)}
                      onPointerUp={() => setMove(0, 0)}
                      onPointerLeave={() => setMove(0, 0)}
                      aria-label="Gerak Maju"
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-600 bg-slate-800 text-white active:bg-sky-600 cursor-pointer"
                    >
                      <ArrowUp className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onPointerDown={() => setMove(0, 1)}
                      onPointerUp={() => setMove(0, 0)}
                      onPointerLeave={() => setMove(0, 0)}
                      aria-label="Gerak Mundur"
                      className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-600 bg-slate-800 text-white active:bg-sky-600 cursor-pointer"
                    >
                      <ArrowDown className="h-5 w-5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onPointerDown={() => setMove(1, 0)}
                    onPointerUp={() => setMove(0, 0)}
                    onPointerLeave={() => setMove(0, 0)}
                    aria-label="Gerak Kanan"
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-600 bg-slate-800 text-white active:bg-sky-600 cursor-pointer"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>

                <p className="hidden sm:block text-xs text-slate-400">
                  Tahan tombol arah untuk berjalan, seret area 3D untuk memutar kamera.
                </p>

                <button
                  type="button"
                  onPointerDown={() => {
                    virtualInputRef.current.jumpRequested = true;
                  }}
                  className="h-12 rounded-xl bg-sky-600 px-6 text-sm font-bold text-white active:bg-sky-500 whitespace-nowrap cursor-pointer"
                >
                  LOMPAT
                </button>
              </div>
            )}

            {activeTab === 'avatar' && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-400">
                  Pilih seragam inovator karaktermu secara langsung:
                </span>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => onChangeAvatarStyle(style.id)}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        avatarStyleId === style.id
                          ? 'border-sky-400 bg-sky-950 text-white'
                          : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <span className={`inline-block h-3 w-3 rounded-sm ${style.swatchClass}`} />
                      <span>{style.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface TitleScreenOverlayProps {
  avatarStyleId: AvatarStyleId;
  onSelectAvatar: (id: AvatarStyleId) => void;
  onStartGame: () => void;
}

export function TitleScreenOverlay({
  avatarStyleId,
  onSelectAvatar,
  onStartGame,
}: TitleScreenOverlayProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/65 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900/95 p-6 text-slate-100 shadow-2xl sm:p-8">
        <p className="text-xs font-semibold text-sky-400">
          Game Petualangan Obby &amp; Tycoon 3D · SDG 6 Air Bersih
        </p>
        <h1
          className="mt-1.5 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          TirtaBlox: Misi Air Bersih 3D
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
          Kendalikan karakter 3D-mu, lompati rintangan sungai (Obby), kumpulkan kristal air murni, dan bangun 4 stasiun air bersih di alun-alun sebelum mencapai Menara Puncak 2030!
        </p>

        {/* Avatar Picker */}
        <div className="mt-6">
          <span className="block text-xs font-semibold text-slate-300">Pilih Gaya Karakter</span>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {AVATAR_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectAvatar(st.id)}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                  avatarStyleId === st.id
                    ? 'border-sky-400 bg-sky-950/80 text-white'
                    : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                <span className={`inline-block h-4 w-4 rounded-sm shrink-0 ${st.swatchClass}`} />
                <span className="text-xs font-semibold">{st.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Controls Guide */}
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-300">
          <div>
            <p className="font-semibold text-white">WASD / Panah</p>
            <p className="text-slate-400">Jalan &amp; arahkan karakter</p>
          </div>
          <div>
            <p className="font-semibold text-white">Spasi &amp; Shift</p>
            <p className="text-slate-400">Lompat rintangan &amp; lari cepat</p>
          </div>
          <div>
            <p className="font-semibold text-white">Seret Mouse / Q &amp; E</p>
            <p className="text-slate-400">Putar kamera 360 derajat</p>
          </div>
          <div>
            <p className="font-semibold text-white">Injak Pad Biru</p>
            <p className="text-slate-400">Bangun stasiun SDG 6</p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onStartGame}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>Mulai Petualangan 3D</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onBackToTitle: () => void;
}

export function PauseOverlay({ onResume, onRestart, onBackToTitle }: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-slate-900/95 p-6 text-slate-100 shadow-2xl">
        <h2 className="font-display text-2xl font-bold text-white">Permainan Dijeda</h2>
        <p className="mt-1 text-xs text-slate-400">Lanjutkan petualangan atau mulai ulang dunia 3D.</p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 cursor-pointer"
          >
            Lanjutkan
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            Mulai Ulang
          </button>
          <button
            type="button"
            onClick={onBackToTitle}
            className="w-full rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            Menu Utama
          </button>
        </div>
      </div>
    </div>
  );
}

interface VictoryOverlayProps {
  score: number;
  crystalsCount: number;
  stationsCount: number;
  onPlayAgain: () => void;
  onContinueExplore: () => void;
}

export function VictoryOverlay({
  score,
  crystalsCount,
  stationsCount,
  onPlayAgain,
  onContinueExplore,
}: VictoryOverlayProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-md rounded-2xl border border-emerald-500/60 bg-slate-900/95 p-7 text-slate-100 shadow-2xl">
        <div className="flex items-center gap-3">
          <Award className="h-8 w-8 text-emerald-400 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-emerald-400">Misi SDG 6 2030 Tercapai</p>
            <h2 className="font-display text-2xl font-bold text-white">
              Pahlawan Air Bersih!
            </h2>
          </div>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Kamu berhasil membangun seluruh stasiun filtrasi &amp; konservasi air serta menaklukkan lintasan Obby hingga Puncak 2030!
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-center">
          <div>
            <p className="text-[11px] text-slate-400">Total Skor</p>
            <p className="mt-1 font-mono text-xl font-bold text-white tabular-nums">{score}</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Stasiun</p>
            <p className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">
              {stationsCount}/{TYCOON_STATIONS.length}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Kristal</p>
            <p className="mt-1 font-mono text-xl font-bold text-sky-300 tabular-nums">
              {crystalsCount}/{INITIAL_CRYSTALS.length}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onContinueExplore}
            className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            Lanjut Jelajah
          </button>
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Main Lagi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
