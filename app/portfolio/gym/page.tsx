"use client";
import Gym from "./Gym";
import "../town.css";
import { asset } from "@/lib/assets";
export default function GymPage() {
  return (
    <main className="jil">
      <Gym leave={() => location.assign(asset("/portfolio/"))} />
    </main>
  );
}
