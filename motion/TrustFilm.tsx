import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";

// out of one — trust + paper film (9:16, 48 s), 4 Dec 2026.
// Built from the approved trust carousel (7 slides, line icons) and the paper post («ورق كانسون الفرنسي الفاخر»).
// Facts only: store/policy facts from the carousel, paper facts from Canson's sheets sent by the print shop.
// Brand rules: ivory / ink / burgundy, powder blue only as the small pill and status chips, no shadows,
// whole Arabic words animated (no letter splitting), no work numbers, no "1/1", the photos untouched (uniform scale + masks).
const IV = "#F3E7D5", INK = "#2A0F1E", BG = "#3B172A", BLUE = "#B6D2E7";
const MUTE_I = "rgba(243,231,213,.66)", MUTE_K = "rgba(42,15,30,.62)";

loadFont({ family: "TSD", url: staticFile("fonts/thmanyahserifdisplay-Regular.woff2") });
loadFont({ family: "TSS", url: staticFile("fonts/thmanyahsans-Medium.woff2"), weight: "500" });
loadFont({ family: "TSS", url: staticFile("fonts/thmanyahsans-Bold.woff2"), weight: "700" });

const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const ip = (t: number, r: [number, number], o: [number, number], e = OUT) =>
  interpolate(t, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const img = (n: string) => staticFile(n);

// scene starts (s) — cut points follow the in-house music's bar turns (motion_trust/cues.json)
export const S = { s1: 4.0, s2: 9.925, s3: 15.85, s4: 21.775, s5: 29.675, s6: 35.6, s7: 43.5, end: 48 };

const LOGO_R = 1564 / 5697;
const Logo: React.FC<{ w: number; x?: number; y: number; ivory?: boolean; o?: number }> = ({ w, x, y, ivory, o = 1 }) => (
  <Img src={img(ivory ? "img/logo-ivory.svg" : "img/logo-burgundy.svg")}
    style={{ position: "absolute", width: w, height: w * LOGO_R, left: x ?? 540 - w / 2, top: y, opacity: o }} />
);

// one line of words, revealed by a mask that slides up (words stay whole)
const Line: React.FC<{ t: number; t0: number; text: string; y: number; size: number; color: string; serif?: boolean;
  align?: "center" | "right"; w?: number; weight?: number; out?: number }> =
  ({ t, t0, text, y, size, color, serif, align = "center", weight = 500, out }) => {
    const p = ip(t, [t0, t0 + 0.55], [1, 0]);
    const o = out !== undefined ? ip(t, [out, out + 0.3], [1, 0], IO) : 1;
    return (
      <div style={{ position: "absolute", left: 90, right: align === "right" ? 150 : 90, top: y, height: size * 1.5, overflow: "hidden", opacity: o }}>
        <div dir="rtl" lang="ar" style={{ textAlign: align, fontFamily: serif ? "TSD" : "TSS", fontWeight: serif ? 400 : weight,
          fontSize: size, lineHeight: 1.45, color, whiteSpace: "nowrap", translate: `0 ${p * size * 1.5}px` }}>{text}</div>
      </div>
    );
  };

// thin line icons (same drawings as the carousel), drawn on with the stroke
const ICON: Record<string, string[]> = {
  verified: ["M36 8 L60 16 V34 C60 49 50 59 36 64 C22 59 12 49 12 34 V16 Z", "M25 36 l8 8 l15 -16"],
  pay: ["M12 16 H60 a4 4 0 0 1 4 4 V52 a4 4 0 0 1 -4 4 H12 a4 4 0 0 1 -4 -4 V20 a4 4 0 0 1 4 -4 Z", "M8 28 H64", "M16 46 H30"],
  camera: ["M12 22 H60 a4 4 0 0 1 4 4 V56 a4 4 0 0 1 -4 4 H12 a4 4 0 0 1 -4 -4 V26 a4 4 0 0 1 4 -4 Z", "M25 22 l5 -8 h12 l5 8", "M36 31 a10 10 0 1 1 0 20 a10 10 0 1 1 0 -20"],
  paper: ["M16 8 H46 L58 20 V64 H16 Z", "M46 8 V20 H58", "M24 34 H50 M24 43 H50 M24 52 H40"],
  frame: ["M9 9 H63 V63 H9 Z", "M19 19 H53 V53 H19 Z", "M9 9 l10 10 M63 9 l-10 10 M9 63 l10 -10 M63 63 l-10 -10"],
  photo: ["M8 12 H64 V60 H8 Z", "M12 54 l16 -18 l12 12 l8 -7 l12 13", "M48 20 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10"],
  deliver: ["M6 18 H42 V48 H6 Z", "M42 28 H54 L64 39 V48 H42", "M17 47 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10", "M53 47 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10"],
  check: ["M20 37 l11 11 l22 -24"],
};
const Icon: React.FC<{ k: string; t: number; t0: number; x: number; y: number; s: number; color: string; dur?: number }> =
  ({ k, t, t0, x, y, s, color, dur = 0.7 }) => {
    const d = ip(t, [t0, t0 + dur], [1, 0], IO);
    return (
      <svg viewBox="0 0 72 72" style={{ position: "absolute", left: x, top: y, width: s, height: s, overflow: "visible" }} fill="none"
        stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        {ICON[k].map((p, i) => <path key={i} d={p} pathLength={1} strokeDasharray={1} strokeDashoffset={d} />)}
      </svg>
    );
  };

// a surface that wipes in from the bottom (masks 0.5 s, bezier .65,0,.35,1)
const Surface: React.FC<{ t: number; t0: number; color: string; children: React.ReactNode }> = ({ t, t0, color, children }) => {
  const p = ip(t, [t0, t0 + 0.5], [100, 0], IO);
  return <AbsoluteFill style={{ background: color, clipPath: `inset(${p}% 0 0 0)` }}>{children}</AbsoluteFill>;
};

const Footer: React.FC<{ dark?: boolean; o?: number }> = ({ dark, o = 1 }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: "absolute", left: 90, right: 150, top: 1500, height: 6, borderTop: `1px solid ${dark ? "rgba(243,231,213,.45)" : "rgba(59,23,42,.55)"}`, borderBottom: `1px solid ${dark ? "rgba(243,231,213,.45)" : "rgba(59,23,42,.55)"}` }} />
    <div style={{ position: "absolute", left: 90, top: 1530, fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: dark ? MUTE_I : MUTE_K, direction: "ltr" }}>@outofone.sa</div>
    <div dir="rtl" style={{ position: "absolute", right: 150, top: 1520, fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: INK, background: BLUE, borderRadius: 40, padding: "8px 26px 10px" }}>للطلب، الرابط بالبايو</div>
  </div>
);

// ───────── 0 · open: the photo itself, then it grows its mat and its frame (the work), then the question ─────────
const S0: React.FC<{ t: number }> = ({ t }) => {
  const W = 500, H = W * 1.5;                                   // 003 is 2:3, shown whole
  const m = ip(t, [0, 0.8], [12, 0], IO);                       // the photo opens from the centre
  const mat = ip(t, [0.9, 1.6], [0, 40], IO), fr = ip(t, [1.3, 2.0], [0, 16], IO);
  const z = ip(t, [0, 4.0], [1.04, 1], Easing.linear);
  const cy = 800;
  return (
    <AbsoluteFill style={{ background: IV }}>
      <Logo w={240} y={228} o={ip(t, [0.3, 1.0], [0, 1])} />
      <div style={{ position: "absolute", left: 540 - W / 2 - mat - fr, top: cy - H / 2 - mat - fr, width: W + 2 * (mat + fr), height: H + 2 * (mat + fr),
        background: "#1E1B19", padding: fr, scale: String(z), clipPath: `inset(${m}% ${m}% ${m}% ${m}%)` }}>
        <div style={{ width: "100%", height: "100%", background: "#F7F1E6", padding: mat }}>
          <div style={{ width: W, height: H, overflow: "hidden" }}>
            <Img src={img("t/w003_photo.jpg")} style={{ width: W, height: H, display: "block" }} />
          </div>
        </div>
      </div>
      <Line t={t} t0={2.0} text="ليش تقدر تثق فينا؟" y={1290} size={86} color={BG} serif />
      <Line t={t} t0={2.5} text="صور من تصويرنا، تنطبع مرة وحدة بس." y={1430} size={34} color={MUTE_K} />
    </AbsoluteFill>
  );
};

// ───────── 1 · trust panel (dashboard cards) ─────────
const Card: React.FC<{ t: number; t0: number; y: number; h: number; children: React.ReactNode }> = ({ t, t0, y, h, children }) => {
  const a = ip(t, [t0, t0 + 0.6], [0, 1]);
  return (
    <div style={{ position: "absolute", left: 90, right: 150, top: y, height: h, border: "1.5px solid rgba(243,231,213,.35)", borderRadius: 28,
      opacity: a, translate: `0 ${(1 - a) * 60}px` }}>{children}</div>
  );
};
const Chip: React.FC<{ t: number; t0: number; text: string; fill?: boolean }> = ({ t, t0, text, fill }) => {
  const a = ip(t, [t0, t0 + 0.35], [0, 1]);
  return (
    <span style={{ display: "inline-block", direction: "ltr", unicodeBidi: "isolate", margin: "0 0 0 10px", padding: "5px 16px 7px", borderRadius: 30,
      fontFamily: "TSS", fontWeight: 500, fontSize: 24, color: fill ? INK : IV, background: fill ? BLUE : "transparent",
      border: fill ? "none" : "1.2px solid rgba(243,231,213,.45)", opacity: a, scale: String(0.8 + 0.2 * a) }}>{text}</span>
  );
};
const S1: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s1;
  const row = (t0: number, y: number, icon: string, title: string, sub: string, extra?: React.ReactNode) => (
    <Card t={t} t0={t0} y={y} h={300}>
      <Icon k={icon} t={t} t0={t0 + 0.2} x={714} y={44} s={96} color={IV} />
      <div dir="rtl" style={{ position: "absolute", right: 150, left: 30, top: 40, fontFamily: "TSD", fontSize: 54, color: IV, lineHeight: 1.25 }}>{title}</div>
      <div dir="rtl" style={{ position: "absolute", right: 150, left: 30, top: 122, fontFamily: "TSS", fontWeight: 500, fontSize: 28, color: MUTE_I, lineHeight: 1.45 }}>{sub}</div>
      <div dir="rtl" style={{ position: "absolute", right: 150, left: 30, top: 200 }}>{extra}</div>
    </Card>
  );
  return (
    <Surface t={t} t0={s} color={BG}>
      <Logo w={200} y={250} ivory o={ip(t, [s + 0.4, s + 0.9], [0, 1])} />
      <Line t={t} t0={s + 0.3} text="ليش تقدر تثق فينا؟" y={330} size={68} color={IV} serif />
      {row(s + 0.7, 500, "verified", "متجر موثّق على سلة", "بوثيقة عمل حر رسمية.",
        <><Chip t={t} t0={s + 1.6} text="FL-345836226" /><Chip t={t} t0={s + 1.9} text="✓ موثّق" fill /></>)}
      {row(s + 1.5, 830, "pay", "دفع آمن عبر سلة", "تدفع بالطريقة اللي تناسبك.",
        <>{["مدى", "Apple Pay", "Visa", "Mastercard", "STC Bank"].map((c, i) => <Chip key={c} t={t} t0={s + 2.3 + i * 0.12} text={c} />)}</>)}
      {row(s + 2.3, 1160, "camera", "كل صورة من تصويرنا", "صوّرناها بأنفسنا، ونعرف قصة كل لقطة.")}
      <div style={{ position: "absolute", left: 90 + 714, top: 1160 + 44, width: 96, height: 96, background: IV, opacity: ip(t, [s + 3.25, s + 3.3], [0, .5], Easing.linear) * ip(t, [s + 3.3, s + 3.55], [1, 0], Easing.linear) }} />
    </Surface>
  );
};

// ───────── 2 · how to be sure: the stamp, then the «اقتُني» status ─────────
const S2: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s2, hit = s + 1.4;
  const fall = ip(t, [hit - 0.15, hit], [1.7, 1], Easing.in(Easing.quad));
  const settle = t > hit ? 1 + 0.035 * Math.exp(-(t - hit) * 9) * Math.cos((t - hit) * 40) : fall;
  const so = ip(t, [hit - 0.15, hit - 0.05], [0, 1], Easing.linear);
  const backOut = ip(t, [s + 3.2, s + 3.6], [0, 1], IO);
  const sw = ip(t, [s + 4.6, s + 5.0], [0, 1], IO); // status switch
  return (
    <Surface t={t} t0={s} color={IV}>
      <Logo w={200} y={250} o={ip(t, [s + 0.4, s + 0.9], [0, 1])} />
      <Line t={t} t0={s + 0.3} text="كيف تتأكد إن طبعتك وحدة؟" y={330} size={66} color={BG} serif />
      {/* back of the print + the approved stamp */}
      <div style={{ opacity: 1 - backOut, translate: `${backOut * -120}px 0` }}>
        <div style={{ position: "absolute", left: 540 - 300, top: 520, width: 600, height: 720, background: "#EADCC6", border: "1.5px solid rgba(59,23,42,.25)" }} />
        <div dir="rtl" style={{ position: "absolute", left: 540 - 300, width: 600, top: 560, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 24, color: MUTE_K, opacity: ip(t, [s + 0.7, s + 1.1], [0, 1]) }}>ظهر الطبعة</div>
        <Img src={img("t/stamp.svg")} style={{ position: "absolute", width: 300, height: 300, left: 540 - 150, top: 760, opacity: so, scale: String(settle) }} />
        <Line t={t} t0={hit + 0.3} text="ختم ورقم بخط اليد، على ظهر كل طبعة." y={1300} size={36} color={BG} out={s + 3.1} />
      </div>
      {/* status card: available → اقتُني */}
      <div style={{ opacity: backOut, translate: `${(1 - backOut) * 120}px 0` }}>
        <div style={{ position: "absolute", left: 160, right: 220, top: 560, height: 560, border: "1.5px solid rgba(59,23,42,.3)", borderRadius: 28, background: "#F7EEDF" }}>
          <div style={{ position: "absolute", left: 40, right: 40, top: 40, height: 300, overflow: "hidden", borderRadius: 6, border: "1.2px dashed rgba(59,23,42,.35)" }}>
            <Img src={img("t/w002_photo.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 1 - sw }} />
          </div>
          <div dir="rtl" style={{ position: "absolute", right: 40, top: 380, fontFamily: "TSS", fontWeight: 700, fontSize: 30, color: INK }}>حالة العمل</div>
          <div style={{ position: "absolute", left: 40, top: 372, width: 260, height: 56, borderRadius: 30, border: "1.5px solid rgba(59,23,42,.35)", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 4, bottom: 4, left: 4 + sw * 126, width: 126, borderRadius: 26, background: sw > 0.5 ? BG : BLUE }} />
            <div style={{ position: "absolute", left: 0, width: 130, top: 10, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 22, color: INK, direction: "ltr" }}>available</div>
            <div style={{ position: "absolute", left: 130, width: 130, top: 10, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 24, color: sw > 0.5 ? IV : MUTE_K }}>اقتُني</div>
          </div>
          <div dir="rtl" style={{ position: "absolute", right: 40, left: 40, top: 470, fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: MUTE_K }}>{sw > 0.5 ? "ما تنعرض للبيع مرة ثانية." : "متاح في المتجر."}</div>
        </div>
        <Line t={t} t0={s + 3.6} text="بعد البيع تختفي من المتجر." y={1220} size={40} color={BG} serif />
      </div>
    </Surface>
  );
};

// ───────── 3 · poster or one print: many tiles collapse to one ─────────
const S3: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s3, k = s + 2.9;
  const cols = 7, rows = 6, tw = 92, th = 118, gx = 20, gy = 22;
  const gw = cols * tw + (cols - 1) * gx, x0 = 540 - gw / 2, y0 = 560;
  const tiles = [] as React.ReactNode[];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, a = ip(t, [s + 0.6 + i * 0.022, s + 0.9 + i * 0.022], [0, 1]);
    const centre = r === 2 && c === 3;
    const gone = centre ? 0 : ip(t, [k + (i % 5) * 0.03, k + 0.35 + (i % 5) * 0.03], [0, 1], IO);
    tiles.push(<div key={i} style={{ position: "absolute", left: x0 + c * (tw + gx), top: y0 + r * (th + gy), width: tw, height: th,
      border: "1.2px solid rgba(243,231,213,.5)", background: "rgba(243,231,213,.08)", opacity: a * (1 - gone) }} />);
  }
  // the centre tile grows into one framed work
  const g = ip(t, [k + 0.3, k + 1.2], [0, 1], IO);
  const cx = x0 + 3 * (tw + gx), cy = y0 + 2 * (th + gy);
  const W = tw + (420 - tw) * g, H = th + (560 - th) * g, L = cx + (540 - 210 - cx) * g, T0 = cy + (560 - cy) * g;
  return (
    <Surface t={t} t0={s} color={BG}>
      <Logo w={200} y={250} ivory o={ip(t, [s + 0.4, s + 0.9], [0, 1])} />
      <Line t={t} t0={s + 0.3} text="بوستر، ولا طبعة وحدة؟" y={330} size={68} color={IV} serif />
      {tiles}
      <div style={{ position: "absolute", left: L, top: T0, width: W, height: H, overflow: "hidden", opacity: g > 0 ? 1 : 0 }}>
        <Img src={img("t/w003_studio_sand.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <Line t={t} t0={s + 1.1} text="البوستر يُطبع بالآلاف، وتلقاه في بيوت كثيرة." y={1400} size={34} color={MUTE_I} out={k} />
      <Line t={t} t0={k + 0.9} text="طبعتنا تنطبع مرة وحدة بس." y={1180} size={50} color={IV} serif />
      <Line t={t} t0={k + 1.3} text="ما تلقاها إلا عندك." y={1270} size={34} color={MUTE_I} />
    </Surface>
  );
};

// ───────── 4 · from the camera to your wall: a pipeline ─────────
const S4: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s4;
  const nodes = [
    { k: "camera", label: "تصوير", x: 760 },
    { k: "paper", label: "ورق كانسون", x: 500 },
    { k: "frame", label: "برواز Albor", x: 240 },
  ];
  const line = ip(t, [s + 0.9, s + 4.6], [0, 1], Easing.linear);
  const step = (i: number) => s + 0.9 + i * 1.8;
  const framed = ip(t, [s + 4.0, s + 4.8], [0, 1], IO);
  const W = 800, Hp = W * 1717 / 2576, Hs = W * 0.75;
  return (
    <Surface t={t} t0={s} color={IV}>
      <Logo w={200} y={250} o={ip(t, [s + 0.4, s + 0.9], [0, 1])} />
      <Line t={t} t0={s + 0.3} text="من الكاميرا إلى جدارك" y={330} size={68} color={BG} serif />
      {/* track */}
      <div style={{ position: "absolute", left: 300, width: 480, top: 538, height: 2, background: "rgba(59,23,42,.18)" }} />
      <div style={{ position: "absolute", right: 300, width: 480 * line, top: 538, height: 2, background: BG }} />
      {nodes.map((n, i) => {
        const on = ip(t, [step(i), step(i) + 0.3], [0, 1]);
        return (
          <React.Fragment key={n.k}>
            <div style={{ position: "absolute", left: n.x - 50, top: 488, width: 100, height: 100, borderRadius: 60, background: on > 0.5 ? BG : IV, border: `1.5px solid ${BG}` }} />
            <Icon k={n.k} t={t} t0={step(i)} x={n.x - 30} y={508} s={60} color={on > 0.5 ? IV : BG} dur={0.5} />
            <div dir="rtl" style={{ position: "absolute", left: n.x - 110, width: 220, top: 606, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: BG, opacity: 0.4 + 0.6 * on }}>{n.label}</div>
          </React.Fragment>
        );
      })}
      {/* the photo, then the same photo framed (mask from the edges inward) */}
      <div style={{ position: "absolute", left: 540 - W / 2, top: 1040 - Hp / 2, width: W, height: Hp, opacity: ip(t, [s + 1.0, s + 1.5], [0, 1]) * (1 - framed) }}>
        <Img src={img("t/w002_photo.jpg")} style={{ width: W, height: Hp }} />
      </div>
      <div style={{ position: "absolute", left: 540 - W / 2, top: 1040 - Hs / 2, width: W, height: Hs, clipPath: `inset(${(1 - framed) * 50}% ${(1 - framed) * 50}%)` }}>
        <Img src={img("t/w002_studio_oak_green.jpg")} style={{ width: W, height: Hs, scale: String(ip(t, [s + 4.0, s + 7.9], [1.04, 1], Easing.linear)) }} />
      </div>
      <Line t={t} t0={s + 1.2} text="كل لقطة صوّرناها بأنفسنا." y={1380} size={36} color={BG} out={s + 3.9} />
      <Line t={t} t0={s + 4.6} text="ورق فاخر، وبرواز خشب إيطالي." y={1380} size={36} color={BG} />
    </Surface>
  );
};

// ───────── 5 · the paper: a spec board ─────────
const S5: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s5;
  const rows: [string, string, string][] = [
    ["السطح", "ناعم جدًا", "ملمس فني"],
    ["اللمعة", "خفيفة", "مطفي"],
    ["المادة", "خالي من الأحماض", "قطن خالص"],
    ["يناسب", "الملوّن والأبيض والأسود", "الملوّن والأبيض والأسود"],
    ["العمر", "مصمم يعيش سنين", "بمستوى المتاحف"],
  ];
  const top = 690, rh = 118;
  const hl = ip(t, [s + 1.4, s + 4.6], [0, rows.length - 1], Easing.inOut(Easing.quad));
  return (
    <Surface t={t} t0={s} color={BG}>
      <Logo w={200} y={250} ivory o={ip(t, [s + 0.4, s + 0.9], [0, 1])} />
      <Line t={t} t0={s + 0.3} text="ورق كانسون الفرنسي الفاخر" y={330} size={64} color={IV} serif />
      <Line t={t} t0={s + 0.6} text="نوعين، وزن كل واحد 310 جرام." y={430} size={32} color={MUTE_I} />
      {/* column heads */}
      {[["ورق نص لمعة", "Photo Lustre · الأساسي", 470], ["ورق مطفي", "Edition Etching Rag · خيار ثاني", 160]].map(([h, sub, x], i) => (
        <div key={h as string} dir="rtl" style={{ position: "absolute", left: x as number, width: 290, top: 540, textAlign: "right", opacity: ip(t, [s + 0.8 + i * 0.2, s + 1.2 + i * 0.2], [0, 1]) }}>
          <div style={{ fontFamily: "TSD", fontSize: 44, color: IV, lineHeight: 1.2 }}>{h}</div>
          <div style={{ fontFamily: "TSS", fontWeight: 500, fontSize: 20, color: MUTE_I, marginTop: 8, direction: "rtl" }}>{sub}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 90, right: 150, top: top + hl * rh, height: rh, background: "rgba(243,231,213,.07)", borderRadius: 14, opacity: ip(t, [s + 1.3, s + 1.6], [0, 1]) }} />
      {rows.map(([k, a, b], i) => {
        const o = ip(t, [s + 1.0 + i * 0.25, s + 1.45 + i * 0.25], [0, 1]);
        return (
          <div key={k} style={{ opacity: o, translate: `0 ${(1 - o) * 30}px` }}>
            <div style={{ position: "absolute", left: 90, right: 150, top: top + i * rh, borderTop: "1px solid rgba(243,231,213,.22)" }} />
            <div dir="rtl" style={{ position: "absolute", right: 150, width: 160, top: top + i * rh + 38, fontFamily: "TSS", fontWeight: 500, fontSize: 24, color: MUTE_I }}>{k}</div>
            <div dir="rtl" style={{ position: "absolute", left: 470, width: 290, top: top + i * rh + 32, fontFamily: "TSS", fontWeight: 500, fontSize: a.length > 16 ? 25 : 30, color: IV, whiteSpace: "nowrap" }}>{a}</div>
            <div dir="rtl" style={{ position: "absolute", left: 160, width: 290, top: top + i * rh + 32, fontFamily: "TSS", fontWeight: 500, fontSize: b.length > 16 ? 25 : 30, color: IV, whiteSpace: "nowrap" }}>{b}</div>
          </div>
        );
      })}
      <div dir="rtl" style={{ position: "absolute", left: 90, right: 150, top: top + 5 * rh + 26, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: MUTE_I, opacity: ip(t, [s + 3.2, s + 3.6], [0, 1]) }}>من مواصفات كانسون الرسمية.</div>
    </Surface>
  );
};

// ───────── 6 · how to order: a progress tracker ─────────
const S6: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s6;
  const steps = [
    { k: "photo", t: "اختر الصورة", d: "من المتجر، الرابط بالبايو." },
    { k: "frame", t: "حدّد المقاس والبرواز", d: "لون البرواز، ومع مات أو بدون." },
    { k: "pay", t: "ادفع عبر سلة", d: "ونعلمك أول ما نبدأ الطباعة." },
    { k: "deliver", t: "نوصّلها لك بأنفسنا", d: "داخل الرياض، خلال 5 إلى 7 أيام، والتوصيل مجاني." },
  ];
  const y0 = 520, gap = 225, at = (i: number) => s + 0.8 + i * 1.6;
  const fill = ip(t, [at(0) + 0.3, at(3) + 0.3], [0, 1], Easing.linear);
  const sizes = ["60 × 40", "75 × 50", "105 × 70"];
  const pick = Math.min(2, Math.floor(ip(t, [at(1) + 0.4, at(1) + 2.2], [0, 2.99], Easing.linear)));
  return (
    <Surface t={t} t0={s} color={IV}>
      <Logo w={200} y={250} o={ip(t, [s + 0.4, s + 0.9], [0, 1])} />
      <Line t={t} t0={s + 0.3} text="كيف تطلب طبعتك؟" y={330} size={68} color={BG} serif />
      <div style={{ position: "absolute", right: 199, width: 2, top: y0 + 50, height: gap * 3, background: "rgba(59,23,42,.15)" }} />
      <div style={{ position: "absolute", right: 199, width: 2, top: y0 + 50, height: gap * 3 * fill, background: BG }} />
      {steps.map((st, i) => {
        const on = ip(t, [at(i), at(i) + 0.35], [0, 1]);
        const y = y0 + i * gap;
        return (
          <div key={st.k} style={{ opacity: 0.25 + 0.75 * on }}>
            <div style={{ position: "absolute", right: 150, top: y, width: 100, height: 100, borderRadius: 60, background: on > 0.5 ? BG : IV, border: `1.5px solid ${BG}` }} />
            <Icon k={st.k} t={t} t0={at(i)} x={1080 - 150 - 80} y={y + 20} s={60} color={on > 0.5 ? IV : BG} dur={0.5} />
            <div dir="rtl" style={{ position: "absolute", right: 290, left: 90, top: y + 4, fontFamily: "TSD", fontSize: 46, color: BG, lineHeight: 1.2 }}>{st.t}</div>
            <div dir="rtl" style={{ position: "absolute", right: 290, left: 90, top: y + 70, fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: MUTE_K }}>{st.d}</div>
            {i === 1 && (
              <div dir="rtl" style={{ position: "absolute", right: 290, top: y + 118, display: "flex", gap: 12, opacity: on }}>
                {sizes.map((z, j) => (
                  <span key={z} style={{ direction: "ltr", fontFamily: "TSS", fontWeight: 500, fontSize: 22, padding: "4px 16px 6px", borderRadius: 30,
                    border: `1.2px solid ${BG}`, background: j === pick ? BG : "transparent", color: j === pick ? IV : BG }}>{z} سم</span>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <Footer o={ip(t, [s + 5.6, s + 6.1], [0, 1])} />
    </Surface>
  );
};

// ───────── 7 · the promise + end card ─────────
const S7: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s7;
  return (
    <Surface t={t} t0={s} color={BG}>
      <Line t={t} t0={s + 0.35} text="وعدنا لك" y={560} size={40} color={MUTE_I} />
      <Line t={t} t0={s + 0.55} text="ما تنطبع لغيرك. أبد." y={640} size={84} color={IV} serif />
      <Logo w={420} y={930} ivory o={ip(t, [s + 1.3, s + 2.0], [0, 1])} />
      <Line t={t} t0={s + 1.9} text="من صورة لقصة." y={1080} size={44} color={IV} serif />
      <div dir="rtl" style={{ position: "absolute", left: 540 - 170, width: 340, top: 1260, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 28, color: INK,
        background: BLUE, borderRadius: 40, padding: "10px 0 12px", opacity: ip(t, [s + 2.4, s + 2.8], [0, 1]) }}>للطلب، الرابط بالبايو</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: MUTE_I, direction: "ltr", opacity: ip(t, [s + 2.6, s + 3.0], [0, 1]) }}>@outofone.sa</div>
    </Surface>
  );
};

export const TrustFilm: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const on = (a: number, b: number) => t >= a && t < b;
  return (
    <AbsoluteFill style={{ background: IV }}>
      {on(0, S.s1 + 0.6) && <S0 t={t} />}
      {on(S.s1, S.s2 + 0.6) && <S1 t={t} />}
      {on(S.s2, S.s3 + 0.6) && <S2 t={t} />}
      {on(S.s3, S.s4 + 0.6) && <S3 t={t} />}
      {on(S.s4, S.s5 + 0.6) && <S4 t={t} />}
      {on(S.s5, S.s6 + 0.6) && <S5 t={t} />}
      {on(S.s6, S.s7 + 0.6) && <S6 t={t} />}
      {on(S.s7, S.end + 1) && <S7 t={t} />}
    </AbsoluteFill>
  );
};
