import { asset } from "@/lib/assets";
export const metadata = {
  title: "The Cartwheel Problem · JIL",
  description:
    "Teaching AI Acrobatics. Train a little robot, compare controllers and explore the experiment at JIL’s waterfront lab.",
  icons: { icon: asset("/portfolio/jil.svg") },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
