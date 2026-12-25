import { profile, site } from "../data/portfolio";
import { CvLinks } from "./CvLinks";
import { HeroPhones } from "./HeroPhones";
import { VoiceIntro } from "./VoiceIntro";

export function Hero() {
  return (
    <section id="top" className="hero wrap">
      <div>
        <p className="eyebrow">
          {site.name}
          <span className="quiet">
            {" "}
            · {profile.role}, {site.location}
          </span>
        </p>
        <h1 className="display">{profile.hero.headline}</h1>
        <p className="lead">{profile.hero.sub}</p>
        <div className="actions">
          <a href="#work" className="button">
            See my work
          </a>
        </div>
        <VoiceIntro />
        <CvLinks lead="Download my CV" />
      </div>
      <HeroPhones />
    </section>
  );
}
