// App.tsx
import { CodingProfiles } from "./components/CodingProfiles";
import { Contact } from "./components/Contact";
import { CustomCursor } from "./components/CustomCursor";
import { Experience } from "./components/Experience";
import { Intro } from "./components/Intro";
import { Navigation } from "./components/Navigation";
import { ScrollProgress } from "./components/ScrollProgress";
import { Projects } from "./components/Projects";
import { SkillMarquee } from "./components/SkillMarquee";
import { SmoothScroll } from "./components/SmoothScroll";
import { Ticker } from "./components/Ticker";

export default function App() {
  return (
    <>
      <SmoothScroll />
      <CustomCursor />
      <ScrollProgress />
      <Navigation />
      <main>
        <Intro />
        <SkillMarquee />
        <Projects />
        <Experience />
        <CodingProfiles />
        <Ticker />
        <Contact />
      </main>
    </>
  );
}
