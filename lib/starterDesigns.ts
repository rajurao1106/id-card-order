// Create Template ke 10 ready designs: background drawing + har design ki text/photo/logo setting
import type { BgKind, CardStyle, PartAdj, PartKey } from "./idcardTypes";

export type Starter = {
  id: string;
  name: string;
  noLogo?: boolean;
  logo?: { x: number; y: number; r: number };
  style: Partial<CardStyle>;
  parts?: Partial<Record<PartKey, PartAdj>>;
};

const white: PartAdj = { dx: 0, dy: 0, s: 1, color: "#ffffff" };
const round: PartAdj = { dx: 0, dy: 0, s: 1, radius: 100 };
const header = { school: white, place: white, session: white };

const theme = (bg: BgKind, primary: string, secondary: string, extra: Partial<CardStyle> = {}): Partial<CardStyle> => ({
  bg, primary, secondary, heading: primary, nameColor: primary, text: "#222433", ...extra,
});

export const STARTERS: Starter[] = [
  { id: "spine", name: "Side Spine", style: theme("spine", "#1f3a5f", "#e0a63a") },
  { id: "arch", name: "Arch Crown", style: theme("arch", "#5b2a86", "#f2b5d4", { font: "trebuchet" }), parts: header },
  { id: "panel", name: "Night Panel", style: theme("panel", "#102a43", "#2cb1bc", { font: "verdana" }), parts: { ...header, name: white, class: { dx: 0, dy: 0, s: 1, color: "#2cb1bc" } } },
  { id: "dots", name: "Dot Matrix", style: theme("dots", "#0d6b57", "#f26a4b") },
  { id: "ribbon", name: "Name Ribbon", style: theme("ribbon", "#a4243b", "#d8973c", { font: "georgia" }), parts: { name: white } },
  { id: "peaks", name: "Sky Peaks", style: theme("peaks", "#1565c0", "#64b5f6"), parts: { session: white } },
  { id: "tint", name: "Soft Halo", style: theme("tint", "#c2571a", "#f3a35c", { font: "trebuchet" }), parts: { photo: round } },
  { id: "frame", name: "Classic Frame", style: theme("frame", "#4a1f24", "#b8913a", { font: "times" }) },
  { id: "orbit", name: "Orbit Circles", style: theme("orbit", "#3730a3", "#14b8a6"), logo: { x: 500, y: 165, r: 90 }, parts: { photo: round } },
  { id: "stripes", name: "Sport Stripes", style: theme("stripes", "#14532d", "#84cc16", { font: "verdana" }), parts: { session: white } },
  { id: "chevron", name: "Navy Chevron", style: theme("chevron", "#14305c", "#e3ab2f"), parts: { session: white } },
  { id: "rows", name: "Blue Rows", style: theme("rows", "#1433a6", "#4f8df5", { font: "verdana" }), parts: header },
  { id: "rings", name: "Teal Rings", style: theme("rings", "#0b6e6b", "#a8dcd9", { font: "trebuchet", text: "#ffffff", heading: "#ffffff", nameColor: "#ffffff" }), parts: { photo: round, class: { dx: 0, dy: 0, s: 1, color: "#06403e" }, signature: white, phone: white } },
  { id: "notebook", name: "School Fun", style: theme("notebook", "#8c2f2b", "#f2a93b", { font: "trebuchet" }) },
  { id: "blocks", name: "Warm Blocks", style: theme("blocks", "#8a4520", "#e8a15a", { font: "georgia", cardBg: "#fbeadd" }), parts: { session: white } },
];

type Ctx = CanvasRenderingContext2D;

const poly = (ctx: Ctx, color: string, points: [number, number][]) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
};
const circle = (ctx: Ctx, color: string, x: number, y: number, r: number) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};
const rect = (ctx: Ctx, color: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
};
const faded = (ctx: Ctx, alpha: number, draw: () => void) => {
  ctx.save();
  ctx.globalAlpha = alpha;
  draw();
  ctx.restore();
};
const slantStripes = (ctx: Ctx, color: string, W: number, height: number) => {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, height);
  ctx.clip();
  for (let x = -height; x < W; x += 130) poly(ctx, color, [[x, height], [x + height, 0], [x + height + 48, 0], [x + 48, height]]);
  ctx.restore();
};

// horizontal card: sab designs mein upar header band, har ek ka apna motif
function drawWide(ctx: Ctx, kind: BgKind, W: number, H: number, p: string, s: string) {
  rect(ctx, p, 0, 0, W, 235);
  if (kind === "chevron") { poly(ctx, s, [[0, 235], [W, 235], [W / 2, 275]]); }
  else if (kind === "rows") { rect(ctx, s, 0, 235, W, 14); }
  else if (kind === "rings") { rect(ctx, p, 0, 0, W, H); faded(ctx, 0.2, () => { circle(ctx, s, 557, 510, 330); circle(ctx, p, 557, 510, 290); circle(ctx, s, W, 0, 220); }); }
  else if (kind === "notebook") { ctx.strokeStyle = p; ctx.lineWidth = 56; ctx.strokeRect(0, 0, W, H); rect(ctx, s, 0, 235, W, 12); }
  else if (kind === "blocks") { poly(ctx, s, [[W - 300, 0], [W, 0], [W, 235]]); rect(ctx, p, 0, H - 24, W, 24); }
  else if (kind === "spine") { rect(ctx, p, 0, 0, 34, H); rect(ctx, s, 34, 235, 12, H - 235); }
  else if (kind === "arch") { ctx.fillStyle = p; ctx.beginPath(); ctx.moveTo(0, 225); ctx.quadraticCurveTo(W / 2, 300, W, 225); ctx.closePath(); ctx.fill(); }
  else if (kind === "panel") { rect(ctx, s, 0, 235, W, 16); rect(ctx, p, 0, H - 24, W, 24); }
  else if (kind === "dots") { for (let x = 1360; x < W; x += 38) for (let y = 30; y < 210; y += 38) circle(ctx, s, x, y, 6); }
  else if (kind === "ribbon") { rect(ctx, s, 0, 235, W, 20); poly(ctx, s, [[W - 260, H], [W, H - 120], [W, H]]); }
  else if (kind === "peaks") { faded(ctx, 0.55, () => poly(ctx, s, [[900, 235], [1180, 70], [1330, 160], [1460, 50], [W, 140], [W, 235]])); }
  else if (kind === "tint") { faded(ctx, 0.16, () => rect(ctx, s, 0, 235, 530, H - 235)); }
  else if (kind === "frame") { rect(ctx, s, 0, 235, W, 8); ctx.strokeStyle = s; ctx.lineWidth = 6; ctx.strokeRect(20, 20, W - 40, H - 40); }
  else if (kind === "orbit") { faded(ctx, 0.4, () => { circle(ctx, s, W - 90, 40, 170); circle(ctx, s, W, H, 210); }); }
  else if (kind === "stripes") { faded(ctx, 0.35, () => slantStripes(ctx, s, W, 235)); rect(ctx, s, 0, 235, W, 14); }
}

export const DESIGN_KINDS: readonly BgKind[] = ["spine", "arch", "panel", "dots", "ribbon", "peaks", "tint", "frame", "orbit", "stripes", "chevron", "rows", "rings", "notebook", "blocks"];

// portrait card 1000 x 1585; horizontal 1585 x 1000
export function drawDesignBg(ctx: Ctx, kind: BgKind, W: number, H: number, p: string, s: string) {
  ctx.save();
  if (W > H) {
    drawWide(ctx, kind, W, H, p, s);
  } else if (kind === "chevron") {
    poly(ctx, s, [[0, 0], [W, 0], [W, 196], [W / 2, 256], [0, 196]]);
    poly(ctx, p, [[0, 0], [W, 0], [W, 176], [W / 2, 236], [0, 176]]);
    poly(ctx, p, [[0, H - 30], [W / 2, H - 62], [W, H - 30], [W, H], [0, H]]);
  } else if (kind === "rows") {
    poly(ctx, s, [[0, 0], [W, 0], [W, 462], [0, 548]]);
    poly(ctx, p, [[0, 0], [W, 0], [W, 440], [0, 526]]);
    faded(ctx, 0.13, () => { for (let i = 0; i < 5; i++) rect(ctx, s, 60, 1094 + i * 62, W - 120, 54); });
    rect(ctx, p, 0, H - 22, W, 22);
  } else if (kind === "rings") {
    rect(ctx, p, 0, 0, W, H);
    const ring = (grow: number, alpha: number) => faded(ctx, alpha, () => {
      ctx.fillStyle = s;
      ctx.beginPath(); ctx.roundRect(325 - grow, 445 - grow, 350 + grow * 2, 466 + grow * 2, 175 + grow); ctx.fill();
    });
    ring(78, 0.14); ring(42, 0.28); ring(14, 0.75);
    faded(ctx, 0.3, () => { circle(ctx, s, W, 0, 200); circle(ctx, s, 0, H, 120); });
  } else if (kind === "notebook") {
    rect(ctx, p, 0, 0, W, H);
    for (let y = 70; y < H; y += 120) { circle(ctx, s, 20, y, 11); rect(ctx, s, W - 32, y + 40, 22, 22); }
    ctx.fillStyle = "#fffaf2";
    ctx.beginPath(); ctx.roundRect(40, 40, W - 80, H - 80, 36); ctx.fill();
    rect(ctx, s, 300, 424, 400, 8);
  } else if (kind === "blocks") {
    poly(ctx, p, [[W - 290, 0], [W, 0], [W, 250]]);
    poly(ctx, s, [[W - 370, 0], [W - 290, 0], [W, 250], [W, 320]]);
    poly(ctx, p, [[0, H - 34], [W, H - 34], [W, H], [0, H]]);
    poly(ctx, s, [[0, H - 52], [420, H - 52], [390, H - 34], [0, H - 34]]);
  } else if (kind === "spine") {
    rect(ctx, p, 0, 0, 40, H);
    rect(ctx, s, 40, 0, 14, H);
    faded(ctx, 0.12, () => circle(ctx, p, W, 0, 330));
    rect(ctx, s, W - 260, H - 18, 260, 18);
  } else if (kind === "arch") {
    ctx.fillStyle = p;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 440);
    ctx.quadraticCurveTo(W / 2, 620, 0, 440);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = s; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(0, 462); ctx.quadraticCurveTo(W / 2, 642, W, 462); ctx.stroke();
    rect(ctx, p, 0, H - 26, W, 26);
  } else if (kind === "panel") {
    rect(ctx, p, 0, 0, W, H);
    faded(ctx, 0.18, () => { circle(ctx, s, W, 200, 320); circle(ctx, s, 0, 820, 230); });
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.roundRect(36, 1090, W - 72, H - 1126, 40); ctx.fill();
  } else if (kind === "dots") {
    for (let x = 640; x < W; x += 40) for (let y = 130; y < 270; y += 40) circle(ctx, s, x, y, 6);
    for (let x = 30; x < 290; x += 40) for (let y = 1545; y < H; y += 30) circle(ctx, p, x, y, 5);
    rect(ctx, p, 0, 0, W, 34);
    rect(ctx, s, 380, 426, 240, 8);
  } else if (kind === "ribbon") {
    rect(ctx, p, 0, 0, W, 28);
    rect(ctx, s, 0, 40, W, 10);
    poly(ctx, p, [[0, 916], [W, 916], [W - 36, 958], [W, 1000], [0, 1000], [36, 958]]);
    rect(ctx, s, 0, H - 40, W, 10);
    rect(ctx, p, 0, H - 24, W, 24);
  } else if (kind === "peaks") {
    faded(ctx, 0.5, () => poly(ctx, s, [[0, 0], [W, 0], [W, 270], [770, 150], [560, 265], [300, 130], [0, 280]]));
    poly(ctx, p, [[0, 0], [W, 0], [W, 160], [820, 90], [640, 180], [420, 60], [190, 170], [0, 90]]);
    poly(ctx, p, [[560, H], [800, 1555], [900, 1570], [W, 1540], [W, H]]);
  } else if (kind === "tint") {
    faded(ctx, 0.14, () => rect(ctx, s, 0, 0, W, 678));
    faded(ctx, 0.35, () => circle(ctx, s, W / 2, 678, 250));
    rect(ctx, p, 0, 0, W, 20);
    rect(ctx, p, 330, H - 20, 340, 20);
  } else if (kind === "frame") {
    ctx.strokeStyle = p; ctx.lineWidth = 16; ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.strokeStyle = s; ctx.lineWidth = 4; ctx.strokeRect(46, 46, W - 92, H - 92);
    for (const [x, y] of [[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]]) poly(ctx, s, [[x, y - 24], [x + 24, y], [x, y + 24], [x - 24, y]]);
    rect(ctx, s, 300, 432, 400, 4);
  } else if (kind === "orbit") {
    faded(ctx, 0.22, () => { circle(ctx, p, 40, 30, 250); circle(ctx, s, 230, -20, 170); });
    faded(ctx, 0.22, () => { circle(ctx, s, W - 30, 640, 150); circle(ctx, p, W + 40, 780, 120); });
    faded(ctx, 0.14, () => circle(ctx, s, W, H, 260));
    faded(ctx, 0.14, () => circle(ctx, p, 0, H, 140));
  } else if (kind === "stripes") {
    rect(ctx, p, 0, 0, W, 230);
    faded(ctx, 0.35, () => slantStripes(ctx, s, W, 230));
    rect(ctx, s, 0, 230, W, 18);
    faded(ctx, 0.14, () => rect(ctx, s, 0, 1420, W, H - 1420));
    rect(ctx, p, 0, H - 22, W, 22);
  }
  ctx.restore();
}
