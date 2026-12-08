import { profile } from "../data";
import { Reveal } from "../components/Reveal";

export function Contact() {
  return (
    <section className="section section-contact" id="contact">
      <div className="container">
        <Reveal>
          <div className="contact-card glass">
            <div className="contact-glow" aria-hidden="true" />

            <div className="contact-top">
              <span className="section-index">
                05<span>/</span>
              </span>
              <span className="eyebrow">Contact</span>
              <span className="contact-live">
                <span className="dot is-live" /> Open to work
              </span>
            </div>

            <h2 className="contact-title">
              Have a system that needs to <em>hold up</em>?
            </h2>
            <p className="contact-sub">
              Open to backend and full-stack roles, and to freelance work on APIs and data
              models. Email is the fastest way to reach me.
            </p>

            <div className="contact-actions">
              <a className="contact-mail" href={`mailto:${profile.email}`}>
                {profile.email}
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
              <a className="btn btn-primary" href={`mailto:${profile.email}?subject=Hello%20Mishab`}>
                Start a conversation
              </a>
            </div>

            <div className="socials">
              <a href="tel:+918590849346">{profile.phone}</a>
              {profile.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel={s.href.startsWith("http") ? "noreferrer" : undefined}
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        <footer className="footer">
          <span className="mono">© {new Date().getFullYear()} Muhammed Mishab P</span>
          <span className="footer-rule" aria-hidden="true" />
          <span className="mono dim">Backend developer · Kannur, India</span>
          <a href="#top" className="to-top">
            Back to top ↑
          </a>
        </footer>
      </div>
    </section>
  );
}
