import { useRole } from "../context/RoleContext";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

export function Experience() {
  const { profile } = useRole();

  return (
    <Section id="experience" title="Where I've worked">
      <div className="jobs">
        {profile.experience.map((entry) => (
          <Reveal key={`${entry.organization}-${entry.role}`}>
            <article className="job">
              <p className="job-when">
                {entry.period.replace(" — ", " to ")}
                <br />
                {entry.location}
              </p>
              <div>
                <h3 className="job-title">
                  {entry.role}
                  <span className="quiet">
                    {", "}
                    {entry.organizationUrl === "" ? (
                      entry.organization
                    ) : (
                      <a href={entry.organizationUrl} target="_blank" rel="noreferrer">
                        {entry.organization}
                      </a>
                    )}
                  </span>
                </h3>
                <ul className="points">
                  {entry.highlights.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
