import type { Metadata } from "next";
import PiecePage from "../components/wardrobe/PiecePage";
import RecordCabinet from "../components/records/RecordCabinet";
import { PROJECTS } from "../data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects by Pedro Ferreira, kept as records in a cabinet: client sites, product work and side projects.",
};

/** "all from 2026", or "from 2026 to 2027" once the shelf spans more than a year. */
const YEARS = [...new Set(PROJECTS.map((p) => p.year))].sort();
const SPAN = YEARS.length > 1 ? `from ${YEARS[0]} to ${YEARS[YEARS.length - 1]}` : `all from ${YEARS[0]}`;

export default function ProjectsPage() {
  return (
    <PiecePage slug="projects">
      <div className="pj">
        <div className="pj-intro">
          <p className="label rise">
            Projects — {PROJECTS.length} records, {SPAN}
          </p>
          <h1 className="title rise" style={{ ["--d" as string]: 1 }}>
            the record cabinet
          </h1>
          <p className="pj-lede rise" style={{ ["--d" as string]: 2 }}>
            Each project is pressed in its own colour. Pull one out to play it.
          </p>
        </div>
        <RecordCabinet projects={PROJECTS} />
      </div>
    </PiecePage>
  );
}
