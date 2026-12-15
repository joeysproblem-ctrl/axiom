import { asset } from "@/lib/assets";
export const metadata = {
  title: "JIL Gym • The Science of Winning",
  description:
    "Explore Joey’s gym, strength records and sports science laboratory.",
  icons: { icon: asset("/portfolio/jil.svg") },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
