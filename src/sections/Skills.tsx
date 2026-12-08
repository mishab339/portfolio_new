import { skillGroups } from "../data";
import { Reveal } from "../components/Reveal";

export function Skills() {
  return (
    <section className="section" id="skills">
      <div className="container">
        <div className="section-head">
          <span className="section-index">
            02<span>/</span>
          </span>
          <div>
            <span className="eyebrow">Technical skills</span>
            <Reveal>
              <h2 className="section-title">
                A stack chosen for <em>reliability</em>, not novelty.
              </h2>
            </Reveal>
          </div>
        </div>

        <div className="spec-list">
          {skillGroups.map((group, i) => (
            <Reveal key={group.title} delay={i * 60}>
              <div className="spec-line">
                <span className="spec-index">{String(i + 1).padStart(2, "0")}</span>
                <div className="spec-title">
                  <h3>{group.title}</h3>
                  <p>{group.caption}</p>
                </div>
                <ul className="chips">
                  {group.skills.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
