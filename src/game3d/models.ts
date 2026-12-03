import * as THREE from 'three';
import type { AvatarStyle, TycoonStationDef } from './worldData';

export interface RobloxAvatarRig {
  group: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  waterFillMesh: THREE.Mesh;
  materials: {
    shirt: THREE.MeshStandardMaterial;
    pants: THREE.MeshStandardMaterial;
    cap: THREE.MeshStandardMaterial;
  };
}

export function createRobloxAvatar(
  style: AvatarStyle,
  faceTexture: THREE.Texture
): RobloxAvatarRig {
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: style.skinHex,
    roughness: 0.45,
    metalness: 0.02,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: style.shirtHex,
    roughness: 0.35,
    metalness: 0.05,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: style.pantsHex,
    roughness: 0.72,
    metalness: 0.05,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: style.capHex,
    roughness: 0.28,
    metalness: 0.15,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.85,
  });

  // 1. Legs (pivoted at hip y = 0.85, length 0.85 -> bottom touches y = 0)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.24, 0.85, 0);
  const leftLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.44), pantsMat);
  leftLegMesh.position.y = -0.425;
  leftLegMesh.castShadow = true;
  const leftShoe = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.5), metalMat);
  leftShoe.position.set(0, -0.77, 0.04);
  leftLeg.add(leftLegMesh, leftShoe);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.24, 0.85, 0);
  const rightLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.85, 0.44), pantsMat);
  rightLegMesh.position.y = -0.425;
  rightLegMesh.castShadow = true;
  const rightShoe = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.5), metalMat);
  rightShoe.position.set(0, -0.77, 0.04);
  rightLeg.add(rightLegMesh, rightShoe);

  // 2. Torso & Vest Trim (y = 0.85 to 1.85)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.0, 0.52), shirtMat);
  torso.position.y = 1.35;
  torso.castShadow = true;
  torso.receiveShadow = true;

  const badgeTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.22, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.4 })
  );
  badgeTrim.position.set(0.22, 1.52, 0.27);

  // 3. Hydro Backpack (3-part composite water tank on the back)
  const tankFrame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.28), metalMat);
  tankFrame.position.set(0, 1.38, -0.38);
  tankFrame.castShadow = true;

  const waterFillMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.54, 0.2),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.1,
    })
  );
  waterFillMesh.position.set(0, 1.38, -0.42);

  // 4. Arms (pivoted at shoulder y = 1.75)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.69, 1.75, 0);
  const leftArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.9, 0.42), shirtMat);
  leftArmMesh.position.y = -0.38;
  leftArmMesh.castShadow = true;
  const leftHand = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.36), skinMat);
  leftHand.position.y = -0.82;
  leftArm.add(leftArmMesh, leftHand);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.69, 1.75, 0);
  const rightArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.9, 0.42), shirtMat);
  rightArmMesh.position.y = -0.38;
  rightArmMesh.castShadow = true;
  const rightHand = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.36), skinMat);
  rightHand.position.y = -0.82;
  rightArm.add(rightArmMesh, rightHand);

  // 5. Blocky Head + Face + Safety Cap
  const head = new THREE.Group();
  head.position.set(0, 1.88, 0);

  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTexture,
    roughness: 0.42,
    metalness: 0.02,
  });
  const headMaterials = [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat];
  const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.76), headMaterials);
  headBox.position.y = 0.36;
  headBox.castShadow = true;

  // Cap dome + visor
  const capCrown = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 0.82), capMat);
  capCrown.position.y = 0.74;
  capCrown.castShadow = true;

  const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.09, 0.36), capMat);
  capVisor.position.set(0, 0.65, 0.48);

  head.add(headBox, capCrown, capVisor);

  group.add(
    leftLeg,
    rightLeg,
    torso,
    badgeTrim,
    tankFrame,
    waterFillMesh,
    leftArm,
    rightArm,
    head
  );

  return {
    group,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    waterFillMesh,
    materials: {
      shirt: shirtMat,
      pants: pantsMat,
      cap: capMat,
    },
  };
}

export function createCheckpointPad(index: number): {
  group: THREE.Group;
  flagMesh: THREE.Mesh;
  padMesh: THREE.Mesh;
} {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.7,
    metalness: 0.2,
  });
  const padMat = new THREE.MeshStandardMaterial({
    color: index === 0 ? 0x10b981 : 0xf59e0b,
    emissive: index === 0 ? 0x059669 : 0xd97706,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.1,
  });
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 2.2), baseMat);
  base.position.y = 0.09;
  base.receiveShadow = true;

  const padMesh = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 1.7), padMat);
  padMesh.position.y = 0.22;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 10), poleMat);
  pole.position.set(0.75, 1.15, -0.75);
  pole.castShadow = true;

  const flagMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.85, 0.5, 0.08),
    padMat.clone()
  );
  flagMesh.position.set(1.18, 1.95, -0.75);

  group.add(base, padMesh, pole, flagMesh);
  return { group, flagMesh, padMesh };
}

export function createCollectibleCrystal(): THREE.Group {
  const group = new THREE.Group();

  const crystalMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    roughness: 0.15,
    metalness: 0.3,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    roughness: 0.25,
    metalness: 0.8,
  });

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), crystalMat);
  core.castShadow = true;

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 20), ringMat);
  collar.rotation.x = Math.PI / 2;

  const topDrop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), ringMat);
  topDrop.position.y = 0.65;

  group.add(core, collar, topDrop);
  return group;
}

export function createTycoonPad(station: TycoonStationDef): {
  group: THREE.Group;
  ringMesh: THREE.Mesh;
} {
  const group = new THREE.Group();
  group.position.set(station.padX, station.padY, station.padZ);

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.16, 2.6),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.25 })
  );
  frame.position.y = 0.08;
  frame.receiveShadow = true;

  const ringMesh = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.1, 2.1),
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5,
      roughness: 0.25,
      metalness: 0.2,
    })
  );
  ringMesh.position.y = 0.18;

  const cornerPosts = [
    [-1.1, -1.1],
    [1.1, -1.1],
    [-1.1, 1.1],
    [1.1, 1.1],
  ];
  const postMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.3,
    metalness: 0.7,
  });
  for (const [px, pz] of cornerPosts) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.4, 0.18), postMat);
    post.position.set(px, 0.25, pz);
    group.add(post);
  }

  group.add(frame, ringMesh);
  return { group, ringMesh };
}

export function createStationModel(station: TycoonStationDef): {
  group: THREE.Group;
  rotor?: THREE.Object3D;
} {
  const group = new THREE.Group();
  group.position.set(station.buildX, station.buildY, station.buildZ);

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.85,
    metalness: 0.05,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.25,
    metalness: 0.85,
  });
  const accentBlue = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.3,
    metalness: 0.2,
  });

  if (station.id === 'pump') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.4, 2.8), concreteMat);
    base.position.y = 0.2;
    base.castShadow = true;
    base.receiveShadow = true;

    const motor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.3, 1.4), accentBlue);
    motor.position.y = 1.05;
    motor.castShadow = true;

    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.2, 12), metalMat);
    pipe.position.set(0.9, 1.4, 0);
    pipe.castShadow = true;

    const rotor = new THREE.Group();
    rotor.position.set(0, 1.9, 0);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 12), metalMat);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.1, 0.32), accentBlue);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 1.8), accentBlue);
    rotor.add(hub, blade1, blade2);

    group.add(base, motor, pipe, rotor);
    return { group, rotor };
  }

  if (station.id === 'filter') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 3.2), concreteMat);
    base.position.y = 0.225;
    base.receiveShadow = true;

    // 3 multi-layer filtration columns
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.55,
      roughness: 0.15,
      metalness: 0.1,
    });
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

    const colShell = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 3.4, 16), glassMat);
    colShell.position.y = 2.15;
    colShell.castShadow = true;

    const sandLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.9, 16), sandMat);
    sandLayer.position.y = 1.1;

    const carbonLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.9, 16), carbonMat);
    carbonLayer.position.y = 2.1;

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.35, 16), metalMat);
    cap.position.y = 3.9;

    group.add(base, colShell, sandLayer, carbonLayer, cap);
    return { group };
  }

  if (station.id === 'biopori') {
    const soilBed = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.35, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.95 })
    );
    soilBed.position.y = 0.175;
    soilBed.receiveShadow = true;

    const grassCap = new THREE.Mesh(
      new THREE.BoxGeometry(3.3, 0.15, 3.3),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 })
    );
    grassCap.position.y = 0.4;

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 });

    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.0, 0.55), trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;

    const canopy1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 2.4), leafMat);
    canopy1.position.y = 2.8;
    canopy1.castShadow = true;

    const canopy2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.5), leafMat);
    canopy2.position.y = 3.85;
    canopy2.castShadow = true;

    group.add(soilBed, grassCap, trunk, canopy1, canopy2);
    return { group };
  }

  // 'tower': Menara Air Minum UV
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.4, 3.2), concreteMat);
  plinth.position.y = 0.2;
  plinth.receiveShadow = true;

  const legsPos = [
    [-1.0, -1.0],
    [1.0, -1.0],
    [-1.0, 1.0],
    [1.0, 1.0],
  ];
  for (const [lx, lz] of legsPos) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.2, 0.28), metalMat);
    leg.position.set(lx, 1.8, lz);
    leg.castShadow = true;
    group.add(leg);
  }

  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 2.0, 16), accentBlue);
  tank.position.y = 4.3;
  tank.castShadow = true;

  const uvRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.48, 0.08, 8, 24),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.7,
      roughness: 0.2,
    })
  );
  uvRing.rotation.x = Math.PI / 2;
  uvRing.position.y = 4.3;

  const roofCone = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.9, 16), metalMat);
  roofCone.position.y = 5.75;
  roofCone.castShadow = true;

  group.add(plinth, tank, uvRing, roofCone);
  return { group };
}

export function createBlockySceneryTrees(scene: THREE.Scene) {
  const positions = [
    [-26, -1.5, -18],
    [-28, -1.2, 8],
    [-24, -1.4, 22],
    [26, -1.5, -24],
    [29, -1.3, 6],
    [25, -1.4, 20],
    [-18, -1.5, -45],
    [22, -1.5, -44],
    [0, -1.5, 28],
    [-12, -1.4, 26],
    [14, -1.4, 25],
    [-32, -1.5, -36],
  ];

  // Instanced trunks + instanced blocky foliage
  const trunkGeo = new THREE.BoxGeometry(0.9, 3.2, 0.9);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, positions.length);

  const leafGeo = new THREE.BoxGeometry(3.2, 2.6, 3.2);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 });
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, positions.length);

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  positions.forEach(([x, y, z], i) => {
    const scale = 0.85 + (i % 4) * 0.12;
    dummy.position.set(x, y + 1.6 * scale, z);
    dummy.rotation.y = (i * 0.7) % Math.PI;
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, y + 3.8 * scale, z);
    dummy.updateMatrix();
    leaves.setMatrixAt(i, dummy.matrix);

    color.setHSL(0.36 + ((i % 3) - 1) * 0.025, 0.65, 0.42 + (i % 2) * 0.06);
    leaves.setColorAt(i, color);
  });

  trunks.instanceMatrix.needsUpdate = true;
  leaves.instanceMatrix.needsUpdate = true;
  if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  leaves.computeBoundingSphere();

  scene.add(trunks, leaves);

  return {
    dispose: () => {
      trunkGeo.dispose();
      trunkMat.dispose();
      leafGeo.dispose();
      leafMat.dispose();
    },
  };
}
