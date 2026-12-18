import type { Metadata } from "next";
import PiecePage from "../components/wardrobe/PiecePage";
import CopyEmail from "../components/contact/CopyEmail";
import WavingHand from "../components/contact/WavingHand";
import { CONTACT_EMAIL, SOCIALS } from "../site";
import { ThisYear } from "../components/site/now";

// Search results only see the description as built, so it has the build year.
const BUILT_YEAR = process.env.BUILT_AT?.slice(0, 4) ?? String(new Date().getFullYear());

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with Pedro Ferreira. Open for commissions in ${BUILT_YEAR}.`,
};

export default function ContactPage() {
  return (
    <PiecePage slug="contact">
      <div className="ct">
        <p className="label rise">Say hello</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="ct-email rise" style={{ ["--d" as string]: 1 }}>
          {CONTACT_EMAIL}
          <WavingHand />
        </a>
        <div className="ct-actions rise" style={{ ["--d" as string]: 2 }}>
          <a href={`mailto:${CONTACT_EMAIL}`} className="pill">
            Write an email
          </a>
          <CopyEmail email={CONTACT_EMAIL} />
        </div>

        <dl className="ct-grid">
          <div className="rise" style={{ ["--d" as string]: 3 }}>
            <dt className="label">Commissions</dt>
            <dd className="ct-big">
              Open for <ThisYear />
            </dd>
          </div>
          <div className="rise" style={{ ["--d" as string]: 4 }}>
            <dt className="label">Elsewhere</dt>
            <dd className="ct-links">
              {SOCIALS.map((s) => (
                <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="sticker sticker-lg">
                  {s.label} <span aria-hidden>↗</span>
                </a>
              ))}
            </dd>
          </div>
          <div className="rise" style={{ ["--d" as string]: 5 }}>
            <dt className="label">Based in</dt>
            <dd className="ct-big">Porto, Portugal — working anywhere</dd>
          </div>
        </dl>
      </div>
    </PiecePage>
  );
}
