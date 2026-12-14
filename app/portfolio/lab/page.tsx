"use client";
import { useRef, useEffect, useState } from "react";
import { asset } from "@/lib/assets";
import { soundscape } from "../sound";
import Laboratory from "./Laboratory";
import "../town.css";
export default function LabPage() {
  const music = useRef<ReturnType<typeof soundscape> | null>(null);
  const [on, set] = useState(false);
  useEffect(() => () => music.current?.dispose(), []);
  return (
    <main className="jil">
      <Laboratory
        leave={() => location.assign(asset("/portfolio/"))}
        sound={on}
        toggle={() => {
          const audio = (music.current ??= soundscape());
          audio.play(!on);
          set(!on);
        }}
      />
    </main>
  );
}
