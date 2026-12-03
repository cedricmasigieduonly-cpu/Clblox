import * as THREE from 'three';

export function createStudTexture(
  baseHex: string,
  anisotropy = 4,
  repeatX = 4,
  repeatY = 4
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Base plastic color
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle tile seam
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  // Classic 2x2 blocky studs per tile
  const studPositions = [
    [32, 32],
    [96, 32],
    [32, 96],
    [96, 96],
  ];

  for (const [sx, sy] of studPositions) {
    // Shadow rim
    ctx.beginPath();
    ctx.arc(sx, sy + 2, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fill();

    // Raised stud top
    ctx.beginPath();
    ctx.arc(sx, sy, 17, 0, Math.PI * 2);
    ctx.fillStyle = baseHex;
    ctx.fill();

    // Specular ring
    ctx.beginPath();
    ctx.arc(sx, sy, 16, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createAvatarFaceTexture(anisotropy = 4): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fcd34d';
  ctx.fillRect(0, 0, size, size);

  // Friendly blocky eyes
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(42, 50, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(86, 50, 7, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye sparkles
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(40, 46, 2.5, 0, Math.PI * 2);
  ctx.arc(84, 46, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Confident smile
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(64, 68, 22, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createWaterTileTexture(anisotropy = 4): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, size, size);

  // Crisp stylized blocky water highlights
  ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
  for (let i = 0; i < 18; i++) {
    const x = (i * 47) % (size - 40);
    const y = (i * 73) % (size - 16);
    ctx.fillRect(x, y, 36, 8);
  }

  ctx.fillStyle = 'rgba(12, 74, 110, 0.22)';
  for (let i = 0; i < 14; i++) {
    const x = (i * 61 + 20) % (size - 32);
    const y = (i * 53 + 10) % (size - 12);
    ctx.fillRect(x, y, 28, 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.anisotropy = anisotropy;
  return tex;
}
