import {
  projects,
  projectsIntro,
  withAi,
  type ProductionApp,
  type Project,
} from "../data/portfolio";
import { useRole } from "../context/RoleContext";
import { Clip } from "./Clip";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { ArrowUpRight } from "./icons";

function Out({ href, label, name }: { href: string; label: string; name: string }) {
  if (href === "") return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${name}: ${label}`}
      className="link"
    >
      {label}
      <ArrowUpRight className="icon-s" />
    </a>
  );
}

/** One company app: the problem I beat first, then the proof. */
function AppFeature({ app }: { app: ProductionApp }) {
  return (
    <article className="feature">
      <Clip
        clip={app.clip}
        image={app.image}
        imageAlt={app.imageAlt}
        name={app.name}
        note={app.clipNote}
      />
      <div className="feature-text">
        <p className="eyebrow">
          {app.name}
          <span className="quiet"> · {app.kind}</span>
        </p>
        <h3 className="headline">{app.headline}</h3>
        <ul className="points">
          {app.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="meta">
          <span className="quiet">{app.team}</span>
          <Out href={app.appStoreUrl} label="App Store" name={app.name} />
        </p>
      </div>
    </article>
  );
}

function CompanyApps() {
  const { profile } = useRole();
  if (profile.productionApps.length === 0) return null;

  return (
    <Section id="work" title="Apps I work on">
      <div className="features">
        {profile.productionApps.map((app) => (
          <Reveal key={app.name}>
            <AppFeature app={app} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function ProjectItem({ project }: { project: Project }) {
  return (
    <article className="project">
      <Clip
        clip={project.clip}
        image={project.image}
        imageAlt={project.imageAlt}
        name={project.name}
        note={project.clipNote}
      />
      <p className="eyebrow">
        {project.name}
        <span className="quiet"> · {project.badge}</span>
      </p>
      <h3 className="project-line">{project.line}</h3>
      {project.hard !== "" && <p className="body">{project.hard}</p>}
      {project.small !== "" && <p className="small">{project.small}</p>}
      <p className="meta">
        <Out href={project.demoUrl} label="Demo" name={project.name} />
        <Out href={project.githubUrl} label="GitHub" name={project.name} />
      </p>
    </article>
  );
}

function OwnProjects() {
  if (projects.length === 0) return null;

  return (
    <Section id="projects" title="Things I build outside work" intro={projectsIntro}>
      <div className="projects">
        {projects.map((project) => (
          <Reveal key={project.name}>
            <ProjectItem project={project} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function WithAi() {
  return (
    <Section id="ai" title={withAi.title}>
      <Reveal>
        <ul className="three">
          {withAi.lines.map((line) => (
            <li key={line} className="body">
              {line}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}

export function Work() {
  const { profile } = useRole();

  return profile.sideProjectsFirst ? (
    <>
      <OwnProjects />
      <WithAi />
      <CompanyApps />
    </>
  ) : (
    <>
      <CompanyApps />
      <OwnProjects />
      <WithAi />
    </>
  );
}
