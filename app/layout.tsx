import { asset } from "@/lib/assets";
import "@fontsource-variable/dm-sans/index.css";
import "katex/dist/katex.min.css";
import "./globals.css";
import { Store } from "@/components/store";
import Shell from "@/components/Shell";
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
        <Store>
          <Shell>{children}</Shell>
        </Store>
      </body>
    </html>
  );
}
