import type { Metadata } from "next";
import PiecePage from "../components/wardrobe/PiecePage";
import AboutText from "../components/about/AboutText";
import ScrollGive from "../components/site/ScrollGive";
import { ABOUT } from "../data/about";

export const metadata: Metadata = {
  title: "About",
  description:
    "Pedro Ferreira, a front-end developer in Porto since 2019, now at Primer. Websites and web apps with an eye for the small details, plus climbing, cooking and black coffee.",
};

export default function AboutPage() {
  return (
    <PiecePage slug="about">
      <div className="about">
        <p className="label rise about-hint">
          About · <span className="on-hover">hover the slanted words, or tap them</span>
          <span className="on-touch">tap the slanted words</span>
        </p>
        <AboutText paragraphs={ABOUT} />
      </div>
      <ScrollGive />
    </PiecePage>
  );
}
