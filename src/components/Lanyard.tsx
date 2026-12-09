import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * A hanging ID card built on plain three.js.
 * The card hangs from a thin cord and drops in when it scrolls into view.
 */

export type LanyardProps = {
  frontImage?: string;
  backImage?: string;
  /** Name and role printed on the card face. */
  name?: string;
  role?: string;
  /** Optional texture for the cord. Without it the cord is a plain thread. */
  strapImage?: string;
  imageFit?: "cover" | "contain";
  cardColor?: string;
  orientation?: "portrait" | "landscape";
  finish?: "glossy" | "matte";
  cornerRadius?: number;
  size?: number;
  anchor?: "center" | "top";
  strapLength?: number;
  strapColor?: string;
  strapWidth?: number;
  metal?: "silver" | "gold" | "graphite";
  gravity?: number;
  damping?: number;
  elasticity?: number;
  breeze?: number;
  interactive?: boolean;
  intro?: boolean;
  className?: string;
};

const BASE = import.meta.env.BASE_URL;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Rounded rectangle as a flat plane, with UVs stretched across the face. */
function roundedPlane(w: number, h: number, r: number) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  }
  uv.needsUpdate = true;
  return geo;
}

/** A small punched slot near the top edge, so the cord has something to pass through. */
function drawHole(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const w = W * 0.085;
  const h = H * 0.017;
  const x = (W - w) / 2;
  const y = H * 0.042;
  const r = h / 2;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.closePath();
  ctx.fillStyle = "#050907";
  ctx.fill();
  ctx.lineWidth = Math.max(2, W * 0.004);
  ctx.strokeStyle = "rgba(190, 255, 219, 0.4)";
  ctx.stroke();
}

/** Draw the photo into a canvas at the card's aspect ratio, so it maps 1:1 on the face. */
function paintFace(
  img: HTMLImageElement,
  aspect: number,
  fit: "cover" | "contain",
  bg: string,
  hole: boolean
) {
  const W = 1024;
  const H = Math.round(W / aspect);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  if (fit === "contain") {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    const s = Math.min(W / img.width, H / img.height);
    const w = img.width * s;
    const h = img.height * s;
    ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
    if (hole) drawHole(ctx, W, H);
    return canvas;
  }

  const imgAspect = img.width / img.height;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgAspect > aspect) {
    sw = img.height * aspect;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / aspect;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
  if (hole) drawHole(ctx, W, H);
  return canvas;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Draw a full ID card face around a portrait photo: photo window, name, role,
 * ID lines, barcode and a small work badge. Drawn on a canvas, so the text stays sharp.
 */
function paintIdFace(
  img: HTMLImageElement,
  aspect: number,
  name: string,
  role: string
) {
  const W = 1024;
  const H = Math.round(W / aspect);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const sans = "Inter, 'Segoe UI', Arial, sans-serif";
  const mono = "'JetBrains Mono', Consolas, monospace";
  const pad = W * 0.085;

  // base
  const base = ctx.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, "#0c1512");
  base.addColorStop(0.55, "#050907");
  base.addColorStop(1, "#080d0a");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);

  // soft green glow at the top, red at the bottom right
  const green = ctx.createRadialGradient(W * 0.5, H * 0.06, 0, W * 0.5, H * 0.06, W * 0.95);
  green.addColorStop(0, "rgba(60,224,141,0.22)");
  green.addColorStop(1, "rgba(60,224,141,0)");
  ctx.fillStyle = green;
  ctx.fillRect(0, 0, W, H);

  const red = ctx.createRadialGradient(W, H, 0, W, H, W * 0.8);
  red.addColorStop(0, "rgba(255,77,77,0.16)");
  red.addColorStop(1, "rgba(255,77,77,0)");
  ctx.fillStyle = red;
  ctx.fillRect(0, 0, W, H);

  // header
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.font = `600 ${Math.round(W * 0.026)}px ${mono}`;
  ctx.fillStyle = "rgba(143,245,189,0.85)";
  ctx.fillText("MISHAB.DEV", pad, H * 0.075);
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(141,154,145,0.9)";
  ctx.fillText("2026", W - pad, H * 0.075);

  // photo window
  const pw = W * 0.62;
  const ph = pw * 1.02;
  const px = (W - pw) / 2;
  const py = H * 0.115;
  const pr = W * 0.038;

  ctx.save();
  roundRectPath(ctx, px, py, pw, ph, pr);
  ctx.clip();
  ctx.fillStyle = "#0a1210";
  ctx.fillRect(px, py, pw, ph);
  const s = Math.max(pw / img.width, ph / img.height);
  const dw = img.width * s;
  const dh = img.height * s;
  ctx.drawImage(img, px + (pw - dw) / 2, py + (ph - dh) * 0.25, dw, dh);
  const shade = ctx.createLinearGradient(0, py + ph * 0.6, 0, py + ph);
  shade.addColorStop(0, "rgba(4,8,6,0)");
  shade.addColorStop(1, "rgba(4,8,6,0.55)");
  ctx.fillStyle = shade;
  ctx.fillRect(px, py, pw, ph);
  ctx.restore();

  roundRectPath(ctx, px, py, pw, ph, pr);
  ctx.lineWidth = Math.max(2, W * 0.004);
  ctx.strokeStyle = "rgba(60,224,141,0.42)";
  ctx.stroke();

  // name + role
  ctx.textAlign = "center";
  ctx.fillStyle = "#eef4ef";
  ctx.font = `600 ${Math.round(W * 0.056)}px ${sans}`;
  ctx.fillText(name, W / 2, H * 0.62);

  ctx.font = `500 ${Math.round(W * 0.025)}px ${mono}`;
  ctx.fillStyle = "#3ce08d";
  ctx.fillText(role.toUpperCase(), W / 2, H * 0.658);

  // divider
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, H * 0.692);
  ctx.lineTo(W - pad, H * 0.692);
  ctx.stroke();

  // detail rows
  const rows: [string, string][] = [
    ["ID", "MM-2026-0142"],
    ["BASE", "Kannur, Kerala"],
  ];
  rows.forEach(([label, value], i) => {
    const y = H * (0.735 + i * 0.048);
    ctx.font = `500 ${Math.round(W * 0.021)}px ${mono}`;
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(92,106,98,0.95)";
    ctx.fillText(label, pad, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(201,212,204,0.95)";
    ctx.fillText(value, W - pad, y);
  });

  // barcode
  const bx = pad;
  const by = H * 0.875;
  const bw = W - pad * 2;
  const bh = H * 0.045;
  let cursor = bx;
  let seed = 7;
  while (cursor < bx + bw - 3) {
    seed = (seed * 9301 + 49297) % 233280;
    const w = 2 + Math.round((seed / 233280) * 7);
    ctx.fillStyle = "rgba(238,244,239,0.82)";
    ctx.fillRect(cursor, by, w, bh);
    cursor += w + 3 + Math.round((seed / 233280) * 4);
  }

  // footer badge
  ctx.beginPath();
  ctx.arc(pad + 5, H * 0.955, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#3ce08d";
  ctx.fill();
  ctx.textAlign = "left";
  ctx.font = `500 ${Math.round(W * 0.019)}px ${mono}`;
  ctx.fillStyle = "rgba(143,245,189,0.8)";
  ctx.fillText("OPEN TO WORK", pad + 20, H * 0.961);

  drawHole(ctx, W, H);
  return canvas;
}

export default function Lanyard({
  frontImage = `${BASE}images/profile.jpg`,
  backImage = `${BASE}images/card-back.jpg`,
  name = "Muhammed Mishab P",
  role = "Backend Developer",
  strapImage,
  imageFit = "cover",
  cardColor = "#ffffff",
  orientation = "portrait",
  finish = "glossy",
  cornerRadius = 0.3,
  size = 0.6,
  anchor = "center",
  strapLength = 0.5,
  strapColor = "#d6e6dc",
  strapWidth = 0.65,
  metal = "silver",
  gravity = 1,
  damping = 0.5,
  elasticity = 0.5,
  breeze = 0.5,
  interactive = true,
  intro = true,
  className = "",
}: LanyardProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let dead = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glossy = finish === "glossy";

    // ── renderer / scene ─────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("aria-label", "Hanging ID card");
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = interactive ? "pan-y" : "auto";
    renderer.domElement.style.userSelect = "none";
    renderer.domElement.style.cursor = interactive ? "grab" : "default";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    camera.position.set(0, 0, 8);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));

    const key = new THREE.DirectionalLight(0xc9ffe2, 2.6);
    key.position.set(2.6, 3.4, 4.2);
    const rim = new THREE.DirectionalLight(0xff5a5a, 2);
    rim.position.set(-3.2, -0.8, -2.2);
    const fill = new THREE.DirectionalLight(0xffffff, 0.85);
    fill.position.set(-1.6, -2.4, 4.4);
    scene.add(key, rim, fill);

    // ── card geometry ────────────────────────────────────────
    const cardH = 3.6 * size;
    const cardW = orientation === "portrait" ? cardH * 0.65 : cardH * 1.58;
    const radius = Math.min(cardW, cardH) * 0.5 * clamp(cornerRadius, 0, 1);

    const frontGeo = roundedPlane(cardW, cardH, radius);
    const edgeGeo = roundedPlane(cardW + 0.014, cardH + 0.014, radius + 0.007);

    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0x0a1310,
      roughness: 0.4,
      metalness: 0.9,
    });
    const faceMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cardColor),
      roughness: glossy ? 0.22 : 0.74,
      metalness: glossy ? 0.32 : 0.1,
    });
    const backMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cardColor).multiplyScalar(0.82),
      roughness: glossy ? 0.26 : 0.76,
      metalness: glossy ? 0.3 : 0.1,
    });

    const edge = new THREE.Mesh(edgeGeo, edgeMat);
    edge.position.z = -0.014;
    const face = new THREE.Mesh(frontGeo, faceMat);
    const back = new THREE.Mesh(frontGeo, backMat);
    back.rotation.y = Math.PI;
    back.position.z = -0.008;

    const card = new THREE.Group();
    card.add(edge, back, face);
    card.rotation.x = 0.06;

    const textures: THREE.Texture[] = [];
    const materials: THREE.Material[] = [edgeMat, faceMat, backMat];

    const loadFace = (
      url: string,
      aspect: number,
      material: THREE.MeshStandardMaterial,
      mode: "id" | "art"
    ) => {
      const tex = new THREE.Texture();
      tex.colorSpace = THREE.SRGBColorSpace;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (dead) return;
        tex.image =
          mode === "id"
            ? paintIdFace(img, aspect, name, role)
            : paintFace(img, aspect, imageFit, cardColor, false);
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        tex.needsUpdate = true;
        material.map = tex;
        material.needsUpdate = true;
      };
      img.src = url;
      textures.push(tex);
    };

    const aspect = cardW / cardH;
    loadFace(frontImage, aspect, faceMat, "id");
    loadFace(backImage, aspect, backMat, "art");

    // glossy sweep across the face
    if (glossy) {
      const sheenCanvas = document.createElement("canvas");
      sheenCanvas.width = 128;
      sheenCanvas.height = 256;
      const sctx = sheenCanvas.getContext("2d");
      if (sctx) {
        const g = sctx.createLinearGradient(0, 0, 128, 256);
        g.addColorStop(0, "rgba(255,255,255,0.34)");
        g.addColorStop(0.34, "rgba(255,255,255,0.02)");
        g.addColorStop(0.52, "rgba(255,255,255,0.2)");
        g.addColorStop(0.66, "rgba(255,255,255,0)");
        g.addColorStop(1, "rgba(255,255,255,0.05)");
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 128, 256);
      }
      const sheenTex = new THREE.CanvasTexture(sheenCanvas);
      sheenTex.colorSpace = THREE.SRGBColorSpace;
      textures.push(sheenTex);
      const sheenMat = new THREE.MeshBasicMaterial({
        map: sheenTex,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      materials.push(sheenMat);
      const sheen = new THREE.Mesh(roundedPlane(cardW * 0.99, cardH * 0.99, radius), sheenMat);
      sheen.position.z = 0.009;
      card.add(sheen);
    }

    // ── cord, from the top of the stage to the hole in the card ─
    const threadLen = 0.4 + strapLength * 0.9;
    const holeDrop = cardH * 0.05;
    const cordLen = threadLen + holeDrop;
    const pivotY = threadLen + cardH / 2;
    const threadR = Math.max(0.009, cardW * 0.008 * (0.6 + strapWidth));

    const pivot = new THREE.Group();
    pivot.position.y = pivotY;

    const thread = new THREE.Group();
    pivot.add(thread);

    const threadMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(strapImage ? "#ffffff" : strapColor),
      emissive: new THREE.Color("#2fd98a"),
      emissiveIntensity: strapImage ? 0 : 0.32,
      roughness: 0.4,
      metalness: metal === "gold" ? 0.55 : 0.35,
      side: THREE.DoubleSide,
    });
    materials.push(threadMat);

    if (strapImage) {
      const strapTex = new THREE.TextureLoader().load(strapImage, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(1, 5);
        t.needsUpdate = true;
      });
      textures.push(strapTex);
      threadMat.map = strapTex;
      const ribbonW = Math.max(0.022, threadR * 5);
      const ribbonGeo = new THREE.PlaneGeometry(ribbonW, cordLen);
      const ribbonMatA = new THREE.MeshStandardMaterial({
        map: strapTex,
        transparent: true,
        alphaTest: 0.02,
        side: THREE.DoubleSide,
        roughness: 0.6,
        metalness: 0.15,
      });
      materials.push(ribbonMatA);
      for (const yaw of [0, Math.PI / 2]) {
        const ribbon = new THREE.Mesh(ribbonGeo, ribbonMatA);
        ribbon.position.y = -cordLen / 2;
        ribbon.rotation.y = yaw;
        thread.add(ribbon);
      }
    } else {
      // one thin cord: no badge hood, no metal ring
      const cordGeo = new THREE.CylinderGeometry(threadR, threadR, cordLen, 10, 1);
      const cord = new THREE.Mesh(cordGeo, threadMat);
      cord.position.y = -cordLen / 2;
      thread.add(cord);

      const knot = new THREE.Mesh(new THREE.SphereGeometry(threadR * 1.7, 12, 10), threadMat);
      knot.position.set(0, -cordLen + threadR * 0.3, 0.004);
      thread.add(knot);
    }

    card.position.y = -(threadLen + cardH / 2);
    pivot.add(card);

    // ── stage, soft glow ─────────────────────────────────────
    const stage = new THREE.Group();
    stage.add(pivot);
    stage.position.y = anchor === "top" ? 0.5 : 0;
    scene.add(stage);

    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const gctx = glowCanvas.getContext("2d");
    if (gctx) {
      const g = gctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, "rgba(60,224,141,0.5)");
      g.addColorStop(0.45, "rgba(60,224,141,0.16)");
      g.addColorStop(1, "rgba(60,224,141,0)");
      gctx.fillStyle = g;
      gctx.fillRect(0, 0, 256, 256);
    }
    const glowTex = new THREE.CanvasTexture(glowCanvas);
    glowTex.colorSpace = THREE.SRGBColorSpace;
    textures.push(glowTex);
    const glowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(glowMat);
    const glowGeo = new THREE.PlaneGeometry(cardW * 3.6, cardW * 3.6);
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.set(0, 0.05, -1);
    stage.add(glow);

    // ── sizing ───────────────────────────────────────────────
    let fit = 1;
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;

      const viewH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const viewW = viewH * camera.aspect;
      const byWidth = (viewW * 0.95) / (cardW * 1.28);
      const byHeight = (viewH * 0.9) / (threadLen + cardH + 0.3);
      fit = Math.min(1.2, byWidth, byHeight);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // ── swing state ──────────────────────────────────────────
    const L = threadLen + cardH / 2;
    const stiffness = (9.8 * gravity * (0.55 + elasticity * 0.95)) / L;
    const drag = damping * 2 * Math.sqrt(Math.max(stiffness, 0.02));
    const breezeAmt = breeze * 0.55;

    let theta = reduced ? 0 : 0.5;
    let thetaVel = 0;
    let phi = reduced ? 0 : -0.14;
    let phiVel = 0;
    // the drop starts only when the stage scrolls into view
    let started = reduced || !intro;
    let introT = started ? 1 : 0;
    let time = 0;
    let visible = true;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) started = true;
      },
      { threshold: [0.01, 0.35] }
    );
    io.observe(host);

    // ── drag ─────────────────────────────────────────────────
    const el = renderer.domElement;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;

    const onDown = (e: PointerEvent) => {
      if (!interactive || e.button === 2) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      thetaVel = 0;
      phiVel = 0;
      el.style.cursor = "grabbing";
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const step = Math.max(1 / 120, (now - lastT) / 1000);
      const box = el.getBoundingClientRect();
      const hh = Math.max(1, box.height);
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;

      theta = clamp(theta + (dx / hh) * 1.9, -1.3, 1.3);
      phi = clamp(phi + (dy / hh) * 1.1, -1.1, 1.1);
      if (Math.abs(dx) > 0.4) thetaVel = clamp((dx / hh) * 1.9 / step, -7, 7);
      if (Math.abs(dy) > 0.4) phiVel = clamp((dy / hh) * 1.1 / step, -6, 6);

      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
    };

    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      el.style.cursor = interactive ? "grab" : "default";
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };

    if (interactive) {
      el.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    }

    // ── loop ─────────────────────────────────────────────────
    let prev = performance.now();
    let raf = 0;

    const frame = () => {
      raf = requestAnimationFrame(frame);
      const now = performance.now();
      const dt = Math.min((now - prev) / 1000, 1 / 30);
      prev = now;
      if (!visible || dead) return;

      if (!reduced) {
        time += dt;
        if (started) introT = Math.min(1, introT + dt / 1.25);

        if (started && !dragging) {
          const push =
            breezeAmt * (Math.sin(time * 1.1) * 0.7 + Math.sin(time * 0.47 + 1.3) * 0.3);
          thetaVel += (-stiffness * Math.sin(theta) - drag * thetaVel + push) * dt;
          phiVel +=
            (-stiffness * Math.sin(phi * 0.92) - drag * phiVel + push * 0.35) * dt;
          theta = clamp(theta + thetaVel * dt, -1.35, 1.35);
          phi = clamp(phi + phiVel * dt, -1.15, 1.15);
        }
      } else {
        theta = 0;
        phi = 0;
      }

      // falls in from above, then settles into the swing
      const ease = introT >= 1 ? 1 : 1 - Math.pow(1 - introT, 3);

      stage.visible = started;
      stage.scale.setScalar(fit);
      stage.rotation.y = (1 - ease) * -0.45;
      stage.rotation.z = (1 - ease) * 0.06;
      pivot.position.y = pivotY + (1 - ease) * 1.4;
      pivot.rotation.z = theta;
      pivot.rotation.x = phi;

      const breathe = reduced ? 0.5 : 0.42 + 0.12 * Math.sin(time * 2.1);
      glowMat.opacity = breathe * ease;

      renderer.render(scene, camera);
    };
    frame();

    // ── teardown ─────────────────────────────────────────────
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (el.parentNode === host) host.removeChild(el);
    };
  }, [
    frontImage,
    backImage,
    name,
    role,
    strapImage,
    imageFit,
    cardColor,
    orientation,
    finish,
    cornerRadius,
    size,
    anchor,
    strapLength,
    strapColor,
    strapWidth,
    metal,
    gravity,
    damping,
    elasticity,
    breeze,
    interactive,
    intro,
  ]);

  return <div ref={hostRef} className={`lanyard ${className}`.trim()} />;
}
