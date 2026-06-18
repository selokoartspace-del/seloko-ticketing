"use client";

import dynamic from "next/dynamic";

const Scene3D = dynamic(
  () => import("./Scene3D").then((m) => m.Scene3D),
  { ssr: false },
);

export function HeroCanvas() {
  return (
    <div className="absolute inset-0 -z-10">
      <Scene3D />
    </div>
  );
}
