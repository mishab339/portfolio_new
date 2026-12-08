import { credentials, education, experience } from "../data";
import { Reveal } from "../components/Reveal";

export function Experience() {
  return (
    <section className="section" id="experience">
      <div className="container">
        <div className="section-head">
          <span className="section-index">
            04<span>/</span>
          </span>
          <div>
            <span className="eyebrow">Experience</span>
            <Reveal>
              <h2 className="section-title">
                In production, <em>with deadlines</em>.
              </h2>
            </Reveal>
          </div>
        </div>

        <div className="jobs">
          {experience.map((job, i) => (
            <Reveal key={job.period} delay={i * 70}>
              <article className="job">
                <div className="job-when">
                  <span className="mono job-period">{job.period}</span>
                  <span className="mono dim">{job.place}</span>
                  {job.current && <span className="job-now">Current</span>}
                </div>
                <div className="job-main">
                  <h3>
                    {job.role} <span className="at">at</span>{" "}
                    <span className="company">{job.company}</span>
                  </h3>
                  <ul className="bullets">
                    {job.points.map((p) => (
                      <li key={p.slice(0, 28)}>{p}</li>
                    ))}
                  </ul>
                  <ul className="chips">
                    {job.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="credentials">
          <Reveal>
            <div className="cred-block glass">
              <span className="mono dim cred-label">Education</span>
              {education.map((e) => (
                <div className="edu" key={e.degree}>
                  <div className="edu-head">
                    <h3>{e.degree}</h3>
                    <span className="mono edu-period">{e.period}</span>
                  </div>
                  <p>{e.school}</p>
                  <span className="mono dim">{e.place}</span>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="cred-block glass">
              <span className="mono dim cred-label">Certifications & recognition</span>
              <ul className="certs">
                {credentials.map((c) => (
                  <li key={c.title}>
                    <span className={`badge badge-${c.tone}`}>{c.badge}</span>
                    <div>
                      <h4>{c.title}</h4>
                      <p className="cert-issuer">{c.issuer}</p>
                      <p className="cert-note">{c.note}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
