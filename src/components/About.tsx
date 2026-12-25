import { profile } from "../data/portfolio";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function About() {
  return (
    <Section id="about" title="A bit about me">
      <Reveal className="small-only">
        <div className="about">
          <div className="about-text">
            {profile.about.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
          <dl className="facts">
            {profile.about.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>
      <Reveal className="statement wide-only">
        {profile.about.statement.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </Reveal>
    </Section>
  );
}
