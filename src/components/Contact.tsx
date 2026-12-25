import { profile, site } from "../data/portfolio";
import { CvLinks } from "./CvLinks";
import { Reveal } from "./Reveal";
import { ArrowUpRight } from "./icons";

export function Contact() {
  return (
    <section id="contact" className="band contact">
      <div className="wrap">
        <Reveal className="contact-row">
          <div>
            <h2 className="display">{profile.contact.heading}</h2>
            <p className="lead">{profile.contact.blurb}</p>
          </div>
          <div>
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
            <CvLinks lead="Download my CV" />
            <p className="small">
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <br />
              <a href={site.phoneHref}>{site.phone}</a>
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
