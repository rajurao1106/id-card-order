"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { ArrowRight, Headphones, IdCard, LayoutGrid, List, Moon, PenTool, Search } from "lucide-react";
import { ORG_TYPES } from "@/lib/orgTypes";
import { ORG_ICONS } from "./orgIcons";
import OrderBell from "./OrderBell";
import IdCardHero from "./IdCardHero";
import { WHATSAPP } from "./DemoModal";

const LIGHT = "[--bg:#f8faff] [--panel:#ffffff] [--line:#e3e9f7] [--text:#0b1f4d] [--muted:#5b6b94] [--soft:#eef3ff] [color-scheme:light]";
const DARK = "[--bg:#0a0f1f] [--panel:#121a30] [--line:#243052] [--text:#eef2ff] [--muted:#93a0c4] [--soft:#1b2545] [color-scheme:dark]";
const BOX = "border border-[var(--line)] bg-[var(--panel)]";
const NAV = "flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-[var(--soft)]";

const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
function readTheme() {
  try { return localStorage.getItem("theme") ?? ""; } catch { return ""; }
}
function saveTheme(value: string) {
  try { localStorage.setItem("theme", value); } catch {}
  listeners.forEach((fn) => fn());
}

export default function SectorHome() {
  const [query, setQuery] = useState("");
  const [grid, setGrid] = useState(true);
  const dark = useSyncExternalStore(subscribe, readTheme, () => "") === "dark";
  const sectors = ORG_TYPES.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className={`${dark ? DARK : LIGHT} min-h-screen bg-[var(--bg)] font-sans text-[var(--text)] lg:grid lg:grid-cols-[232px_minmax(0,1fr)]`}>
      <aside className="flex flex-col gap-4 border-b border-[var(--line)] bg-[var(--panel)] p-4 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <Link href="/" className="px-2 text-2xl font-bold tracking-tight">Solvit<span className="text-[#ff7a00]">Up</span></Link>
        <nav aria-label="Main" className="flex flex-wrap gap-1 lg:block lg:space-y-1">
          <Link href="/mockups" aria-current="page" className={`${NAV} bg-[var(--soft)] font-semibold`}>
            <IdCard className="size-[18px]" aria-hidden="true" /> ID Cards
          </Link>
          <Link href="/mockups/editor/idcard" className={NAV}>
            <PenTool className="size-[18px]" aria-hidden="true" /> Card Editor
          </Link>
        </nav>
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-4 lg:block lg:space-y-1">
          <OrderBell />
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className={NAV}>
            <Headphones className="size-[18px]" aria-hidden="true" /> Help &amp; Support
          </a>
          <button type="button" role="switch" aria-checked={dark} onClick={() => saveTheme(dark ? "light" : "dark")} className={`${NAV} whitespace-nowrap lg:w-full`}>
            <Moon className="size-[18px]" aria-hidden="true" /> <span className="flex-1 text-left">Dark Mode</span>
            <span className={`flex h-5 w-9 rounded-full p-0.5 ${dark ? "justify-end bg-[#0a63e0]" : "justify-start bg-slate-300"}`}><span className="size-4 rounded-full bg-white" /></span>
          </button>
        </div>
      </aside>

      <main className="p-4 sm:p-5">
        {!query && <IdCardHero />}
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold">ID Cards</h1>
          <label className={`${BOX} flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm focus-within:border-[#0a63e0] sm:ml-auto sm:w-72`}>
            <Search className="size-[18px] text-[var(--muted)]" aria-hidden="true" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search sectors..." aria-label="Search sectors" className="w-full bg-transparent outline-none" />
          </label>
          <div className={`${BOX} flex gap-1 rounded-lg p-1`}>
            {([[true, LayoutGrid, "Grid view"], [false, List, "List view"]] as const).map(([value, Icon, label]) => (
              <button key={label} type="button" aria-label={label} aria-pressed={grid === value} onClick={() => setGrid(value)}
                className={`grid size-8 place-items-center rounded-md ${grid === value ? "bg-[#0a63e0] text-white" : ""}`}><Icon className="size-5" /></button>
            ))}
          </div>
        </div>

        <ul className={grid ? "grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4" : "space-y-3"}>
          {sectors.map(({ id, label }) => {
            const Icon = ORG_ICONS[id];
            return (
              <li key={id} className={`${BOX} rounded-xl transition hover:border-[#0a63e0]`}>
                <Link href={`/mockups/organization/${id}`} className={`flex ${grid ? "h-full flex-col p-4" : "items-center gap-4 p-3"}`}>
                  <span className={`grid size-11 shrink-0 place-items-center rounded-lg bg-[var(--soft)] text-[#2f7df4] ${grid ? "mb-4" : ""}`}><Icon className="size-5" aria-hidden="true" /></span>
                  <span className="mt-auto flex flex-1 items-end justify-between gap-2">
                    <b className="text-sm font-semibold leading-snug">{label}</b>
                    <ArrowRight className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        {sectors.length === 0 && <p className="py-20 text-center text-[var(--muted)]">No sectors found.</p>}
      </main>
    </div>
  );
}