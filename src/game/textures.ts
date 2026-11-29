import * as THREE from 'three';

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createRoadTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#252a33';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 30 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle tire wear + warm red-earth dust edge
  ctx.fillStyle = 'rgba(138, 66, 36, 0.16)';
  ctx.fillRect(0, 0, 512, 16);
  ctx.fillRect(0, 496, 512, 16);

  ctx.fillStyle = 'rgba(12, 14, 18, 0.28)';
  [78, 190, 322, 434].forEach((laneCenter) => {
    ctx.fillRect(0, laneCenter - 18, 512, 10);
    ctx.fillRect(0, laneCenter + 8, 512, 10);
  });

  // Outer road lines
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 14, 512, 7);
  ctx.fillRect(0, 491, 512, 7);

  // Double central yellow divider
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 248, 512, 6);
  ctx.fillRect(0, 258, 512, 6);

  // Dashed white lane lines
  ctx.fillStyle = '#e2e8f0';
  for (let x = 16; x < 512; x += 64) {
    ctx.fillRect(x, 128, 34, 6);
    ctx.fillRect(x, 378, 34, 6);
  }

  return finalizeColorTexture(canvas, anisotropy, 24, 1);
}

export function createSidewalkTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6b6f76';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(30, 34, 40, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  // Enugu green & white/yellow curb
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? '#16a34a' : '#f8fafc';
    ctx.fillRect(x, 0, 32, 18);
  }

  return finalizeColorTexture(canvas, anisotropy, 42, 2);
}

export function createRedEarthTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Rich Enugu laterite terracotta + tropical grass blend
  ctx.fillStyle = '#4c5f37';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillStyle = Math.random() > 0.65 ? 'rgba(154, 72, 41, 0.35)' : 'rgba(54, 83, 39, 0.35)';
    ctx.fillRect(x, y, 4, 4);
  }

  return finalizeColorTexture(canvas, anisotropy, 24, 14);
}

export function createEnuguBusLiveryTexture(
  anisotropy: number,
  routeLabel = 'OGBETE • NEW HAVEN • ABAKPA',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Enugu Coal City Shuttle crisp sky-blue & yellow trim
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, 512, 256);

  // Twin golden yellow & white stripes
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 146, 512, 24);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 178, 512, 12);

  // Route sign band
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(30, 24, 452, 44);
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(routeLabel, 256, 46);

  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  for (let x = 24; x < 512; x += 48) {
    ctx.fillRect(x, 82, 4, 58);
  }

  return finalizeColorTexture(canvas, anisotropy);
}

export function createBuildingFacadeTexture(
  anisotropy: number,
  wallHex: string,
  accentHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 124, 256, 8);
  ctx.fillRect(0, 248, 256, 8);

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = 20 + col * 58;
      const wy = 24 + row * 124;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(wx, wy, 38, 66);
      ctx.fillStyle = '#38bdf8';
      ctx.globalAlpha = 0.25;
      ctx.fillRect(wx + 4, wy + 4, 14, 58);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, wy, 38, 66);
    }
  }

  return finalizeColorTexture(canvas, anisotropy, 1, 2);
}

export function createBillboardTexture(
  anisotropy: number,
  headline: string,
  subline: string,
  bgHex: string,
  fgHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = fgHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = fgHex;
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(headline, 256, 76);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 22px sans-serif';
  ctx.fillText(subline, 256, 134);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.35)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
