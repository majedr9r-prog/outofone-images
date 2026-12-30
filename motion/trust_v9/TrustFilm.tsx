import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";

// out of one — trust + paper film (9:16), v3 11 Dec 2026 (Majed's polish brief).
// v1 4 Dec 2026; v2 11 Dec with the new works (006, 004, 005) and the approved paper wording.
// v3: rendered at a true 60 fps (all timing in seconds); every scene grows out of an element of the scene before
// (no rectangles wiping in from the bottom); one continuous photo element from the photo to the framed work, with the
// mat and the frame revealed as their own layers; the zoom into the mat becomes the Canson page; the paper and the stamp
// settle without bounce; the Canson comparison is bigger, staged row by row, and has one more bar of time.
// Brand rules: ivory / ink / burgundy, powder blue only as the small pill and status chips, no shadows,
// whole Arabic words animated, no work numbers, no "1/1", photos untouched (uniform scale only, never re-cropped).
const IV = "#F3E7D5", INK = "#2A0F1E", BG = "#3B172A", BLUE = "#B6D2E7";
const MAT = "#F2F2F2";                                    // the white mat, sampled from the approved mockup
const FRAME_DARK = "#1E1B19";
const MUTE_I = "rgba(243,231,213,.66)", MUTE_K = "rgba(42,15,30,.62)";

loadFont({ family: "TSD", url: staticFile("fonts/thmanyahserifdisplay-Regular.woff2") });
loadFont({ family: "TSS", url: staticFile("fonts/thmanyahsans-Medium.woff2"), weight: "500" });
loadFont({ family: "TSS", url: staticFile("fonts/thmanyahsans-Bold.woff2"), weight: "700" });

const OUT = Easing.bezier(0.16, 1, 0.3, 1);      // entrances
const SETTLE = Easing.bezier(0.22, 1, 0.36, 1);  // moves that come to rest (no overshoot)
const IO = Easing.bezier(0.65, 0, 0.35, 1);      // masks, camera
const ip = (t: number, r: [number, number], o: [number, number], e = OUT) =>
  interpolate(t, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const img = (n: string) => staticFile(n);

// scene starts (s), on the music's bars / half bars (BAR 3.95 s); the Canson scene has one bar more than v2
export const S = { s1: 5.6, s2: 14.2, s3: 24.7, s4: 32.1, s5: 41.0, s6: 54.1, s7: 62.9, end: 68.75 };   // v9: Saudi-dialect lines (Mohammed), each scene starts its line 0.6 s in (S5: 1.0 s, S7: 1.0 s)   // v8: timed to Majed's 8-line script (Mohammed voice)   // v4: S2 has one bar more (the «اقتُني» page)
const TR = 0.8;                                   // every scene change takes 0.8 s

type Rect = { x: number; y: number; w: number; h: number; r: number };

const LOGO_R = 1564 / 5697;
const Logo: React.FC<{ w?: number; x?: number; y?: number; ivory?: boolean; o?: number }> = ({ w = 200, x, y = 250, ivory, o = 1 }) => (
  <Img src={img(ivory ? "img/logo-ivory.svg" : "img/logo-burgundy.svg")}
    style={{ position: "absolute", width: w, height: w * LOGO_R, left: x ?? 540 - w / 2, top: y, opacity: o }} />
);

// one line of whole words, revealed by a mask that slides up; optional calm exit
const Line: React.FC<{ t: number; t0: number; text: string; y: number; size: number; color: string; serif?: boolean;
  align?: "center" | "right"; weight?: number; out?: number }> =
  ({ t, t0, text, y, size, color, serif, align = "center", weight = 500, out }) => {
    const p = ip(t, [t0, t0 + 0.6], [1, 0]);
    const o = out !== undefined ? ip(t, [out, out + 0.35], [1, 0], IO) : 1;
    const dy = out !== undefined ? ip(t, [out, out + 0.35], [0, -24], IO) : 0;
    return (
      <div style={{ position: "absolute", left: 90, right: align === "right" ? 150 : 90, top: y + dy, height: size * 1.5, overflow: "hidden", opacity: o }}>
        <div dir="rtl" lang="ar" style={{ textAlign: align, fontFamily: serif ? "TSD" : "TSS", fontWeight: serif ? 400 : weight,
          fontSize: size, lineHeight: 1.45, color, whiteSpace: "nowrap", translate: `0 ${p * size * 1.5}px` }}>{text}</div>
      </div>
    );
  };

const ICON: Record<string, string[]> = {
  verified: ["M36 8 L60 16 V34 C60 49 50 59 36 64 C22 59 12 49 12 34 V16 Z", "M25 36 l8 8 l15 -16"],
  pay: ["M12 16 H60 a4 4 0 0 1 4 4 V52 a4 4 0 0 1 -4 4 H12 a4 4 0 0 1 -4 -4 V20 a4 4 0 0 1 4 -4 Z", "M8 28 H64", "M16 46 H30"],
  camera: ["M12 22 H60 a4 4 0 0 1 4 4 V56 a4 4 0 0 1 -4 4 H12 a4 4 0 0 1 -4 -4 V26 a4 4 0 0 1 4 -4 Z", "M25 22 l5 -8 h12 l5 8", "M36 31 a10 10 0 1 1 0 20 a10 10 0 1 1 0 -20"],
  paper: ["M16 8 H46 L58 20 V64 H16 Z", "M46 8 V20 H58", "M24 34 H50 M24 43 H50 M24 52 H40"],
  frame: ["M9 9 H63 V63 H9 Z", "M19 19 H53 V53 H19 Z", "M9 9 l10 10 M63 9 l-10 10 M9 63 l10 -10 M63 63 l-10 -10"],
  photo: ["M8 12 H64 V60 H8 Z", "M12 54 l16 -18 l12 12 l8 -7 l12 13", "M48 20 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10"],
  deliver: ["M6 18 H42 V48 H6 Z", "M42 28 H54 L64 39 V48 H42", "M17 47 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10", "M53 47 a5 5 0 1 1 0 10 a5 5 0 1 1 0 -10"],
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

const Footer: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ opacity: o }}>
    <div style={{ position: "absolute", left: 90, right: 150, top: 1500, height: 6, borderTop: "1px solid rgba(59,23,42,.55)", borderBottom: "1px solid rgba(59,23,42,.55)" }} />
    <div style={{ position: "absolute", left: 90, top: 1530, fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: MUTE_K, direction: "ltr" }}>@outofone.sa</div>
    <div dir="rtl" style={{ position: "absolute", right: 150, top: 1520, fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: INK, background: BLUE, borderRadius: 40, padding: "8px 26px 10px" }}>للطلب، الرابط بالبايو</div>
  </div>
);

// ───────── 0 · open: the photo, then it grows its mat and frame; the question ─────────
const W0 = 500, H0 = 750, CY0 = 800;                          // 001 «بين النخيل، مملكة» is 2:3, shown whole
const S0Work: React.FC<{ t: number; o?: number; sc?: number }> = ({ t, o = 1, sc = 1 }) => {
  const m = ip(t, [0, 0.8], [12, 0], IO);
  const mat = ip(t, [0.9, 1.6], [0, 40], SETTLE), fr = ip(t, [1.25, 1.95], [0, 16], SETTLE);
  const z = ip(t, [0, 4.0], [1.04, 1], Easing.out(Easing.quad)) * sc;
  return (
    <div style={{ position: "absolute", left: 540 - W0 / 2 - mat - fr, top: CY0 - H0 / 2 - mat - fr, width: W0 + 2 * (mat + fr), height: H0 + 2 * (mat + fr),
      background: FRAME_DARK, padding: fr, scale: String(z), opacity: o, clipPath: `inset(${m}% ${m}% ${m}% ${m}%)` }}>
      <div style={{ width: "100%", height: "100%", background: "#F7F1E6", padding: mat }}>
        <Img src={img("t/w001_photo.jpg")} style={{ width: W0, height: H0, display: "block" }} />
      </div>
    </div>
  );
};
const S0FrameRect: Rect = { x: 540 - W0 / 2 - 56, y: CY0 - H0 / 2 - 56, w: W0 + 112, h: H0 + 112, r: 0 };
// the question travels from the opening to the top of the trust panel as one element; it is drawn burgundy on the ivory
// page and ivory inside the growing burgundy page (two copies of the same line, split by the same mask, so it never blinks)
const Question: React.FC<{ t: number }> = ({ t }) => {
  const k = ip(t, [S.s1 + 0.1, S.s1 + 0.1 + TR], [0, 1], IO);
  const size = lerp(86, 68, k), y = lerp(1290, 330, k);
  const p = ip(t, [2.0, 2.6], [1, 0]);
  const line = (color: string) => (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, height: size * 1.5, overflow: "hidden" }}>
      <div dir="rtl" style={{ textAlign: "center", fontFamily: "TSD", fontSize: size, lineHeight: 1.45, color, whiteSpace: "nowrap", translate: `0 ${p * size * 1.5}px` }}>ليش تقدر تثق فينا؟</div>
    </div>
  );
  if (t < S.s1) return line(BG);
  return (
    <>
      {line(BG)}
      <AbsoluteFill style={{ clipPath: growClip(t, S.s1, S0FrameRect) }}>{line(IV)}</AbsoluteFill>
    </>
  );
};
const S0: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Logo o={ip(t, [0.3, 1.0], [0, 1])} />
    {t < S.s1 && <S0Work t={t} />}
    <Line t={t} t0={0.7} text="صورة نصوّرها…" y={1275} size={62} color={BG} serif out={S.s1 - 0.05} />
    <Line t={t} t0={2.5} text="وطبعة تكون لك وحدك." y={1375} size={62} color={BG} serif out={S.s1 - 0.05} />
  </>
);

// ───────── 1 · trust panel ─────────
const Card: React.FC<{ t: number; t0: number; y: number; h: number; children: React.ReactNode }> = ({ t, t0, y, h, children }) => {
  const a = ip(t, [t0, t0 + 0.7], [0, 1]);
  return (
    <div style={{ position: "absolute", left: 90, right: 150, top: y, height: h, border: "1.5px solid rgba(243,231,213,.35)", borderRadius: 28,
      opacity: a, translate: `0 ${(1 - a) * 48}px` }}>{children}</div>
  );
};
const Chip: React.FC<{ t: number; t0: number; text: string; fill?: boolean }> = ({ t, t0, text, fill }) => {
  const a = ip(t, [t0, t0 + 0.45], [0, 1]);
  return (
    <span style={{ display: "inline-block", direction: "ltr", unicodeBidi: "isolate", margin: "0 0 0 10px", padding: "5px 16px 7px", borderRadius: 30,
      fontFamily: "TSS", fontWeight: 500, fontSize: 24, color: fill ? INK : IV, background: fill ? BLUE : "transparent",
      border: fill ? "none" : "1.2px solid rgba(243,231,213,.45)", opacity: a, translate: `0 ${(1 - a) * 10}px` }}>{text}</span>
  );
};
const CAM = { x: 90 + 714 + 48, y: 500 + 44 + 48 };    // centre of the camera icon (S1 → S2 opens from here)
const S1: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s1;
  const row = (t0: number, y: number, icon: string, title: string, sub: string, extra?: React.ReactNode) => (
    <Card t={t} t0={t0} y={y} h={300}>
      <Icon k={icon} t={t} t0={t0 + 0.25} x={714} y={44} s={96} color={IV} />
      <div dir="rtl" style={{ position: "absolute", right: 150, left: 30, top: 40, fontFamily: "TSD", fontSize: 54, color: IV, lineHeight: 1.25 }}>{title}</div>
      <div dir="rtl" style={{ position: "absolute", right: 150, left: 30, top: 122, fontFamily: "TSS", fontWeight: 500, fontSize: 28, color: MUTE_I, lineHeight: 1.45 }}>{sub}</div>
      <div dir="rtl" style={{ position: "absolute", right: 150, left: 30, top: 200 }}>{extra}</div>
    </Card>
  );
  return (
    <>
      <Logo ivory />
      <Line t={t} t0={s + 0.45} text="ليش تقدر تثق فينا؟" y={330} size={68} color={IV} serif />
      {row(s + 1.7, 500, "camera", "كل صورة من تصويرنا", "صوّرناها بأنفسنا، ونعرف قصة كل لقطة.")}
      {row(s + 4.05, 830, "verified", "متجر موثّق على سلة", "بوثيقة عمل حر رسمية.",
        <><Chip t={t} t0={s + 4.75} text="FL-345836226" /><Chip t={t} t0={s + 4.95} text="✓ موثّق" fill /></>)}
      {row(s + 6.0, 1160, "pay", "تطلب وتدفع عن طريق سلة", "بالطريقة اللي تناسبك.",
        <>{["مدى", "Apple Pay", "Visa", "Mastercard", "STC Bank"].map((c, i) => <Chip key={c} t={t} t0={s + 6.7 + i * 0.1} text={c} />)}</>)}
    </>
  );
};

// ───────── 2 · how to be sure: the paper, the stamp, then the «اقتُني» status ─────────
const PILL: Rect = { x: 160 + 40 + 130, y: 560 + 462 + 4, w: 126, h: 48, r: 24 };   // the burgundy «اقتُني» thumb (S2 → S3)
const S2: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s2, v = s + 0.6, hit = v + 0.9;            // v: the spoken line starts
  const pin = ip(t, [s + 0.45, s + 1.05], [0, 1], SETTLE);                   // the sheet: one element, short move, then still
  const so = ip(t, [hit - 0.06, hit + 0.06], [0, 1], Easing.linear);
  const press = ip(t, [hit - 0.06, hit + 0.3], [1.03, 1], SETTLE);           // a very light press, then still
  const sw0 = v + 2.85, backOut = ip(t, [sw0, sw0 + 0.7], [0, 1], IO);
  const sw = ip(t, [v + 6.0, v + 6.45], [0, 1], IO);          // on «اقتُني»
  const acq = ip(t, [v + 6.3, v + 6.9], [0, 1]);
  return (
    <>
      <Logo />
      <Line t={t} t0={s + 0.3} text="كيف تتأكد إن طبعتك وحدة؟" y={330} size={66} color={BG} serif />
      <div style={{ opacity: 1 - backOut, translate: `${backOut * -90}px 0` }}>
        <div style={{ opacity: pin, translate: `0 ${(1 - pin) * 40}px` }}>
          <div style={{ position: "absolute", left: 540 - 300, top: 520, width: 600, height: 720, background: "#EADCC6", border: "1.5px solid rgba(59,23,42,.25)" }} />
          <div dir="rtl" style={{ position: "absolute", left: 540 - 300, width: 600, top: 560, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 24, color: MUTE_K }}>ظهر الطبعة</div>
        </div>
        <Img src={img("t/stamp.svg")} style={{ position: "absolute", width: 300, height: 300, left: 540 - 150, top: 760, opacity: so, scale: String(press) }} />
        <Line t={t} t0={v} text="كل طبعة نختمها ونكتب رقمها بيدنا." y={1300} size={38} color={BG} />
      </div>
      <div style={{ opacity: backOut, translate: `${(1 - backOut) * 90}px 0` }}>
        <div style={{ position: "absolute", left: 160, right: 220, top: 560, height: 640, border: "1.5px solid rgba(59,23,42,.3)", borderRadius: 28, background: "#F7EEDF" }}>
          <div style={{ position: "absolute", left: 50, right: 50, top: 40, height: 400, overflow: "hidden", borderRadius: 6 }}>
            <Img src={img("t/w004_photo.jpg")} style={{ width: 600, height: 400, display: "block", opacity: 1 - sw }} />
          </div>
          <div style={{ position: "absolute", left: 50, right: 50, top: 40, height: 400, borderRadius: 6, border: "1.2px dashed rgba(59,23,42,.35)", opacity: sw }} />
          {/* as on the store's «اقتُني» page: the work's name, no picture */}
          <div style={{ position: "absolute", left: 50, right: 50, top: 40, height: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10,
            opacity: acq, translate: `0 ${(1 - acq) * 14}px` }}>
            <div style={{ fontFamily: "TSD", fontSize: 52, color: BG, direction: "ltr" }}>Deux Ciels</div>
            <div dir="rtl" style={{ fontFamily: "TSS", fontWeight: 700, fontSize: 28, color: BG }}>اقتُني</div>
          </div>
          <div dir="rtl" style={{ position: "absolute", right: 40, top: 470, fontFamily: "TSS", fontWeight: 700, fontSize: 30, color: INK }}>حالة العمل</div>
          <div style={{ position: "absolute", left: 40, top: 462, width: 260, height: 56, borderRadius: 30, border: "1.5px solid rgba(59,23,42,.35)", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 4, bottom: 4, left: 4 + sw * 126, width: 126, borderRadius: 26, background: interpolateColors(sw, [0, 1], [BLUE, BG]) }} />
            <div style={{ position: "absolute", left: 0, width: 130, top: 10, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 22, color: INK, direction: "ltr" }}>available</div>
            <div style={{ position: "absolute", left: 130, width: 130, top: 10, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 24, color: interpolateColors(sw, [0, 1], [MUTE_K, IV]) }}>اقتُني</div>
          </div>
          <div dir="rtl" style={{ position: "absolute", right: 40, left: 40, top: 560, fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: MUTE_K }}>{sw > 0.5 ? "انتقل لصفحة «اقتُني»." : "متاح في المتجر."}</div>
        </div>
        <Line t={t} t0={v + 3.05} text="وإذا اقتنيتها…" y={1250} size={44} color={BG} serif out={v + 4.05} />
        <Line t={t} t0={v + 4.2} text="تتغيّر حالتها في الموقع لـ «اقتُني»" y={1250} size={44} color={BG} serif />
        <Line t={t} t0={v + 7.25} text="وما نطبعها مرة ثانية. أبد." y={1335} size={34} color={MUTE_K} />
      </div>
    </>
  );
};

// ───────── 3 · poster or one print: many tiles collapse to one ─────────
const S3W: Rect = { x: 160, y: 560, w: 760, h: 570, r: 0 };          // the framed work at rest (mockup 4:3, shown whole)
const TILE = { cols: 7, rows: 6, tw: 92, th: 118, gx: 20, gy: 22 };
const tileX0 = 540 - (TILE.cols * TILE.tw + (TILE.cols - 1) * TILE.gx) / 2, tileY0 = 560;
const K3 = 2.5;                                                      // tiles collapse just before «نطبعها مرة وحدة»
const S3Work: React.FC<{ t: number; o?: number; sc?: number }> = ({ t, o = 1, sc = 1 }) => {
  const k = S.s3 + K3;
  const g = ip(t, [k + 0.3, k + 1.2], [0, 1], SETTLE);
  const cx = lerp(tileX0 + 3 * (TILE.tw + TILE.gx) + TILE.tw / 2, S3W.x + S3W.w / 2, g);
  const cy = lerp(tileY0 + 2 * (TILE.th + TILE.gy) + TILE.th / 2, S3W.y + S3W.h / 2, g);
  const w = lerp(TILE.tw, S3W.w, g), h = w * 0.75;                     // uniform scale: the picture is never re-cropped
  const drift = ip(t, [k + 1.2, S.s4], [1, 1.015], Easing.linear);
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, opacity: ip(t, [k + 0.3, k + 0.5], [0, 1], Easing.linear) * o, scale: String(drift * sc) }}>
      <Img src={img("t/w005_studio_dark_sand.jpg")} style={{ width: "100%", height: "100%", display: "block" }} />
    </div>
  );
};
const S3: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s3, k = s + K3, v = s + 0.6;
  const tiles = [] as React.ReactNode[];
  for (let r = 0; r < TILE.rows; r++) for (let c = 0; c < TILE.cols; c++) {
    const i = r * TILE.cols + c, a = ip(t, [s + 0.5 + i * 0.022, s + 0.9 + i * 0.022], [0, 1]);
    const centre = r === 2 && c === 3;
    const gone = centre ? ip(t, [k + 0.3, k + 0.6], [0, 1], Easing.linear) : ip(t, [k + (i % 5) * 0.04, k + 0.4 + (i % 5) * 0.04], [0, 1], IO);
    tiles.push(<div key={i} style={{ position: "absolute", left: tileX0 + c * (TILE.tw + TILE.gx), top: tileY0 + r * (TILE.th + TILE.gy), width: TILE.tw, height: TILE.th,
      border: "1.2px solid rgba(243,231,213,.5)", background: "rgba(243,231,213,.08)", opacity: a * (1 - gone), scale: String(1 - 0.08 * gone) }} />);
  }
  return (
    <>
      <Logo ivory />
      <Line t={t} t0={s + 0.3} text="بوستر، ولا طبعة وحدة؟" y={330} size={68} color={IV} serif />
      {tiles}
      {t < S.s4 && <S3Work t={t} />}
      <Line t={t} t0={v} text="لحظة شفناها وصوّرناها…" y={1400} size={38} color={MUTE_I} out={k} />
      <Line t={t} t0={v + 2.1} text="نطبعها مرة وحدة بس…" y={1180} size={52} color={IV} serif />
      <Line t={t} t0={v + 4.1} text="عشان تصير جزء من مكانك." y={1275} size={36} color={MUTE_I} />
    </>
  );
};

// ───────── 4 · from the camera to your wall; one photo element becomes the framed work ─────────
const P_W0 = 800, P_CY = 1040;
const P_W1 = 620, P_H1 = P_W1 * 1717 / 2576;                          // the photo at rest inside the frame
const MAT_W = P_W1 * 80 / 1212, FR_W = P_W1 * 34 / 1212;              // mat and frame in the mockup's real proportions
const S4: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s4, v = s + 0.6, a = v + 5.5;                            // the photo moves into its frame on «وبرواز خشب إيطالي»
  const nodes = [{ k: "camera", label: "تصوير", x: 760 }, { k: "paper", label: "ورق كانسون", x: 500 }, { k: "frame", label: "برواز Albor", x: 240 }];
  const step = (i: number) => [v + 0.1, v + 4.3, v + 5.9][i];       // تصوير · كانسون · برواز, as each is spoken
  const line = ip(t, [step(0) + 0.2, step(2) + 0.2], [0, 1], Easing.linear);
  // S4 → S5 in two overlapping moves: a short push toward the bottom mat (≈2.2×), then the mat opens up and becomes the page:
  // everything above the mat slides up, everything below slides down, and the mat between them fills the screen.
  const k1 = ip(t, [S.s5, S.s5 + 0.5], [0, 1], Easing.bezier(0.45, 0, 0.55, 1));
  const k2 = ip(t, [S.s5 + 0.3, S.s5 + 0.95], [0, 1], Easing.bezier(0.5, 0, 0.3, 1));
  const Z1 = 2.2, zs = Math.exp(Math.log(Z1) * k1);
  const fx = 540, fy = P_CY + P_H1 / 2 + MAT_W / 2;
  const ty = (960 - fy) * k1, cutY = fy + ty, U = 1000 * k2;
  const uiOut = ip(t, [S.s5, S.s5 + 0.3], [1, 0], IO);
  // photo: one element; its size eases from the open photo to its place inside the frame (0.8 s, soft settle)
  const pk = ip(t, [a, a + 0.8], [0, 1], SETTLE);
  const pw = lerp(P_W0, P_W1, pk), ph = pw * 1717 / 2576;        // 002 «El Carreró», 3:2
  const pm = ip(t, [a + 0.2, a + 0.8], [0, 1], SETTLE), pf = ip(t, [a + 0.4, a + 1.0], [0, 1], SETTLE);
  const m = MAT_W * pm, f = FR_W * pf;
  const drift = ip(t, [a + 1.0, S.s5], [1, 1.012], Easing.linear);
  const matCol = interpolateColors(k2, [0, 1], [MAT, IV]);
  const rect = (pad: number): React.CSSProperties => ({ position: "absolute", left: 540 - pw / 2 - pad, top: P_CY - ph / 2 - pad, width: pw + 2 * pad, height: ph + 2 * pad });
  return (
    <>
      <div style={{ opacity: uiOut }}>
        <Line t={t} t0={s + 0.45} text="من عدستنا لين جدارك" y={330} size={68} color={BG} serif />
        <div style={{ position: "absolute", left: 300, width: 480, top: 538, height: 2, background: "rgba(59,23,42,.18)", opacity: ip(t, [s + 0.5, s + 1.0], [0, 1]) }} />
        <div style={{ position: "absolute", right: 300, width: 480 * line, top: 538, height: 2, background: BG }} />
        {nodes.map((n, i) => {
          const on = ip(t, [step(i), step(i) + 0.4], [0, 1]);
          const vis = ip(t, [s + 0.5 + i * 0.1, s + 1.0 + i * 0.1], [0, 1]);
          return (
            <div key={n.k} style={{ opacity: vis, translate: `0 ${(1 - vis) * 16}px` }}>
              <div style={{ position: "absolute", left: n.x - 50, top: 488, width: 100, height: 100, borderRadius: 60, background: interpolateColors(on, [0, 1], [IV, BG]), border: `1.5px solid ${BG}` }} />
              <Icon k={n.k} t={t} t0={step(i)} x={n.x - 30} y={508} s={60} color={on > 0.5 ? IV : BG} dur={0.5} />
              <div dir="rtl" style={{ position: "absolute", left: n.x - 110, width: 220, top: 606, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: BG, opacity: 0.4 + 0.6 * on }}>{n.label}</div>
            </div>
          );
        })}
        <Line t={t} t0={v + 2.15} text="نهتم بكل تفصيلة." y={1380} size={38} color={BG} out={v + 4.1} />
        <Line t={t} t0={v + 4.3} text="ورق فني من كانسون، وبرواز خشب إيطالي." y={1380} size={36} color={BG} />
      </div>
      {/* the work: frame layer, mat layer, photo layer; one group, split at the bottom mat when it opens up */}
      {[0, 1].map((half) => (
        <div key={half} style={{ position: "absolute", inset: 0, translate: `0 ${half ? U : -U}px`,
          clipPath: U > 0.01 ? (half ? `inset(${cutY}px 0 0 0)` : `inset(0 0 ${1920 - cutY}px 0)`) : undefined, display: U > 0.01 || half === 0 ? "block" : "none" }}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: `${fx}px ${fy}px`, transform: `translateY(${ty}px) scale(${zs * drift})` }}>
            {f > 0.01 && <div style={{ ...rect(m + f), boxSizing: "border-box", borderStyle: "solid", borderWidth: f,
              borderImage: `url(${img("t/frame_oak_w006.png")}) 32 stretch` }} />}
            {m > 0.01 && <div style={{ ...rect(m), background: matCol }} />}
            <div style={{ ...rect(0), opacity: ip(t, [s + 1.0, s + 1.6], [0, 1]) }}>
              <Img src={img("t/w002_photo.jpg")} style={{ width: "100%", height: "100%", display: "block" }} />
            </div>
          </div>
        </div>
      ))}
      {U > 0.01 && <div style={{ position: "absolute", left: 0, right: 0, top: cutY - U - 1, height: 2 * U + 2, background: matCol }} />}
      <Logo />
    </>
  );
};

// ───────── 5 · the paper: Canson, a staged comparison on the mat-turned-page ─────────
const S5: React.FC<{ t: number; out: number }> = ({ t, out }) => {
  const s = S.s5;
  const rows: [string, string, string][] = [
    ["السطح", "ناعم جدًا", "ملمس فني"],
    ["اللمعة", "خفيفة", "مطفي"],
    ["اللون", "أبيض ناصع، يبرز الألوان", "لون الورق يثبت مع السنين"],
    ["المادة", "خالي من الأحماض", "قطن خالص"],
    ["يميّزه", "فاز بجائزة ⁦TIPA 2015⁩", "بجودة المتاحف"],
  ];
  const v = s + 1.0;                                                  // the spoken line starts as the page settles
  const top = 760, rh = 128, RT = [1.0, 1.9, 2.9, 4.6, 6.0], R0 = v + RT[0], RS = 1.6;   // each row as it is spoken
  const rowIn = (i: number) => v + RT[i];
  const allOn = ip(t, [rowIn(4) + RS, rowIn(4) + RS + 0.6], [0, 1], IO);
  const band = interpolate(t, [R0, ...[1, 2, 3, 4].flatMap((i) => [rowIn(i) - 0.35, rowIn(i)])],
    [0, ...[1, 2, 3, 4].flatMap((i) => [i - 1, i])], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: IO });
  const exitG = (g: number): React.CSSProperties => {
    const k = ip(t, [out + g * 0.08, out + g * 0.08 + 0.4], [0, 1], IO);
    return { opacity: 1 - k, translate: `0 ${-36 * k}px` };
  };
  const head = (i: number) => ip(t, [s + 1.6 + i * 0.2, s + 2.2 + i * 0.2], [0, 1]);
  return (
    <>
      <Logo />
      <div style={exitG(0)}>
        <Line t={t} t0={s + 0.75} text="ورق Canson" y={330} size={84} color={BG} serif />
        <Line t={t} t0={s + 0.95} text="براند فرنسي منذ 1557" y={462} size={36} color={MUTE_K} />
        <Line t={t} t0={v + 7.6} text="نوعين، كل واحد 310 جرام." y={516} size={36} color={MUTE_K} />
      </div>
      <div style={exitG(1)}>
        {([["نص لمعة", "Photo Lustre · الأساسي", 450], ["مطفي", "Edition Etching Rag · الخيار الثاني", 95]] as [string, string, number][]).map(([h, sub, x], i) => (
          <div key={h} dir="rtl" style={{ position: "absolute", left: x, width: 330, top: 620, textAlign: "right", opacity: head(i), translate: `0 ${(1 - head(i)) * 24}px` }}>
            <div style={{ fontFamily: "TSD", fontSize: 54, color: BG, lineHeight: 1.15 }}>{h}</div>
            <div style={{ fontFamily: "TSS", fontWeight: 500, fontSize: 24, color: MUTE_K, marginTop: 8, whiteSpace: "nowrap" }}>{sub}</div>
          </div>
        ))}
      </div>
      <div style={exitG(2)}>
        <div style={{ position: "absolute", left: 80, right: 140, top: top + band * rh, height: rh, background: "rgba(59,23,42,.07)", borderRadius: 16,
          opacity: ip(t, [R0, R0 + 0.4], [0, 1]) * (1 - allOn) }} />
        {rows.map(([k, a, b], i) => {
          const o = ip(t, [rowIn(i), rowIn(i) + 0.6], [0, 1]);
          const past = i < 4 ? ip(t, [rowIn(i + 1) - 0.2, rowIn(i + 1) + 0.3], [0, 1], IO) : 0;
          const dim = 1 - 0.38 * past * (1 - allOn);                   // the current row stays full; earlier rows rest a little quieter
          const cell = (txt: string, left: number) => (
            <div dir="rtl" style={{ position: "absolute", left, width: 330, top: top + i * rh, height: rh, display: "flex", alignItems: "center",
              fontFamily: "TSS", fontWeight: 500, fontSize: 34, lineHeight: 1.3, color: INK }}>{txt}</div>
          );
          return (
            <div key={k} style={{ opacity: o * dim, translate: `0 ${(1 - o) * 26}px` }}>
              <div style={{ position: "absolute", left: 90, right: 150, top: top + i * rh, borderTop: "1px solid rgba(59,23,42,.2)" }} />
              <div dir="rtl" style={{ position: "absolute", right: 150, width: 140, top: top + i * rh, height: rh, display: "flex", alignItems: "center",
                fontFamily: "TSS", fontWeight: 500, fontSize: 28, color: MUTE_K }}>{k}</div>
              {cell(a, 450)}
              {cell(b, 95)}
            </div>
          );
        })}
        <div dir="rtl" style={{ position: "absolute", left: 90, right: 150, top: top + 5 * rh + 22, textAlign: "center", fontFamily: "TSS", fontWeight: 700, fontSize: 30, color: INK,
          opacity: ip(t, [v + 10.4, v + 10.9], [0, 1]), translate: `0 ${ip(t, [v + 10.4, v + 10.9], [14, 0])}px` }}>وثنينهم ما فيهم أحماض.</div>
        <div dir="rtl" style={{ position: "absolute", left: 90, right: 150, top: top + 5 * rh + 72, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 24, color: MUTE_K,
          opacity: ip(t, [v + 10.7, v + 11.2], [0, 1]) }}>من مواصفات كانسون الرسمية.</div>
      </div>
    </>
  );
};

// ───────── 6 · how to order ─────────
const THUMBS: [string, number][] = [["006", 300], ["005", 300], ["004", 300], ["003", 133], ["002", 300], ["001", 133]];   // our six works, newest first, whole
const STEP4: Rect = { x: 1080 - 150 - 100, y: 520 + 3 * 225, w: 100, h: 100, r: 50 };   // the last step's circle (S6 → S7)
const S6: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s6 + 0.2;                                // enters while the paper comparison leaves (same page)
  const steps = [
    { k: "photo", t: "اختار الصورة اللي تعجبك", d: "من المتجر، الرابط بالبايو." },
    { k: "frame", t: "حدّد المقاس والبرواز", d: "لون البرواز، ومع مات أو بدون." },
    { k: "pay", t: "كمّل طلبك من الموقع", d: "وتدفع عبر سلة." },
    { k: "deliver", t: "نجهّزها ونوصّلها لك", d: "داخل الرياض، خلال 5 إلى 7 أيام، والتوصيل مجاني." },
  ];
  const y0 = 520, gap = 225, at = (i: number) => s + 0.4 + [0, 1.6, 3.3, 5.45][i];   // each step as it is spoken
  const fill = ip(t, [at(0) + 0.3, at(3) + 0.3], [0, 1], Easing.inOut(Easing.quad));
  const sizes = ["60 × 40", "75 × 50", "105 × 70"];
  const pk = ip(t, [at(1) + 0.4, at(1) + 2.2], [0, 2], Easing.inOut(Easing.quad));
  return (
    <>
      <Logo />
      <Line t={t} t0={s + 0.3} text="كيف تطلب طبعتك؟" y={330} size={68} color={BG} serif />
      <div style={{ position: "absolute", right: 199, width: 2, top: y0 + 50, height: gap * 3, background: "rgba(59,23,42,.15)", opacity: ip(t, [s + 0.5, s + 1.0], [0, 1]) }} />
      <div style={{ position: "absolute", right: 199, width: 2, top: y0 + 50, height: gap * 3 * fill, background: BG }} />
      {steps.map((st, i) => {
        const vis = ip(t, [s + 0.45 + i * 0.12, s + 1.0 + i * 0.12], [0, 1]);
        const on = ip(t, [at(i), at(i) + 0.45], [0, 1]);
        const y = y0 + i * gap;
        return (
          <div key={st.k} style={{ opacity: vis * (0.3 + 0.7 * on), translate: `0 ${(1 - vis) * 24}px` }}>
            <div style={{ position: "absolute", right: 150, top: y, width: 100, height: 100, borderRadius: 60, background: interpolateColors(on, [0, 1], [IV, BG]), border: `1.5px solid ${BG}` }} />
            <Icon k={st.k} t={t} t0={at(i)} x={1080 - 150 - 80} y={y + 20} s={60} color={on > 0.5 ? IV : BG} dur={0.5} />
            <div dir="rtl" style={{ position: "absolute", right: 290, left: 90, top: y + 4, fontFamily: "TSD", fontSize: 46, color: BG, lineHeight: 1.2 }}>{st.t}</div>
            <div dir="rtl" style={{ position: "absolute", right: 290, left: 90, top: y + 70, fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: MUTE_K }}>{st.d}</div>
            {i === 0 && (
              <div style={{ position: "absolute", right: 290, top: y + 118, display: "flex", flexDirection: "row-reverse", gap: 10 }}>
                {THUMBS.map(([n, w], j) => {
                  const a = ip(t, [at(0) + 0.1 + j * 0.08, at(0) + 0.5 + j * 0.08], [0, 1]);
                  const pick = ip(t, [at(0) + 0.9, at(0) + 1.2], [0, 1], IO) * (j === 0 ? 1 : 0);
                  return <div key={n} style={{ width: w * 0.3, height: 60, opacity: a, translate: `0 ${(1 - a) * 10}px`, outline: `${2 * pick}px solid ${BG}`, outlineOffset: 3 }}>
                    <Img src={img(`t/th_${n}.jpg`)} style={{ width: "100%", height: "100%", display: "block" }} /></div>;
                })}
              </div>
            )}
            {i === 1 && (
              <div dir="rtl" style={{ position: "absolute", right: 290, top: y + 118, display: "flex", gap: 12, opacity: on }}>
                {sizes.map((z, j) => {
                  const sel = Math.max(0, 1 - Math.abs(pk - j));
                  return (
                    <span key={z} style={{ direction: "ltr", fontFamily: "TSS", fontWeight: 500, fontSize: 22, padding: "4px 16px 6px", borderRadius: 30,
                      border: `1.2px solid ${BG}`, background: `rgba(59,23,42,${sel})`, color: interpolateColors(sel, [0, 1], [BG, IV]) }}>{z} سم</span>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
      <Footer o={ip(t, [s + 6.6, s + 7.1], [0, 1])} />
    </>
  );
};

// ───────── 7 · the promise + end card ─────────
const S7: React.FC<{ t: number }> = ({ t }) => {
  const s = S.s7;
  return (
    <>
      <Line t={t} t0={s + 0.4} text="وعدنا لك" y={560} size={40} color={MUTE_I} />
      <Line t={t} t0={s + 0.6} text="ما تنطبع لغيرك. أبد." y={640} size={84} color={IV} serif />
      <Logo w={420} y={930} ivory o={ip(t, [s + 0.85, s + 1.5], [0, 1])} />   {/* «آوت أوف ون» */}
      <Line t={t} t0={s + 2.35} text="من قصة لصورة." y={1080} size={44} color={IV} serif />
      <div dir="rtl" style={{ position: "absolute", left: 540 - 170, width: 340, top: 1260, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 28, color: INK,
        background: BLUE, borderRadius: 40, padding: "10px 0 12px", opacity: ip(t, [s + 3.0, s + 3.5], [0, 1]), translate: `0 ${ip(t, [s + 3.0, s + 3.5], [16, 0])}px` }}>للطلب، الرابط بالبايو</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: MUTE_I, direction: "ltr", opacity: ip(t, [s + 3.2, s + 3.7], [0, 1]) }}>@outofone.sa</div>
    </>
  );
};

// a page that grows out of an element of the page before (rounded rect or circle → full screen), never a block from an edge
const growClip = (t: number, t0: number, from?: Rect, circle?: { x: number; y: number }) => {
  const k = ip(t, [t0, t0 + TR], [0, 1], IO);
  if (k >= 1) return undefined;
  if (circle || !from) return `circle(${lerp(0, 2250, k)}px at ${circle?.x ?? 540}px ${circle?.y ?? 960}px)`;
  const x = lerp(from.x, 0, k), y = lerp(from.y, 0, k), w = lerp(from.w, 1080, k), h = lerp(from.h, 1920, k);
  return `inset(${y}px ${1080 - x - w}px ${1920 - y - h}px ${x}px round ${lerp(from.r, 0, k)}px)`;
};
const Grow: React.FC<{ t: number; t0: number; from?: Rect; color: string; fromColor?: string; circle?: { x: number; y: number }; children: React.ReactNode }> =
  ({ t, t0, from, color, fromColor, circle, children }) => {
    const k = ip(t, [t0, t0 + TR], [0, 1], IO);
    const bg = fromColor ? interpolateColors(k, [0, 1], [fromColor, color]) : color;
    return <AbsoluteFill style={{ background: bg, clipPath: growClip(t, t0, from, circle) }}>{children}</AbsoluteFill>;
  };

export const TrustFilm: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const on = (a: number, b: number) => t >= a && t < b;
  const tail = TR + 0.05;
  return (
    <AbsoluteFill style={{ background: IV }}>
      {/* 0 → 1: the work's frame bleeds out into the burgundy page; the work steps back; the question travels up */}
      {on(0, S.s1 + tail) && <S0 t={t} />}
      {on(S.s1, S.s2 + tail) && <Grow t={t} t0={S.s1} from={S0FrameRect} color={BG} fromColor={FRAME_DARK}><S1 t={t} /></Grow>}
      {on(S.s1, S.s1 + 0.7) && <S0Work t={t} o={ip(t, [S.s1, S.s1 + 0.32], [1, 0], IO)} sc={ip(t, [S.s1, S.s1 + 0.5], [1, 0.95], IO)} />}
      {/* 1 → 2: the ivory page opens from the camera icon */}
      {on(S.s2, S.s3 + tail) && <Grow t={t} t0={S.s2} circle={CAM} color={IV}><S2 t={t} /></Grow>}
      {/* 2 → 3: the burgundy «اقتُني» thumb grows into the next page */}
      {on(S.s3, S.s4 + tail) && <Grow t={t} t0={S.s3} from={PILL} color={BG}><S3 t={t} /></Grow>}
      {/* 3 → 4: the framed work's ivory wall becomes the page; the work steps back */}
      {on(S.s4, S.s5 + 1.0) && <Grow t={t} t0={S.s4} from={S3W} color={IV}><S4 t={t} /></Grow>}
      {on(S.s4, S.s4 + 0.7) && <S3Work t={t} o={ip(t, [S.s4 + 0.05, S.s4 + 0.4], [1, 0], IO)} sc={ip(t, [S.s4, S.s4 + 0.5], [1, 0.95], IO)} />}
      {/* 4 → 5: the camera pushes into the mat; the mat is the Canson page (S4 draws the push) */}
      {on(S.s5, S.s6 + 0.7) && <S5 t={t} out={S.s6 - 0.05} />}
      {/* 5 → 6: same page; the comparison leaves upward while the steps come in */}
      {on(S.s6, S.s7 + tail) && <S6 t={t} />}
      {/* 6 → 7: the last step's burgundy circle grows into the promise */}
      {on(S.s7, S.end + 1) && <Grow t={t} t0={S.s7} from={STEP4} color={BG}><S7 t={t} /></Grow>}
    </AbsoluteFill>
  );
};
