import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Martian_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { ANALYTICS_ENABLED, GA_ID, SITE_URL } from "./site";
import SmoothScroll from "./components/site/SmoothScroll";
import { OUTFIT_PREPAINT } from "./components/wardrobe/outfit-dom";

// Information is set in Martian Mono, held at 500 and under.
const martianMono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian-mono",
  display: "swap",
});

// Names are set in Newsreader, light and italic: the menu on the swing tags,
// the page titles, the about text. A free stand-in for the light italic serif
// on the JW Studios site. Variable, with its optical-size axis, so the big
// titles get the display cut and the small tags the text cut.
const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-newsreader",
  display: "swap",
});

const DESCRIPTION =
  "Pedro Ferreira, front-end developer in Porto. A clothes rail of a portfolio: projects, about, experience and contact, one garment each.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Pedro's Portfolio",
    template: "%s — Pedro's Portfolio",
  },
  description: DESCRIPTION,
  openGraph: {
    title: "Pedro's Portfolio",
    description: DESCRIPTION,
    type: "website",
  },
};

// Runs during HTML parse, before first paint: the visitor's outfit goes on
// <html> so no page flashes the default colours, and the front page, opened
// fresh, is marked so the shoes wait for the entrance instead of standing there
// already. (It plays every time the site is opened on the rail.)
const PREPAINT = `${OUTFIT_PREPAINT}if(location.pathname==='/')document.documentElement.setAttribute('data-fresh','')`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${martianMono.variable} ${newsreader.variable} antialiased`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT }} />
        <SmoothScroll />
        {children}

        {/* Last in the body, and only on the live site, so the entrance never
            waits on an analytics request. GA4's enhanced measurement counts
            client-side navigations through the History API. */}
        {ANALYTICS_ENABLED && <GoogleAnalytics gaId={GA_ID} />}
      </body>
    </html>
  );
}
