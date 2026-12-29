import {
  profile,
  projects,
  projectsIntro,
  withAi,
  type ProductionApp,
  type Project,
} from "../data/portfolio";
import { useSkills, useView } from "../lib/view";
import { AiFlow } from "./AiFlow";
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
      className="button-soft"
    >
      {label}
      <ArrowUpRight className="icon-s" />
    </a>
  );
}

/** One company app: what it does for you, then what in it is mine. */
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
      />
      <div className="feature-text">
        <p className="eyebrow">
          {app.name}
          <span className="quiet"> · {app.kind}</span>
        </p>
        <h3 className="headline">{app.headline}</h3>
        <ul className="pieces">
          <li className="quiet">I built</li>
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

export function CompanyApps() {
  if (profile.productionApps.length === 0) return null;

  return (
    <Section id="work" title="iPhone apps" className="wrap">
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
      />
      <div>
        <p className="eyebrow">
          {project.name}
          <span className="quiet"> · {project.badge}</span>
        </p>
        <h3 className="project-line">{project.line}</h3>
        {project.hard !== "" && <p className="body">{project.hard}</p>}
        {project.small !== "" && <p className="small">{project.small}</p>}
        {project.clipNote !== "" && <p className="small">{project.clipNote}</p>}
        <p className="meta">
          <Out href={project.demoUrl} label="Try it" name={project.name} />
          <Out href={project.githubUrl} label="See the code" name={project.name} />
        </p>
      </div>
    </article>
  );
}

export function OwnProjects() {
  const { view } = useView();
  if (projects.length === 0) return null;

  return (
    <Section
      id="projects"
      title={view.projectsTitle}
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
export function WithAi() {
  const skills = useSkills();
  return (
    <Section id="ai" title={withAi.title} wideTitle={withAi.title} className="with-ai wrap">
      <Reveal className="small-only">
        <ol className="three">
          {withAi.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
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
          {skills.map((group) => (
            <div key={group.category}>
              <dt>{group.category}</dt>
              <dd>{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
      <Reveal className="flow">
        <AiFlow />
      </Reveal>
    </Section>
  );
}
