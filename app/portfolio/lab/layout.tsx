import { asset } from "@/lib/assets";
export const metadata = {
  title: "JIL Intelligence Laboratory • The AI Training Ground",
  description:
    "Train robots and investigate reinforcement learning in Joey’s dreamworld.",
  icons: { icon: asset("/portfolio/jil.svg") },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
