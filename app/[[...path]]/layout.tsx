import "katex/dist/katex.min.css";
import "../globals.css";
import { Store } from "@/components/store";
import Shell from "@/components/Shell";

export default function StudyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Store>
      <Shell>{children}</Shell>
    </Store>
  );
}
