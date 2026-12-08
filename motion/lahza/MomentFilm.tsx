// out of one — «لحظة لا تتكرر» (9:16, 31 s, 30 fps), 9 Dec 2026.
// Brief from Majed: a moment becomes a work — lens → paper → print → Italian frame → one copy, one owner → stamp → logo.
// Visual source: the owner's own illustrated assets (photographer in the burgundy coat, paper, curl, frame sides, aperture,
// circles, stamp, pin, label), cut out of the flattened sheets with clean alpha (see /assets/cut). The work shown is
// 005 «Luz de Escalera» (@bymaneye), whole, original colours and 3:2 ratio. Texts and the closing call to action are props.
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";

loadFont({ family: "TSD", url: staticFile("fonts/thmanyahserifdisplay-Regular.woff2") });
loadFont({ family: "TSS", url: staticFile("fonts/thmanyahsans-Medium.woff2"), weight: "500" });

export const MOMENT_FPS = 30;
export const MOMENT_S = 31;

export type MomentProps = {
  l1: string; l2: string; l3: string; l4: string; l5a: string; l5b: string; l6: string; cta: string; url: string;
};
export const momentDefaults: MomentProps = {
  l1: "لحظة تستحق أن تبقى.",
  l2: "مطبوعة على ورق كانسون.",
  l3: "لتأخذ اللحظة مكانها.",
  l4: "ويكتمل العمل بإطار إيطالي.",
  l5a: "نسخة واحدة.",
  l5b: "لمالك واحد.",
  l6: "لحظة لا تتكرر. واقتناء لا يتكرر.",
  cta: "اكتشف الأعمال المتاحة",   // the store is open (works on sale since 29 Nov 2026); use «قريبًا» for a pre-opening cut
  url: "outofonesa.com",
};

const IV = "#F3E7D5", INK = "#2A0F1E", BG = "#3B172A", MUTE = "#6E5560", MUTE_D = "#C9B4AE";
const f = (n: string) => staticFile(`moment/${n}`);
const ENT = Easing.bezier(0.16, 1, 0.3, 1);          // entrances
const IO = Easing.bezier(0.65, 0, 0.35, 1);          // masks, camera, travel
const ip = (t: number, i: number[], o: number[], e = IO) =>
  interpolate(t, i, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- the photographer (all poses share one 1254 px canvas, drawn at one scale so proportions never change)
const SC = 0.85, X0 = 540 - 627 * SC, Y0 = 574;
const P = (x: number, y: number) => ({ x: X0 + x * SC, y: Y0 + y * SC });   // canvas → screen
const LENS = P(687.1, 239.0), LENS_R = 27.5 * SC;                           // camera lens in the taking-photo pose
const HELD = { x: P(416, 0).x, y: P(0, 568).y, w: (835 - 416) * SC, h: (769 - 568) * SC };  // paper in the holding pose
const Pose: React.FC<{ n: string; o?: number; dx?: number; dy?: number; s?: number }> = ({ n, o = 1, dx = 0, dy = 0, s = 1 }) =>
  o <= 0 ? null : <Img src={f(`${n}.png`)} style={{ position: "absolute", left: X0 + dx, top: Y0 + dy, width: 1254 * SC, height: 1254 * SC,
    opacity: o, transformOrigin: `${627 * SC}px ${1207 * SC}px`, transform: `scale(${s})` }} />;

// ---------- the work: 005, 3:2
const PHOTO_AR = 2576 / 1717;
type R = { x: number; y: number; w: number; h: number };
const lerpR = (a: R, b: R, k: number): R => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), w: lerp(a.w, b.w, k), h: lerp(a.h, b.h, k) });
const PAPER: R = { x: 90, y: 640, w: 900, h: 600 };                          // the big sheet (S2–S3)
const PH_ON_PAPER: R = { x: 130, y: 640 + (600 - 820 / PHOTO_AR) / 2, w: 820, h: 820 / PHOTO_AR };
const PH_FINAL: R = { x: 220, y: 940 - 640 / PHOTO_AR / 2, w: 640, h: 640 / PHOTO_AR };
const MATW = 48, FT = 30;
const MAT_FINAL: R = { x: PH_FINAL.x - MATW, y: PH_FINAL.y - MATW, w: PH_FINAL.w + 2 * MATW, h: PH_FINAL.h + 2 * MATW };
const OUT: R = { x: MAT_FINAL.x - FT, y: MAT_FINAL.y - FT, w: MAT_FINAL.w + 2 * FT, h: MAT_FINAL.h + 2 * FT };

const Photo: React.FC<{ r: R; clip?: string; o?: number }> = ({ r, clip, o = 1 }) =>
  <Img src={f("photo.jpg")} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, clipPath: clip, opacity: o }} />;

// one frame side, cut with exact 45° mitres so the corners always meet
const Side: React.FC<{ side: "top" | "bottom" | "left" | "right"; o: R; t: number; dx?: number; dy?: number; op?: number }> =
  ({ side, o, t, dx = 0, dy = 0, op = 1 }) => {
    const W = o.w, H = o.h;
    const g: Record<string, [R, string]> = {
      top: [{ x: o.x, y: o.y, w: W, h: t }, `polygon(0 0, 100% 0, calc(100% - ${t}px) 100%, ${t}px 100%)`],
      bottom: [{ x: o.x, y: o.y + H - t, w: W, h: t }, `polygon(${t}px 0, calc(100% - ${t}px) 0, 100% 100%, 0 100%)`],
      left: [{ x: o.x, y: o.y, w: t, h: H }, `polygon(0 0, 100% ${t}px, 100% calc(100% - ${t}px), 0 100%)`],
      right: [{ x: o.x + W - t, y: o.y, w: t, h: H }, `polygon(0 ${t}px, 100% 0, 100% 100%, 0 calc(100% - ${t}px))`],
    };
    const [r, cp] = g[side];
    return <div style={{ position: "absolute", left: r.x + dx, top: r.y + dy, width: r.w, height: r.h, clipPath: cp, opacity: op,
      background: `url(${f(`frame_${side}.png`)}) center / 100% 100%` }} />;
  };

// Arabic line, whole words rising in turn (never letter by letter)
const Line: React.FC<{ t: number; at: number; out: number; text: string; y?: number; size?: number; color?: string; font?: string }> =
  ({ t, at, out, text, y = 330, size = 76, color = INK, font = "TSD" }) => {
    if (t < at - 0.05 || t > out + 0.5) return null;
    const words = text.split(" ");
    const fo = 1 - ip(t, [out, out + 0.4], [0, 1]);
    return <div style={{ position: "absolute", left: 90, right: 90, top: y, direction: "rtl", textAlign: "center", fontFamily: font, fontSize: size,
      lineHeight: 1.3, color, opacity: fo }}>
      {words.map((w, i) => { const k = ip(t, [at + i * 0.09, at + i * 0.09 + 0.55], [0, 1], ENT);
        return <span key={i} style={{ display: "inline-block", opacity: k, transform: `translateY(${(1 - k) * 22}px)`, marginInline: size * 0.14 }}>{w}</span>; })}
    </div>;
  };

// camera move around a focus point (zoom about it and bring it k of the way to the screen centre)
const cam = (z: number, fx: number, fy: number, k: number) => ({
  transformOrigin: `${fx}px ${fy}px`, transform: `translate(${(540 - fx) * k}px, ${(960 - fy) * k}px) scale(${z})`,
});

export const MomentFilm: React.FC<Partial<MomentProps>> = (props) => {
  const p = { ...momentDefaults, ...props };
  const fr = useCurrentFrame(), t = fr / MOMENT_FPS;

  // ================= S1 0–4: the lens opens on the work, pulls back into the photographer's camera =================
  const irisR = ip(t, [0.15, 1.1], [0, 520], ENT);                 // reveal circle (screen px at the start)
  const pull = ip(t, [1.35, 2.55], [0, 1], IO);                    // camera pull-back 0 → 1
  const Z = Math.exp(Math.log(520 / LENS_R) * (1 - pull));         // zoom of the photographer scene
  const shift = 1 - pull;                                          // lens drifts from screen centre to its place
  const s1Cam = { transformOrigin: `${LENS.x}px ${LENS.y}px`,
    transform: `translate(${(540 - LENS.x) * shift}px, ${(960 - LENS.y) * shift}px) scale(${Z})` };
  const lensPhotoO = 1 - ip(t, [2.2, 2.6], [0, 1]);
  const irisO = 1 - ip(t, [1.3, 1.8], [0, 1]);
  const holeR = ip(t, [1.85, 2.75], [0, 1350], Easing.inOut(Easing.sin));
  const lensScr = { x: LENS.x + (540 - LENS.x) * (1 - pull), y: LENS.y + (960 - LENS.y) * (1 - pull) };
  const poseIn = ip(t, [2.0, 2.3], [0, 1]);       // appears only once the pull-back is close (no blown-up blur)
  const press = t > 2.7 && t < 2.95 ? 1 - 0.012 * Math.sin(((t - 2.7) / 0.25) * Math.PI) : 1;   // small, confident press
  const ivoryCut = t >= 2.8 && t < 2.9;                                                         // 3 frames of ivory, not a flash

  // after the cut: the captured photo leaves the lens and travels (curved) into the photographer's hands
  const shot = ip(t, [2.95, 3.5], [0, 1], ENT);
  const fly = ip(t, [3.45, 4.35], [0, 1], IO);
  const shotR0: R = { x: LENS.x - 12, y: LENS.y - 8, w: 24, h: 16 };
  const shotR1: R = { x: 600, y: 560, w: 360, h: 240 };
  const shotR2: R = HELD;
  const sr = fly > 0 ? lerpR(shotR1, shotR2, fly) : lerpR(shotR0, shotR1, shot);
  const arc = Math.sin(fly * Math.PI) * -60;                                  // curved path
  const shotPhotoO = 1 - ip(t, [4.0, 4.4], [0, 1]);                          // the picture settles into blank paper
  const neutralO = t < 2.9 || t >= 4.35 ? 0 : 1;
  const photoPoseO = t < 2.9 ? poseIn : 0;

  // ================= S2 4–9: the paper comes forward, its corner curls, close on the edge =================
  const holdO = (t >= 4.35 ? 1 : 0) * (1 - ip(t, [5.0, 5.6], [0, 1]));
  const adv = ip(t, [4.55, 5.75], [0, 1], IO);
  const sheet = lerpR(HELD, PAPER, adv);
  const curl = ip(t, [5.9, 6.7], [0, 1], ENT) * (1 - ip(t, [8.35, 8.85], [0, 1]));
  const edgeZ = ip(t, [6.5, 8.1], [1, 2.35], IO) * 1 - (ip(t, [8.2, 8.9], [0, 1.35], IO));
  const s2Cam = cam(Math.max(1, edgeZ), PAPER.x + PAPER.w, PAPER.y, ip(t, [6.5, 8.1], [0, 0.55]) - ip(t, [8.2, 8.9], [0, 0.55]));

  // ================= S3 9–14: the print appears on the paper =================
  const reveal = ip(t, [9.25, 11.25], [0, 1], Easing.inOut(Easing.cubic));

  // ================= S4 14–20: paper becomes the mat, the frame sides arrive and meet; corner; exploded and back =================
  const toMat = ip(t, [14.0, 14.8], [0, 1], IO);
  const matR = lerpR(PAPER, MAT_FINAL, toMat);
  const phR = lerpR(PH_ON_PAPER, PH_FINAL, toMat);
  const sideK = (a: number) => ip(t, [a, a + 0.55], [0, 1], ENT);
  const kT = sideK(14.75), kR = sideK(15.05), kB = sideK(15.35), kL = sideK(15.65);
  const cornerZ = ip(t, [16.35, 17.35], [1, 3.1], IO) - ip(t, [17.55, 18.35], [0, 2.1], IO);
  const cornerK = ip(t, [16.35, 17.35], [0, 0.8], IO) - ip(t, [17.55, 18.35], [0, 0.8], IO);
  const explode = ip(t, [18.1, 18.8], [0, 1], IO) * (1 - ip(t, [19.05, 19.85], [0, 1], IO));
  const s4Cam = cam(Math.max(1, cornerZ), OUT.x + OUT.w, OUT.y, Math.max(0, cornerK));

  // ================= S5 20–26: one copy — the photographer takes it, the place stays empty =================
  const walkIn = ip(t, [20.9, 22.4], [0, 1], Easing.out(Easing.cubic));
  const take = ip(t, [22.3, 22.95], [0, 1], IO);
  const walkOut = ip(t, [23.4, 25.0], [0, 1], Easing.in(Easing.cubic));
  const bob = (k: number) => (k > 0 && k < 1 ? Math.abs(Math.sin(k * Math.PI * 5)) * -7 : 0);
  const walkDX = (1 - walkIn) * 760, outDX = -walkOut * 980;
  const workTo = { cx: HELD.x + HELD.w / 2, cy: HELD.y + HELD.h / 2 + 8, s: 372 / OUT.w };
  const workCx = OUT.x + OUT.w / 2, workCy = OUT.y + OUT.h / 2;

  // ================= S6 26–31: a circle becomes the stamp, the stamp opens onto the logo =================
  const circ = ip(t, [26.0, 26.6], [0, 1], ENT);
  const toSeal = ip(t, [26.55, 26.95], [0, 1]);
  const handle = ip(t, [26.95, 27.3], [-420, 0], Easing.in(Easing.cubic)) + ip(t, [27.55, 27.95], [0, -520], IO);
  const squash = t > 27.28 && t < 27.5 ? 1 - 0.05 * Math.sin(((t - 27.28) / 0.22) * Math.PI) : 1;
  const burst = ip(t, [27.3, 27.75], [0, 1], ENT) * (1 - ip(t, [27.8, 28.1], [0, 1]));
  const flood = ip(t, [27.95, 28.65], [0, 1], IO);
  const logoK = ip(t, [28.45, 29.1], [0, 1], ENT);
  const ruleK = ip(t, [29.2, 29.8], [0, 1], IO);

  const work = (k: number) => {     // mat (window) + photo + frame, k = explode amount
    const m = matR, ph = phR, hole = `path(evenodd, "M0 0H${m.w}V${m.h}H0Z M${ph.x - m.x + 3} ${ph.y - m.y + 3}h${ph.w - 6}v${ph.h - 6}h${-(ph.w - 6)}Z")`;
    return <>
      <Photo r={{ ...ph, x: ph.x + 26 * k, y: ph.y + 34 * k }} />
      <div style={{ position: "absolute", left: m.x, top: m.y, width: m.w, height: m.h, clipPath: hole,
        background: `url(${f("paper_plain.png")}) center / 100% 100%, #ECDDCB`, transform: `translate(${-4 * k}px, ${-6 * k}px)` }} />
      {(["top", "right", "bottom", "left"] as const).map((s) => {
        const kk = { top: kT, right: kR, bottom: kB, left: kL }[s];
        const from = { top: [140, -520], right: [520, 180], bottom: [-160, 560], left: [-560, -160] }[s];
        const dx = from[0] * (1 - kk) - 40 * k, dy = from[1] * (1 - kk) * (1 - kk * 0.35) - 52 * k;   // curved, eased paths
        return <Side key={s} side={s} o={OUT} t={FT} dx={dx} dy={dy} op={ip(kk, [0, 0.25], [0, 1], Easing.linear)} />;
      })}
    </>;
  };

  return (
    <AbsoluteFill style={{ background: IV, overflow: "hidden" }}>
      {/* steady print grain (one texture, never animated: no flicker) */}
      <div style={{ position: "absolute", inset: 0, background: `url(${f("ivory_grain.png")})` }} />

      {/* ---------------- S1 ---------------- */}
      {t < 4.6 && <>
        
        {/* the photographer sits under the burgundy, which opens from the lens to reveal it */}
        <div style={{ position: "absolute", inset: 0, ...s1Cam, transform: `${s1Cam.transform} scale(${press})` }}>
          <Pose n="pose_photo" o={t >= 1.85 && t < 2.9 ? 1 : 0} />
        </div>
        {holeR < 1340 && <div style={{ position: "absolute", inset: 0, background: `${BG} url(${f("burgundy_grain.png")})`,
          WebkitMaskImage: `radial-gradient(circle at ${lensScr.x}px ${lensScr.y}px, transparent ${holeR}px, #000 ${holeR + 1}px)`,
          maskImage: `radial-gradient(circle at ${lensScr.x}px ${lensScr.y}px, transparent ${holeR}px, #000 ${holeR + 1}px)` }} />}
        <div style={{ position: "absolute", inset: 0, ...s1Cam, transform: `${s1Cam.transform} scale(${press})` }}>
          {/* the work seen through the lens: drawn in scene units inside the lens, so the pull-back is one continuous move */}
          {lensPhotoO > 0 && (() => {
            const r = t < 1.35 ? irisR / Z : LENS_R;                 // grows open first, then is the lens itself
            const pw = 150, ph = pw / PHOTO_AR;                      // photo size in scene units, the lamps centred in the lens
            return <div style={{ position: "absolute", left: LENS.x - r, top: LENS.y - r, width: 2 * r, height: 2 * r, borderRadius: "50%",
              overflow: "hidden", opacity: lensPhotoO }}>
              <Img src={f("photo.jpg")} style={{ position: "absolute", width: pw, height: ph, left: r - pw * 0.31, top: r - ph * 0.62 }} />
            </div>;
          })()}
        </div>
        {/* iris blades around the opening, in screen space */}
        {irisO > 0 && (() => {
          const size = 1240 * (0.55 + 0.45 * ip(t, [0.1, 1.1], [0, 1], ENT)), all = 1 - ip(t, [0.95, 1.4], [0, 1]);
          const ops: [string, number][] = [["aperture_closed", 1 - ip(t, [0.38, 0.56], [0, 1])],
            ["aperture_mid", ip(t, [0.38, 0.56], [0, 1]) * (1 - ip(t, [0.66, 0.84], [0, 1]))], ["aperture_open", ip(t, [0.66, 0.84], [0, 1])]];
          return <>{ops.map(([n, o]) => o * all <= 0 ? null : <Img key={n} src={f(`${n}.png`)} style={{ position: "absolute", left: 540 - size / 2, top: 960 - size / 2,
            width: size, height: size, opacity: o * all, transform: `rotate(${ip(t, [0.1, 1.1], [-24, 0], ENT)}deg)` }} />)}</>;
        })()}
        {t >= 2.9 && <Pose n="pose_neutral" o={neutralO} />}
        {t >= 2.95 && t < 4.5 && <div style={{ position: "absolute", left: sr.x, top: sr.y + arc, width: sr.w, height: sr.h,
          background: `url(${f("paper_plain.png")}) center / 100% 100%, #ECDDCB`, transform: `rotate(${(1 - fly) * shot * -4}deg)` }}>
          <Img src={f("photo.jpg")} style={{ position: "absolute", left: sr.w * 0.06, top: sr.h * 0.06, width: sr.w * 0.88, height: sr.h * 0.88, opacity: shotPhotoO }} />
        </div>}
        {ivoryCut && <div style={{ position: "absolute", inset: 0, background: IV }} />}
        <Line t={t} at={2.4} out={3.85} text={p.l1} y={300} />
      </>}

      {/* ---------------- S2 + S3 ---------------- */}
      {t >= 3.7 && t < 14 && <>
        <Pose n="pose_hold" o={holdO} />
        <div style={{ position: "absolute", inset: 0, ...s2Cam }}>
          {t >= 4.3 && (() => {
            const r = sheet, CS = 0.7 * r.w / 335, cut = curl * 105 * CS;   // the curl is drawn at the paper's top-right corner
            const clip = cut > 0.5 ? `polygon(0 0, calc(100% - ${cut}px) 0, 100% ${cut}px, 100% 100%, 0 100%)` : undefined;
            return <>
              <div style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, clipPath: clip,
                background: `url(${f("paper_plain.png")}) center / 100% 100%, #ECDDCB` }} />
              {cut > 0.5 && <Img src={f("curl_corner.png")} style={{ position: "absolute", width: 109 * CS * curl, height: 112 * CS * curl,
                left: r.x + r.w - 107 * CS * curl, top: r.y - 3 * CS * curl }} />}
              {reveal > 0 && <>
                <Photo r={PH_ON_PAPER} clip={`inset(0 0 ${(1 - reveal) * 100}% 0)`} />
                {reveal < 1 && <div style={{ position: "absolute", left: PH_ON_PAPER.x - 14, width: PH_ON_PAPER.w + 28, height: 2,
                  top: PH_ON_PAPER.y + PH_ON_PAPER.h * reveal, background: INK, opacity: 0.55 }} />}
              </>}
            </>;
          })()}
        </div>
        <Line t={t} at={6.3} out={8.7} text={p.l2} y={300} />
        <Line t={t} at={11.15} out={13.45} text={p.l3} y={300} />
      </>}

      {/* ---------------- S4 + S5 (the work) ---------------- */}
      {t >= 14 && t < 26.4 && (() => {
        const carried = t >= 22.3;
        const k = carried ? take : 0;
        const gx = carried ? lerp(0, workTo.cx - workCx, k) + outDX : 0, gy = carried ? lerp(0, workTo.cy - workCy, k) + bob(walkOut) : 0;
        const gs = carried ? lerp(1, workTo.s, k) : 1;
        return <>
          {/* the empty place: pin above and the wall label under it */}
          {t >= 19.9 && <>
            <Img src={f("pin.png")} style={{ position: "absolute", left: 540 - 13, top: OUT.y - 46, width: 26, opacity: ip(t, [19.9, 20.4], [0, 1]) * (1 - ip(t, [26.0, 26.3], [0, 1])) }} />
            <Img src={f("label.png")} style={{ position: "absolute", left: 540 - 76, top: OUT.y + OUT.h + 40, width: 152, opacity: ip(t, [20.2, 20.7], [0, 1]) * (1 - ip(t, [26.0, 26.3], [0, 1])) }} />
          </>}
          {t >= 20.8 && t < 23.2 && <Pose n="pose_walk" dx={walkDX} dy={bob(walkIn)} o={t < 23.0 ? 1 : 0} />}
          {t >= 22.9 && t < 26 && <Pose n="pose_hold" dx={outDX} dy={bob(walkOut)} o={t >= 23.0 ? 1 : 0} />}
          <div style={{ position: "absolute", inset: 0, ...s4Cam }}>
            <div style={{ position: "absolute", inset: 0, transformOrigin: `${workCx}px ${workCy}px`, transform: `translate(${gx}px, ${gy}px) scale(${gs})` }}>
              {work(explode)}
            </div>
          </div>
          {/* the hands stay in front of the carried work */}
          {t >= 22.9 && t < 26 && <>
            <Pose n="hand_l" dx={outDX} dy={bob(walkOut)} o={t >= 23.0 ? 1 : 0} />
            <Pose n="hand_r" dx={outDX} dy={bob(walkOut)} o={t >= 23.0 ? 1 : 0} />
          </>}
          <Line t={t} at={16.2} out={19.7} text={p.l4} y={300} />
          <Line t={t} at={20.35} out={25.8} text={p.l5a} y={300} size={76} />
          <Line t={t} at={23.7} out={25.8} text={p.l5b} y={410} size={76} />
        </>;
      })()}

      {/* ---------------- S6 ---------------- */}
      {t >= 25.9 && <>
        {(() => {
          const d = 300 * circ, cx = 540, cy = 940;
          return <>
            <Img src={f("circle_burgundy.png")} style={{ position: "absolute", left: cx - d / 2, top: cy - d / 2, width: d, height: d, opacity: 1 - toSeal }} />
            {toSeal > 0 && <Img src={f("stamp_seal.png")} style={{ position: "absolute", left: cx - 160, top: cy - 160, width: 320, height: 320, opacity: toSeal,
              transform: `scale(${squash})` }} />}
            {t > 26.9 && t < 28.1 && <Img src={f("stamp_handle.png")} style={{ position: "absolute", width: 250, left: cx - 125, top: cy - 160 - 300 + handle }} />}
            {burst > 0 && [["burst_a", -60, -235, 0], ["burst_b", 120, -210, 0], ["burst_c", -235, -210, 0]].map(([n, x, y], i) =>
              <Img key={i} src={f(`${n}.png`)} style={{ position: "absolute", left: cx + (x as number) * (0.8 + 0.25 * burst), top: cy + (y as number) * (0.8 + 0.25 * burst),
                width: n === "burst_a" ? 40 : 76, opacity: burst }} />)}
          </>;
        })()}
        {/* the seal opens into the burgundy closing card */}
        {flood > 0 && <div style={{ position: "absolute", inset: 0, background: `${BG} url(${f("burgundy_grain.png")})`,
          clipPath: `circle(${flood * 1150}px at 540px 940px)` }} />}
        {logoK > 0 && <Img src={f("logo-ivory.svg")} style={{ position: "absolute", left: 540 - 300, width: 600, top: 900 - 300 * (1564 / 5697) + (1 - logoK) * 24, opacity: logoK }} />}
        <Line t={t} at={28.8} out={31.5} text={p.l6} y={560} size={62} color={IV} />
        {ruleK > 0 && <div style={{ position: "absolute", left: 540 - 130 * ruleK, width: 260 * ruleK, top: 1090, height: 2, background: MUTE_D }} />}
        <Line t={t} at={29.6} out={31.5} text={p.cta} y={1140} size={44} color={IV} font="TSS" />
        <Line t={t} at={29.9} out={31.5} text={p.url} y={1215} size={38} color={MUTE_D} font="TSS" />
      </>}
    </AbsoluteFill>
  );
};
