import { useEffect, useState } from "react";
import { profile } from "../data";

const links = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("about");
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 24);
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const sections = links
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <div className="progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${progress})` }} />
      </div>

      <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
        <div className="container">
          <div className="nav-inner">
            <a className="brand" href="#top" aria-label={`${profile.name} — home`}>
              <span className="brand-mark">{profile.initials}</span>
              <span className="brand-name">{profile.name}</span>
            </a>

            <nav className="nav-links" aria-label="Sections">
              {links.map((l) => (
                <a key={l.id} href={`#${l.id}`} className={active === l.id ? "is-active" : ""}>
                  {l.label}
                </a>
              ))}
            </nav>

            <div className="nav-actions">
              <a className="btn btn-ghost btn-sm" href={`mailto:${profile.email}`}>
                Let's talk
              </a>
              <button
                className="nav-burger"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                <span />
                <span />
              </button>
            </div>
          </div>

          {open && (
            <div className="nav-mobile glass">
              {links.map((l) => (
                <a key={l.id} href={`#${l.id}`} onClick={() => setOpen(false)}>
                  {l.label}
                </a>
              ))}
              <a href={`mailto:${profile.email}`} onClick={() => setOpen(false)}>
                {profile.email}
              </a>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
