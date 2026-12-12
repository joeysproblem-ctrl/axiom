import { asset } from "@/lib/assets";
import "@fontsource-variable/dm-sans/index.css";
export const metadata = {
  title: "Axiom — The Science of Intelligence",
  description: "An interactive university for mathematics and AI.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        style={
          {
            "--dream": 'url("' + asset("/dream.webp") + '")',
            "--avatar": 'url("' + asset("/scene0.webp") + '")',
            "--cube": 'url("' + asset("/cube.webp") + '")',
          } as React.CSSProperties
        }
      >
        {children}
      </body>
    </html>
  );
}
