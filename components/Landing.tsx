"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, IdCard, MessageCircle, UserRound } from "lucide-react";
import DemoModal, { WHATSAPP, type DemoSession } from "./DemoModal";
import { VIEW_ONLY_KEY } from "./DemoShell";

type SessionState = { status: "loading" | "none" | "active" | "expired"; name?: string; expiresAt?: number };

const STEPS = [
  ["Send one link", "Share it with your students or staff."],
  ["They fill it in", "Name, photo and signature, from their own phone."],
  ["You print", "Check the details and print the finished cards."],
];

export default function Landing() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState>({ status: "loading" });
  const [modal, setModal] = useState<null | "form" | "used">(null);
  const [cardName, setCardName] = useState("");

  // page khulte hi dekho ki is device par demo chal raha hai ya khatam ho chuka hai
  useEffect(() => {
    let cancelled = false;
    fetch("/api/demo/session", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(`session ${r.status}`);
        return r.json();
      })
      .then((d: { status?: string; name?: string }) => {
        if (cancelled) return;
        let status: SessionState["status"] = d.status === "active" || d.status === "expired" ? d.status : "none";
        // number pehle use ho chuka tha (cookie nahi): is browser ko view-only maano
        try { if (status === "none" && sessionStorage.getItem(VIEW_ONLY_KEY)) status = "expired"; } catch {}
        setSession({ status, name: d.name });
        // /mockups seedha khola aur demo shuru nahi hai: form kholo
        if (status === "none" && window.location.search.includes("try=1")) setModal("form");
      })
      .catch(() => !cancelled && setSession({ status: "none" }));
    return () => { cancelled = true; };
  }, []);

  const active = session.status === "active";
  const viewOnly = session.status === "expired";

  const tryDemo = useCallback(() => {
    if (session.status === "loading") return; // session check abhi chal raha hai
    if (session.status === "active" || session.status === "expired") router.push("/mockups");
    else setModal("form");
  }, [session.status, router]);

  const onStarted = (s: DemoSession) => {
    setSession({ status: "active", name: s.name, expiresAt: s.expiresAt });
    setModal(null);
    router.push("/mockups");
  };
  // number pehle use ho chuka: seedha view-only demo, message tab aayega jab kuch add karne jaayein
  const onUsed = () => {
    try { sessionStorage.setItem(VIEW_ONLY_KEY, "1"); } catch {}
    setSession({ status: "expired" });
    setModal(null);
    router.push("/mockups");
  };
  const closeModal = useCallback(() => setModal(null), []);

  const demoLabel = active ? "Open Demo" : viewOnly ? "View Demo" : "Try Demo";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8faff] text-[#0b1f4d]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <span className="flex items-center gap-2 font-extrabold">
          <IdCard className="size-6 text-[#0a63e0]" aria-hidden="true" /> ID Card Maker
        </span>
        <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm font-semibold">
          <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
        </a>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-16">
        <section className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="pt-8 text-center lg:pt-0 lg:text-left">
            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
              ID cards without chasing anyone for photos.
            </h1>
            <p className="mx-auto mt-5 max-w-md text-lg text-[#4a5a86] lg:mx-0">
              Design the card, send a link, and let students add their own details. Then print.
            </p>
            <button
              type="button"
              onClick={tryDemo}
              className="mt-8 inline-flex h-14 items-center gap-2 rounded-full bg-[#0a63e0] px-8 font-semibold text-white transition hover:bg-[#084fb5] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#ffb400]"
            >
              {demoLabel} <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            {session.status === "none" && <p className="mt-3 text-sm text-[#4a5a86]">Free 2-day demo</p>}
          </div>

          {/* live preview: visitor apna naam likhe to card par dikhe */}
          <div className="mx-auto w-full max-w-xs">
            <div className="mx-auto h-20 w-10 bg-[#0a63e0]" aria-hidden="true" />
            <div className="mx-auto h-5 w-16 rounded-md bg-[#8a96b8]" aria-hidden="true" />
            <div className="-mt-1 rotate-2 overflow-hidden rounded-2xl border border-[#dbe4f7] bg-white text-center shadow-2xl shadow-[#0b1f4d]/20 transition-transform duration-300 hover:rotate-0 motion-reduce:transition-none">
              <div className="bg-[#0b1f4d] px-4 pb-4 pt-3 text-white">
                <div className="mx-auto mb-2 h-2 w-12 rounded-full bg-[#f8faff]" aria-hidden="true" />
                <p className="font-bold">Your School Name</p>
              </div>
              <div className="px-5 py-5">
                <div className="mx-auto grid h-32 w-28 place-items-center rounded-lg bg-[#e6eeff]">
                  <UserRound className="size-16 text-[#0a63e0]" aria-hidden="true" />
                </div>
                <p className="mt-3 break-words text-xl font-extrabold">{cardName.trim() || "Student Name"}</p>
                <p className="text-sm text-[#4a5a86]">Class 8, Section A</p>
                <p className="mt-4 ml-auto w-24 border-t border-[#0b1f4d] pt-1 text-xs text-[#4a5a86]">Signature</p>
              </div>
              <div className="h-3 bg-[#ffb400]" />
            </div>
            <label className="mt-6 block text-center text-sm font-semibold">
              Type a name to see it on the card
              <input
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                maxLength={24}
                placeholder="e.g. Aarav Sharma"
                className="mt-2 h-11 w-full rounded-full border border-[#c5d3f0] bg-white px-4 text-center text-base font-normal outline-[#0a63e0]"
              />
            </label>
          </div>
        </section>

        <ol className="mt-16 grid gap-6 border-t border-[#dbe4f7] pt-8 sm:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#0b1f4d] text-sm font-bold text-white">{i + 1}</span>
              <div>
                <h2 className="font-bold">{title}</h2>
                <p className="mt-1 text-sm text-[#4a5a86]">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>

      {modal && <DemoModal mode={modal} onClose={closeModal} onStarted={onStarted} onUsed={onUsed} />}
    </div>
  );
}
