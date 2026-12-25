import { useEffect, useRef } from "react";
import { heroPhones } from "../data/portfolio";
import { asset } from "../lib/asset";
import { useMotionAllowed } from "../lib/motion";

type HeroPhone = (typeof heroPhones)[number];

/** One real app screen in a plain phone. Silent, and only moves while it is on screen. */
function Phone({ phone }: { phone: HeroPhone }) {
  const video = useRef<HTMLVideoElement>(null);
  const allowed = useMotionAllowed();

  useEffect(() => {
    const el = video.current;
    if (!allowed || !el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => undefined);
        else el.pause();
      },
      { threshold: 0.3 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [allowed]);

  return (
    <div className="phone">
      {allowed ? (
        <video
          ref={video}
          src={asset(phone.clip)}
          poster={asset(phone.image)}
          muted
          loop
          playsInline
          preload="none"
          aria-label={phone.alt}
        />
      ) : (
        <img src={asset(phone.image)} alt={phone.alt} width={400} height={872} loading="lazy" />
      )}
    </div>
  );
}

/** Two real screens beside the headline. Hidden on small screens, where they load nothing. */
export function HeroPhones() {
  return (
    <div className="phones">
      {heroPhones.map((phone) => (
        <Phone key={phone.clip} phone={phone} />
      ))}
    </div>
  );
}
