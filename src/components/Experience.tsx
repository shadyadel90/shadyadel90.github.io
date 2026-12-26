import { profile } from "../data/portfolio";
import { useView } from "../lib/view";
import { Reveal } from "./Reveal";
import { Section } from "./Section";

/** A list, newest first, on a phone. One line of time, in order, on a computer. */
export function Experience() {
  const { view } = useView();
  return (
    <Section id="experience" title="Where I've worked" wideTitle={view.pathTitle}>
      <div className="jobs small-only">
        {profile.experience.map((entry) => (
          <Reveal key={`${entry.organization}-${entry.role}`}>
            <article className="job">
              <header>
                <h3 className="job-role">{entry.role}</h3>
                <p className="job-org">
                  {entry.organizationUrl === "" ? (
                    entry.organization
                  ) : (
                    <a href={entry.organizationUrl} target="_blank" rel="noreferrer">
                      {entry.organization}
                    </a>
                  )}
                </p>
                <dl className="job-facts">
                  <div>
                    <dt>When</dt>
                    <dd>{entry.period.replace(" — ", " to ")}</dd>
                  </div>
                  <div>
                    <dt>Where</dt>
                    <dd>{entry.location}</dd>
                  </div>
                </dl>
              </header>
              <ul className="job-points">
                {entry.highlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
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
