import { profile } from "../data";
import { Reveal } from "../components/Reveal";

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
      </div>
    </section>
  );
}
