import type { Extra } from "./orgRender";

// "Bright Future" template: background art + alag alag movable elements (Create Template mein sab edit hota hai)
// art 1024 x 1536 reference ke coordinates mein, card 1000 x 1585
const NAVY = "#04275c", YELLOW = "#ffd60a", SKY = "#38a8f5", PALE = "#90d0fb";
const X = 1000 / 1024, Y = 1585 / 1536;

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return { c, ctx: c.getContext("2d")! };
}

export function brightBackground() {
  const { c, ctx } = canvas(1000, 1585);
  ctx.scale(X, Y);
  const path = (p: string, color: string) => { ctx.fillStyle = color; ctx.fill(new Path2D(p)); };
  const text = (t: string, x: number, y: number, size: number, color = "#0a0a0a", weight = 500, align: CanvasTextAlign = "left", max = 900, style = "") => {
    ctx.font = `${style} ${weight} ${size}px Arial, Helvetica, sans-serif`;
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = "alphabetic";
    ctx.fillText(t, x, y, max);
  };
  const box = (x: number, y: number, w: number, h: number, r: number) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

  path("M0 0H1024V1536H0Z", "#fff");
  // upar: sky, yellow aur navy waves
  path("M0 318 C110 385 200 430 320 465 L320 500 C190 465 90 410 0 355Z", PALE);
  path("M0 262 C110 340 230 400 350 430 L350 462 C210 430 100 375 0 310Z", YELLOW);
  path("M660 370 C800 345 930 290 1024 245 V290 C930 340 800 390 660 410Z", YELLOW);
  path("M0 0H1024V248 C900 310 740 370 560 378 C330 392 130 345 0 262Z", NAVY);
  // neeche: waves
  path("M0 1365 C150 1450 360 1450 560 1400 C760 1350 920 1250 1024 1155 V1536 H0Z", PALE);
  path("M0 1385 C160 1465 380 1465 580 1420 C790 1370 930 1290 1024 1200 V1536 H0Z", SKY);
  path("M0 1400 C160 1475 390 1480 600 1430 C800 1380 940 1310 1024 1245 V1536 H0Z", NAVY);
  box(450, 35, 163, 34, 17); ctx.fillStyle = "#fff"; ctx.fill(); // lanyard slot

  // photo frame aur silhouette
  box(297, 323, 409, 454, 34); ctx.fillStyle = "#fff"; ctx.fill();
  box(305, 331, 393, 438, 27); ctx.fillStyle = "#e9ebf2"; ctx.fill();
  path("M501 440a80 85 0 1 0 1 0Z M350 769 C350 560 652 560 652 769Z", "#bfc3d4");
  box(302, 327, 400, 447, 30); ctx.strokeStyle = NAVY; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = "#111"; ctx.fillRect(80, 1362, 203, 3); // principal sign line
  return c.toDataURL("image/jpeg", 0.95);
}

function brightLogo() {
  const { c, ctx } = canvas(340, 410);
  ctx.scale(2, 2); ctx.translate(-75, -68);
  const path = (p: string, color: string) => { ctx.fillStyle = color; ctx.fill(new Path2D(p)); };
  ctx.strokeStyle = YELLOW; ctx.lineWidth = 7;
  ctx.stroke(new Path2D("M160 73 L242 101 V180 C240 225 200 255 160 272 C120 255 80 225 77 180 V101Z"));
  path("M108 125 Q135 112 156 135 V200 Q133 182 108 190Z M212 125 Q185 112 164 135 V200 Q187 182 212 190Z", "#fff");
  ctx.lineWidth = 5; ctx.stroke(new Path2D("M108 210 Q120 240 158 240 M212 210 Q200 240 162 240"));
  return c.toDataURL("image/png");
}

const text = (id: string, value: string, x: number, y: number, w: number, size: number, color: string, bold = true, align: "left" | "center" = "center"): Extra =>
  ({ id, type: "text", x, y, w, h: Math.round(size * 1.2), text: value, size, color, bold, align });
const field = (id: string, label: string, sample: string, el: Extra): Extra =>
  ({ ...el, id, input: { label, kind: "text", scope: "student", sample } });
const row = (id: string, label: string, caption: string, sample: string, y: number) =>
  field(id, label, sample, text(id, `${caption} : `, 98, y, 860, 36, "#0a0a0a", false, "left"));

export function brightElements(qrSrc: string): Extra[] {
  return [
    { id: "bf-logo", type: "image", x: 73, y: 72, w: 170, h: 205, src: brightLogo(), radius: 0 },
    text("bf-school1", "BRIGHT FUTURE", 250, 103, 690, 72, "#ffffff"),
    text("bf-school2", "PUBLIC SCHOOL", 260, 181, 670, 56, YELLOW),
    text("bf-tagline", "Knowledge Today, Success Tomorrow", 250, 252, 660, 32, "#ffffff", false),
    { id: "bf-photo", type: "image", kind: "photo", x: 298, y: 342, w: 384, h: 452, radius: 7, input: { label: "Photo", kind: "photo", scope: "student" } },
    text("bf-session1", "SESSION", 725, 468, 200, 36, NAVY),
    text("bf-session2", "2025-26", 725, 520, 200, 38, NAVY),
    { id: "bf-qr", type: "image", kind: "qr", x: 735, y: 603, w: 186, h: 186, radius: 0, text: "Bright Future Public School", src: qrSrc },
    field("bf-name", "Student Name", "AARAV SHARMA", text("", "", 40, 820, 920, 74, NAVY)),
    field("bf-class", "Class", "1st (B)", text("", "Class : ", 100, 904, 800, 46, NAVY)),
    row("bf-father", "Father Name", "Father’s Name", "Rajesh Sharma", 985),
    row("bf-mother", "Mother Name", "Mother’s Name", "Pooja Sharma", 1043),
    row("bf-dob", "DOB", "Date of Birth", "16-01-2017", 1102),
    row("bf-blood", "Blood Group", "Blood Group", "O+", 1161),
    row("bf-address", "Address", "Address", "123, Green Park, New Delhi – 110016", 1220),
    text("bf-principal", "Principal", 90, 1420, 210, 36, "#0a0a0a"),
    text("bf-idlabel", "ID No.", 640, 1423, 320, 36, "#ffffff"),
    field("bf-idno", "ID No.", "BFP-25-0019", text("", "", 640, 1473, 320, 36, "#ffffff")),
  ];
}