import * as THREE from 'three';

function makeCanvas(w = 256, h = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(28, 25, 23, 0.42)');
  grad.addColorStop(0.55, 'rgba(28, 25, 23, 0.18)');
  grad.addColorStop(1, 'rgba(28, 25, 23, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBarkTexture(
  baseHex: string,
  streakHex: string,
  ringCount = 0,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Organic longitudinal grain
  for (let i = 0; i < 180; i++) {
    ctx.strokeStyle = streakHex;
    ctx.globalAlpha = 0.14 + (i % 5) * 0.05;
    ctx.lineWidth = 1 + (i % 3);
    const x = (i * 19) % 256;
    const y = (i * 37) % 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ((i % 7) - 3) * 4, y + 28 + (i % 24));
    ctx.stroke();
  }

  // Ring bands (for Taro / Talas)
  if (ringCount > 0) {
    ctx.globalAlpha = 0.48;
    ctx.strokeStyle = streakHex;
    ctx.lineWidth = 4;
    for (let r = 1; r <= ringCount; r++) {
      const y = (256 / (ringCount + 1)) * r;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y - 6, 170, y + 6, 256, y);
      ctx.stroke();
    }
  }

  // Speckle pores
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 140; i++) {
    ctx.fillStyle = i % 2 === 0 ? streakHex : '#ffffff';
    ctx.fillRect((i * 53) % 256, (i * 97) % 256, 2, 2);
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, 1, 1, maxAnisotropy);
}

export function createPeanutShellTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#D6B17E';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#9F7A49';
  ctx.lineWidth = 2;
  for (let x = -256; x < 512; x += 14) {
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 256, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 256, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, 2, 2, maxAnisotropy);
}

export function createTempeTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  // White mycelium base
  ctx.fillStyle = '#F7F3E8';
  ctx.fillRect(0, 0, 256, 256);

  // Embedded soybean ovals
  for (let i = 0; i < 110; i++) {
    const x = ((i * 67) % 236) + 10;
    const y = ((i * 89) % 236) + 10;
    const angle = (i * 0.7) % Math.PI;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = i % 3 === 0 ? '#E3BE6D' : '#D9AE54';
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#EFE9D8';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  // Fine white hyphae threads
  ctx.strokeStyle = '#FFFFFF';
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 160; i++) {
    const x = (i * 31) % 256;
    const y = (i * 73) % 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + ((i % 9) - 4) * 5, y + ((i % 7) - 3) * 5);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, 1, 1, maxAnisotropy);
}

export function createMeshStrainerTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#C8CDD3';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  for (let i = 0; i < 256; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }
  return finalizeTexture(canvas, 3, 3, maxAnisotropy);
}

export function createBananaLeafTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#3F7D20';
  ctx.fillRect(0, 0, 256, 256);

  // Midrib
  ctx.fillStyle = '#65A30D';
  ctx.fillRect(0, 122, 256, 12);

  // Parallel veins
  ctx.strokeStyle = '#2F5E16';
  ctx.lineWidth = 2;
  for (let x = 0; x < 256; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, 124);
    ctx.lineTo(x + 28, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, 132);
    ctx.lineTo(x + 28, 256);
    ctx.stroke();
  }
  return finalizeTexture(canvas, 1, 1, maxAnisotropy);
}

export function createWoodTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#8B5A2B';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 6) {
    ctx.strokeStyle = y % 12 === 0 ? '#6E421B' : '#A4713E';
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + 4, 170, y - 4, 256, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, 1, 1, maxAnisotropy);
}

export function createTaroFleshTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#F2ECF5';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#7E22CE' : '#A855F7';
    ctx.globalAlpha = 0.45;
    const x = (i * 47) % 256;
    const y = (i * 83) % 256;
    ctx.fillRect(x, y, 2.5, 4);
  }
  ctx.globalAlpha = 1;
  return finalizeTexture(canvas, 1, 1, maxAnisotropy);
}
