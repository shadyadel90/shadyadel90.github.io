import { site } from "../data/portfolio";
import { useView } from "../lib/view";
import { CvLinks } from "./CvLinks";
import { HeroNet } from "./HeroNet";
import { HeroPhones } from "./HeroPhones";
import { RoleTabs } from "./RoleTabs";
import { VoiceIntro } from "./VoiceIntro";

export function Hero() {
  const { view } = useView();
  return (
    <section id="top" className="hero wrap">
      <div>
        <p className="eyebrow">
          {site.name}
          <span className="quiet"> · {site.location}</span>
        </p>
        <RoleTabs />
        <h1 className="display">{view.headline}</h1>
        <p className="lead">{view.sub}</p>
        <div className="actions">
          <a href={view.button.href} className="button">
            {view.button.label}
          </a>
        </div>
        <VoiceIntro />
        <CvLinks lead="Download my CV" />
      </div>
      <HeroPhones />
      <HeroNet />
    </section>
  );
}
