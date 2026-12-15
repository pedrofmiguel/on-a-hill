import type { Metadata } from "next";
import PiecePage from "../components/wardrobe/PiecePage";
import AboutText from "../components/about/AboutText";
import ScrollGive from "../components/site/ScrollGive";
import { ABOUT } from "../data/about";

export const metadata: Metadata = {
  title: "About",
  description:
    "Pedro Ferreira, a front-end developer in Porto since 2019, now at Primer. Websites, web apps and mobile apps, designed, coded and planned end to end.",
};

export default function AboutPage() {
  return (
    <PiecePage slug="about">
      <div className="about">
        <p className="label rise about-hint">
          About · hover the slanted words, or tap them
        </p>
        <AboutText paragraphs={ABOUT} />
      </div>
      <ScrollGive />
    </PiecePage>
  );
}
