import type { Metadata } from "next";
import PiecePage from "../components/wardrobe/PiecePage";
import ExperienceList from "../components/experience/ExperienceList";
import ScrollGive from "../components/site/ScrollGive";
import { EXPERIENCE } from "../data/experience";

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Where Pedro Ferreira has worked since 2019: Primer, Blip.pt, Critical TechWorks, Devexperts, QuickOps, Pixelmatters, Zalox and XING.",
};

export default function ExperiencePage() {
  return (
    <PiecePage slug="experience">
      <div className="xp-page">
        <p className="label rise">
          Experience — {EXPERIENCE.length} stops since 2019, newest first
        </p>
        <h1 className="title rise" style={{ ["--d" as string]: 1 }}>
          experience
        </h1>
        <ExperienceList jobs={EXPERIENCE} />
      </div>
      <ScrollGive />
    </PiecePage>
  );
}
