import {
  profile,
  projects,
  projectsIntro,
  withAi,
  type ProductionApp,
  type Project,
} from "../data/portfolio";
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
        wideClip={app.wideClip}
        wideImage={app.wideImage}
        name={app.name}
        note={app.clipNote}
      />
      <div className="feature-text">
        <p className="eyebrow">
          {app.name}
          <span className="quiet"> · {app.kind}</span>
        </p>
        <h3 className="headline">{app.headline}</h3>
        <ul className="points small-only">
          {app.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="feature-lead wide-only">{app.lead}</p>
        <ul className="pieces wide-only">
          <li className="quiet">Also mine</li>
          {app.pieces.map((piece) => (
            <li key={piece}>{piece}</li>
          ))}
        </ul>
        <p className="meta feature-meta">
          <span className="quiet">{app.team}</span>
          <Out href={app.appStoreUrl} label="App Store" name={app.name} />
        </p>
      </div>
    </article>
  );
}

function CompanyApps() {
  if (profile.productionApps.length === 0) return null;

  return (
    <Section id="work" title="Apps I work on" className="wrap">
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
      <div>
        <p className="eyebrow">
          {project.name}
          <span className="quiet"> · {project.badge}</span>
        </p>
        <h3 className="project-line">{project.line}</h3>
        {project.hard !== "" && <p className="body">{project.hard}</p>}
        {project.small !== "" && <p className="small">{project.small}</p>}
        {project.clipNote !== "" && <p className="small project-note">{project.clipNote}</p>}
        <p className="meta">
          <Out href={project.demoUrl} label="Demo" name={project.name} />
          <Out href={project.githubUrl} label="GitHub" name={project.name} />
        </p>
      </div>
    </article>
  );
}

function OwnProjects() {
  if (projects.length === 0) return null;

  return (
    <Section
      id="projects"
      title="Things I build outside work"
      intro={projectsIntro}
      className="wrap"
    >
      <div className="projects">
        {projects.map((project) => (
          <Reveal key={project.name} className="projects-item">
            <ProjectItem project={project} />
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/** On a phone three short lines. On a computer one panel, with the tools beside the words. */
function WithAi() {
  return (
    <Section id="ai" title={withAi.title} wideTitle={withAi.title} className="with-ai wrap">
      <Reveal className="small-only">
        <ul className="three">
          {withAi.lines.map((line) => (
            <li key={line} className="body">
              {line}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal className="build wide-only">
        <div>
          <p className="build-title" aria-hidden="true">
            {withAi.titleLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
          <p className="build-lead">{withAi.lead}</p>
        </div>
        <dl className="tools">
          {profile.skills.map((group) => (
            <div key={group.category}>
              <dt>{group.category}</dt>
              <dd>{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Section>
  );
}

/** The company apps first, then my own projects. */
export function Work() {
  return (
    <>
      <CompanyApps />
      <OwnProjects />
      <WithAi />
    </>
  );
}
