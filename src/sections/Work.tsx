import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { projects } from "../data";
import { Reveal } from "../components/Reveal";

const STEP = 360 / projects.length;

export function Work() {
  const orbitRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const rotRef = useRef(0);
  const velRef = useRef(0);
  const rafRef = useRef(0);
  const radiusRef = useRef(220);
  const dragging = useRef(false);
  const moved = useRef(0);
  const lastX = useRef(0);
  const lastT = useRef(0);
  const auto = useRef(true);
  const suppressClick = useRef(false);
  const [active, setActive] = useState(0);

  const paint = useCallback(() => {
    const rot = rotRef.current;
    const R = radiusRef.current;
    let nextActive = 0;
    let best = 999;

    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const total = rot + 180 + i * STEP;
      const rad = (total * Math.PI) / 180;
      const x = Math.sin(rad) * R;
      const y = -Math.cos(rad) * R;

      let d = Math.abs((((total - 180) % 360) + 540) % 360 - 180);
      const scale = 1 - (d / 180) * 0.16;

      el.style.transform = `translate(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${y.toFixed(2)}px)) scale(${scale.toFixed(3)})`;
      el.style.opacity = d < 20 ? "1" : d < 140 ? "0.55" : "0.3";
      el.style.zIndex = String(10 - Math.round(d / 45));
      el.classList.toggle("is-focus", d < 20);

      if (d < best) {
        best = d;
        nextActive = i;
      }
    });

    orbitRef.current?.style.setProperty("--rot", `${rot}deg`);
    setActive((prev) => (prev === nextActive ? prev : nextActive));
  }, []);

  const animateTo = useCallback(
    (target: number) => {
      auto.current = false;
      cancelAnimationFrame(rafRef.current);
      const start = rotRef.current;
      const delta = target - start;
      const t0 = performance.now();
      const dur = 620;

      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        rotRef.current = start + delta * eased;
        paint();
        if (p < 1) rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [paint]
  );

  const rotateTo = useCallback(
    (index: number) => {
      const desired = -index * STEP;
      const turns = Math.round((rotRef.current - desired) / 360);
      animateTo(desired + turns * 360);
    },
    [animateTo]
  );

  const stepBy = useCallback(
    (dir: 1 | -1) => {
      const snapped = Math.round(rotRef.current / STEP) * STEP;
      animateTo(snapped - dir * STEP);
    },
    [animateTo]
  );

  /* measure the stage and size the orbit */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      radiusRef.current = w < 560 ? w * 0.3 : Math.min(w * 0.29, 232);
      paint();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [paint]);

  /* idle auto-spin until the visitor takes over */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      if (auto.current && !dragging.current) {
        rotRef.current -= dt * 0.004;
        paint();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paint]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    auto.current = false;
    dragging.current = true;
    moved.current = 0;
    lastX.current = e.clientX;
    lastT.current = performance.now();
    velRef.current = 0;
    cancelAnimationFrame(rafRef.current);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const now = performance.now();
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    moved.current += Math.abs(dx);
    rotRef.current -= dx * 0.5;
    velRef.current = (dx / Math.max(now - lastT.current, 1)) * 16;
    lastT.current = now;
    paint();
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* pointer already released */
    }
    const target = Math.round((rotRef.current - velRef.current * 6) / STEP) * STEP;
    animateTo(target);
    if (moved.current > 8) {
      suppressClick.current = true;
      window.setTimeout(() => (suppressClick.current = false), 400);
    }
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
                Spin the ring — every project <em>shipped end to end</em>.
              </h2>
            </Reveal>
          </div>
        </div>

        <Reveal>
          <div className="orbit" ref={orbitRef}>
            <div className="orbit-frame" aria-hidden="true">
              <span className="orbit-ring" />
              <span className="orbit-ring orbit-ring-2" />
              <span className="orbit-core glass">
                <span className="mono dim">Selected</span>
                <span className="orbit-count">
                  {String(active + 1).padStart(2, "0")}
                  <em>/{String(projects.length).padStart(2, "0")}</em>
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
                    if (i !== active) {
                      e.preventDefault();
                      rotateTo(i);
                    }
                  }}
                >
                  <div
                    className="ocard-art"
                    style={{ ["--c1" as string]: p.art[0], ["--c2" as string]: p.art[1] }}
                  >
                    <span className="ocard-glyph">{p.glyph}</span>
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
              Swipe or drag to spin
            </span>
            <button className="orbit-btn" onClick={() => stepBy(1)} aria-label="Next project">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="orbit-detail">
            <div className="detail-anim" key={current.title}>
              <div className="detail-head">
                <span className="mono detail-index">
                  {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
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
