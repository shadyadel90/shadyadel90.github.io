import { RoleProvider, useRole } from "./context/RoleContext";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Figures } from "./components/Figures";
import { Work } from "./components/Work";
import { Experience } from "./components/Experience";
import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";

function Portfolio() {
  const { roleId } = useRole();

  return (
    <>
      <Nav />
      <main key={roleId}>
        <Hero />
        <Figures />
        <Work />
        <Experience />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <RoleProvider>
      <Portfolio />
    </RoleProvider>
  );
}
