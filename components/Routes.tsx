"use client";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Dashboard } from "@/components/Dashboard";
import { Catalog, LessonPage } from "@/components/Learn";
import { MapView } from "@/components/Map";
import {
  Progress,
  Notebook,
  Flashcards,
  Settings,
  SearchPage,
} from "@/components/Personal";
import { Training } from "@/components/Training";
import { Research } from "@/components/Research";
import type { Lab } from "@/lib/model";
const Projects = dynamic(() =>
  import("@/components/Projects").then((m) => m.Projects),
);
const Laboratory = dynamic(() =>
  import("@/components/Labs").then((m) => m.Laboratory),
);
function Content() {
  const [, area, a, b] = usePathname().split("/"),
    params = useSearchParams();
  switch (area) {
    case "":
    case "dashboard":
      return <Dashboard />;
    case "learn":
      return b ? <LessonPage id={a + "." + b} /> : <Catalog id={a} />;
    case "practice":
    case "assessments":
    case "daily-training":
      return <Training mode={area} />;
    case "laboratory":
      return <Laboratory id={a as Lab} />;
    case "knowledge-map":
      return <MapView start={params.get("node") || ""} />;
    case "flashcards":
      return <Flashcards />;
    case "notebook":
      return (
        <Notebook
          note={params.get("note") || ""}
          link={params.get("lesson") || ""}
        />
      );
    case "progress":
      return <Progress />;
    case "settings":
      return <Settings />;
    case "research":
      return <Research />;
    case "projects":
      return <Projects />;
    default:
      return <SearchPage />;
  }
}
export default function Page() {
  return (
    <Suspense>
      <Content />
    </Suspense>
  );
}
