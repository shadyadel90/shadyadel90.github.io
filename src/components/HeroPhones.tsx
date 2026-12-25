import { heroPhones } from "../data/portfolio";
import { asset } from "../lib/asset";
import { useFilms } from "../lib/films";
import { useClip } from "../lib/useClip";
import { Pause, Play } from "./icons";

type HeroPhone = (typeof heroPhones)[number];

/** One real app screen in a plain phone, silent. */
function Phone({ phone }: { phone: HeroPhone }) {
  const { box, boxEvents, attach, events, showing, waiting, toggle } = useClip();
  const { auto } = useFilms();

  return (
    <figure className="phone-item">
      <div className="phone" ref={box} {...boxEvents}>
        <img src={asset(phone.image)} alt={phone.alt} width={720} height={1566} loading="lazy" />
        <video
          ref={attach}
          src={asset(phone.clip)}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          className={showing ? "is-on" : ""}
          {...events}
        />
        {waiting && auto && (
          <button
            type="button"
            onClick={toggle}
            aria-label={`Play the screens: ${phone.name}`}
            className="clip-start"
          >
            <Play className="icon-l" />
          </button>
        )}
      </div>
      <figcaption>{phone.name}</figcaption>
    </figure>
  );
}

/**
 * Two real screens beside the headline, hidden on small screens, where they load nothing.
 * The button under them is for every film on the page.
 */
export function HeroPhones() {
  const { auto, setAuto } = useFilms();

  return (
    <div className="phones">
      <div className="phones-pair">
        {heroPhones.map((phone) => (
          <Phone key={phone.clip} phone={phone} />
        ))}
      </div>
      <button type="button" onClick={() => setAuto(!auto)} className="play-all">
        {auto ? <Pause className="icon-m" /> : <Play className="icon-m" />}
        {auto ? "Pause films" : "Play films"}
      </button>
    </div>
  );
}
