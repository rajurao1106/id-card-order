"use client";

import { useEffect, useState } from "react";
import type { CatalogDesign } from "@/lib/designCatalog";
import { APPLY_TEMPLATE } from "@/lib/templateBus";

export const templatesFor = (designs: CatalogDesign[]) => designs.filter((d) => d.product === "idcard");

export function useCatalog(enabled = true) {
  const [designs, setDesigns] = useState<CatalogDesign[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetch("/api/designs", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { designs?: CatalogDesign[] }) => { if (!cancelled) setDesigns(d.designs ?? []); })
      .catch(() => { if (!cancelled) setError("Couldn't load templates."); });
    return () => { cancelled = true; };
  }, [enabled]);
  return { designs, error };
}

export function TemplatePanel({ designs, loadError, onApplied, flow, hideClear }: {
  designs: CatalogDesign[];
  loadError?: string;
  onApplied?: () => void;
  flow?: boolean; // true: apni scroll nahi, parent ke saath scroll hota hai
  hideClear?: boolean; // true: "Remove template" button nahi dikhta
}) {
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [style, setStyle] = useState("All");

  const list = templatesFor(designs);
  const styles = ["All", "Trending", ...new Set(list.map((d) => d.category))];
  const active = styles.includes(style) ? style : "All";
  const shown = list.filter((d) => (active === "All" || (active === "Trending" ? d.popular : d.category === active))
    && d.title.toLowerCase().includes(search.trim().toLowerCase()));
  const send = (file: File | null) => window.dispatchEvent(new CustomEvent(APPLY_TEMPLATE, { detail: file }));
  const apply = async (d: CatalogDesign) => {
    setMessage("");
    try {
      const res = await fetch(d.imageUrl);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      send(new File([blob], `${d.id}.${blob.type.split("/")[1] || "png"}`, { type: blob.type }));
      onApplied?.();
    } catch {
      setMessage("Couldn't apply the template.");
    }
  };

  return (
    <div className={flow ? "flex flex-col" : "flex min-h-0 flex-1 flex-col"}>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search designs..." aria-label="Search designs"
        className="mx-3 mt-3 rounded-xl border border-[#34364a] bg-[#171927] px-3 py-2 text-xs outline-none focus:border-[#7a35ff]" />
      <div className="mt-3 flex shrink-0 gap-1.5 overflow-x-auto px-3 pb-1">
        {styles.map((name) => (
          <button key={name} type="button" aria-pressed={active === name} onClick={() => setStyle(name)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-semibold ${active === name ? "bg-[#661cff] text-white" : "bg-[#202235] text-[#b8b9cc]"}`}>
            {name}
          </button>
        ))}
      </div>
      <div className={flow ? "p-3" : "min-h-0 flex-1 overflow-y-auto p-3"}>
        {(message || loadError) && <p role="alert" className="mb-2 text-xs text-red-300">{message || loadError}</p>}
        {shown.length === 0 && <p className="py-10 text-center text-sm font-semibold">No designs found</p>}
        <div className="grid grid-cols-2 gap-2">
          {shown.map((d) => (
            <button key={d.id} type="button" onClick={() => void apply(d)} className="rounded-xl border border-[#34364a] bg-[#171927] p-2 text-[11px] hover:border-[#7a35ff]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.imageUrl} alt="" className="aspect-square w-full object-contain" />
              <span className="mt-1 block truncate">{d.title}</span>
            </button>
          ))}
        </div>
      </div>
      {!hideClear && (
        <button type="button" onClick={() => send(null)} className="m-3 rounded-lg border border-[#34364a] py-2 text-xs">Remove template</button>
      )}
    </div>
  );
}
