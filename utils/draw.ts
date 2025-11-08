type Options = { grain: number; vignette: number };

function clamp01(x: number) { return Math.max(0, Math.min(1, x)); }

function warmColor(alpha = 1) { return `rgba(190, 150, 110, ${alpha})`; }
function deepShadow(alpha = 1) { return `rgba(14, 10, 8, ${alpha})`; }
function stoneSand(alpha = 1) { return `rgba(155, 132, 102, ${alpha})`; }
function lowSatSkin(alpha = 1) { return `rgba(220, 198, 175, ${alpha})`; }
function veilBeige(alpha = 1) { return `rgba(225, 210, 190, ${alpha})`; }

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number, strength: number) {
  const gx = ctx.createRadialGradient(w/2, h/2, Math.min(w,h)*0.1, w/2, h/2, Math.max(w,h)*0.65);
  gx.addColorStop(0, "rgba(0,0,0,0)");
  gx.addColorStop(1, `rgba(0,0,0,${clamp01(strength)})`);
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = gx;
  ctx.fillRect(0,0,w,h);
  ctx.restore();
}

function drawGrain(ctx: CanvasRenderingContext2D, w: number, h: number, strength: number) {
  const scale = 0.33; // render grain at lower res for perf
  const gw = Math.max(2, Math.floor(w * scale));
  const gh = Math.max(2, Math.floor(h * scale));
  const hasOffscreen = typeof (globalThis as any).OffscreenCanvas !== 'undefined';
  const off: HTMLCanvasElement | OffscreenCanvas = hasOffscreen
    ? new (globalThis as any).OffscreenCanvas(gw, gh)
    : document.createElement('canvas');
  (off as any).width = gw; (off as any).height = gh;
  const gctx = (off as HTMLCanvasElement | OffscreenCanvas).getContext('2d') as CanvasRenderingContext2D;
  const img = gctx.createImageData(gw, gh);
  const data = img.data;
  const s = clamp01(strength);
  for (let i = 0; i < data.length; i += 4) {
    const v = (Math.random() * 255) | 0;
    data[i] = v; data[i+1] = v; data[i+2] = v; data[i+3] = Math.floor(255 * (0.12 + s * 0.55));
  }
  gctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(off as any, 0, 0, gw, gh, 0, 0, w, h);
  ctx.restore();
}

function applyWarmGrade(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, warmColor(0.08));
  g.addColorStop(1, warmColor(0.14));
  ctx.save();
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawGreekColumns(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  ctx.fillStyle = stoneSand(0.35);
  const cols = 7;
  for (let i = 0; i < cols; i++) {
    const cw = w / (cols + 3);
    const gap = cw * 0.5;
    const cx = x + gap + i * (cw + gap);
    const ch = h * (0.72 + 0.1 * Math.sin(i));
    roundedRect(ctx, cx, y + h - ch, cw, ch, cw * 0.12);
    ctx.globalAlpha = 0.65;
    ctx.fill();
    ctx.globalAlpha = 1;
    // capital
    ctx.fillRect(cx - cw*0.05, y + h - ch - cw*0.18, cw * 1.1, cw*0.18);
  }
  // haze
  const haze = ctx.createLinearGradient(0, y, 0, y + h);
  haze.addColorStop(0, deepShadow(0));
  haze.addColorStop(1, deepShadow(0.25));
  ctx.fillStyle = haze;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function drawLuxor(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();
  // sunset sky
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "rgba(165, 120, 80, 0.45)");
  sky.addColorStop(1, "rgba(60, 40, 25, 0.9)");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  // massive sandstone columns
  const cols = 6;
  for (let i = 0; i < cols; i++) {
    const t = i / (cols - 1);
    const cw = w * (0.07 + 0.02 * Math.sin(i));
    const cx = x + t * w * 0.95 + w * 0.02;
    const ch = h * (0.8 + 0.12 * Math.cos(i));
    ctx.fillStyle = stoneSand(0.55);
    roundedRect(ctx, cx - cw/2, y + h - ch, cw, ch, cw * 0.12);
    ctx.fill();
    // shadow
    ctx.fillStyle = deepShadow(0.25);
    ctx.fillRect(cx + cw*0.25, y + h - ch + cw*0.1, cw*0.18, ch - cw*0.2);
  }

  // obelisk
  const obx = x + w * 0.12;
  const obw = w * 0.085;
  const obh = h * 0.88;
  ctx.fillStyle = stoneSand(0.7);
  ctx.fillRect(obx, y + h - obh, obw, obh);
  ctx.beginPath();
  ctx.moveTo(obx, y + h - obh);
  ctx.lineTo(obx + obw/2, y + h - obh - obw*0.9);
  ctx.lineTo(obx + obw, y + h - obh);
  ctx.closePath();
  ctx.fill();

  // desert haze
  const haze = ctx.createLinearGradient(0, y, 0, y + h);
  haze.addColorStop(0, "rgba(255, 200, 150, 0.05)");
  haze.addColorStop(1, "rgba(30, 20, 15, 0.45)");
  ctx.fillStyle = haze;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

function drawVeil(ctx: CanvasRenderingContext2D, path: Path2D, color: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.filter = "blur(0.2px)";
  ctx.fill(path);
  ctx.restore();
}

function drawUpperPortrait(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // background greek columns
  drawGreekColumns(ctx, x, y, w, h);

  // subject torso silhouette (close upper shot)
  ctx.save();
  ctx.fillStyle = lowSatSkin(0.8);
  const torso = new Path2D();
  torso.moveTo(x + w*0.55, y + h*0.85);
  torso.bezierCurveTo(x + w*0.35, y + h*0.82, x + w*0.32, y + h*0.62, x + w*0.38, y + h*0.45);
  torso.bezierCurveTo(x + w*0.42, y + h*0.34, x + w*0.52, y + h*0.30, x + w*0.62, y + h*0.32);
  torso.bezierCurveTo(x + w*0.74, y + h*0.34, x + w*0.79, y + h*0.45, x + w*0.78, y + h*0.6);
  torso.bezierCurveTo(x + w*0.76, y + h*0.77, x + w*0.68, y + h*0.86, x + w*0.55, y + h*0.85);
  ctx.fill(torso);

  // veil flowing to back-left
  const veil = new Path2D();
  veil.moveTo(x + w*0.62, y + h*0.32);
  veil.bezierCurveTo(x + w*0.40, y + h*0.28, x + w*0.28, y + h*0.22, x + w*0.18, y + h*0.18);
  veil.bezierCurveTo(x + w*0.26, y + h*0.36, x + w*0.26, y + h*0.44, x + w*0.36, y + h*0.52);
  veil.bezierCurveTo(x + w*0.46, y + h*0.60, x + w*0.54, y + h*0.54, x + w*0.62, y + h*0.50);
  veil.closePath();
  drawVeil(ctx, veil, veilBeige(0.6), 0.7);

  // subtle backless dress edge
  ctx.fillStyle = warmColor(0.35);
  ctx.beginPath();
  ctx.moveTo(x + w*0.52, y + h*0.86);
  ctx.quadraticCurveTo(x + w*0.60, y + h*0.70, x + w*0.64, y + h*0.50);
  ctx.quadraticCurveTo(x + w*0.58, y + h*0.62, x + w*0.50, y + h*0.86);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMiddleBackView(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  drawLuxor(ctx, x, y, w, h);

  // figure from back
  ctx.save();
  ctx.fillStyle = lowSatSkin(0.85);
  const back = new Path2D();
  back.moveTo(x + w*0.46, y + h*0.92);
  back.bezierCurveTo(x + w*0.40, y + h*0.70, x + w*0.42, y + h*0.48, x + w*0.50, y + h*0.40);
  back.bezierCurveTo(x + w*0.60, y + h*0.30, x + w*0.66, y + h*0.42, x + w*0.64, y + h*0.60);
  back.bezierCurveTo(x + w*0.62, y + h*0.78, x + w*0.54, y + h*0.90, x + w*0.46, y + h*0.92);
  ctx.fill(back);

  // flowing long veil crossing neck and trailing toward camera
  const tail = new Path2D();
  tail.moveTo(x + w*0.56, y + h*0.44);
  tail.bezierCurveTo(x + w*0.50, y + h*0.52, x + w*0.40, y + h*0.58, x + w*0.32, y + h*0.60);
  tail.bezierCurveTo(x + w*0.18, y + h*0.64, x + w*0.10, y + h*0.70, x + w*0.06, y + h*0.82);
  tail.bezierCurveTo(x + w*0.26, y + h*0.72, x + w*0.46, y + h*0.74, x + w*0.62, y + h*0.86);
  tail.bezierCurveTo(x + w*0.72, y + h*0.92, x + w*0.84, y + h*0.95, x + w*0.92, y + h*0.90);
  drawVeil(ctx, tail, veilBeige(0.55), 0.8);

  // airy dress fabric
  const dress = new Path2D();
  dress.moveTo(x + w*0.48, y + h*0.72);
  dress.quadraticCurveTo(x + w*0.30, y + h*0.86, x + w*0.22, y + h*0.98);
  dress.lineTo(x + w*0.72, y + h*0.98);
  dress.quadraticCurveTo(x + w*0.64, y + h*0.86, x + w*0.56, y + h*0.72);
  drawVeil(ctx, dress, veilBeige(0.45), 0.9);
  ctx.restore();
}

function drawLowerFacialClose(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  // soft stone wall background
  ctx.save();
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, stoneSand(0.22));
  bg.addColorStop(1, deepShadow(0.55));
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // side facial silhouette
  ctx.fillStyle = lowSatSkin(0.9);
  const face = new Path2D();
  face.moveTo(x + w*0.60, y + h*0.72);
  face.bezierCurveTo(x + w*0.58, y + h*0.60, x + w*0.58, y + h*0.48, x + w*0.62, y + h*0.42);
  face.bezierCurveTo(x + w*0.66, y + h*0.36, x + w*0.68, y + h*0.34, x + w*0.72, y + h*0.35);
  face.bezierCurveTo(x + w*0.75, y + h*0.36, x + w*0.78, y + h*0.40, x + w*0.76, y + h*0.46);
  face.bezierCurveTo(x + w*0.74, y + h*0.52, x + w*0.70, y + h*0.56, x + w*0.64, y + h*0.62);
  face.bezierCurveTo(x + w*0.62, y + h*0.64, x + w*0.61, y + h*0.68, x + w*0.60, y + h*0.72);
  ctx.fill(face);

  // stray hair strands
  ctx.strokeStyle = deepShadow(0.8);
  ctx.lineWidth = Math.max(1, Math.floor(Math.min(w,h) * 0.002));
  ctx.beginPath();
  ctx.moveTo(x + w*0.68, y + h*0.46);
  ctx.quadraticCurveTo(x + w*0.66, y + h*0.50, x + w*0.62, y + h*0.52);
  ctx.moveTo(x + w*0.70, y + h*0.44);
  ctx.quadraticCurveTo(x + w*0.66, y + h*0.48, x + w*0.61, y + h*0.50);
  ctx.stroke();

  // translucent veil hint
  const veil = new Path2D();
  veil.moveTo(x + w*0.58, y + h*0.40);
  veil.quadraticCurveTo(x + w*0.50, y + h*0.48, x + w*0.48, y + h*0.62);
  veil.quadraticCurveTo(x + w*0.55, y + h*0.58, x + w*0.62, y + h*0.56);
  drawVeil(ctx, veil, veilBeige(0.5), 0.7);
  ctx.restore();
}

export async function drawCollage(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  options: Options
) {
  // base
  ctx.clearRect(0, 0, width, height);

  // unified warm, low-saturation background
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, "#1a1713");
  bg.addColorStop(1, "#0e0c0a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // three panels stacked: top, middle, bottom
  const pad = Math.floor(height * 0.02);
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;

  const topH = Math.floor(innerH * 0.33);
  const midH = Math.floor(innerH * 0.38);
  const botH = innerH - topH - midH - pad * 2;

  // rounded panels
  const radius = Math.floor(Math.min(width, height) * 0.015);

  // TOP
  ctx.save();
  const topY = pad;
  roundedRect(ctx, pad, topY, innerW, topH, radius);
  ctx.clip();
  drawUpperPortrait(ctx, pad, topY, innerW, topH);
  ctx.restore();

  // MIDDLE
  ctx.save();
  const midY = topY + topH + pad;
  roundedRect(ctx, pad, midY, innerW, midH, radius);
  ctx.clip();
  drawMiddleBackView(ctx, pad, midY, innerW, midH);
  ctx.restore();

  // BOTTOM
  ctx.save();
  const botY = midY + midH + pad;
  roundedRect(ctx, pad, botY, innerW, botH, radius);
  ctx.clip();
  drawLowerFacialClose(ctx, pad, botY, innerW, botH);
  ctx.restore();

  // warm grade overlay
  applyWarmGrade(ctx, width, height);

  // film grain and vignette for cohesion
  drawGrain(ctx, width, height, options.grain);
  drawVignette(ctx, width, height, options.vignette);
}
