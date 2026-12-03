import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundFx } from '../utils/soundFx';
import {
  createBlockySceneryTrees,
  createCheckpointPad,
  createCollectibleCrystal,
  createRobloxAvatar,
  createStationModel,
  createTycoonPad,
  type RobloxAvatarRig,
} from './models';
import {
  createAvatarFaceTexture,
  createStudTexture,
  createWaterTileTexture,
} from './textures';
import {
  AVATAR_STYLES,
  CHECKPOINTS,
  INITIAL_CRYSTALS,
  PLATFORMS,
  TYCOON_STATIONS,
  type AvatarStyleId,
  type TycoonStationDef,
} from './worldData';

export interface VirtualInputState {
  moveX: number;
  moveZ: number;
  jumpRequested: boolean;
  cameraResetRequested: boolean;
  respawnRequested: boolean;
}

export interface WorldCallbacks {
  onCollectCrystal: (id: string, value: number) => void;
  onReachCheckpoint: (index: number, label: string) => void;
  onBuildStation: (station: TycoonStationDef) => void;
  onReachSummit: () => void;
  onStatusMessage: (msg: string) => void;
  onNearPadChange: (station: TycoonStationDef | null) => void;
}

interface RobloxWorldCanvasProps {
  isPlaying: boolean;
  avatarStyleId: AvatarStyleId;
  coins: number;
  builtStations: string[];
  resetNonce: number;
  virtualInputRef: MutableRefObject<VirtualInputState>;
  callbacksRef: MutableRefObject<WorldCallbacks>;
}

// Pre-allocated math helpers (zero GC in render loop)
const _camDesired = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

export function RobloxWorldCanvas({
  isPlaying,
  avatarStyleId,
  coins,
  builtStations,
  resetNonce,
  virtualInputRef,
  callbacksRef,
}: RobloxWorldCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Refs synced from React props without restarting WebGL
  const isPlayingRef = useRef(isPlaying);
  const coinsRef = useRef(coins);
  const builtStationsRef = useRef<string[]>(builtStations);
  const avatarStyleRef = useRef<AvatarStyleId>(avatarStyleId);

  isPlayingRef.current = isPlaying;
  coinsRef.current = coins;
  builtStationsRef.current = builtStations;
  avatarStyleRef.current = avatarStyleId;

  // Dynamic world object refs for updates
  const avatarRigRef = useRef<RobloxAvatarRig | null>(null);
  const resetWorldFnRef = useRef<(() => void) | null>(null);
  const syncStationsFnRef = useRef<(() => void) | null>(null);

  // Sync avatar color palette smoothly when player changes style
  useEffect(() => {
    const rig = avatarRigRef.current;
    if (!rig) return;
    const style = AVATAR_STYLES.find((s) => s.id === avatarStyleId) ?? AVATAR_STYLES[0];
    rig.materials.shirt.color.setHex(style.shirtHex);
    rig.materials.pants.color.setHex(style.pantsHex);
    rig.materials.cap.color.setHex(style.capHex);
  }, [avatarStyleId]);

  // Sync built tycoon stations in 3D when builtStations changes
  useEffect(() => {
    syncStationsFnRef.current?.();
  }, [builtStations]);

  // Reset player & collectibles when new game starts
  useEffect(() => {
    if (resetNonce > 0) {
      resetWorldFnRef.current?.();
    }
  }, [resetNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL probe
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('Peramban tidak dapat menginisialisasi WebGL 3D.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Konteks grafis 3D terputus sementara.');
    };
    const handleContextRestored = () => {
      setWebglError(null);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // 2. Scene, Fog & Studio RoomEnvironment
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xbae6fd);
    scene.fog = new THREE.FogExp2(0xbae6fd, 0.0085);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      58,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      220
    );

    // 3. Balanced 3-Point Warm/Cool Outdoor Lighting
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x365314, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.5);
    keyLight.position.set(24, 38, 18);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 110;
    keyLight.shadow.camera.left = -35;
    keyLight.shadow.camera.right = 35;
    keyLight.shadow.camera.top = 35;
    keyLight.shadow.camera.bottom = -35;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.45);
    rimLight.position.set(-22, 16, -24);
    scene.add(rimLight);

    // 4. Procedural Textures (with maxAnisotropy)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const grassStudTex = createStudTexture('#4ade80', maxAniso, 6, 6);
    const stoneStudTex = createStudTexture('#cbd5e1', maxAniso, 4, 4);
    const obbyStudTex = createStudTexture('#ffffff', maxAniso, 2, 2);
    const waterTex = createWaterTileTexture(maxAniso);
    const faceTex = createAvatarFaceTexture(maxAniso);

    // 5. Expansive Water Horizon & Surrounding Perimeter Hills (No floating box!)
    const waterPlaneGeo = new THREE.PlaneGeometry(320, 320);
    const waterPlaneMat = new THREE.MeshStandardMaterial({
      map: waterTex,
      roughness: 0.2,
      metalness: 0.12,
    });
    const waterPlane = new THREE.Mesh(waterPlaneGeo, waterPlaneMat);
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.y = -2.1;
    waterPlane.receiveShadow = true;
    scene.add(waterPlane);

    // Distant blocky hills around the lake perimeter
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.88 });
    const hillSpecs = [
      [-45, -2.5, -10, 20, 9, 55],
      [45, -2.5, -12, 20, 10, 58],
      [0, -2.5, -58, 78, 12, 18],
      [0, -2.5, 42, 74, 8, 16],
    ];
    for (const [hx, hy, hz, hw, hh, hd] of hillSpecs) {
      const hill = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), hillMat);
      hill.position.set(hx, hy + hh * 0.5 - 2, hz);
      scene.add(hill);
    }

    const sceneryTrees = createBlockySceneryTrees(scene);

    // 6. Platforms & Moving Platforms
    interface RuntimePlatform {
      def: (typeof PLATFORMS)[number];
      mesh: THREE.Mesh;
      currentX: number;
      currentZ: number;
      deltaX: number;
      deltaZ: number;
    }

    const runtimePlatforms: RuntimePlatform[] = [];
    for (const pDef of PLATFORMS) {
      let mat: THREE.MeshStandardMaterial;
      if (pDef.kind === 'grass') {
        mat = new THREE.MeshStandardMaterial({ map: grassStudTex, roughness: 0.78 });
      } else if (pDef.kind === 'stone') {
        mat = new THREE.MeshStandardMaterial({ map: stoneStudTex, roughness: 0.65 });
      } else {
        mat = new THREE.MeshStandardMaterial({
          color: pDef.color,
          map: obbyStudTex,
          roughness: pDef.kind === 'summit' ? 0.3 : 0.45,
          metalness: pDef.kind === 'summit' ? 0.25 : 0.05,
        });
      }
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(pDef.w, pDef.h, pDef.d), mat);
      mesh.position.set(pDef.x, pDef.y, pDef.z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      runtimePlatforms.push({
        def: pDef,
        mesh,
        currentX: pDef.x,
        currentZ: pDef.z,
        deltaX: 0,
        deltaZ: 0,
      });
    }

    // Summit Beacon Trophy on Summit Island
    const summitBeacon = new THREE.Group();
    summitBeacon.position.set(14, 6.3, -5.5);
    const pedestal = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.5, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 })
    );
    pedestal.position.y = 0.25;
    const beaconGem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.9, 0),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.8,
        roughness: 0.15,
        metalness: 0.4,
      })
    );
    beaconGem.position.y = 1.75;
    summitBeacon.add(pedestal, beaconGem);
    scene.add(summitBeacon);

    // 7. Checkpoints
    const checkpointMeshes = CHECKPOINTS.map((cp) => {
      const built = createCheckpointPad(cp.index);
      built.group.position.set(cp.x, cp.y, cp.z);
      scene.add(built.group);
      return { def: cp, ...built };
    });

    // 8. Tycoon Pads & Built Station Models
    const tycoonPads = TYCOON_STATIONS.map((st) => {
      const pad = createTycoonPad(st);
      scene.add(pad.group);
      return { def: st, ...pad };
    });

    const stationModelsMap = new Map<
      string,
      { group: THREE.Group; rotor?: THREE.Object3D }
    >();

    const syncBuiltStations = () => {
      const builtIds = builtStationsRef.current;
      for (const pad of tycoonPads) {
        const isBuilt = builtIds.includes(pad.def.id);
        const mat = pad.ringMesh.material as THREE.MeshStandardMaterial;
        if (isBuilt) {
          mat.color.setHex(0x10b981);
          mat.emissive.setHex(0x059669);
        } else {
          mat.color.setHex(0x0ea5e9);
          mat.emissive.setHex(0x0284c7);
        }

        if (isBuilt && !stationModelsMap.has(pad.def.id)) {
          const builtModel = createStationModel(pad.def);
          scene.add(builtModel.group);
          stationModelsMap.set(pad.def.id, builtModel);
        } else if (!isBuilt && stationModelsMap.has(pad.def.id)) {
          const existing = stationModelsMap.get(pad.def.id)!;
          scene.remove(existing.group);
          stationModelsMap.delete(pad.def.id);
        }
      }
    };
    syncStationsFnRef.current = syncBuiltStations;
    syncBuiltStations();

    // 9. Collectible Water Crystals
    interface RuntimeCrystal {
      id: string;
      x: number;
      y: number;
      z: number;
      value: number;
      collected: boolean;
      group: THREE.Group;
    }

    const runtimeCrystals: RuntimeCrystal[] = INITIAL_CRYSTALS.map((c) => {
      const group = createCollectibleCrystal();
      group.position.set(c.x, c.y, c.z);
      scene.add(group);
      return { ...c, collected: false, group };
    });

    // 10. Player Roblox Avatar
    const initialStyle =
      AVATAR_STYLES.find((s) => s.id === avatarStyleRef.current) ?? AVATAR_STYLES[0];
    const avatar = createRobloxAvatar(initialStyle, faceTex);
    avatar.group.position.set(0, 0.2, 4);
    scene.add(avatar.group);
    avatarRigRef.current = avatar;

    // 11. Physics & Camera State
    let velocityY = 0;
    let isGrounded = false;
    let coyoteTimer = 0;
    let activeCheckpointIdx = 0;
    let summonTriggered = false;
    let lastNearPadId: string | null = null;
    let padCooldown = 0;

    let camYaw = 0; // behind player facing -Z
    let camPitch = 0.42;
    let camDistance = 11.5;

    const keys: Record<string, boolean> = {};
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const resetWorld = () => {
      activeCheckpointIdx = 0;
      summonTriggered = false;
      velocityY = 0;
      isGrounded = false;
      avatar.group.position.set(0, 0.4, 4);
      avatar.group.rotation.y = Math.PI;
      camYaw = 0;
      camPitch = 0.42;

      for (const cr of runtimeCrystals) {
        cr.collected = false;
        cr.group.visible = true;
      }

      checkpointMeshes.forEach((cp, idx) => {
        const hex = idx === 0 ? 0x10b981 : 0xf59e0b;
        const em = idx === 0 ? 0x059669 : 0xd97706;
        (cp.padMesh.material as THREE.MeshStandardMaterial).color.setHex(hex);
        (cp.padMesh.material as THREE.MeshStandardMaterial).emissive.setHex(em);
        (cp.flagMesh.material as THREE.MeshStandardMaterial).color.setHex(hex);
        (cp.flagMesh.material as THREE.MeshStandardMaterial).emissive.setHex(em);
      });
    };
    resetWorldFnRef.current = resetWorld;

    const respawnAtCheckpoint = () => {
      const cp = CHECKPOINTS[activeCheckpointIdx] ?? CHECKPOINTS[0];
      avatar.group.position.set(cp.x, cp.y + 0.8, cp.z);
      velocityY = 0;
      isGrounded = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'Space' && isPlayingRef.current) {
        e.preventDefault();
        if (isGrounded || coyoteTimer > 0) {
          velocityY = 11.4;
          isGrounded = false;
          coyoteTimer = 0;
          soundFx.playClick();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;

      camYaw -= dx * 0.0065;
      camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.005, 0.18, 1.15);
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      camDistance = THREE.MathUtils.clamp(camDistance + e.deltaY * 0.008, 6.5, 22);
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    // Pre-compile shaders on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 12. Main Game Loop with Software-WebGL Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let walkPhase = 0;

    function tick() {
      if (disposed) return;

      const rawDelta = clock.getDelta();
      const dt = Math.min(rawDelta, 0.05);
      const elapsed = clock.elapsedTime;

      // Animate water surface scroll
      waterTex.offset.x = (elapsed * 0.03) % 1;
      waterTex.offset.y = (elapsed * 0.02) % 1;

      // Animate crystals & beacon
      for (const cr of runtimeCrystals) {
        if (!cr.collected) {
          cr.group.rotation.y = elapsed * 2.2;
          cr.group.position.y = cr.y + Math.sin(elapsed * 3 + cr.x) * 0.14;
        }
      }
      beaconGem.rotation.y = elapsed * 1.4;
      beaconGem.position.y = 1.75 + Math.sin(elapsed * 2.4) * 0.15;

      // Animate spinning station rotors
      stationModelsMap.forEach((st) => {
        if (st.rotor) st.rotor.rotation.y = elapsed * 4.2;
      });

      // Update moving platforms
      for (const rp of runtimePlatforms) {
        if (rp.def.kind === 'moving') {
          const prevX = rp.currentX;
          const prevZ = rp.currentZ;
          const offset =
            Math.sin(elapsed * (rp.def.moveSpeed ?? 1.4)) * (rp.def.moveRange ?? 4);
          if (rp.def.moveAxis === 'x') {
            rp.currentX = rp.def.x + offset;
          } else if (rp.def.moveAxis === 'z') {
            rp.currentZ = rp.def.z + offset;
          }
          rp.mesh.position.x = rp.currentX;
          rp.mesh.position.z = rp.currentZ;
          rp.deltaX = rp.currentX - prevX;
          rp.deltaZ = rp.currentZ - prevZ;
        }
      }

      // Handle virtual requests from React HUD
      if (virtualInputRef.current.cameraResetRequested) {
        camYaw = 0;
        camPitch = 0.42;
        camDistance = 11.5;
        virtualInputRef.current.cameraResetRequested = false;
      }
      if (virtualInputRef.current.respawnRequested) {
        respawnAtCheckpoint();
        virtualInputRef.current.respawnRequested = false;
      }

      if (isPlayingRef.current) {
        if (padCooldown > 0) padCooldown -= dt;

        // Keyboard camera yaw rotate (Q/E)
        if (keys['KeyQ']) camYaw += 1.9 * dt;
        if (keys['KeyE']) camYaw -= 1.9 * dt;

        // Movement input relative to camera yaw
        let inputX = virtualInputRef.current.moveX;
        let inputZ = virtualInputRef.current.moveZ;
        if (keys['KeyA'] || keys['ArrowLeft']) inputX -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) inputX += 1;
        if (keys['KeyW'] || keys['ArrowUp']) inputZ -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) inputZ += 1;

        if (virtualInputRef.current.jumpRequested) {
          virtualInputRef.current.jumpRequested = false;
          if (isGrounded || coyoteTimer > 0) {
            velocityY = 11.4;
            isGrounded = false;
            coyoteTimer = 0;
            soundFx.playClick();
          }
        }

        const isMoving = Math.abs(inputX) > 0.05 || Math.abs(inputZ) > 0.05;
        const speed = keys['ShiftLeft'] || keys['ShiftRight'] ? 11.5 : 7.8;

        if (isMoving) {
          const sinY = Math.sin(camYaw);
          const cosY = Math.cos(camYaw);
          // Forward vector along -Z rotated by camYaw
          const worldDx = inputX * cosY + inputZ * sinY;
          const worldDz = -inputX * sinY + inputZ * cosY;

          _moveDir.set(worldDx, 0, worldDz).normalize();
          avatar.group.position.x += _moveDir.x * speed * dt;
          avatar.group.position.z += _moveDir.z * speed * dt;

          // Smoothly rotate avatar toward movement direction
          const targetRot = Math.atan2(_moveDir.x, _moveDir.z);
          let diff = targetRot - avatar.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          avatar.group.rotation.y += diff * Math.min(1, 14 * dt);

          walkPhase += dt * (speed > 9 ? 14 : 10);
        } else {
          walkPhase = 0;
        }

        // Limb animation (Roblox blocky swing)
        if (!isGrounded) {
          avatar.leftArm.rotation.x = THREE.MathUtils.damp(avatar.leftArm.rotation.x, -2.1, 12, dt);
          avatar.rightArm.rotation.x = THREE.MathUtils.damp(avatar.rightArm.rotation.x, -2.1, 12, dt);
          avatar.leftLeg.rotation.x = THREE.MathUtils.damp(avatar.leftLeg.rotation.x, 0.35, 10, dt);
          avatar.rightLeg.rotation.x = THREE.MathUtils.damp(avatar.rightLeg.rotation.x, -0.35, 10, dt);
        } else if (isMoving) {
          const swing = Math.sin(walkPhase) * 0.72;
          avatar.leftLeg.rotation.x = swing;
          avatar.rightLeg.rotation.x = -swing;
          avatar.leftArm.rotation.x = -swing * 0.85;
          avatar.rightArm.rotation.x = swing * 0.85;
        } else {
          avatar.leftLeg.rotation.x = THREE.MathUtils.damp(avatar.leftLeg.rotation.x, 0, 14, dt);
          avatar.rightLeg.rotation.x = THREE.MathUtils.damp(avatar.rightLeg.rotation.x, 0, 14, dt);
          avatar.leftArm.rotation.x = THREE.MathUtils.damp(avatar.leftArm.rotation.x, 0, 14, dt);
          avatar.rightArm.rotation.x = THREE.MathUtils.damp(avatar.rightArm.rotation.x, 0, 14, dt);
        }

        // Gravity & Platform Collision
        const prevY = avatar.group.position.y;
        velocityY -= 26.5 * dt;
        avatar.group.position.y += velocityY * dt;

        let landedThisFrame = false;
        const avatarHalf = 0.48;

        for (const rp of runtimePlatforms) {
          const topY = rp.def.y + rp.def.h * 0.5;
          const halfW = rp.def.w * 0.5 + avatarHalf;
          const halfD = rp.def.d * 0.5 + avatarHalf;

          const withinXZ =
            Math.abs(avatar.group.position.x - rp.currentX) <= halfW &&
            Math.abs(avatar.group.position.z - rp.currentZ) <= halfD;

          if (
            withinXZ &&
            velocityY <= 0 &&
            prevY >= topY - 0.35 &&
            avatar.group.position.y <= topY + 0.08
          ) {
            avatar.group.position.y = topY;
            velocityY = 0;
            landedThisFrame = true;
            if (rp.def.kind === 'moving') {
              avatar.group.position.x += rp.deltaX;
              avatar.group.position.z += rp.deltaZ;
            }
            break;
          }
        }

        if (landedThisFrame) {
          isGrounded = true;
          coyoteTimer = 0.12;
        } else {
          isGrounded = false;
          coyoteTimer = Math.max(0, coyoteTimer - dt);
        }

        // Water fall respawn
        if (avatar.group.position.y < -3.2) {
          soundFx.playAlert();
          callbacksRef.current.onStatusMessage(
            'Tercebur ke sungai! Kembali ke titik Checkpoint terakhir.'
          );
          respawnAtCheckpoint();
        }

        // Collectible pickups
        for (const cr of runtimeCrystals) {
          if (cr.collected) continue;
          const dx = avatar.group.position.x - cr.x;
          const dy = avatar.group.position.y + 1.0 - cr.y;
          const dz = avatar.group.position.z - cr.z;
          if (dx * dx + dy * dy + dz * dz < 2.2) {
            cr.collected = true;
            cr.group.visible = false;
            soundFx.playPlace();
            callbacksRef.current.onCollectCrystal(cr.id, cr.value);
          }
        }

        // Checkpoint triggers
        checkpointMeshes.forEach((cp) => {
          const dx = avatar.group.position.x - cp.def.x;
          const dy = Math.abs(avatar.group.position.y - cp.def.y);
          const dz = avatar.group.position.z - cp.def.z;
          if (dx * dx + dz * dz < 2.4 && dy < 1.5 && cp.def.index > activeCheckpointIdx) {
            activeCheckpointIdx = cp.def.index;
            (cp.padMesh.material as THREE.MeshStandardMaterial).color.setHex(0x10b981);
            (cp.padMesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x059669);
            (cp.flagMesh.material as THREE.MeshStandardMaterial).color.setHex(0x10b981);
            (cp.flagMesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x059669);
            soundFx.playSuccess();
            callbacksRef.current.onReachCheckpoint(cp.def.index, cp.def.label);
          }
        });

        // Tycoon Build Pad interactions
        let foundNearPad: TycoonStationDef | null = null;
        for (const pad of tycoonPads) {
          if (builtStationsRef.current.includes(pad.def.id)) continue;
          const dx = avatar.group.position.x - pad.def.padX;
          const dy = Math.abs(avatar.group.position.y - pad.def.padY);
          const dz = avatar.group.position.z - pad.def.padZ;
          if (dx * dx + dz * dz < 3.4 && dy < 1.6) {
            foundNearPad = pad.def;
            if (coinsRef.current >= pad.def.cost && padCooldown <= 0) {
              padCooldown = 0.8;
              soundFx.playSuccess();
              callbacksRef.current.onBuildStation(pad.def);
            }
            break;
          }
        }
        if ((foundNearPad?.id ?? null) !== lastNearPadId) {
          lastNearPadId = foundNearPad?.id ?? null;
          callbacksRef.current.onNearPadChange(foundNearPad);
        }

        // Summit Beacon reach check
        const sx = avatar.group.position.x - 14;
        const sy = Math.abs(avatar.group.position.y - 6.3);
        const sz = avatar.group.position.z + 5.5;
        if (!summonTriggered && sx * sx + sz * sz < 4.0 && sy < 2.0) {
          summonTriggered = true;
          callbacksRef.current.onReachSummit();
        }
      } else {
        // Gentle idle camera orbit on Title Menu
        camYaw += dt * 0.18;
      }

      // Update hydro backpack water fill scale based on stations built
      const fillRatio = Math.max(0.2, builtStationsRef.current.length / TYCOON_STATIONS.length);
      avatar.waterFillMesh.scale.y = THREE.MathUtils.damp(
        avatar.waterFillMesh.scale.y,
        fillRatio,
        8,
        dt
      );

      // Smooth Damped Third-Person Camera Follow
      const horizDist = Math.cos(camPitch) * camDistance;
      const vertDist = Math.sin(camPitch) * camDistance;
      _camDesired.set(
        avatar.group.position.x + Math.sin(camYaw) * horizDist,
        avatar.group.position.y + 1.8 + vertDist,
        avatar.group.position.z + Math.cos(camYaw) * horizDist
      );

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camDesired.x, 9, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camDesired.y, 9, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camDesired.z, 9, dt);

      _lookTarget.set(
        avatar.group.position.x,
        avatar.group.position.y + 1.45,
        avatar.group.position.z
      );
      camera.lookAt(_lookTarget);
      camera.up.copy(_up);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Start loop
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      sceneryTrees.dispose();
      grassStudTex.dispose();
      stoneStudTex.dispose();
      obbyStudTex.dispose();
      waterTex.dispose();
      faceTex.dispose();
      envTex.dispose();
      waterPlaneGeo.dispose();
      waterPlaneMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [callbacksRef, virtualInputRef]);

  return (
    <div className="relative h-full w-full select-none overflow-hidden bg-sky-200">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900 p-6 text-center text-slate-100">
          <div className="max-w-md rounded-xl border border-slate-700 bg-slate-800 p-6">
            <p className="font-display text-lg font-bold text-white">Tampilan 3D Tidak Tersedia</p>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
