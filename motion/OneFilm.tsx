import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/fonts";

// out of one — «لك وحدك» brand film (9:16, 42 s, 60 fps), v4 7 Dec 2026: never a frozen frame (slow camera float,
// living paper/burgundy grain, window light and dust on the walls, print marks, framing brackets), all kept off the work.
// v3 base 6 Dec 2026. Rebuilt from Majed's brief:
// «صور كثيرة تمرّ عليك. هذه تبقى لك وحدك.» One work all through (بين النخيل، مملكة, @filmbymjd), shown whole,
// never recoloured or cropped; frames and mats are the store's approved mockups, aligned so the photo never moves.
// Facts only from the project: Canson Photo Lustre 310 g (print shop's Canson sheets), Italian wood frames by Albor
// (configurator), order through Salla, free delivery in Riyadh. No work numbers, no "1/1", whole Arabic lines only.
// Cuts sit on the bars of the in-house score (80 bpm, a bar = 3 s): see one_audio.py.
const IV = "#F3E7D5", INK = "#2A0F1E", BG = "#3B172A";
const MUTE = "#8C7C78";            // ink 62% on ivory, solid (Arabic joins overlap: no rgba text)
const MUTE_D = "#B4A09B";          // ivory 66% on burgundy, solid
const PAPER = "#FBF7EF", HAIR = "#DDCFBE";

loadFont({ family: "TSD", url: staticFile("fonts/thmanyahserifdisplay-Regular.woff2") });
loadFont({ family: "TSS", url: staticFile("fonts/thmanyahsans-Medium.woff2"), weight: "500" });

const OUT = Easing.bezier(0.16, 1, 0.3, 1);
const IO = Easing.bezier(0.65, 0, 0.35, 1);
const ip = (t: number, r: [number, number], o: [number, number], e = OUT) =>
  interpolate(t, r, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const f = (n: string) => staticFile(`one/${n}`);
export const ONE_S = 42;

// ---------- the photo and the aligned mockups ----------
type Rect = { x: number; y: number; w: number };          // photo rect on screen (2:3, h = 1.5 w)
const lerpR = (a: Rect, b: Rect, k: number): Rect => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k });
const P1: Rect = { x: 180, y: 200, w: 720 };              // opening: big
const P2: Rect = { x: 282, y: 236, w: 516 };              // the print on its paper
const P3: Rect = { x: 262, y: 250, w: 556 };              // framing
const Photo: React.FC<{ r: Rect; s?: number; o?: number }> = ({ r, s = 1, o = 1 }) => {
  const w = r.w * s, h = w * 1.5, cx = r.x + r.w / 2, cy = r.y + r.w * 0.75;
  return <Img src={f("photo.jpg")} style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, opacity: o }} />;
};
// STUDIO mockups (1200×1600): frame height 1440 from y = 80, centred; print 50×75, mat 5 cm, face 2 cm
const studioRect = (mat: number, face: number) => {
  const hcm = 75 + 2 * (mat + face), wcm = 50 + 2 * (mat + face), k = 1440 / hcm, fw = 1440 * wcm / hcm;
  return { x: 600 - fw / 2 + (mat + face) * k, y: 80 + (mat + face) * k, w: 50 * k, h: 75 * k };
};
const Studio: React.FC<{ file: string; mat: number; face: number; r: Rect; grow?: number; o?: number; clipX?: number }> =
  ({ file, mat, face, r, grow = 1, o = 1, clipX }) => {
    const p = studioRect(mat, face), s = r.w / p.w;
    // grow 0 → only the photo area shows; 1 → the whole mockup (mat and frame have formed around the photo)
    const t = (p.y / 1600) * 100 * (1 - grow), b = ((1600 - p.y - p.h) / 1600) * 100 * (1 - grow);
    const l = (p.x / 1200) * 100 * (1 - grow), rr = ((1200 - p.x - p.w) / 1200) * 100 * (1 - grow);
    const clip = clipX !== undefined ? `inset(${t}% ${rr}% ${b}% ${Math.max(l, clipX * 100)}%)` : `inset(${t}% ${rr}% ${b}% ${l}%)`;
    return <Img src={f(file)} style={{ position: "absolute", left: r.x - p.x * s, top: r.y - p.y * s, width: 1200 * s, height: 1600 * s, clipPath: clip, opacity: o }} />;
  };

// ---------- text: whole lines only ----------
const Line: React.FC<{ t: number; at: number; y: number; size: number; color?: string; serif?: boolean; out?: number;
  mode?: "rise" | "mask" | "fade"; align?: "right" | "center"; children: React.ReactNode }> =
  ({ t, at, y, size, color = INK, serif = true, out, mode = "rise", align = "center", children }) => {
    const k = ip(t, [at, at + (mode === "mask" ? 0.7 : 0.55)], [0, 1], mode === "mask" ? IO : OUT);
    const ko = out !== undefined ? ip(t, [out, out + 0.4], [1, 0], IO) : 1;
    const style: React.CSSProperties = {
      position: "absolute", top: y, direction: "rtl", textAlign: align, whiteSpace: "nowrap", color, lineHeight: 1.15,
      fontFamily: serif ? "TSD" : "TSS", fontWeight: serif ? 400 : 500, fontSize: size,
      ...(align === "center" ? { left: 0, right: 0 } : { right: 180 }),
      opacity: (mode === "mask" ? 1 : k) * ko,
      transform: mode === "rise" ? `translateY(${(1 - k) * 18}px)` : undefined,
      clipPath: mode === "mask" ? `inset(-20% 0 -20% ${(1 - k) * 100}%)` : undefined,
    };
    return <div style={style}>{children}</div>;
  };
const Iso: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ direction: "ltr", unicodeBidi: "isolate" }}>{children}</span>;

const LOGO_R = 1564 / 5697;

// ---------- v4: things that keep every frame alive (never drawn on the photo) ----------
const rnd = (seed: number) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const DUST = (() => { const r = rnd(11); return Array.from({ length: 46 }, () => ({ x: r() * 1080, y: r() * 1920, s: 2 + r() * 4.5, v: 10 + r() * 22, ph: r() * 6.28, a: 0.25 + r() * 0.5 })); })();
// floating dust, rising slowly with a little sway (seeded: the same in every render)
const Dust: React.FC<{ t: number; color: string; o?: number; clip?: string }> = ({ t, color, o = 1, clip }) => (
  <div style={{ position: "absolute", inset: 0, opacity: o, clipPath: clip, pointerEvents: "none" }}>
    {DUST.map((d, i) => { const y = ((d.y - d.v * t) % 1920 + 1920) % 1920, x = d.x + 18 * Math.sin(t * 0.5 + d.ph);
      const tw = 0.55 + 0.45 * Math.sin(t * 1.3 + d.ph * 2);
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: d.s, height: d.s, borderRadius: "50%", background: color, opacity: d.a * tw, filter: "blur(0.6px)" }} />; })}
  </div>);
// grain that 'boils' at 12 fps (texture offset jumps), so flat colour never looks frozen
const grainPos = (fr: number) => { const k = Math.floor(fr / 5), r = rnd(1000 + k); return `${Math.round(r() * 400)}px ${Math.round(r() * 400)}px`; };
// slow window light drifting across the ivory wall (background layer only)
const WallLight: React.FC<{ t: number }> = ({ t }) => {
  const x = -30 + ((t * 2.2) % 160);
  return <div style={{ position: "absolute", inset: 0, background: `linear-gradient(118deg, transparent ${x - 22}%, #FBF4E8 ${x}%, transparent ${x + 22}%)`, opacity: 0.85 }} />;
};
// hairline corner brackets that draw themselves in
const Brackets: React.FC<{ t: number; at: number; x0: number; y0: number; x1: number; y1: number; len?: number; color: string; out?: number }> =
  ({ t, at, x0, y0, x1, y1, len = 56, color, out }) => {
    const k = ip(t, [at, at + 0.7], [0, 1], IO), ko = out !== undefined ? 1 - ip(t, [out, out + 0.4], [0, 1], IO) : 1, L = len * k;
    const st = (l: number, tp: number, w: number, h: number) => <div style={{ position: "absolute", left: l, top: tp, width: w, height: h, background: color }} />;
    return <div style={{ position: "absolute", inset: 0, opacity: ko }}>
      {st(x0, y0, L, 2)}{st(x0, y0, 2, L)}{st(x1 - L, y0, L, 2)}{st(x1 - 2, y0, 2, L)}
      {st(x0, y1 - 2, L, 2)}{st(x0, y1 - L, 2, L)}{st(x1 - L, y1 - 2, L, 2)}{st(x1 - 2, y1 - L, 2, L)}</div>;
  };

export const OneFilm: React.FC = () => {
  const fr = useCurrentFrame(), { fps } = useVideoConfig(), t = fr / fps;

  // ===== S1 0–3: the work, big; «هذه الصورة / لشخص واحد فقط.»
  const push = ip(t, [0, 3.0], [1, 1.035], Easing.linear);
  // ===== S2 3–9: it becomes a print on paper, the work's details form, the stamp presses
  const toPrint = ip(t, [3.0, 3.9], [0, 1], IO);
  const toFrame = ip(t, [8.9, 9.7], [0, 1], IO);
  const paperO = ip(t, [3.1, 3.7], [0, 1], IO) * (1 - ip(t, [8.9, 9.4], [0, 1], IO));
  let pr: Rect = lerpR(P1, P2, toPrint); pr = lerpR(pr, P3, toFrame);
  const ps = t < 3 ? push : 1 + (push - 1) * (1 - toPrint);
  const stampK = ip(t, [5.85, 6.0], [0, 1], Easing.in(Easing.quad));
  const settle = t < 6 ? 1.18 - 0.18 * stampK : 1 + 0.012 * Math.sin((t - 6) * 30) * Math.exp(-(t - 6) * 14);
  const s2out = ip(t, [8.7, 9.1], [1, 0], IO);
  // ===== S3 9–15: mat and frame form around the photo (black thin + light sand), then oak without a mat
  const grow1 = ip(t, [9.5, 10.4], [0, 1], IO);
  const wipe = ip(t, [12.2, 12.85], [1, 0], IO);           // oak comes in from the left edge of the frame
  const showStudio = t >= 9.5 && t < 15.9;
  // ===== S4 15–21: a closer look at the corner
  // match cut: the close-up starts small, laid over the oak frame's corner (photo corner 818,1084; face 2 cm = 22 px),
  // then both grow together around that corner until the close-up fills the screen
  const zk = ip(t, [15.0, 16.1], [0, 1], IO);
  const DS = 430 + (1080 - 430) * zk, DL = 530.6 + (0 - 530.6) * zk, DT = 788.7 + (230 - 788.7) * zk;
  const cx = DL + 0.6683 * DS, cy = DT + 0.6867 * DS, z = DS / 430;
  const det1 = ip(zk, [0, 0.22], [0, 1]);
  const s3fade = ip(zk, [0.35, 0.95], [0, 1], IO);
  const det2 = ip(t, [18.0, 18.6], [0, 1], IO);
  const drift = (a: number) => ip(t, [a, a + 3.2], [1.0, 1.05], Easing.linear);
  // ===== S5 21–25.5: burgundy, the photo whole, «من تصويرنا. / وطلبك عبر سلة.»
  const bord = ip(t, [20.9, 21.55], [0, 1], IO);
  const s5out = ip(t, [25.3, 26.0], [0, 1], IO);
  // the one photo travels: burgundy wall -> picker preview -> its spot on the room's wall (ROOM 40×60, photo at 510,453 w180 ×0.6)
  const fly1 = ip(t, [25.3, 26.1], [0, 1], IO), fly2 = ip(t, [26.9, 27.7], [0, 1], IO);
  const flyR = lerpR(lerpR({ x: 300, y: 250, w: 480 }, { x: 330, y: 371, w: 420 }, fly1), { x: 486, y: 507.8, w: 108 }, fly2);
  // ===== S6 25.5–33: choose — photo, size, frame; the preview follows every tap
  // ===== S7 33–42: the finished work, then «لك وحدك.» + logo + one call
  const finK = ip(t, [32.8, 33.9], [0, 1], IO), finClip = 1 - ip(t, [33.4, 34.1], [0, 1], IO);
  const finR = lerpR({ x: 472.2, y: 487.4, w: 135.6 }, { x: 230, y: 330, w: 620 }, finK);   // ROOM 50×75 oak photo (487,419 w226 ×0.6) -> final
  const bord2 = ip(t, [36.0, 36.7], [0, 1], IO);

  // v4 camera: a slow, never-stopping float (scale ≥ 1.01, so the edges never show)
  const cs = 1.02 + 0.01 * Math.sin((2 * Math.PI * t) / 13 + 0.4), cdx = 4 * Math.sin((2 * Math.PI * t) / 17), cdy = 5 * Math.sin((2 * Math.PI * t) / 11 + 1);
  const gp = grainPos(fr);
  return (
    <AbsoluteFill style={{ background: IV, overflow: "hidden" }}>
     <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 45%", transform: `translate(${cdx}px, ${cdy}px) scale(${cs})` }}>
      <div style={{ position: "absolute", inset: -40, background: `url(${f("ivory_grain.png")})`, backgroundPosition: gp }} />
      <WallLight t={t} />
      <Dust t={t} color="#FFFFFF" o={0.9} />
      {/* ---------------- S1–S3: one photo, one place ---------------- */}
      {t < 16.2 && (
        <div style={{ position: "absolute", inset: 0, transformOrigin: "0 0",
          transform: `translate(${cx - 818 * z}px, ${cy - 1084 * z}px) scale(${z})`, opacity: 1 - s3fade }}>
          {/* paper sheet */}
          <div style={{ position: "absolute", left: pr.x - 34, top: pr.y - 34, width: pr.w + 68, height: pr.w * 1.5 + 68,
            background: PAPER, border: `1.5px solid ${HAIR}`, opacity: paperO }} />
          <Photo r={pr} s={ps} />
          {t > 3.6 && t < 9.4 && (() => {   // printer's crop marks at the sheet corners, drawn in
            const k = ip(t, [4.0, 4.8], [0, 1], IO) * paperO, a = 30 * k, g = 14, X0 = pr.x - 34, Y0 = pr.y - 34, X1 = pr.x + pr.w + 34, Y1 = pr.y + pr.w * 1.5 + 34;
            const h = (l: number, tp: number, w: number) => <div style={{ position: "absolute", left: l, top: tp, width: w, height: 1.5, background: MUTE }} />;
            const v = (l: number, tp: number, hh: number) => <div style={{ position: "absolute", left: l, top: tp, width: 1.5, height: hh, background: MUTE }} />;
            return <div style={{ opacity: k }}>
              {h(X0 - g - a, pr.y, a)}{h(X1 + g, pr.y, a)}{h(X0 - g - a, pr.y + pr.w * 1.5, a)}{h(X1 + g, pr.y + pr.w * 1.5, a)}
              {v(pr.x, Y0 - g - a, a)}{v(pr.x + pr.w, Y0 - g - a, a)}{v(pr.x, Y1 + g, a)}{v(pr.x + pr.w, Y1 + g, a)}</div>;
          })()}
          {showStudio && (() => {
            // one moving edge in screen space: left of it the black frame + sand mat, right of it the oak
            const po = studioRect(0, 2), so = P3.w / po.w, oakL = P3.x - po.x * so, oakW = 1200 * so;
            const front = t < 12.2 ? 2400 : oakL + wipe * oakW;   // a soft 120 px edge, not a hard cut
            return (
              <>
                {t < 12.95 && <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `linear-gradient(to right, #000 ${front - 60}px, transparent ${front + 60}px)` }}>
                  <Studio file="001_F1_HW6401_Light-Sand_STUDIO.jpg" mat={5} face={2} r={P3} grow={grow1} /></div>}
                {t >= 12.2 && <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `linear-gradient(to right, transparent ${front - 60}px, #000 ${front + 60}px)` }}>
                  <Studio file="001_F3_N_No-Mat_STUDIO.jpg" mat={0} face={2} r={P3} /></div>}
              </>
            );
          })()}
        </div>
      )}
      {t > 9.6 && t < 15.3 && <Brackets t={t} at={10.2} x0={118} y0={108} x1={962} y1={1222} color={BG} out={14.8} />}
      {/* S1 words */}
      <Line t={t} at={0.35} y={1330} size={60} color={MUTE} out={2.95}>هذه الصورة</Line>
      <Line t={t} at={1.35} y={1410} size={92} color={BG} mode="mask" out={2.95}>لشخص واحد فقط.</Line>
      {/* S2 details around the print + stamp */}
      {t > 3 && t < 9.4 && (
        <div style={{ opacity: s2out }}>
          {(() => {   // wall label: hairline card, lines arrive one after another
            const k = ip(t, [4.0, 4.7], [0, 1]), l = (a: number) => ({ opacity: ip(t, [a, a + 0.5], [0, 1]), transform: `translateY(${(1 - ip(t, [a, a + 0.5], [0, 1])) * 10}px)` });
            return <div style={{ position: "absolute", right: 180, top: 1128, width: 540, padding: "20px 26px 18px", whiteSpace: "nowrap", background: PAPER, border: `1.5px solid ${HAIR}`,
              direction: "rtl", opacity: k, transform: `translateY(${(1 - k) * 16}px)` }}>
              <div style={{ fontFamily: "TSD", fontSize: 44, color: BG, lineHeight: 1.1, ...l(4.25) }}>بين النخيل، مملكة</div>
              <div style={{ height: 0, borderTop: `1.5px solid ${HAIR}`, margin: "14px 0 12px", width: `${ip(t, [4.4, 5.0], [0, 100], IO)}%` }} />
              <div style={{ fontFamily: "TSS", fontWeight: 500, fontSize: 26, color: MUTE, ...l(4.6) }}>الرياض، السعودية · تصوير <Iso>@filmbymjd</Iso></div>
              <div style={{ fontFamily: "TSS", fontWeight: 500, fontSize: 23, color: MUTE, direction: "ltr", textAlign: "right", marginTop: 6, ...l(4.9) }}>available · out of one</div>
            </div>;
          })()}
          {t >= 5.85 && (
            <Img src={f("stamp.svg")} style={{ position: "absolute", left: 182, top: 1132, width: 150, height: 150,
              opacity: stampK, transform: `rotate(-4deg) scale(${settle})` }} />
          )}
          <Line t={t} at={6.55} y={1360} size={72} color={INK} mode="mask">نطبعها مرة واحدة.</Line>
          <Line t={t} at={7.55} y={1450} size={72} color={BG} mode="mask">وتكون لك.</Line>
        </div>
      )}
      {/* S3 option labels + words */}
      {t > 10 && t < 15.4 && (
        <div style={{ opacity: 1 - ip(t, [14.9, 15.3], [0, 1], IO) }}>
          {(() => {
            const tag = (dots: string[], label: string, o: number, dx: number) => (
              <div style={{ position: "absolute", top: 1160, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o, transform: `translateX(${dx}px)` }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 24px 12px", border: `1.5px solid ${HAIR}`, borderRadius: 40, background: PAPER, direction: "rtl" }}>
                  <div style={{ display: "flex", gap: 6 }}>{dots.map((c, i) => <div key={i} style={{ width: 22, height: 22, borderRadius: 11, background: c, border: `1px solid ${HAIR}` }} />)}</div>
                  <div style={{ fontFamily: "TSS", fontWeight: 500, fontSize: 28, color: INK }}>{label}</div>
                </div></div>);
            const a = ip(t, [10.3, 10.8], [0, 1]), out1 = ip(t, [12.2, 12.75], [0, 1], IO), in2 = ip(t, [12.45, 13.0], [0, 1], IO);
            return <>{tag(["#232424", "#D0C9AD"], "أسود رفيع · مات رملي فاتح", a * (1 - out1), -out1 * 120)}
              {tag(["linear-gradient(115deg,#C9AE8A,#B8986F 45%,#CDB290)"], "بلوط طبيعي · بدون مات", in2, (1 - in2) * 120)}</>;
          })()}
          <Line t={t} at={10.6} y={1290} size={70} color={INK}>صورتك المختارة.</Line>
          <Line t={t} at={12.95} y={1380} size={70} color={BG} mode="mask">بالتفاصيل التي تناسبك.</Line>
        </div>
      )}
      {/* ---------------- S4: the corner, close ---------------- */}
      {t >= 15.0 && t < 21.7 && (
        <>
          <div style={{ position: "absolute", left: DL, top: DT, width: DS, height: DS, overflow: "hidden", opacity: det1,
            // edges feathered while it is still small over the ivory page, hard once it fills the screen
            WebkitMaskImage: `linear-gradient(to right, transparent, #000 ${14 * (1 - zk)}%, #000 ${100 - 14 * (1 - zk)}%, transparent), linear-gradient(to bottom, transparent, #000 ${14 * (1 - zk)}%, #000 ${100 - 14 * (1 - zk)}%, transparent)`,
            WebkitMaskComposite: "source-in", maskComposite: "intersect" } as React.CSSProperties}>
            {/* the close-up's own photo corner (a darker crop) stays hidden until the real photo has gone: only its frame and wall first */}
            <Img src={f("001_F3_N_No-Mat_DETAIL.jpg")} style={{ width: "100%", height: "100%", transform: `scale(${drift(16.1)})`, transformOrigin: "67% 69%",
              clipPath: s3fade >= 1 ? undefined : "polygon(66.83% 0, 100% 0, 100% 100%, 0 100%, 0 68.67%, 66.83% 68.67%)" }} />
            <Img src={f("001_F3_N_No-Mat_DETAIL.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", transform: `scale(${drift(16.1)})`, transformOrigin: "67% 69%",
              opacity: s3fade, clipPath: "polygon(0 0, 66.83% 0, 66.83% 68.67%, 0 68.67%)" }} />
            <div style={{ position: "absolute", inset: 0, opacity: ip(t, [16.0, 16.6], [0, 1]) * (1 - det2), mixBlendMode: "screen",
              clipPath: "polygon(66.83% 0, 100% 0, 100% 100%, 0 100%, 0 68.67%, 66.83% 68.67%)",
              background: `linear-gradient(105deg, transparent ${ip(t, [16.0, 18.4], [-40, 70], Easing.inOut(Easing.sin))}%, rgba(255,240,215,.36) ${ip(t, [16.0, 18.4], [-20, 90], Easing.inOut(Easing.sin))}%, transparent ${ip(t, [16.0, 18.4], [0, 110], Easing.inOut(Easing.sin))}%)` }} />
            <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${(1 - det2) * 100}%)` }}>
              <Img src={f("001_F1_HW6401_Light-Sand_DETAIL.jpg")} style={{ width: "100%", height: "100%", transform: `scale(${drift(18.0)})`, transformOrigin: "67% 69%" }} />
              <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: ip(t, [18.6, 19.2], [0, 1]),
                clipPath: "polygon(39.5% 0, 100% 0, 100% 100%, 0 100%, 0 38.1%, 39.5% 38.1%)",
                background: `linear-gradient(105deg, transparent ${ip(t, [18.6, 21.0], [-40, 70], Easing.inOut(Easing.sin))}%, rgba(255,240,215,.3) ${ip(t, [18.6, 21.0], [-20, 90], Easing.inOut(Easing.sin))}%, transparent ${ip(t, [18.6, 21.0], [0, 110], Easing.inOut(Easing.sin))}%)` }} />
            </div>
          </div>
          <div style={{ opacity: 1 - ip(t, [17.8, 18.2], [0, 1], IO) }}>
            <Line t={t} at={16.0} y={1365} size={58} color={BG}>برواز خشب إيطالي من <Iso>Albor</Iso></Line>
          </div>
          <Line t={t} at={18.5} y={1365} size={58} color={BG} mode="mask">ورق كانسون، <Iso>310</Iso> جرام</Line>
          <Line t={t} at={18.9} y={1450} size={30} color={MUTE} serif={false}>
            <Iso>Canson Photo Lustre</Iso></Line>
        </>
      )}
      {/* ---------------- S6: choose (under the burgundy curtain) ---------------- */}
      {t >= 25.3 && t < 34.0 && <Order t={t} />}
      {/* ---------------- S5: burgundy, calm ---------------- */}
      {t >= 20.9 && t < 26 && (
        <div style={{ position: "absolute", inset: 0, background: `${BG} url(${f("burgundy_grain.png")})`, backgroundPosition: gp, clipPath: `inset(${(1 - bord) * 100}% 0 ${s5out * 100}% 0)` }}>
          <Dust t={t} color={IV} o={0.55} />
          <div style={{ position: "absolute", top: 994, left: 0, right: 0, textAlign: "center", fontFamily: "TSS", fontWeight: 500, fontSize: 28, color: MUTE_D,
            opacity: ip(t, [22.6, 23.1], [0, 1]) }}><Iso>@filmbymjd</Iso></div>
          <Line t={t} at={22.2} y={1090} size={86} color={IV}>من تصويرنا.</Line>
          <Line t={t} at={23.4} y={1200} size={86} color={IV} mode="mask">وطلبك عبر سلة.</Line>
        </div>
      )}
      {t >= 21.5 && t < 27.75 && <Photo r={flyR} o={ip(t, [21.5, 22.2], [0, 1])} />}
      {/* ---------------- S7: the work, then «لك وحدك.» ---------------- */}
      {t >= 32.8 && (
        <>
          {(() => {   // the oak mockup, clipped to its frame at first (it sits exactly on the room's frame), then opening to its ivory wall
            const p = studioRect(0, 2), sc = finR.w / p.w;
            return <Img src={f("001_F3_N_No-Mat_STUDIO.jpg")} style={{ position: "absolute", left: finR.x - p.x * sc, top: finR.y - p.y * sc, width: 1200 * sc, height: 1600 * sc,
              clipPath: `inset(${5 * finClip}% ${8.98 * finClip}% ${5 * finClip}% ${8.98 * finClip}%)` }} />;
          })()}
          {t > 33.6 && t < 36.8 && <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: ip(t, [33.8, 34.3], [0, 1]),
            clipPath: `path(evenodd, "M-100 -100H1180V2020H-100Z M${finR.x} ${finR.y}H${finR.x + finR.w}V${finR.y + finR.w * 1.5}H${finR.x}Z")`,
            background: `linear-gradient(105deg, transparent ${ip(t, [33.8, 36.6], [-40, 70], Easing.inOut(Easing.sin))}%, rgba(255,240,215,.32) ${ip(t, [33.8, 36.6], [-20, 90], Easing.inOut(Easing.sin))}%, transparent ${ip(t, [33.8, 36.6], [0, 110], Easing.inOut(Easing.sin))}%)` }} />}
          <div style={{ position: "absolute", inset: 0, background: `${BG} url(${f("burgundy_grain.png")})`, backgroundPosition: gp, clipPath: `inset(${(1 - bord2) * 100}% 0 0 0)` }}>
            <Dust t={t} color={IV} o={0.55} />
            <Brackets t={t} at={38.9} x0={150} y0={560} x1={930} y1={1330} len={48} color={MUTE_D} />
            <Line t={t} at={36.6} y={700} size={124} color={IV}>لك وحدك.</Line>
            <Img src={staticFile("img/logo-ivory.svg")} style={{ position: "absolute", left: 540 - 210, top: 940, width: 420, height: 420 * LOGO_R,
              opacity: ip(t, [37.4, 38.1], [0, 1]) }} />
            <div style={{ position: "absolute", top: 1112, left: 540 - ip(t, [37.9, 38.7], [0, 130], IO), width: ip(t, [37.9, 38.7], [0, 260], IO), height: 0, borderTop: `1.5px solid ${MUTE_D}` }} />
            <Line t={t} at={38.3} y={1160} size={40} color={IV} serif={false}>اكتشف الصور المتاحة</Line>
            <Line t={t} at={38.7} y={1222} size={30} color={MUTE_D} serif={false} mode="fade"><Iso>outofonesa.com</Iso></Line>
          </div>
        </>
      )}
     </div>
    </AbsoluteFill>
  );
};

// S6: a clean picker made of the store's real choices; the room preview changes with each tap
const Order: React.FC<{ t: number }> = ({ t }) => {
  const outK = ip(t, [33.3, 33.9], [0, 1], IO);
  const tapPhoto = 26.9, tapSize = 28.7, tapFrame = 30.2;
  const room = t < tapSize ? "001_F1_HW6401_Light-Sand_ROOM_40x60.jpg" : t < tapFrame ? "001_F1_HW6401_Light-Sand_ROOM_50x75.jpg" : "001_F3_N_No-Mat_ROOM_50x75.jpg";
  const prev = t < tapSize ? null : t < tapFrame ? "001_F1_HW6401_Light-Sand_ROOM_40x60.jpg" : "001_F1_HW6401_Light-Sand_ROOM_50x75.jpg";
  const swap = t < tapSize ? 1 : t < tapFrame ? ip(t, [tapSize + 0.05, tapSize + 0.35], [0, 1], IO) : ip(t, [tapFrame + 0.05, tapFrame + 0.35], [0, 1], IO);
  const roomO = ip(t, [tapPhoto, tapPhoto + 0.45], [0, 1], IO);
  const row = (at: number) => ({ opacity: ip(t, [at, at + 0.5], [0, 1]), transform: `translateY(${(1 - ip(t, [at, at + 0.5], [0, 1])) * 14}px)` });
  const chip = (on: boolean): React.CSSProperties => ({
    padding: "10px 24px 12px", borderRadius: 40, fontFamily: "TSS", fontWeight: 500, fontSize: 34, direction: "ltr", unicodeBidi: "isolate",
    border: `2px solid ${on ? BG : HAIR}`, background: on ? BG : "transparent", color: on ? IV : INK });
  const sw = (c: string, on: boolean, grain?: boolean): React.CSSProperties => ({
    width: 64, height: 64, borderRadius: 32, background: grain ? "linear-gradient(115deg,#C9AE8A,#B8986F 45%,#CDB290)" : c,
    boxShadow: undefined, outline: `3px solid ${on ? BG : "transparent"}`, outlineOffset: 5 });
  const thumbs = ["001", "002", "003", "004"];
  const ripple = (at: number, x: number, y: number) => {
    if (t < at || t > at + 0.7) return null;
    const k = ip(t, [at, at + 0.7], [0, 1]);
    return <div style={{ position: "absolute", left: x - 45 - 55 * k, top: y - 45 - 55 * k, width: 90 + 110 * k, height: 90 + 110 * k, borderRadius: "50%",
      border: `2.5px solid ${BG}`, opacity: 0.6 * (1 - k) }} />;
  };
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - outK }}>
      {/* preview */}
      <div style={{ position: "absolute", left: 180, top: 236, width: 720, height: 900, overflow: "hidden", background: "#E9DDCB" }}>
       <div style={{ position: "absolute", inset: 0, transformOrigin: "50% 40%", transform: `scale(${ip(t, [26.9, 33.9], [1.0, 1.06], Easing.linear)})` }}>
        {prev && <Img src={f(prev)} style={{ position: "absolute", inset: 0, width: 720, height: 900 }} />}
        <Img src={f(room)} style={{ position: "absolute", inset: 0, width: 720, height: 900, opacity: roomO * swap }} />
       </div>
      </div>
      {/* rows */}
      <div style={{ position: "absolute", right: 180, top: 1176, direction: "rtl", ...row(26.1) }}>
        <div style={{ fontFamily: "TSD", fontSize: 50, color: INK }}>اختر الصورة.</div>
      </div>
      <div style={{ position: "absolute", left: 180, top: 1166, display: "flex", gap: 16, alignItems: "center", direction: "ltr", ...row(26.3) }}>
        {thumbs.map((n) => {
          const land = n === "002" || n === "004", on = n === "001" && t >= tapPhoto;
          return <div key={n} style={{ width: 88, height: 88, display: "flex", alignItems: "center", justifyContent: "center",
            outline: `3px solid ${on ? BG : "transparent"}`, outlineOffset: 4 }}>
            <Img src={f(`thumb_${n}.jpg`)} style={{ width: land ? 88 : 59, height: land ? 59 : 88 }} /></div>;
        })}
      </div>
      <div style={{ position: "absolute", right: 180, top: 1290, direction: "rtl", ...row(27.9) }}>
        <div style={{ fontFamily: "TSD", fontSize: 50, color: INK }}>حدّد المقاس والبرواز.</div>
      </div>
      <div style={{ position: "absolute", right: 180, top: 1372, display: "flex", gap: 14, direction: "rtl", ...row(28.1) }}>
        <div style={chip(t < tapSize)}>40×60</div><div style={chip(t >= tapSize)}>50×75</div><div style={chip(false)}>70×105</div>
      </div>
      <div style={{ position: "absolute", right: 186, top: 1456, display: "flex", gap: 24, direction: "rtl", ...row(29.6) }}>
        <div style={sw("#232424", t < tapFrame)} /><div style={sw("#C4A987", t >= tapFrame, true)} /><div style={sw("#521E23", false)} />
      </div>
      <div style={{ position: "absolute", left: 180, top: 1452, direction: "rtl", ...row(31.3) }}>
        <div style={{ fontFamily: "TSD", fontSize: 58, color: BG }}>واترك الباقي لنا.</div>
      </div>
      {ripple(tapPhoto, 224, 1210)}{ripple(tapSize, 650, 1406)}{ripple(tapFrame, 774, 1488)}
    </div>
  );
};
