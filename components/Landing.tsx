"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, IdCard, MessageCircle } from "lucide-react";
import DemoModal, { WHATSAPP, type DemoSession } from "./DemoModal";
import { VIEW_ONLY_KEY } from "./DemoShell";

type SessionState = { status: "loading" | "none" | "active" | "expired"; name?: string; expiresAt?: number };

export default function Landing() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState>({ status: "loading" });
  const [modal, setModal] = useState<null | "form" | "used">(null);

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
    <div className="grid min-h-screen place-items-center bg-[#f8faff] px-4 text-center text-[#0b1f4d]">
      <main>
        <IdCard className="mx-auto size-14 text-[#0a63e0]" aria-hidden="true" />
        <h1 className="mt-4 text-3xl font-extrabold sm:text-5xl">ID Card Maker</h1>
        <p className="mt-3 text-[#4a5a86]">Design. Collect. Print.</p>
        <button type="button" onClick={tryDemo} className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[#0a63e0] px-7 font-semibold text-white">
          {demoLabel} <ArrowRight className="size-4" aria-hidden="true" />
        </button>
        <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="mt-5 flex items-center justify-center gap-2 text-sm font-semibold">
          <MessageCircle className="size-4" aria-hidden="true" /> Chat on WhatsApp
        </a>
      </main>
      {modal && <DemoModal mode={modal} onClose={closeModal} onStarted={onStarted} onUsed={onUsed} />}
    </div>
  );
}
