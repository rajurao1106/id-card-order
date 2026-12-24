"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

// three.js sirf browser mein chalta hai
const IdCardEditor = dynamic(() => import("./IdCardEditor"), {
  ssr: false,
  loading: () => <div className="grid min-h-screen place-items-center bg-[#090a14] text-sm text-[#9699af]">Loading…</div>,
});

export default function CardEditor() {
  const router = useRouter();
  return <IdCardEditor onBack={() => router.push("/mockups")} />;
}
