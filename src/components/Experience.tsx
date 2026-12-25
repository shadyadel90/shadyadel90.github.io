import { profile } from "../data/portfolio";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/** A list, newest first, on a phone. One line of time, in order, on a computer. */
export function Experience() {
  return (
    <Section id="experience" title="Where I've worked" wideTitle={profile.path.title}>
      <div className="jobs small-only">
        {profile.experience.map((entry) => (
          <Reveal key={`${entry.organization}-${entry.role}`}>
            <article className="job">
              <p className="job-when">
                <span>{entry.period.replace(" — ", " to ")}</span>
                <span>{entry.location}</span>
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
      <Reveal className="wide-only">
        <ol className="path">
          {profile.path.steps.map((step) => (
            <li key={step.year}>
              <p className="path-year">{step.year}</p>
              <h3 className="path-role">{step.role}</h3>
              <p className="path-where">
                {step.organizationUrl === "" ? (
                  step.organization
                ) : (
                  <a href={step.organizationUrl} target="_blank" rel="noreferrer">
                    {step.organization}
                  </a>
                )}
              </p>
              <p className="path-text">{step.text}</p>
              <p className="path-when">{step.period}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  );
}
