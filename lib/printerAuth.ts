import { ADMIN_COOKIE, isValidAdminSession } from "./adminAuth";
import { demoFromCookieHeader } from "./demoSession";
import { fullAccessDomain } from "./fullAccess";

// Orders dashboard: admin (password login) sab orders dekh sakta hai;
// demo wala printer sirf apne banaye orders dekh sakta hai. Demo khatam hone ke baad bhi purane orders khulte hain,
// par naya order nahi banta (expired: true).
export type Actor = { kind: "admin" } | { kind: "demo"; name: string; mobile: string; expired?: boolean };

function cookie(header: string | null, name: string) {
  const part = header?.split(";").map((p) => p.trim()).find((p) => p.startsWith(`${name}=`));
  return part ? part.slice(name.length + 1) : undefined;
}

export function getActor(request: Request): Actor | null {
  const header = request.headers.get("cookie");
  if (isValidAdminSession(cookie(header, ADMIN_COOKIE))) return { kind: "admin" };
  // full access domain se bina login orders sirf local development mein khulte hain.
  // Production mein admin login chahiye, warna har visitor students ka data dekh sakta hai.
  const domain = fullAccessDomain(request.headers);
  if (domain && process.env.NODE_ENV !== "production") return { kind: "demo", name: domain, mobile: `domain:${domain}` };
  const demo = demoFromCookieHeader(header);
  return demo.status === "none" ? null : { kind: "demo", name: demo.name, mobile: demo.mobile, expired: demo.status === "expired" };
}

export const canAccess = (actor: Actor, order: { ownerMobile?: string }) =>
  actor.kind === "admin" || (actor.kind === "demo" && order.ownerMobile === actor.mobile);