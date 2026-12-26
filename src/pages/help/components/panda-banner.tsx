import { Play } from "lucide-react";
import { useTranslation } from "react-i18next";
import pandaMark from "@/assets/images/panda/panda-mark.svg";
import pandaWordmark from "@/assets/images/panda/wordmark-on-dark.svg";
import { BannerItem } from "@/components";
import { useAnalytics } from "@/hooks";
import { EVENTS } from "@/lib/analytics";

const PANDA_URL = "https://panda.fun/";

// Panda.fun palette: "the grove at dusk" (pandadotfun brand/tokens.css)
const INK = "#14111b";
const PANDA_BLACK = "#120f17";
const WHITE = "#ffffff";
const BAMBOO = "#6fdc5a";
const BAMBOO_DEEP = "#2c8636";
const BERRY = "#ff9cc8";
const SUN = "#ffd23f";

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
// Panda.fun's --spring: pops and reveals with a small overshoot
const SPRING = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/** A bamboo stalk: segment x, top y, width, colour, leaf side. */
interface Stalk {
  x: number;
  top: number;
  w: number;
  fill: string;
  node: string;
  leaf: 1 | -1;
}

const STALKS: readonly Stalk[] = [
  { x: 52, top: 6, w: 7, fill: "#236b2c", node: "#1a4f22", leaf: -1 },
  { x: 78, top: 18, w: 8, fill: "#2c8636", node: "#1f6128", leaf: 1 },
  { x: 100, top: -4, w: 9, fill: "#3aa53d", node: "#2c8636", leaf: -1 },
];

const SEGMENT = 22;

/** The grove: three bamboo stalks with nodes and a leaf spray each. */
function BambooGrove({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 112"
      preserveAspectRatio="xMaxYMax meet"
      className={className}
      aria-hidden>
      {STALKS.map((s) => {
        const nodes = Array.from(
          { length: Math.floor((112 - s.top) / SEGMENT) },
          (_, i) => s.top + SEGMENT * (i + 1),
        );
        const leafY = s.top + SEGMENT + 4;
        const cx = s.x + s.w / 2;
        return (
          <g key={s.x}>
            <rect
              x={s.x}
              y={s.top}
              width={s.w}
              height={112 - s.top}
              rx={s.w / 2}
              fill={s.fill}
            />
            {nodes.map((y) => (
              <rect
                key={y}
                x={s.x - 0.8}
                y={y - 1.2}
                width={s.w + 1.6}
                height={2.4}
                rx={1.2}
                fill={s.node}
              />
            ))}
            <g
              fill={s.fill}
              style={{
                transformOrigin: `${cx}px ${leafY}px`,
                animation: "pf-sway 4.5s ease-in-out infinite",
              }}>
              <path
                d={`M${cx} ${leafY} q${16 * s.leaf} -10 ${26 * s.leaf} -4 q${-12 * s.leaf} 8 ${-26 * s.leaf} 4 Z`}
              />
              <path
                d={`M${cx} ${leafY + 2} q${12 * s.leaf} 2 ${20 * s.leaf} 12 q${-12 * s.leaf} -2 ${-20 * s.leaf} -12 Z`}
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

// Balloons drifting up (Pop's balloon): left %, size px, colour, duration s, delay s
const BALLOONS: readonly [number, number, string, number, number][] = [
  [58, 11, "#ff6fae", 7, 0],
  [69, 8, "#ffd23f", 8.5, 2.4],
  [49, 7, "#ff9f43", 9, 4.6],
  [63, 9, "#4dd4c6", 7.8, 3.5],
  [74, 7, "#8b7cff", 9.5, 1.2],
];

// Confetti in the crew's colours (left %, top %, width px, colour, tilt deg, delay s)
const CONFETTI: readonly [number, number, number, string, number, number][] = [
  [8, 10, 4, "#ffd23f", 20, 0],
  [26, 6, 3, "#ff6fae", -30, 1.4],
  [41, 16, 4, "#5ac8fa", 45, 0.5],
  [53, 7, 3, "#6fdc5a", -15, 2.2],
  [64, 24, 4, "#ff9f43", 35, 1.1],
  [80, 9, 3, "#ff6fae", -40, 2.8],
  [90, 20, 4, "#ffd23f", 10, 0.8],
  [35, 30, 3, "#8b7cff", 60, 1.9],
];

/** A four-point sparkle. */
function Sparkle({ className, color }: { className?: string; color: string }) {
  return (
    <svg viewBox="0 0 10 10" className={className} aria-hidden>
      <path
        d="M5 0 L6.1 3.9 L10 5 L6.1 6.1 L5 10 L3.9 6.1 L0 5 L3.9 3.9 Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Splits a line into words that pop in one after another, then do a little
 * wave every few seconds. Splits on spaces, so it works in every locale.
 */
function PoppingWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="inline-block whitespace-pre"
          style={{
            animation: `pf-pop 520ms ${SPRING} ${150 + i * 110}ms both, pf-wave 4s ease-in-out ${1.6 + i * 0.12}s infinite`,
          }}>
          {i < words.length - 1 ? `${word} ` : word}
        </span>
      ))}
    </>
  );
}

interface PandaBannerProps {
  /** Screen the banner is on, to tell its taps apart in analytics. */
  location?: "homescreen" | "prize_draw";
}

export function PandaBanner({ location = "homescreen" }: PandaBannerProps) {
  const { track } = useAnalytics();
  const { t, i18n } = useTranslation();
  // Hindi: no negative tracking or capitals (Panda.fun BRAND.md)
  const isHindi = i18n.language.startsWith("hi");

  const handleBannerClick = () => {
    track(EVENTS.FEATURE, {
      status: "banner_clicked",
      bannerName: "panda_fun",
      location,
    });
    window.open(PANDA_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <BannerItem bgColor="bg-[#14111b]">
      <style>{`
        @keyframes pf-sway { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-6deg); } }
        @keyframes pf-rise {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          12% { opacity: 1; }
          50% { transform: translateY(-60px) translateX(4px); }
          85% { opacity: 1; }
          100% { transform: translateY(-130px) translateX(-2px); opacity: 0; }
        }
        @keyframes pf-confetti {
          0%, 100% { transform: translateY(0) rotate(var(--pf-tilt)); opacity: 0.45; }
          50% { transform: translateY(-4px) rotate(calc(var(--pf-tilt) + 90deg)); opacity: 1; }
        }
        @keyframes pf-bob { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(6deg); } }
        @keyframes pf-hop {
          0%, 55%, 100% { transform: translateY(0) rotate(0deg) scale(1, 1); }
          62% { transform: translateY(1px) scale(1.08, 0.9); }
          72% { transform: translateY(-9px) rotate(-10deg) scale(0.95, 1.06); }
          82% { transform: translateY(0) rotate(4deg) scale(1.05, 0.95); }
          90% { transform: translateY(-2px) rotate(0deg) scale(1, 1); }
        }
        @keyframes pf-sparkle { 0%, 100% { transform: scale(0.4) rotate(0deg); opacity: 0; } 50% { transform: scale(1) rotate(90deg); opacity: 1; } }
        @keyframes pf-wiggle {
          0%, 80%, 100% { transform: rotate(0deg) scale(1); }
          84% { transform: rotate(-6deg) scale(1.06); }
          88% { transform: rotate(5deg) scale(1.06); }
          92% { transform: rotate(-3deg) scale(1.03); }
        }
        @keyframes pf-shine { 0%, 70% { transform: translateX(-120%) skewX(-20deg); } 100% { transform: translateX(220%) skewX(-20deg); } }
        @keyframes pf-pop {
          0% { transform: translateY(10px) scale(0.6); opacity: 0; }
          70% { transform: translateY(-2px) scale(1.08); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes pf-wave { 0%, 88%, 100% { transform: translateY(0); } 93% { transform: translateY(-3px) rotate(-3deg); } }
        @keyframes pf-shimmer { 0% { background-position: 100% 0; } 100% { background-position: -150% 0; } }
        @keyframes pf-enter { 0% { transform: translateY(8px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
        @keyframes pf-enter-mark { 0% { transform: scale(0.7); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .pf-motion, .pf-motion * { animation: none !important; }
        }
      `}</style>

      <div className="pf-motion pointer-events-none absolute inset-0">
        {/* Dusk sky: violet-tinted ink, never navy */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to bottom, #2a2436, #1a1623 55%, ${INK})`,
          }}
        />

        {/* A soft dusk glow behind the grove */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 45% 80% at 82% 100%, rgba(139,124,255,0.28), transparent 70%)",
          }}
        />

        {CONFETTI.map(([left, top, width, color, tilt, delay]) => (
          <span
            key={`${left}-${top}`}
            className="absolute rounded-[1px]"
            style={
              {
                left: `${left}%`,
                top: `${top}%`,
                width,
                height: width * 1.8,
                backgroundColor: color,
                "--pf-tilt": `${tilt}deg`,
                animation: `pf-confetti 3.4s ease-in-out ${delay}s infinite`,
              } as React.CSSProperties
            }
          />
        ))}

        {BALLOONS.map(([left, size, color, duration, delay]) => (
          <span
            key={left}
            className="absolute bottom-0"
            style={{
              left: `${left}%`,
              animation: `pf-rise ${duration}s ease-in-out ${delay}s infinite both`,
            }}>
            <span
              className="block"
              style={{
                transformOrigin: "50% 100%",
                animation: `pf-bob ${duration / 3}s ease-in-out ${delay}s infinite`,
              }}>
              <span
                className="block rounded-[50%_50%_48%_48%]"
                style={{
                  width: size,
                  height: size * 1.18,
                  backgroundColor: color,
                  boxShadow:
                    "inset -2px -2px 0 rgba(18,15,23,0.18), inset 2px 2px 0 rgba(255,255,255,0.35)",
                }}
              />
              <span
                className="mx-auto block w-px bg-white/40"
                style={{ height: size * 0.9 }}
              />
            </span>
          </span>
        ))}

        {/* Bamboo grove on the right, faded into the sky on its left */}
        <BambooGrove className="absolute right-0 bottom-0 h-full w-auto opacity-90 [mask-image:linear-gradient(to_right,transparent,black_45%)]" />

        {/* Rolling hills */}
        <svg
          viewBox="0 0 400 30"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[22%] w-full"
          aria-hidden>
          <path
            d="M0 22 Q70 6 150 16 T300 12 T400 10 V30 H0 Z"
            fill="#211c2b"
          />
          <path d="M0 26 Q110 14 220 22 T400 20 V30 H0 Z" fill={INK} />
        </svg>

        {/* Soft local shade behind the text */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 100% at 20% 40%, rgba(20,17,27,0.8), transparent 75%)",
          }}
        />
      </div>

      {/* Hairline frame */}
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-white/10 ring-inset" />

      <button
        type="button"
        onClick={handleBannerClick}
        className="group pf-motion relative flex h-full w-full cursor-pointer flex-col justify-between px-4 py-3 text-left">
        <div className="flex items-start justify-between gap-3">
          <div
            className="min-w-0"
            style={{ animation: `pf-enter 700ms ${EASE_OUT} both` }}>
            <p
              className={`truncate font-bold text-[9px] ${isHindi ? "" : "uppercase tracking-[0.18em]"}`}
              style={{ color: BERRY }}>
              {t("PANDA_BANNER_EYEBROW")}
            </p>
            <h3
              className={`mt-1 font-black leading-[1.12] ${isHindi ? "" : "tracking-[0.04em]"}`}
              style={{ color: WHITE }}>
              <span className="block truncate text-[clamp(15px,4.6vw,19px)]">
                <PoppingWords text={t("PANDA_BANNER_TITLE")} />
              </span>
              <span
                className="block truncate bg-clip-text text-[clamp(13px,3.9vw,16px)] text-transparent"
                style={{
                  backgroundImage: `linear-gradient(100deg, ${BAMBOO} 35%, #e9ffd9 50%, ${BAMBOO} 65%)`,
                  backgroundSize: "250% 100%",
                  animation: `pf-enter 700ms ${EASE_OUT} 650ms both, pf-shimmer 3.2s linear 1.4s infinite`,
                }}>
                {t("PANDA_BANNER_TITLE_ACCENT")}
              </span>
            </h3>
          </div>
          <span
            className="relative flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-active:scale-95"
            style={{ animation: `pf-enter-mark 700ms ${SPRING} 300ms both` }}>
            <img
              src={pandaMark}
              alt=""
              className="h-11 w-auto drop-shadow-[0_3px_6px_rgba(0,0,0,0.45)]"
              style={{
                transformOrigin: "50% 100%",
                animation: "pf-hop 2.6s ease-in-out 1s infinite",
              }}
            />
            <Sparkle
              color={SUN}
              className="-top-1 -left-2 absolute size-2.5 [animation:pf-sparkle_1.8s_ease-in-out_infinite]"
            />
            <Sparkle
              color={BERRY}
              className="-right-1.5 absolute top-3 size-2 [animation:pf-sparkle_1.8s_ease-in-out_0.9s_infinite]"
            />
          </span>
        </div>

        {/* Footer: wordmark + the call to action in bamboo green, with a toy lip */}
        <div
          className="flex items-center justify-between gap-2"
          style={{ animation: `pf-enter 600ms ${EASE_OUT} 160ms both` }}>
          <img
            src={pandaWordmark}
            alt="Panda.fun"
            className="h-3 w-auto flex-shrink-0"
          />
          <span
            className="relative flex flex-shrink-0 items-center gap-1 overflow-hidden rounded-full py-1 pr-3 pl-2.5 font-bold text-[11px] transition-transform duration-100 group-active:translate-y-[2px]"
            style={{
              backgroundColor: BAMBOO,
              color: PANDA_BLACK,
              boxShadow: `0 2px 0 ${BAMBOO_DEEP}, 0 0 12px rgba(111,220,90,0.35)`,
              animation: "pf-wiggle 3.5s ease-in-out 1.5s infinite",
            }}>
            <span
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-white/50 blur-[2px]"
              style={{ animation: "pf-shine 3.5s ease-in-out 1.5s infinite" }}
            />
            <Play className="relative size-3 fill-current" aria-hidden />
            <span className="relative">{t("PANDA_BANNER_CTA")}</span>
          </span>
        </div>
      </button>
    </BannerItem>
  );
}
