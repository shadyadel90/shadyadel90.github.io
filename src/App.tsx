import { useEffect, type ComponentType } from "react";
import type { SectionId } from "./data/portfolio";
import { FilmsProvider } from "./lib/films";
import { ViewProvider, useView } from "./lib/view";
import { VoiceProvider } from "./lib/voice";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Figures } from "./components/Figures";
import { CompanyApps, OwnProjects, WithAi } from "./components/Work";
import { Me } from "./components/Me";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";

const sections: Record<SectionId, ComponentType> = {
  projects: OwnProjects,
  ai: WithAi,
  work: CompanyApps,
  figures: Figures,
};

/** The open tab decides which work comes first. */
function Sections() {
  const { view } = useView();
  return view.order.map((id) => {
    const Part = sections[id];
    return <Part key={id} />;
  });
}

export default function App() {
  // The page is drawn after it loads, so a link to one part of it is followed here.
  useEffect(() => {
    if (window.location.hash.length > 1) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }, []);

  return (
    <FilmsProvider>
      <VoiceProvider>
        <ViewProvider>
        <Nav />
        <main>
          <Hero />
          <Sections />
          <Me />
          <Contact />
        </main>
        <Footer />
        </ViewProvider>
      </VoiceProvider>
    </FilmsProvider>
  );
}
