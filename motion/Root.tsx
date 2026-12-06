import { Composition } from "remotion";
import { BrandFilm } from "./BrandFilm";
import { TrustFilm, S as TS } from "./TrustFilm";
import { LogoSting, STING_S } from "./LogoSting";
import { OneFilm, ONE_S } from "./OneFilm";
import { FPS, DURATION_S } from "./timeline";

// One composition. Audio (music, effects, voice-over when recorded) is mixed outside and muxed with ffmpeg,
// so the same picture serves both the voice-over and the no-voice-over masters.
export const RemotionRoot = () => (
  <>
  <Composition id="OneFilm" component={OneFilm} durationInFrames={Math.round(ONE_S * 30)} fps={30} width={1080} height={1920} />
  <Composition id="LogoSting" component={LogoSting} durationInFrames={Math.round(STING_S * 30)} fps={30} width={1080} height={1920} />
  <Composition id="TrustFilm" component={TrustFilm} durationInFrames={Math.round(TS.end * 30)} fps={30} width={1080} height={1920} />
  <Composition
    id="BrandFilm"
    component={BrandFilm}
    durationInFrames={Math.round(DURATION_S * FPS)}
    fps={FPS}
    width={1080}
    height={1920}
  />
  </>
);
