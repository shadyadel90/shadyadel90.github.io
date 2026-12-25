import { site } from "../data/portfolio";
import { useRole } from "../context/RoleContext";
import { Reveal } from "./Reveal";
import { ArrowUpRight } from "./icons";

export function Contact() {
  const { profile } = useRole();

  return (
    <section id="contact" className="band contact">
      <div className="wrap">
        <Reveal>
          <h2 className="display">{profile.contact.heading}</h2>
          <p className="lead">{profile.contact.blurb}</p>
          <div className="actions">
            <a href={`mailto:${site.email}`} className="button">
              Write to me
            </a>
            <a href={site.linkedinUrl} target="_blank" rel="noreferrer" className="link">
              LinkedIn
              <ArrowUpRight className="icon-s" />
            </a>
            <a href={site.githubUrl} target="_blank" rel="noreferrer" className="link">
              GitHub
              <ArrowUpRight className="icon-s" />
            </a>
          </div>
          <p className="small">
            <a href={`mailto:${site.email}`}>{site.email}</a>
            <br />
            <a href={site.phoneHref}>{site.phone}</a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
