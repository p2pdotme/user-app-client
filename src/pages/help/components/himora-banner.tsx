import { Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import horseBack from "@/assets/images/himora/horse-himal-back.svg";
import horseBody from "@/assets/images/himora/horse-himal-body.svg";
import horseWingFar from "@/assets/images/himora/horse-himal-wing-far.svg";
import horseWingNear from "@/assets/images/himora/horse-himal-wing-near.svg";
import { BannerItem } from "@/components";
import { useAnalytics } from "@/hooks";
import { EVENTS } from "@/lib/analytics";

const HIMORA_URL = "https://app.himora.app/";

// Himora brand palette (HimalyanStones- docs/BRAND.md)
const NIGHT = "#04070F";
const ICE = "#7EF0FF";
const SNOW = "#EAF0FA";
const GOLD = "#FFC94D";

// Night daypart: moonlit blue lit faces, deep indigo shade, sky-blue snow in
// the shade, and one accent: a silver rim on the ridges facing the moon.
const NIGHT_LIGHT = {
  far: {
    lit: "#2c4683",
    shade: "#1a2a5e",
    snowLit: "#9fb6e6",
    snowShade: "#5f7dbd",
  },
  near: {
    lit: "#4f6fb8",
    shade: "#16214f",
    snowLit: SNOW,
    snowShade: "#8fb0e6",
  },
  foothills: "#070d1e",
  rim: "#dfe8ff",
} as const;

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

/** Peaks are drawn in a fixed 400 × 80 box and never stretched. */
const BASE_Y = 80;
const SNOWLINE = 0.34;

interface Peak {
  /** Summit. */
  sx: number;
  sy: number;
  /** Where the outline meets the ground, left and right. */
  lx: number;
  rx: number;
  /** Foot of the spine that splits the lit (west) and shaded (east) face. */
  fx: number;
}

// Pokhara from the lakeside: Annapurna South and Hiunchuli on the left,
// Machhapuchhre's fishtail in the middle, Annapurna III, IV and II on the right.
const FAR_RANGE: readonly Peak[] = [
  { sx: 150, sy: 34, lx: 96, rx: 196, fx: 160 },
  { sx: 236, sy: 28, lx: 186, rx: 290, fx: 246 },
  { sx: 338, sy: 24, lx: 280, rx: 400, fx: 350 },
  { sx: 392, sy: 32, lx: 350, rx: 440, fx: 398 },
];
const NEAR_RANGE: readonly Peak[] = [
  { sx: 196, sy: 40, lx: 150, rx: 238, fx: 204 },
  // Machhapuchhre's two summits
  { sx: 276, sy: 12, lx: 228, rx: 312, fx: 284 },
  { sx: 296, sy: 20, lx: 282, rx: 330, fx: 302 },
  { sx: 360, sy: 36, lx: 318, rx: 404, fx: 368 },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function points(pts: readonly (readonly [number, number])[]): string {
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
}

/** A sharp summit split into a lit and a shaded face, with a zig-zag snow cap. */
function peakShapes(p: Peak) {
  const snowY = lerp(p.sy, BASE_Y, SNOWLINE);
  const left: [number, number] = [lerp(p.sx, p.lx, SNOWLINE), snowY];
  const right: [number, number] = [lerp(p.sx, p.rx, SNOWLINE), snowY];
  const spine: [number, number] = [lerp(p.sx, p.fx, SNOWLINE), snowY + 4];
  const summit: [number, number] = [p.sx, p.sy];
  // Ragged snowline: teeth between each ridge and the spine, a tongue of snow
  // running down the spine's gully side.
  const litTeeth: [number, number][] = [
    [lerp(left[0], spine[0], 0.33), snowY + 3],
    [lerp(left[0], spine[0], 0.66), snowY - 1],
  ];
  const shadeTeeth: [number, number][] = [
    [lerp(spine[0], right[0], 0.4), snowY - 2],
    [lerp(spine[0], right[0], 0.7), snowY + 2],
  ];
  return {
    litFace: points([summit, [p.lx, BASE_Y], [p.fx, BASE_Y]]),
    shadeFace: points([summit, [p.fx, BASE_Y], [p.rx, BASE_Y]]),
    litSnow: points([summit, left, ...litTeeth, spine]),
    shadeSnow: points([summit, spine, ...shadeTeeth, right]),
    // Moon on the left: the west ridge catches the rim.
    rim: points([summit, lerp2(summit, [p.lx, BASE_Y], 0.45)]),
  };
}

function lerp2(
  a: readonly [number, number],
  b: readonly [number, number],
  t: number,
): [number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
}

interface RangeProps {
  peaks: readonly Peak[];
  light: (typeof NIGHT_LIGHT)["far" | "near"];
  rim?: boolean;
}

function Range({ peaks, light, rim = false }: RangeProps) {
  return (
    <g>
      {peaks.map((peak) => {
        const s = peakShapes(peak);
        return (
          <g key={`${peak.sx}-${peak.sy}`}>
            <polygon points={s.litFace} fill={light.lit} />
            <polygon points={s.shadeFace} fill={light.shade} />
            <polygon points={s.litSnow} fill={light.snowLit} />
            <polygon points={s.shadeSnow} fill={light.snowShade} />
            {rim && (
              <polyline
                points={s.rim}
                fill="none"
                stroke={NIGHT_LIGHT.rim}
                strokeWidth={0.8}
                strokeLinecap="round"
                opacity={0.7}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Pokhara by night: far range in haze, the near range, then the foothills. */
function PokharaRange({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 80"
      preserveAspectRatio="xMaxYMax meet"
      className={className}
      aria-hidden>
      <g opacity={0.75}>
        <Range peaks={FAR_RANGE} light={NIGHT_LIGHT.far} />
      </g>
      <Range peaks={NEAR_RANGE} light={NIGHT_LIGHT.near} rim />
      <path
        d="M120 80 L150 70 L190 74 L232 64 L270 72 L314 62 L352 70 L400 64 L400 80 Z"
        fill={NIGHT_LIGHT.foothills}
      />
    </svg>
  );
}

/** Himora mark: a faceted gem whose crown is a Himalayan ridgeline, under a gold spark. */
function HimoraMark({ className }: { className?: string }) {
  return (
    <svg viewBox="90 80 332 356" className={className} aria-hidden>
      <defs>
        <linearGradient id="hb-ice" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9ff5ff" />
          <stop offset="1" stopColor="#3a6bff" />
        </linearGradient>
        <linearGradient id="hb-deep" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4ea3ff" />
          <stop offset="1" stopColor="#2440c9" />
        </linearGradient>
        <linearGradient id="hb-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe7a3" />
          <stop offset="1" stopColor="#ffb52e" />
        </linearGradient>
      </defs>
      <g stroke="#0b1324" strokeWidth="3" strokeLinejoin="round">
        <polygon points="96,262 176,262 256,430" fill="#2b4fd8" />
        <polygon points="176,262 256,262 256,430" fill="url(#hb-deep)" />
        <polygon points="256,262 336,262 256,430" fill="#3f7bf0" />
        <polygon points="336,262 416,262 256,430" fill="#2a47c4" />
        <polygon points="96,262 166,188 176,262" fill="#7fd4ff" />
        <polygon points="166,188 212,226 176,262" fill="#5bb4ff" />
        <polygon points="212,226 256,262 176,262" fill="#4a9bf5" />
        <polygon points="212,226 270,124 256,262" fill="url(#hb-ice)" />
        <polygon points="270,124 336,262 256,262" fill="#6cc6ff" />
        <polygon points="270,124 340,204 336,262" fill="#a8ecff" />
        <polygon points="340,204 372,176 336,262" fill="#7fd4ff" />
        <polygon points="372,176 416,262 336,262" fill="#56aaf7" />
      </g>
      <g fill="#f4f8ff">
        <polygon points="270,124 254,154 266,148 276,160 286,142" />
        <polygon points="166,188 156,198 166,196 174,204 178,198" />
        <polygon points="372,176 364,184 372,182 380,188" />
      </g>
      <path
        d="M372 84 L381 112 L410 121 L381 130 L372 158 L363 130 L334 121 L363 112 Z"
        fill="url(#hb-gold)"
        style={{
          transformOrigin: "372px 121px",
          animation: "hm-spark 2.8s ease-in-out infinite",
        }}
      />
    </svg>
  );
}

/** "Himora" in the brand's geometric strokes; the i is dotted with a gold diamond. */
function HimoraWordmark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-12 -18 488 134"
      fill="none"
      className={className}
      aria-hidden>
      <g
        stroke={SNOW}
        strokeWidth="15"
        strokeLinecap="round"
        strokeLinejoin="round">
        <path d="M0 0 V100 M58 0 V100 M0 50 H58" />
        <path d="M90 36 V100" />
        <path d="M122 100 V36 M122 64 Q122 36 149 36 Q176 36 176 64 V100 M176 64 Q176 36 203 36 Q230 36 230 64 V100" />
        <circle cx="292" cy="68" r="32" />
        <path d="M352 100 V36 M352 66 Q352 38 384 38" />
        <circle cx="430" cy="68" r="32" />
        <path d="M462 36 V100" />
      </g>
      <path d="M90 -6 L100 5 L90 16 L80 5 Z" fill={GOLD} />
    </svg>
  );
}

/**
 * Himal, the snow pegasus, in flight. Its layers are rendered from Himora's own
 * HorseArt (HimalyanStones- src/ui/horse.tsx). As in horse.css, only whole
 * layers move: the wings beat about their roots, and the body lifts on the
 * downstroke, on Himal's 1.25 s clock.
 */
function FlyingHorse({ className }: { className?: string }) {
  const layer = "pointer-events-none absolute inset-0 h-full w-full";
  return (
    <div className={className} style={{ aspectRatio: "160 / 138" }} aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          transformOrigin: "55.58% 43%",
          animation: "hm-lift 1.25s infinite",
        }}>
        <i
          className="pointer-events-none absolute top-[12%] left-[8%] h-[76%] w-[88%] rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, rgba(126,240,255,0.45), rgba(126,240,255,0.12) 60%, transparent)",
            animation: "hm-glow 3.2s ease-in-out infinite",
          }}
        />
        <img src={horseBack} alt="" className={layer} />
        <img
          src={horseWingFar}
          alt=""
          className={layer}
          style={{
            transformOrigin: "59.96% 39.38%",
            animation: "hm-wing 1.25s -0.075s infinite",
          }}
        />
        <img src={horseBody} alt="" className={layer} />
        <img
          src={horseWingNear}
          alt=""
          className={layer}
          style={{
            transformOrigin: "55.58% 43%",
            animation: "hm-wing 1.25s infinite",
          }}
        />
      </div>
    </div>
  );
}

// Fixed star field (left %, top %, size px, twinkle delay s)
const STARS: readonly [number, number, number, number][] = [
  [8, 14, 1.5, 0],
  [22, 8, 1, 1.2],
  [37, 20, 1, 0.6],
  [49, 10, 1.5, 2.1],
  [61, 24, 1, 1.6],
  [70, 7, 1, 0.3],
  [84, 30, 1, 2.6],
  [93, 12, 1.5, 1],
  [30, 34, 1, 2.3],
];

export function HimoraBanner() {
  const { track } = useAnalytics();
  const { t, i18n } = useTranslation();
  // Devanagari isn't spaced or capitalised (BRAND.md)
  const isHindi = i18n.language.startsWith("hi");

  const handleBannerClick = () => {
    track(EVENTS.FEATURE, {
      status: "banner_clicked",
      bannerName: "himora",
      // Copy variant, to compare tap-through against the earlier tagline
      variant: "sell_for_usdc",
      location: "homescreen",
    });
    window.open(HIMORA_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <BannerItem bgColor="bg-[#04070F]">
      <style>{`
        @keyframes hm-twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.9; } }
        @keyframes hm-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes hm-spark { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(0.8); opacity: 0.85; } }
        @keyframes hm-bloom { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; } }
        @keyframes hm-enter { 0% { transform: translateY(8px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
        @keyframes hm-enter-mark { 0% { transform: scale(0.7); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes hm-wing {
          0% { transform: rotate(12deg); animation-timing-function: cubic-bezier(0.55, 0, 0.35, 1); }
          35% { transform: rotate(-48deg) scaleY(0.82); animation-timing-function: cubic-bezier(0.35, 0, 0.6, 1); }
          70% { transform: rotate(-12deg) scale(0.93, 0.72); animation-timing-function: cubic-bezier(0.3, 0, 0.5, 1); }
          100% { transform: rotate(12deg); }
        }
        @keyframes hm-lift {
          0% { transform: translateY(2%); animation-timing-function: cubic-bezier(0.25, 0, 0.3, 1); }
          42% { transform: translateY(-3.6%) rotate(-1deg); animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1); }
          100% { transform: translateY(2%); }
        }
        @keyframes hm-glow { 0%, 100% { opacity: 0.7; transform: scale(0.94); } 50% { opacity: 1; transform: scale(1.06); } }
        @keyframes hm-cruise { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(8px, -3px); } }
        @media (prefers-reduced-motion: reduce) {
          .hm-motion, .hm-motion * { animation: none !important; }
        }
      `}</style>

      {/* Night sky */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(to bottom, #16285a, #0b1324 55%, ${NIGHT})`,
        }}
      />

      {STARS.map(([left, top, size, delay]) => (
        <span
          key={`${left}-${top}`}
          className="pointer-events-none absolute rounded-full"
          style={{
            left: `${left}%`,
            top: `${top}%`,
            width: size,
            height: size,
            backgroundColor: SNOW,
            animation: `hm-twinkle 3.2s ease-in-out ${delay}s infinite`,
          }}
        />
      ))}

      {/* The moon, with a white core and a wide soft bloom */}
      <div
        className="pointer-events-none absolute top-2.5 left-[72%] size-2.5 rounded-full"
        style={{
          backgroundColor: "#f4f8ff",
          boxShadow:
            "0 0 6px 2px rgba(234,240,250,0.7), 0 0 28px 12px rgba(126,240,255,0.18)",
          animation: "hm-bloom 6s ease-in-out infinite",
        }}
      />

      {/* Pokhara range, faded out on the left so the headline stays clean */}
      <PokharaRange className="pointer-events-none absolute inset-x-0 bottom-0 h-[64%] w-full [mask-image:linear-gradient(to_right,transparent_15%,black_55%)]" />

      {/* Soft local shade behind the text, never greying the sky */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 100% at 20% 40%, rgba(4,7,15,0.75), transparent 75%)",
        }}
      />

      {/* Himal flying over the range, cruising gently toward the peaks */}
      <div
        className="hm-motion pointer-events-none absolute top-[67%] left-[29%] w-[11%] min-w-10"
        style={{
          animation: `hm-enter 900ms ${EASE_OUT} 200ms both, hm-cruise 7s ease-in-out 1.1s infinite`,
        }}>
        <FlyingHorse className="relative w-full" />
      </div>

      {/* Hairline frame */}
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-white/10 ring-inset" />

      <button
        type="button"
        onClick={handleBannerClick}
        className="group relative flex h-full w-full cursor-pointer flex-col justify-between px-4 py-3 text-left">
        <div className="flex items-start justify-between gap-3">
          <div
            className="min-w-0"
            style={{ animation: `hm-enter 700ms ${EASE_OUT} both` }}>
            <p
              className={`truncate font-semibold text-[9px] ${isHindi ? "" : "uppercase tracking-[0.18em]"}`}
              style={{ color: ICE }}>
              {t("HIMORA_BANNER_EYEBROW")}
            </p>
            <h3
              className="mt-1 font-black text-[clamp(15px,4.6vw,19px)] leading-[1.08] tracking-[-0.02em]"
              style={{ color: SNOW }}>
              <span className="block truncate">{t("HIMORA_BANNER_TITLE")}</span>
              {/* Real USDC always carries "18+" beside it (Himora BRAND.md) */}
              <span className="flex items-center gap-1.5">
                <span className="truncate" style={{ color: ICE }}>
                  {t("HIMORA_BANNER_TITLE_ACCENT")}
                </span>
                <span
                  className="flex-shrink-0 rounded border px-1 py-px font-bold text-[9px] leading-none tracking-normal"
                  style={{ borderColor: `${SNOW}99`, color: SNOW }}>
                  18+
                </span>
              </span>
            </h3>
          </div>
          <span
            className="flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-active:scale-95"
            style={{
              animation:
                "hm-enter-mark 700ms cubic-bezier(0.34, 1.56, 0.64, 1) 300ms both",
            }}>
            <HimoraMark className="h-9 w-auto drop-shadow-[0_0_10px_rgba(78,163,255,0.45)] [animation:hm-float_4s_ease-in-out_infinite]" />
          </span>
        </div>

        {/* Footer: wordmark + the main call to action in gold */}
        <div
          className="flex items-center justify-between gap-2"
          style={{ animation: `hm-enter 600ms ${EASE_OUT} 160ms both` }}>
          <HimoraWordmark className="h-3 w-auto" />
          <span
            className="flex flex-shrink-0 items-center gap-1 rounded-full py-1 pr-3 pl-2.5 font-bold text-[11px] shadow-[0_0_12px_rgba(255,201,77,0.35)] transition-transform duration-300 group-active:scale-95"
            style={{ backgroundColor: GOLD, color: NIGHT }}>
            <Play className="size-3 fill-current" aria-hidden />
            {t("HIMORA_BANNER_CTA")}
          </span>
        </div>
      </button>
    </BannerItem>
  );
}
