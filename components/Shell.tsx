"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { motion, MotionConfig } from "motion/react";
import {
  Search,
  ChevronDown,
  Settings,
  Menu,
  Sun,
  Moon,
  House,
  BookOpen,
  Shapes,
  FlaskConical,
  Network,
  Layers,
  NotebookPen,
  Timer,
  ChartNoAxesColumn,
  GraduationCap,
  Library,
  Code2,
} from "lucide-react";
import { useStudy } from "./store";
export const nav = [
  ["dashboard", "Home", House],
  ["learn", "Learn", BookOpen],
  ["practice", "Practice", Shapes],
  ["laboratory", "Laboratory", FlaskConical],
  ["knowledge-map", "Knowledge map", Network],
  ["daily-training", "Daily training", Timer],
  ["flashcards", "Flashcards", Layers],
  ["notebook", "Notebook", NotebookPen],
  ["progress", "Progress", ChartNoAxesColumn],
  ["assessments", "Assessments", GraduationCap],
  ["projects", "Projects", Code2],
  ["research", "Research", Library],
  ["settings", "Settings", Settings],
] as const;
function Header() {
  const { s, update } = useStudy(),
    [menu, open] = useState(""),
    path = usePathname(),
    route = path.split("/")[1] || "dashboard",
    router = useRouter(),
    ref = useRef<HTMLElement>(null);
  useEffect(() => {
    open("");
  }, [path]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") open("");
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        router.push("/search");
      }
    }
    const click = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) open("");
    };
    document.addEventListener("keydown", key);
    document.addEventListener("click", click);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", click);
    };
  }, [router]);
  const links = nav.map(([url, title, I]) => (
    <Link
      key={url}
      onClick={() => open("")}
      className={route === url ? "selected" : ""}
      href={"/" + url}
    >
      <I />
      {title}
    </Link>
  ));
  return (
    <header ref={ref}>
      <Link className="brand" href="/">
        <svg viewBox="0 0 48 48" aria-hidden>
          <g fill="none" stroke="currentColor" strokeWidth="1.6">
            {[0, 60, 120].map((a) => (
              <ellipse
                key={a}
                cx="24"
                cy="24"
                rx="21"
                ry="8.4"
                transform={"rotate(" + a + " 24 24)"}
              />
            ))}
          </g>
          <circle cx="24" cy="24" r="3.4" fill="currentColor" />
        </svg>
        Axiom
      </Link>
      <nav className="glass">
        {links.slice(0, 4)}
        <button
          aria-expanded={menu === "more"}
          onClick={() => open(menu === "more" ? "" : "more")}
        >
          More <ChevronDown size={15} />
        </button>
        {menu === "more" && <div className="pop">{links.slice(4)}</div>}
      </nav>
      <div className="tools">
        <Link
          className="round glass"
          href="/search"
          aria-label="Search"
          title="Search (Ctrl/⌘ K)"
        >
          <Search />
        </Link>
        <button
          className="round glass"
          aria-label="Change theme"
          onClick={() => update({ night: !s.night })}
        >
          {s.night ? <Sun /> : <Moon />}
        </button>
        <Link
          href="/settings"
          aria-label="Profile and settings"
          className="avatar"
        />
        <button
          aria-label="Navigation"
          className="round glass mobile"
          onClick={() => open(menu ? "" : "all")}
        >
          <Menu />
        </button>
        {menu === "all" && <div className="pop">{links}</div>}
      </div>
    </header>
  );
}
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(),
    home = ["/", "/dashboard", "/dashboard/"].includes(path);
  return (
    <MotionConfig reducedMotion="user">
      <div className={home ? "home" : "inner"}>
        <div className="sky" />
        <a href="#main" className="skip">
          Skip navigation
        </a>
        <Header />
        <motion.main
          id="main"
          key={path}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          {children}
        </motion.main>
      </div>
    </MotionConfig>
  );
}
