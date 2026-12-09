import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { profile, asset } from "../data";
import { Reveal } from "../components/Reveal";

// three.js stays in its own chunk and loads only when the stage is near.
const Lanyard = lazy(() => import("../components/Lanyard"));

function CardStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (near) return;
    const el = stageRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "500px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return (
    <div className="lanyard-stage" ref={stageRef}>
      <span className="lanyard-hint mono">
        <i aria-hidden="true" />
        Drag the card
      </span>

      {near && (
        <Suspense fallback={null}>
          <Lanyard
            className="lanyard-canvas"
            frontImage={asset("images/profile.jpg")}
            backImage={asset("images/card-back.jpg")}
            name={profile.name}
            role={profile.role}
            imageFit="cover"
            cardColor="#ffffff"
            orientation="portrait"
            finish="glossy"
            cornerRadius={0.3}
            size={0.6}
            anchor="center"
            strapLength={0.5}
            strapColor="#d6e6dc"
            strapWidth={0.65}
            metal="silver"
            gravity={1}
            damping={0.5}
            elasticity={0.5}
            breeze={0.5}
            interactive
            intro
          />
        </Suspense>
      )}
    </div>
  );
}

export function About() {
  return (
    <section className="section" id="about">
      <div className="container">
        <div className="section-head">
          <span className="section-index">
            01<span>/</span>
          </span>
          <div>
            <span className="eyebrow">About</span>
            <Reveal>
              <h2 className="section-title">
                Backend-first thinking, <em>end-to-end</em> delivery.
              </h2>
            </Reveal>
          </div>
        </div>

        <div className="about-grid">
          <div className="about-copy">
            <Reveal className="about-body">
              {profile.about.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </Reveal>

            <Reveal delay={120}>
              <div className="spec glass">
                <div className="spec-row">
                  <span className="mono dim">Based</span>
                  <span>{profile.location}</span>
                </div>
                <div className="spec-row">
                  <span className="mono dim">Email</span>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </div>
                <div className="spec-row">
                  <span className="mono dim">Focus</span>
                  <span>Backend · APIs · Data</span>
                </div>
                <div className="spec-row">
                  <span className="mono dim">Education</span>
                  <span>MCA, Kannur University</span>
                </div>
                <div className="spec-foot">
                  <span className="dot is-live" />
                  <span>Available for backend & full-stack roles</span>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={160} className="about-lanyard">
            <CardStage />

            <div className="lanyard-id">
              <strong>{profile.name}</strong>
              <span className="mono dim">ID / 2026 · {profile.role}</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
