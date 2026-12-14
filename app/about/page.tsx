import type { Metadata } from "next";
import Link from "next/link";
import PiecePage from "../components/wardrobe/PiecePage";
import AboutText from "../components/about/AboutText";
import { ABOUT } from "../data/about";

export const metadata: Metadata = {
  title: "About",
  description:
    "Pedro Ferreira, a full-stack developer, mostly front-end, based in Porto. Minimal layouts carried by motion and small details.",
};

export default function AboutPage() {
  return (
    <PiecePage slug="about">
      <div className="about">
        <p className="label rise about-hint">
          About — hover the slanted words, or tap them
        </p>
        <AboutText paragraphs={ABOUT} />
        <p className="about-coda rise" style={{ ["--d" as string]: ABOUT.length + 1 }}>
          Open for commissions in 2026.{" "}
          <Link href="/contact" className="ul">
            Say hello
          </Link>
          .
        </p>
      </div>
    </PiecePage>
  );
}
