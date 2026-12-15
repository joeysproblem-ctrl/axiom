"use client";
import "../town.css";
import Cartwheel from "./Cartwheel";
import { asset } from "@/lib/assets";
export default function Page() {
  return (
    <main className="jil">
      <Cartwheel leave={() => location.assign(asset("/portfolio/"))} />
    </main>
  );
}
