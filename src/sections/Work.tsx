import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { projects } from "../data";
import { Reveal } from "../components/Reveal";

const N = projects.length;
const STEP = 360 / N;
/* how flat the ring lies: 1 = flat circle, 0.34 ≈ circle viewed at 70° */
const TILT = 0.34;
/* share of the pinned scroll spent on the full turn; the rest unfolds the row */
const SPIN_END = 0.7;
/* flat layout: card size and gaps come from the measured stage, so cards never overlap */
const GAP = 14;
const MAX_CARD = 208;
const MIN_CARD = 118;
const FALLBACK_CARD = 80;
const ART_RATIO = 0.62;
const BODY_EST = 64;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const isReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Work() {
  const pinRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const radiusRef = useRef(220);
  const widthRef = useRef(900);
  const heightRef = useRef(460);
  const colsRef = useRef(N);
  const gapXRef = useRef(190);
  const gapYRef = useRef(0);
  const cardWRef = useRef(0);

  /* targets come from the scroll position, the shown values chase them */
  const spinTarget = useRef(0);
  const morphTarget = useRef(0);
  const dragTarget = useRef(0);

  const spinShown = useRef(0);
  const morphShown = useRef(0);
  const dragShown = useRef(0);
  const morphRef = useRef(0);

  const dragging = useRef(false);
  const moved = useRef(0);
  const lastX = useRef(0);
  const suppressClick = useRef(false);

  const [active, setActive] = useState(0);
  const [still] = useState(isReduced);

  const paint = useCallback((rot: number, morph: number) => {
    const R = radiusRef.current;
    // the settled layout: the card size and the gaps are measured to fit the stage
    const cols = colsRef.current;
    const rows = Math.ceil(N / cols);
    const gapX = gapXRef.current;
    const gapY = gapYRef.current;
    let nextActive = 0;
    let best = 999;

    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const total = rot + 180 + i * STEP;
      // signed angular distance from the front of the ring
      const a = (((total - 180) % 360) + 540) % 360 - 180;
      const rad = (a * Math.PI) / 180;
      const depth = Math.cos(rad); // 1 at the front, -1 at the back
      const d = Math.abs(a);

      // ring placement: orbit on a tilted ellipse in perspective
      const xRing = Math.sin(rad) * R;
      const yRing = -depth * R * TILT;
      const zRing = depth * R * 0.52;
      const rotYRing = -Math.sin(rad) * 32;
      const scaleRing = 0.8 + (depth + 1) * 0.1;
      const opacityRing = 0.26 + (depth + 1) * 0.37;

      // row placement: the same order, unfolded into rows and columns
      const slot = a / STEP;
      const k = Math.round((((slot + N / 2) % N) + N) % N);
      const col = k % cols;
      const row = Math.floor(k / cols);
      const xRow = (col - (cols - 1) / 2) * gapX;
      const yRow = (row - (rows - 1) / 2) * gapY;
      const zRow = 0;
      const rotYRow = 0;
      const scaleRow = 1;
      const opacityRow = 1;

      const x = mix(xRing, xRow, morph);
      const y = mix(yRing, yRow, morph);
      const z = mix(zRing, zRow, morph);
      const rotY = mix(rotYRing, rotYRow, morph);
      const scale = mix(scaleRing, scaleRow, morph);
      const opacity = mix(opacityRing, opacityRow, morph);

      el.style.transform =
        `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) ` +
        `rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      // a whisper of depth-of-field on the cards that sit behind the front one
      el.style.filter = morph > 0.02 ? "none" : `blur(${((1 - depth) * 0.85).toFixed(2)}px)`;
      el.style.zIndex = String(Math.round(mix((depth + 1) * 40, 40, morph)));
      el.classList.toggle("is-focus", morph < 0.5 && d < 26);

      if (d < best) {
        best = d;
        nextActive = i;
      }
    });

    morphRef.current = morph;
    orbitRef.current?.style.setProperty("--rot", `${rot.toFixed(2)}deg`);
    orbitRef.current?.classList.toggle("is-row", morph > 0.5);
    setActive((prev) => (prev === nextActive ? prev : nextActive));
  }, []);

  /* one animation loop: measure, read the pinned scroll, ease, paint */
  useEffect(() => {
    const pin = pinRef.current;
    const stage = stageRef.current;
    if (!pin || !stage) return;

    const measure = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      widthRef.current = w;
      heightRef.current = h;

      const room = Math.max(w - 8, 120);
      let chosen: { cols: number; cw: number } | null = null;
      let fallback: { cols: number; cw: number } | null = null;

      // try the widest grid first: even rows, cards as large as the stage allows
      for (let cols = N; cols >= 1; cols--) {
        if (N % cols !== 0) continue;
        const rows = N / cols;
        const cwW = (room - GAP * (cols - 1)) / cols;
        const cwH = ((h - GAP * (rows - 1)) / rows - BODY_EST) / ART_RATIO;
        const cw = Math.min(MAX_CARD, cwW, cwH);
        if (cw < FALLBACK_CARD) continue;
        if (!fallback || cw > fallback.cw) fallback = { cols, cw };
        if (!chosen && cw >= MIN_CARD) chosen = { cols, cw };
      }

      const pick = chosen ?? fallback ?? { cols: 1, cw: room };
      const nextW = Math.round(pick.cw);
      if (nextW !== cardWRef.current) {
        cardWRef.current = nextW;
        stage.style.setProperty("--card-w", `${nextW}px`);
      }

      // offsetHeight ignores the ring transform; the tallest card sets the row pitch
      let cardH = 0;
      for (const el of cardRefs.current) {
        if (el) cardH = Math.max(cardH, el.offsetHeight);
      }
      if (!cardH) cardH = pick.cw * ART_RATIO + BODY_EST;
      colsRef.current = pick.cols;
      gapXRef.current = pick.cw + GAP;
      gapYRef.current = N / pick.cols > 1 ? cardH + GAP : 0;

      const R = w < 560 ? Math.max(w * 0.34, 96) : Math.min(w * 0.36, 330);
      radiusRef.current = R;
      orbitRef.current?.style.setProperty("--ring", `${Math.round(R * 2)}px`);
    };

    const readScroll = () => {
      const vh = window.innerHeight;
      const rect = pin.getBoundingClientRect();
      const travel = Math.max(rect.height - vh, 1);
      const p = clamp01(-rect.top / travel);
      spinTarget.current = 360 * easeInOut(clamp01(p / SPIN_END));
      morphTarget.current = easeInOut(clamp01((p - SPIN_END) / (1 - SPIN_END)));
    };

    measure();
    readScroll();

    /* fonts and text wrapping change the card height after the first measure */
    let alive = true;
    const refresh = () => {
      if (!alive) return;
      measure();
      if (still) paint(0, 1);
    };
    const watch = new ResizeObserver(refresh);
    watch.observe(stage);
    cardRefs.current.forEach((el) => {
      if (el) watch.observe(el);
    });
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(refresh).catch(() => {});
    }

    if (still) {
      paint(0, 1);
      return () => {
        alive = false;
        watch.disconnect();
      };
    }

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - last, 48);
      last = now;
      const rect = pin.getBoundingClientRect();
      const vh = window.innerHeight;
      const visible = rect.bottom > -vh * 0.5 && rect.top < vh * 1.5;

      if (visible) {
        const k = Math.min(1, dt / 85);
        spinShown.current += (spinTarget.current - spinShown.current) * k;
        morphShown.current += (morphTarget.current - morphShown.current) * k;
        dragShown.current += (dragTarget.current - dragShown.current) * Math.min(1, dt / 70);

        if (Math.abs(spinTarget.current - spinShown.current) < 0.01) spinShown.current = spinTarget.current;
        if (Math.abs(morphTarget.current - morphShown.current) < 0.001) morphShown.current = morphTarget.current;
        if (Math.abs(dragTarget.current - dragShown.current) < 0.01) dragShown.current = dragTarget.current;

        paint(spinShown.current + dragShown.current, morphShown.current);
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    const onScroll = () => readScroll();
    const onResize = () => {
      measure();
      readScroll();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      watch.disconnect();
    };
  }, [paint, still]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (morphRef.current > 0.5) return;
    dragging.current = true;
    moved.current = 0;
    lastX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    moved.current += Math.abs(dx);
    dragTarget.current -= dx * 0.5;
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* pointer already released */
    }
    if (moved.current > 8) {
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 400);
    }
  };

  const stepBy = (dir: 1 | -1) => {
    if (morphRef.current > 0.5) return;
    dragTarget.current -= dir * STEP;
  };

  const current = projects[active];

  return (
    <section className="section" id="work">
      <div className="container">
        <div className="section-head">
          <span className="section-index">
            03<span>/</span>
          </span>
          <div>
            <span className="eyebrow">Selected work</span>
            <Reveal>
              <h2 className="section-title">
                Keep scrolling — the ring makes <em>one full turn</em>, then lands flat.
              </h2>
            </Reveal>
          </div>
        </div>
      </div>

      <div className={`work-pin${still ? " is-static" : ""}`} ref={pinRef}>
        <div className="work-pin-inner">
          <div className="container">
            <div className="orbit" ref={orbitRef}>
              <div className="orbit-frame" aria-hidden="true">
                <span className="orbit-ring" />
                <span className="orbit-ring orbit-ring-2" />
                <span className="orbit-core glass">
                  <span className="mono dim">Selected</span>
                  <span className="orbit-count">
                    {String(active + 1).padStart(2, "0")}
                    <em>/{String(N).padStart(2, "0")}</em>
                  </span>
                </span>
              </div>

              <div
                className="orbit-stage"
                ref={stageRef}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
              >
                {projects.map((p, i) => (
                  <a
                    key={p.title}
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    className="orbit-card"
                    href={p.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${p.title} — ${p.subtitle}`}
                    onClick={(e) => {
                      if (suppressClick.current) {
                        e.preventDefault();
                        return;
                      }
                      if (morphRef.current > 0.5) return;
                      const total =
                        spinShown.current + dragShown.current + 180 + i * STEP;
                      const a = (((total - 180) % 360) + 540) % 360 - 180;
                      e.preventDefault();
                      if (Math.abs(a) > 1) dragTarget.current -= a;
                    }}
                  >
                    <div
                      className="ocard-art"
                      style={{ ["--c1" as string]: p.art[0], ["--c2" as string]: p.art[1] }}
                    >
                      <img
                        className="ocard-img"
                        src={p.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        width={1392}
                        height={752}
                      />
                      <span className="ocard-sheen" aria-hidden="true" />
                      <span className="ocard-mark">{p.glyph}</span>
                      <span className="ocard-metric">{p.metric}</span>
                    </div>
                    <div className="ocard-body">
                      <span className="mono ocard-sub">{p.subtitle}</span>
                      <h3>{p.title}</h3>
                      <span className="mono dim ocard-year">{p.year}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div className="orbit-controls">
              <button className="orbit-btn" onClick={() => stepBy(-1)} aria-label="Previous project">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span className="orbit-hint">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 12a8 8 0 1014-5.3M18 3v4h-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Scroll to turn the ring · drag to spin
              </span>
              <button className="orbit-btn" onClick={() => stepBy(1)} aria-label="Next project">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <Reveal>
          <div className="orbit-detail">
            <div className="detail-anim" key={current.title}>
              <div className="detail-head">
                <span className="mono detail-index">
                  {String(active + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
                </span>
                <h3>{current.title}</h3>
                <span className="mono dim">{current.year}</span>
              </div>
              <p>{current.blurb}</p>
              <ul className="chips">
                {current.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <a className="btn btn-ghost btn-sm detail-cta" href={current.href} target="_blank" rel="noreferrer">
              View repository
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
