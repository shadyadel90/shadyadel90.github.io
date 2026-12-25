import { useEffect } from "react";
import { FilmsProvider } from "./lib/films";
import { VoiceProvider } from "./lib/voice";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Figures } from "./components/Figures";
import { Work } from "./components/Work";
import { Me } from "./components/Me";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";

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
        <Nav />
        <main>
          <Hero />
          <Figures />
          <Work />
          <Me />
          <Contact />
        </main>
        <Footer />
      </VoiceProvider>
    </FilmsProvider>
  );
}
