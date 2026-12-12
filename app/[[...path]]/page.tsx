import Routes from "@/components/Routes";
import { courses, topics, labs } from "@/lib/model";

// Pages needs a real index.html for each entry point, including planned topics.
export function generateStaticParams() {
  const screens = [
    "dashboard",
    "learn",
    "practice",
    "daily-training",
    "assessments",
    "laboratory",
    "knowledge-map",
    "flashcards",
    "notebook",
    "progress",
    "settings",
    "research",
    "projects",
    "search",
  ];
  return [
    { path: [] as string[] },
    ...screens.map((name) => ({ path: [name] })),
    ...courses.map((c) => ({ path: ["learn", c.id] })),
    ...topics.map((t) => ({ path: ["learn", ...t.id.split(".")] })),
    ...Object.keys(labs).map((id) => ({ path: ["laboratory", id] })),
  ];
}

export default function Page() {
  return <Routes />;
}
