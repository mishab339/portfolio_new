import { profile } from "./data";
import { Nav } from "./components/Nav";
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Skills } from "./sections/Skills";
import { Work } from "./sections/Work";
import { Experience } from "./sections/Experience";
import { Contact } from "./sections/Contact";

export default function App() {
  return (
    <>
      <div className="aurora" aria-hidden="true">
        <span className="orb orb-a" />
        <span className="orb orb-b" />
        <span className="orb orb-c" />
      </div>
      <div className="grid-lines" aria-hidden="true" />

      <Nav />

      <aside className="rail" aria-label="Social links">
        <span className="rail-line" aria-hidden="true" />
        <div className="rail-links">
          {profile.socials.map((s) => (
            <a key={s.label} href={s.href} aria-label={s.label}>
              {s.label}
            </a>
          ))}
        </div>
        <span className="rail-line" aria-hidden="true" />
      </aside>

      <main>
        <Hero />
        <About />
        <Skills />
        <Work />
        <Experience />
        <Contact />
      </main>
    </>
  );
}
