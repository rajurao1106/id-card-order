"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, IdCard, Loader2, MessageCircle, User } from "lucide-react";
import DemoModal, { WHATSAPP, type DemoSession } from "./DemoModal";
import { VIEW_ONLY_KEY } from "./DemoShell";
import { ORG_TYPES } from "@/lib/orgTypes";
import { ORG_ICONS } from "./orgIcons";

type SessionState = { status: "loading" | "none" | "active" | "expired"; name?: string; expiresAt?: number };

const STEPS = [
  ["Design the card", "Pick a design, then add your logo, colours and signature."],
  ["Send one link", "Students or staff add their name, photo and signature from their own phone."],
  ["Print", "Check the details, then print or download the finished cards."],
];

const FAQS = [
  ["Do students need to install an app?", "No. The link opens in the phone's browser, where they fill in their details."],
  ["How long is the free demo?", "2 days. The timer starts when you enter your name and mobile number."],
  ["What happens when the demo ends?", "You can still look around. To add new images or details, message us on WhatsApp."],
  ["Is it only for schools?", "No. There are sections for companies, hospitals, banks, government offices and more."],
];

const SWATCHES = [
  { name: "Royal blue", main: "#0a63e0", deep: "#0b1f4d" },
  { name: "Maroon", main: "#a3213f", deep: "#4d0b1c" },
  { name: "Green", main: "#127a4b", deep: "#06361f" },
  { name: "Purple", main: "#6b2fd1", deep: "#2a0f5c" },
];

const RING = "focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#ffb400]";
const PRIMARY = `inline-flex items-center justify-center gap-2 rounded-full bg-[#0a63e0] font-semibold text-white transition hover:bg-[#084fb5] disabled:cursor-wait disabled:opacity-70 ${RING}`;
const WA = `https://wa.me/${WHATSAPP}`;

// Homepage par hi card banakar dekhne ka chhota preview. Kuch save ya upload nahi hota.
function CardPreview() {
  const [school, setSchool] = useState("Bright Future School");
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [color, setColor] = useState(SWATCHES[0]);
  const input = "mt-1.5 h-12 w-full rounded-xl border border-white/25 bg-white px-4 text-base text-[#0b1f4d] outline-none placeholder:text-[#7482ab] focus:ring-4 focus:ring-[#ffb400]";

  return (
    <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:py-20">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">See your name on a card</h2>
        <p className="mt-3 max-w-md text-[#c3cff0]">Type below and pick a colour. This preview stays on your screen.</p>
        <div className="mt-8 max-w-md space-y-4">
          <label className="block text-sm font-semibold">School or company
            <input className={input} value={school} maxLength={32} onChange={(e) => setSchool(e.target.value)} />
          </label>
          <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
            <label className="block text-sm font-semibold">Name
              <input className={input} value={name} maxLength={24} placeholder="Your name" onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="block text-sm font-semibold">Class
              <input className={input} value={grade} maxLength={8} placeholder="5th A" onChange={(e) => setGrade(e.target.value)} />
            </label>
          </div>
          <fieldset>
            <legend className="text-sm font-semibold">Card colour</legend>
            <div className="mt-2 flex gap-3">
              {SWATCHES.map((s) => (
                <button key={s.name} type="button" aria-label={s.name} aria-pressed={color.name === s.name} onClick={() => setColor(s)}
                  className={`size-11 rounded-full border-2 border-white/40 aria-pressed:ring-4 aria-pressed:ring-white ${RING}`} style={{ background: s.main }} />
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      {/* lanyard + card */}
      <div className="flex flex-col items-center" aria-hidden="true">
        <div className="h-14 w-9 transition-colors" style={{ background: color.main }} />
        <div className="h-8 w-6 rounded-b-md bg-gradient-to-r from-[#8f98a8] via-[#eef1f6] to-[#8f98a8]" />
        <div className="-mt-2 w-full max-w-[270px] overflow-hidden rounded-2xl bg-white text-center text-[#0b1f4d] shadow-[0_30px_60px_rgba(0,0,0,0.35)]">
          <div className="px-4 pb-14 pt-3 text-white transition-colors" style={{ background: color.deep }}>
            <span className="mx-auto mb-3 block h-2 w-14 rounded-full bg-white/90" />
            <p className="truncate text-base font-bold">{school.trim() || "Your school"}</p>
          </div>
          <div className="relative -mt-11 mx-auto grid h-32 w-28 place-items-center rounded-xl border-4 bg-[#e8eefc] transition-colors" style={{ borderColor: color.main }}>
            <User className="size-16 text-[#9aa8cc]" />
          </div>
          <p className="mt-3 truncate px-4 text-xl font-extrabold">{name.trim() || "Student name"}</p>
          <p className="text-sm font-semibold transition-colors" style={{ color: color.main }}>Class {grade.trim() || "5th A"}</p>
          <div className="mx-auto my-4 h-9 w-44 bg-[repeating-linear-gradient(90deg,#0b1f4d_0_2px,transparent_2px_4px,#0b1f4d_4px_7px,transparent_7px_9px)]" />
          <div className="h-3 transition-colors" style={{ background: color.main }} />
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const router = useRouter();
  const [session, setSession] = useState<SessionState>({ status: "loading" });
  const [modal, setModal] = useState<null | "form" | "used">(null);
  const nextPath = useRef("/mockups"); // demo start hone ke baad kahan jaana hai
  const heroCta = useRef<HTMLButtonElement>(null);
  const [showBar, setShowBar] = useState(false); // mobile ka niche wala button

  // hero button screen se upar chala jaaye tab niche sticky button dikhao
  useEffect(() => {
    const el = heroCta.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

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

  const tryDemo = useCallback((path = "/mockups") => {
    if (session.status === "loading") return; // session check abhi chal raha hai
    nextPath.current = path;
    if (session.status === "active" || session.status === "expired") router.push(path);
    else setModal("form");
  }, [session.status, router]);

  const onStarted = (s: DemoSession) => {
    setSession({ status: "active", name: s.name, expiresAt: s.expiresAt });
    setModal(null);
    router.push(nextPath.current);
  };
  // number pehle use ho chuka: seedha view-only demo, message tab aayega jab kuch add karne jaayein
  const onUsed = () => {
    try { sessionStorage.setItem(VIEW_ONLY_KEY, "1"); } catch {}
    setSession({ status: "expired" });
    setModal(null);
    router.push(nextPath.current);
  };
  const closeModal = useCallback(() => setModal(null), []);

  const loading = session.status === "loading";
  const demoLabel = active ? "Open demo" : viewOnly ? "View demo" : "Try free demo";
  const demoIcon = loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />;

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f8faff] text-[#0b1f4d]">
      <header className="sticky top-0 z-40 border-b border-[#e3e9f7] bg-[#f8faff]/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
          <span className="flex items-center gap-2 whitespace-nowrap font-extrabold">
            <IdCard className="size-6 text-[#0a63e0]" aria-hidden="true" /> ID Card Maker
          </span>
          <nav aria-label="Main" className="flex items-center gap-1 text-sm font-semibold sm:gap-2">
            <a href="#how" className={`hidden rounded-full px-3 py-2 hover:bg-[#eef3ff] md:block ${RING}`}>How it works</a>
            <a href="#faq" className={`hidden rounded-full px-3 py-2 hover:bg-[#eef3ff] md:block ${RING}`}>Questions</a>
            <a href={WA} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className={`flex items-center gap-2 rounded-full px-3 py-2 hover:bg-[#eef3ff] ${RING}`}>
              <MessageCircle className="size-4 text-[#16a34a]" aria-hidden="true" /> <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <button type="button" onClick={() => tryDemo()} disabled={loading} className={`${PRIMARY} h-10 whitespace-nowrap px-4 max-md:hidden`}>{demoLabel}</button>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-16 pt-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:py-16">
          <div className="text-center lg:text-left">
            <h1 className="text-balance text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
              ID cards without chasing anyone for photos.
            </h1>
            <p className="mx-auto mt-5 max-w-md text-lg text-[#4a5a86] lg:mx-0">
              Design the card, send a link, and let students add their own details. Then print.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <button ref={heroCta} type="button" onClick={() => tryDemo()} disabled={loading} className={`${PRIMARY} h-14 px-8`}>
                {demoLabel} {demoIcon}
              </button>
              <a href="#preview" className={`inline-flex h-14 items-center justify-center rounded-full border border-[#c9d6f2] bg-white px-7 font-semibold hover:border-[#0a63e0] ${RING}`}>
                Preview a card
              </a>
            </div>
            <p className="mt-4 min-h-5 text-sm text-[#4a5a86]" aria-live="polite">
              {session.status === "none" && "Free for 2 days."}
              {active && (session.name ? `Welcome back, ${session.name}. Your demo is running.` : "Your demo is running.")}
              {viewOnly && <>Your demo has ended. <a href={WA} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0a63e0] underline">Message us to continue</a></>}
            </p>
          </div>

          {/* hero image: public/id-card-hero.webp */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/id-card-hero.webp" width={1536} height={1024} fetchPriority="high"
            alt="Student ID card on a blue lanyard, its back with a QR code, a pen holder and books"
            className="order-first mx-auto h-auto w-full max-w-2xl lg:order-none lg:max-w-none" />
        </section>

        <section id="preview" className="scroll-mt-16 bg-[#0b1f4d] text-white">
          <CardPreview />
        </section>

        <section id="how" className="mx-auto max-w-6xl scroll-mt-16 px-5 py-16">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex gap-4 md:block md:border-t-2 md:border-[#c9d6f2] md:pt-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#0a63e0] font-bold text-white">{i + 1}</span>
                <div className="md:mt-4">
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-1 max-w-xs text-[#4a5a86]">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-[#e3e9f7] bg-white">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Who are the cards for?</h2>
            <p className="mt-3 text-[#4a5a86]">Choose your type of organisation to start there.</p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ORG_TYPES.map((org) => {
                const Icon = ORG_ICONS[org.id];
                return (
                  <li key={org.id}>
                    <button type="button" onClick={() => tryDemo(`/mockups/organization/${org.id}`)} disabled={loading}
                      className={`flex h-full w-full items-center gap-3 rounded-2xl border border-[#dbe4f7] p-4 text-left font-semibold transition hover:border-[#0a63e0] hover:bg-[#eef3ff] ${RING}`}>
                      <Icon className="size-6 shrink-0 text-[#0a63e0]" aria-hidden="true" />
                      <span className="text-sm">{org.label.replace(/ Organizations$/, "")}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-16 px-5 py-16">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Common questions</h2>
          <div className="mt-8 divide-y divide-[#dbe4f7] border-y border-[#dbe4f7]">
            {FAQS.map(([q, a]) => (
              <details key={q} className="group">
                <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-bold [&::-webkit-details-marker]:hidden ${RING}`}>
                  {q}
                  <ChevronDown className="size-5 shrink-0 text-[#0a63e0] transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                </summary>
                <p className="pb-5 pr-9 text-[#4a5a86]">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="px-5 pb-16 text-center">
          <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">Make your first card today</h2>
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button type="button" onClick={() => tryDemo()} disabled={loading} className={`${PRIMARY} h-14 px-8`}>{demoLabel} {demoIcon}</button>
            <a href={WA} target="_blank" rel="noopener noreferrer" className={`inline-flex h-14 items-center gap-2 rounded-full px-6 font-semibold hover:bg-[#eef3ff] ${RING}`}>
              <MessageCircle className="size-5 text-[#16a34a]" aria-hidden="true" /> Ask on WhatsApp
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e3e9f7] px-5 pb-24 pt-6 text-center text-sm text-[#4a5a86] md:pb-6">
        SolvItUp ID Card Maker
      </footer>

      {/* phone par scroll karne ke baad bhi demo button haath ke paas */}
      {showBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#dbe4f7] bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
          <button type="button" onClick={() => tryDemo()} disabled={loading} className={`${PRIMARY} h-12 w-full`}>{demoLabel} {demoIcon}</button>
        </div>
      )}

      {modal && <DemoModal mode={modal} onClose={closeModal} onStarted={onStarted} onUsed={onUsed} />}
    </div>
  );
}