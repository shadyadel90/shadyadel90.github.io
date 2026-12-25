import { site } from "../data/portfolio";
import { useRole } from "../context/RoleContext";
import { asset } from "../lib/asset";
import { HeroPhones } from "./HeroPhones";
import { RoleSwitcher } from "./RoleSwitcher";
import { VoiceIntro } from "./VoiceIntro";
import { ArrowDown } from "./icons";

export function Hero() {
  const { profile } = useRole();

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
          <a href={profile.sideProjectsFirst ? "#projects" : "#work"} className="button">
            See my work
          </a>
          <a href={asset(profile.cvFile)} download={profile.cvFile} className="link">
            Download CV
            <ArrowDown className="icon-s" />
          </a>
        </div>
        <VoiceIntro />
        <RoleSwitcher className="hero-tabs" />
      </div>
      <HeroPhones />
    </section>
  );
}
