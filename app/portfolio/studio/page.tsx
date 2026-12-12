import { asset } from "@/lib/assets";
import Portfolio from "../Portfolio";
import "../portfolio.css";

const title = "Joey — AI Engineer · JIL";
const description =
  "Joes in Love. Joey’s personal portfolio of AI projects, interactive mathematics and real-time 3D experiments.";
const cover = "https://joeysproblem-ctrl.github.io/axiom/portfolio/joey.jpg";
export const metadata = {
  title,
  description,
  icons: { icon: asset("/portfolio/jil.svg") },
  openGraph: {
    title,
    description,
    type: "website",
    images: [
      {
        url: cover,
        width: 1440,
        height: 756,
        alt: "A luminous 3D knot in the twilight sky over Joey’s mountain lake.",
      },
    ],
  },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};
export default function PortfolioPage() {
  return <Portfolio />;
}
