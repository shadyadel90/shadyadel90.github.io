import type { HeroPhone } from "../data/portfolio";
import { asset } from "../lib/asset";
import { useFilms } from "../lib/films";
import { useClip } from "../lib/useClip";
import { useView } from "../lib/view";
import { Pause, Play } from "./icons";

/** One app screen in a plain phone, silent. */
function Phone({ phone }: { phone: HeroPhone }) {
  const { box, attach, events, showing, waiting, toggle } = useClip();
  const { auto } = useFilms();

  return (
    <figure className="phone-item">
      <div className="phone" ref={box}>
        <div className="phone-screen">
          <img src={asset(phone.image)} alt={phone.alt} width={720} height={1566} />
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
      </div>
      <figcaption>
        {phone.name}
        {phone.note !== "" && <span>{phone.note}</span>}
      </figcaption>
    </figure>
  );
}

/**
 * Two screens of the open tab's work: beside the headline on a computer, right under it on a phone.
 * The button under them is for every film on the page.
 */
export function HeroPhones() {
  const { auto, setAuto } = useFilms();
  const { view } = useView();

  return (
    <div className="phones">
      <div className="phones-pair">
        {view.phones.map((phone) => (
          <Phone key={phone.clip} phone={phone} />
        ))}
      </div>
      <button type="button" onClick={() => setAuto(!auto)} className="button-soft play-all">
        {auto ? <Pause className="icon-m" /> : <Play className="icon-m" />}
        {auto ? "Pause films" : "Play films"}
      </button>
    </div>
  );
}
