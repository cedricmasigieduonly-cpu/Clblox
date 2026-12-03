import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BottomControlDock,
  PauseOverlay,
  TitleScreenOverlay,
  TopHudBar,
  VictoryOverlay,
} from './components/GameOverlayHud';
import {
  RobloxWorldCanvas,
  type VirtualInputState,
  type WorldCallbacks,
} from './game3d/RobloxWorldCanvas';
import {
  CHECKPOINTS,
  TYCOON_STATIONS,
  type AvatarStyleId,
  type TycoonStationDef,
} from './game3d/worldData';
import { soundFx } from './utils/soundFx';

type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY';

export function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [avatarStyleId, setAvatarStyleId] = useState<AvatarStyleId>('blue');
  const [coins, setCoins] = useState<number>(45);
  const [builtStations, setBuiltStations] = useState<string[]>([]);
  const [collectedCrystals, setCollectedCrystals] = useState<string[]>([]);
  const [score, setScore] = useState<number>(0);
  const [checkpointLabel, setCheckpointLabel] = useState<string>(CHECKPOINTS[0].label);
  const [summitReached, setSummitReached] = useState<boolean>(false);
  const [victoryShown, setVictoryShown] = useState<boolean>(false);

  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [nearPad, setNearPad] = useState<TycoonStationDef | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [resetNonce, setResetNonce] = useState<number>(0);

  const virtualInputRef = useRef<VirtualInputState>({
    moveX: 0,
    moveZ: 0,
    jumpRequested: false,
    cameraResetRequested: false,
    respawnRequested: false,
  });

  const showToast = useCallback((msg: string) => {
    setStatusMessage(msg);
  }, []);

  useEffect(() => {
    if (!statusMessage) return;
    const t = setTimeout(() => setStatusMessage(null), 3200);
    return () => clearTimeout(t);
  }, [statusMessage]);

  const startFreshGame = useCallback(() => {
    setCoins(45);
    setBuiltStations([]);
    setCollectedCrystals([]);
    setScore(0);
    setCheckpointLabel(CHECKPOINTS[0].label);
    setSummitReached(false);
    setVictoryShown(false);
    setNearPad(null);
    setStatusMessage('Misi dimulai! Kumpulkan kristal air dan injak pad biru untuk membangun stasiun.');
    setResetNonce((n) => n + 1);
    soundFx.playWaveStart();
    setGameState('PLAYING');
  }, []);

  // Check victory condition whenever stations or summit state updates
  useEffect(() => {
    if (
      !victoryShown &&
      summitReached &&
      builtStations.length === TYCOON_STATIONS.length
    ) {
      setVictoryShown(true);
      soundFx.playSuccess();
      setGameState('VICTORY');
    }
  }, [builtStations.length, summitReached, victoryShown]);

  const callbacksRef = useRef<WorldCallbacks>({
    onCollectCrystal: () => {},
    onReachCheckpoint: () => {},
    onBuildStation: () => {},
    onReachSummit: () => {},
    onStatusMessage: () => {},
    onNearPadChange: () => {},
  });

  callbacksRef.current = {
    onCollectCrystal: (id, value) => {
      setCollectedCrystals((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setCoins((c) => c + value);
      setScore((s) => s + value * 2);
      showToast(`+${value} Koin Tirta dari Kristal Air Murni!`);
    },
    onReachCheckpoint: (_idx, label) => {
      setCheckpointLabel(label);
      setScore((s) => s + 100);
      showToast(`Checkpoint aktif: ${label}`);
    },
    onBuildStation: (station) => {
      setBuiltStations((prev) => {
        if (prev.includes(station.id)) return prev;
        return [...prev, station.id];
      });
      setCoins((c) => Math.max(0, c - station.cost));
      setScore((s) => s + 250);
      setNearPad(null);
      showToast(`Berhasil membangun ${station.title} (${station.sdgTag})!`);
    },
    onReachSummit: () => {
      setSummitReached(true);
      setScore((s) => s + 300);
      if (builtStations.length < TYCOON_STATIONS.length) {
        const remaining = TYCOON_STATIONS.length - builtStations.length;
        showToast(
          `Puncak 2030 tercapai! Kembali ke alun-alun untuk membangun ${remaining} stasiun lagi.`
        );
      }
    },
    onStatusMessage: showToast,
    onNearPadChange: setNearPad,
  };

  // Global keyboard shortcuts: H toggles bottom dock, Esc toggles pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        setGameState((prev) => {
          if (prev === 'PLAYING') return 'PAUSED';
          if (prev === 'PAUSED') return 'PLAYING';
          return prev;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleMute = () => {
    soundFx.muted = !muted;
    setMuted(!muted);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      {/* Full-viewport 3D Roblox-style WebGL World */}
      <RobloxWorldCanvas
        isPlaying={gameState === 'PLAYING'}
        avatarStyleId={avatarStyleId}
        coins={coins}
        builtStations={builtStations}
        resetNonce={resetNonce}
        virtualInputRef={virtualInputRef}
        callbacksRef={callbacksRef}
      />

      {/* Active Play HUD & Collapsible Bottom Dock */}
      {gameState !== 'TITLE_MENU' && (
        <>
          <TopHudBar
            coins={coins}
            builtStations={builtStations}
            crystalsCount={collectedCrystals.length}
            score={score}
            checkpointLabel={checkpointLabel}
            muted={muted}
            onToggleMute={handleToggleMute}
            onPause={() => setGameState('PAUSED')}
          />

          <BottomControlDock
            collapsed={dockCollapsed}
            onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
            avatarStyleId={avatarStyleId}
            onChangeAvatarStyle={(id) => {
              setAvatarStyleId(id);
              soundFx.playClick();
            }}
            coins={coins}
            builtStations={builtStations}
            nearPad={nearPad}
            statusMessage={statusMessage}
            virtualInputRef={virtualInputRef}
          />
        </>
      )}

      {/* Game State Overlays */}
      {gameState === 'TITLE_MENU' && (
        <TitleScreenOverlay
          avatarStyleId={avatarStyleId}
          onSelectAvatar={(id) => {
            setAvatarStyleId(id);
            soundFx.playClick();
          }}
          onStartGame={startFreshGame}
        />
      )}

      {gameState === 'PAUSED' && (
        <PauseOverlay
          onResume={() => setGameState('PLAYING')}
          onRestart={startFreshGame}
          onBackToTitle={() => setGameState('TITLE_MENU')}
        />
      )}

      {gameState === 'VICTORY' && (
        <VictoryOverlay
          score={score}
          crystalsCount={collectedCrystals.length}
          stationsCount={builtStations.length}
          onPlayAgain={startFreshGame}
          onContinueExplore={() => setGameState('PLAYING')}
        />
      )}
    </div>
  );
}

export default App;
