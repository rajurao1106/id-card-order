import Link from "next/link";
import { ArrowRight } from "lucide-react";

// ID Cards page ka hero. Image: public/id-card-hero.webp (transparent background)
export default function IdCardHero() {
  return (
    <section aria-labelledby="hero-title" className="mb-5 grid items-center gap-6 overflow-hidden rounded-3xl border border-[var(--line)] bg-[linear-gradient(115deg,var(--panel)_45%,var(--soft))] p-5 sm:p-8 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="order-2 text-center xl:order-1 xl:text-left">
        <h2 id="hero-title" className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl 2xl:text-5xl">
          School ID cards, designed and printed without the paperwork
        </h2>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[var(--muted)] xl:mx-0">
          Pick a design, send the school a link, and print the cards once their student details arrive.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center xl:justify-start">
          <Link href="/mockups/organization/educational#create" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#0a47c2] px-6 text-sm font-semibold text-white hover:bg-[#083a9f]">
            Design an ID card <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/mockups/organization/educational" className="flex min-h-12 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--panel)] px-6 text-sm font-semibold hover:border-[#0a47c2]">
            Add your school
          </Link>
        </div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/id-card-hero.webp" width={1536} height={1024} fetchPriority="high"
        alt="Student ID card on a blue lanyard, its back with a QR code, a pen holder and books"
        className="order-1 mx-auto h-auto w-full max-w-3xl xl:order-2" />
    </section>
  );
}