import { Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import leapRider from "@/assets/images/himora/leap-rider.webp";
import leapScene from "@/assets/images/himora/leap-scene.webp";
import stone from "@/assets/images/himora/stone.webp";
import { BannerItem } from "@/components";
import { useAnalytics } from "@/hooks";
import { EVENTS } from "@/lib/analytics";

const HIMORA_URL = "https://himora.app/";

// Himora brand palette (HimalyanStones- docs/BRAND.md)
const NIGHT = "#04070F";
const ICE = "#7EF0FF";
const SNOW = "#EAF0FA";
const GOLD = "#FFC94D";

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

// The horse's body in the art, 354 px from the right edge of 1200: the scene
// hangs from the right and fills the banner, so on wide banners it scales.
const HORSE_ORIGIN = "calc(100% - max(118px, 29.5%)) 68%";
// Under 400 px the headline would run into the rider: slide the art right.
const NARROW_SHIFT = "min(0px, calc((100% - 400px) * 0.45))";

// Truncating clips at the line box, which is tighter than the letters: the
// padding gives tails (g, y) and Devanagari's marks their room back.
const TITLE_LINE = "-my-[0.25em] block truncate py-[0.25em]";

/**
 * The leap off the hill above Phewa Lake, from the 3D game's own renders
 * (HimalyanStones- landing/src/assets/film). Two still pictures, no 3D at run
 * time: the scene, and the same horse and rider on a feathered cut-out lying
 * exactly over it. Moving the cut-out by a pixel or two makes the horse ride
 * the air while the mountains stand still.
 */
function LeapScene() {
  const layer = "absolute inset-0 h-full w-full object-cover object-right";
  return (
    <div className="hm-motion pointer-events-none absolute inset-0" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          right: NARROW_SHIFT,
          transformOrigin: HORSE_ORIGIN,
          animation: "hm-push 14s ease-in-out infinite alternate",
        }}>
        <img src={leapScene} alt="" className={layer} />
        {/* A veil of cloud drifting between the peaks and the horse */}
        <i
          className="absolute top-[24%] left-[30%] h-[34%] w-[80%] rounded-full"
          style={{
            background:
              "radial-gradient(closest-side, rgba(244,248,255,0.5), rgba(244,248,255,0.18) 55%, transparent)",
            animation: "hm-drift 16s ease-in-out infinite alternate",
          }}
        />
        <img
          src={leapRider}
          alt=""
          className={layer}
          style={{
            transformOrigin: HORSE_ORIGIN,
            animation: "hm-ride 4.6s ease-in-out infinite",
          }}
        />
      </div>
    </div>
  );
}

/** A gem stone from the game, turning a little in the light. */
function FloatingStone({ className }: { className?: string }) {
  return (
    <span className={className} aria-hidden>
      <span
        className="relative block h-full"
        style={{ animation: "hm-float 4s ease-in-out infinite" }}>
        <img
          src={stone}
          alt=""
          className="h-full w-auto drop-shadow-[0_0_8px_rgba(255,160,60,0.6)]"
        />
        <svg
          viewBox="0 0 20 20"
          className="-top-1 -right-1.5 absolute size-3 opacity-0"
          style={{ animation: "hm-glint 4s ease-in-out infinite" }}
          aria-hidden>
          <path
            d="M10 0 L11.6 8.4 L20 10 L11.6 11.6 L10 20 L8.4 11.6 L0 10 L8.4 8.4 Z"
            fill="#fff"
          />
        </svg>
      </span>
    </span>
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
    <BannerItem bgColor="bg-[#0b1626]">
      <style>{`
        @keyframes hm-push { 0% { transform: scale(1); } 100% { transform: scale(1.05); } }
        @keyframes hm-ride {
          0%, 100% { transform: translateY(1.5px) rotate(-0.5deg); }
          50% { transform: translateY(-1.5px) rotate(0.5deg); }
        }
        @keyframes hm-drift { 0% { transform: translateX(-12%); opacity: 0.55; } 100% { transform: translateX(14%); opacity: 0.9; } }
        @keyframes hm-float { 0%, 100% { transform: translateY(1px) rotate(4deg); } 50% { transform: translateY(-2.5px) rotate(9deg); } }
        @keyframes hm-glint { 0%, 55%, 100% { transform: scale(0) rotate(0deg); opacity: 0; } 72% { transform: scale(1) rotate(45deg); opacity: 1; } }
        @keyframes hm-enter { 0% { transform: translateY(8px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
        @keyframes hm-enter-stone { 0% { transform: scale(0.6); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .hm-motion, .hm-motion * { animation: none !important; }
        }
      `}</style>

      <LeapScene />

      {/* Night on the left, behind the words, clearing toward the horse */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to right, rgba(4,7,15,0.92), rgba(4,7,15,0.8) 110px, rgba(4,7,15,0.45) 190px, transparent 265px)",
        }}
      />

      {/* Hairline frame */}
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-white/10 ring-inset" />

      <button
        type="button"
        onClick={handleBannerClick}
        className="hm-motion group relative flex h-full w-full cursor-pointer flex-col justify-between px-4 py-3 text-left">
        <div className="flex items-start justify-between gap-3">
          <div
            className="relative min-w-0"
            style={{ animation: `hm-enter 700ms ${EASE_OUT} both` }}>
            {/* Soft shade as wide as the words, which run longer in Spanish */}
            <i
              className="-inset-x-2.5 -inset-y-1 absolute rounded-2xl bg-[rgba(4,7,15,0.62)] blur-md"
              aria-hidden
            />
            <p
              className={`relative truncate font-semibold text-[9px] [text-shadow:0_0_5px_rgba(4,7,15,0.9)] ${isHindi ? "" : "uppercase tracking-[0.18em]"}`}
              style={{ color: ICE }}>
              {t("HIMORA_BANNER_EYEBROW")}
            </p>
            <h3
              className={`relative mt-1 flex flex-col font-black text-[clamp(15px,4.6vw,19px)] [text-shadow:0_0_3px_rgba(4,7,15,0.75),0_0_10px_rgba(4,7,15,0.9)] ${isHindi ? "leading-[1.25]" : "leading-[1.08] tracking-[-0.02em]"}`}
              style={{ color: SNOW }}>
              <span className={TITLE_LINE}>{t("HIMORA_BANNER_TITLE")}</span>
              <span className={TITLE_LINE} style={{ color: ICE }}>
                {t("HIMORA_BANNER_TITLE_ACCENT")}
              </span>
            </h3>
          </div>
          <span
            className="flex-shrink-0"
            style={{
              animation:
                "hm-enter-stone 700ms cubic-bezier(0.34, 1.56, 0.64, 1) 300ms both",
            }}>
            <FloatingStone className="block h-9" />
          </span>
        </div>

        {/* Footer: the logo + the main call to action in gold */}
        <div
          className="flex items-center justify-between gap-2"
          style={{ animation: `hm-enter 600ms ${EASE_OUT} 160ms both` }}>
          <span className="flex items-center gap-1.5">
            <HimoraMark className="h-4 w-auto" />
            <HimoraWordmark className="h-3 w-auto" />
          </span>
          <span
            className="flex flex-shrink-0 items-center gap-1 rounded-full py-1 pr-3 pl-2.5 font-bold text-[11px] shadow-[0_1px_8px_rgba(4,7,15,0.45)] transition-transform duration-300 group-active:scale-95"
            style={{ backgroundColor: GOLD, color: NIGHT }}>
            <Play className="size-3 fill-current" aria-hidden />
            {t("HIMORA_BANNER_CTA")}
          </span>
        </div>
      </button>
    </BannerItem>
  );
}
