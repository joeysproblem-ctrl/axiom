import { asset } from "@/lib/assets";
import Town from "./Town";
import "./town.css";

const title = "JIL — Joes in Love • Joey’s 3D portfolio";
const description =
  "Drive Joey’s pink bubble car through a sunset town. Discover AI projects, visit the gym, play the arcade and race Alex at the pool.";
const cover =
  "https://joeysproblem-ctrl.github.io/axiom/portfolio/boulevard.jpg";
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
        height: 900,
        alt: "A pink bubble car facing a palm-lined sunset boulevard.",
      },
    ],
  },
  twitter: { card: "summary_large_image", title, description, images: [cover] },
};
export default function Page() {
  return <Town />;
}
