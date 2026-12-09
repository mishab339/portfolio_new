import { asset, marquee, profile } from "../data";
import { Reveal } from "../components/Reveal";

export function Hero() {
  return (
    <section className="hero" id="top">
      <div
        className="hero-banner"
        aria-hidden="true"
        style={{ backgroundImage: `url(${asset("images/thunder-banner.jpg")})` }}
      />

      <div className="container hero-grid">
        <div className="hero-copy">
          <Reveal>
            <span className="pill">
              <span className="dot is-live" />
              {profile.availability}
            </span>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="hero-title">
              {profile.headlineLead}{" "}
              <em>{profile.headlineAccent}</em> {profile.headlineTail}
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="hero-intro">{profile.intro}</p>
          </Reveal>

          <Reveal delay={240}>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#work">
                See the work
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a className="btn btn-ghost" href={`mailto:${profile.email}`}>
                Get in touch
              </a>
            </div>
          </Reveal>

          <Reveal delay={320}>
            <div className="hero-socials">
              {profile.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel={s.href.startsWith("http") ? "noreferrer" : undefined}
                >
                  {s.label}
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={220} className="hero-visual">
          <div className="terminal glass">
            <div className="terminal-bar">
              <span className="terminal-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="terminal-file">~/profile.json</span>
              <span className="terminal-status">200 OK</span>
            </div>

            <div className="terminal-body">
              <div className="t-cmd">
                <span className="t-prompt">$</span> curl{" "}
                <span className="t-url">api.mishab.dev/profile</span>
              </div>

              <div className="t-code">
                <div className="t-row">
                  <span className="t-n">1</span>
                  <span className="t-c">{"{"}</span>
                </div>
                <div className="t-row">
                  <span className="t-n">2</span>
                  <span className="t-c">
                    {"  "}
                    <span className="t-key">"name"</span>:{" "}
                    <span className="t-str">"{profile.name}"</span>,
                  </span>
                </div>
                <div className="t-row">
                  <span className="t-n">3</span>
                  <span className="t-c">
                    {"  "}
                    <span className="t-key">"role"</span>:{" "}
                    <span className="t-str">"Backend Developer"</span>,
                  </span>
                </div>
                <div className="t-row">
                  <span className="t-n">4</span>
                  <span className="t-c">
                    {"  "}
                    <span className="t-key">"stack"</span>:{" "}
                    <span className="t-str">["Node.js", "NestJS", "PostgreSQL"]</span>,
                  </span>
                </div>
                <div className="t-row">
                  <span className="t-n">5</span>
                  <span className="t-c">
                    {"  "}
                    <span className="t-key">"latency_cut"</span>:{" "}
                    <span className="t-num">"45%"</span>,
                  </span>
                </div>
                <div className="t-row">
                  <span className="t-n">6</span>
                  <span className="t-c">
                    {"  "}
                    <span className="t-key">"status"</span>:{" "}
                    <span className="t-live">"open_to_work"</span>
                  </span>
                </div>
                <div className="t-row">
                  <span className="t-n">7</span>
                  <span className="t-c">{"}"}</span>
                </div>
              </div>

              <div className="t-cmd t-cmd-last">
                <span className="t-prompt">$</span>
                <span className="t-cursor" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="now-card glass">
            <div className="now-head">
              <span className="mono dim">Currently</span>
              <span className="dot is-live" />
            </div>
            <strong>Backend Developer · AL TEZZAI LLP</strong>
            <span className="now-sub">Building a university admission portal</span>
          </div>
        </Reveal>
      </div>

      <div className="container">
        <Reveal delay={120}>
          <div className="stats-band glass">
            {profile.stats.map((s) => (
              <div className="stat" key={s.label}>
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marquee, ...marquee].map((item, i) => (
            <span key={i} className="marquee-item">
              {item}
              <i />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
