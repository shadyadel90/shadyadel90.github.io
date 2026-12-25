import { useRole } from "../context/RoleContext";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function About() {
  const { profile } = useRole();

  return (
    <Section id="about" title="A bit about me">
      <Reveal>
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
            {profile.skills.map((group) => (
              <div key={group.category}>
                <dt>{group.category}</dt>
                <dd>{group.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>
    </Section>
  );
}
