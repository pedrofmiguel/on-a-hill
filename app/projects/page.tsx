import type { Metadata } from "next";
import CabinetPage from "../components/records/CabinetPage";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects by Pedro Ferreira, kept as records in a cabinet: client sites, product work and side projects.",
};

export default function ProjectsPage() {
  return <CabinetPage />;
}
