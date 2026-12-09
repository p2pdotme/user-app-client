import { Radio } from "lucide-react";
import { useTranslation } from "react-i18next";
import leakedNewsLogo from "@/assets/images/leaked-news/logo.svg";
import { BannerItem } from "@/components";
import { useAnalytics } from "@/hooks";
import { EVENTS } from "@/lib/analytics";

const LEAKED_NEWS_URL = "https://leaked.news/";

// Leaked.news brand palette (from leaked.news splash + theme tokens)
const GROUND = "#000000";
const GLOW = "#0a2e24";
const INK = "#edf2ec";
const SUB = "#9db8ab";
const GREEN = "#16d88e";
const GREEN_INK = "#052e1f";
const CHROMA = "#ff3b5c";

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const MONO_FONT =
  '"Geist Mono Variable", ui-monospace, "SF Mono", Menlo, monospace';

// Ticker of "leaked" headlines scrolling along the bottom edge
const TICKER_KEYS = [
  "LEAKED_NEWS_BANNER_TICKER_1",
  "LEAKED_NEWS_BANNER_TICKER_2",
  "LEAKED_NEWS_BANNER_TICKER_3",
] as const;

export function LeakedNewsBanner() {
  const { track } = useAnalytics();
  const { t, i18n } = useTranslation();
  // Devanagari isn't spaced or capitalised
  const isHindi = i18n.language.startsWith("hi");

  const handleBannerClick = () => {
    track(EVENTS.FEATURE, {
      status: "banner_clicked",
      bannerName: "leaked_news",
      location: "homescreen",
    });
    window.open(LEAKED_NEWS_URL, "_blank", "noopener,noreferrer");
  };

  const tickerItems = TICKER_KEYS.map((key) => t(key));

  return (
    <BannerItem bgColor="bg-black">
      <style>{`
        @keyframes ln-glow { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.55; transform: scale(1.06); } }
        @keyframes ln-type { 0% { clip-path: inset(0 100% 0 0); } 30%, 88% { clip-path: inset(0 0 0 0); } 100% { clip-path: inset(0 0 0 0); opacity: 0; } }
        @keyframes ln-blink { 50% { opacity: 0; } }
        @keyframes ln-enter { 0% { transform: translateY(8px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
        @keyframes ln-enter-mark { 0% { transform: scale(0.7); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes ln-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes ln-pulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
        @keyframes ln-ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes ln-glitch {
          0%, 92%, 100% { text-shadow: -0.75px 0 ${CHROMA}, 0.75px 0 ${GREEN}, 0 0 24px rgba(22,216,142,0.35); transform: translateX(0); }
          94% { text-shadow: -2px 0 ${CHROMA}, 2px 0 ${GREEN}, 0 0 24px rgba(22,216,142,0.35); transform: translateX(1px); }
          96% { text-shadow: 1.6px 0 ${CHROMA}, -1.6px 0 ${GREEN}, 0 0 24px rgba(22,216,142,0.35); transform: translateX(-1px); }
        }
        @keyframes ln-scan { 0% { transform: translateY(-100%); } 100% { transform: translateY(400%); } }
        @media (prefers-reduced-motion: reduce) {
          .ln-motion, .ln-motion * { animation: none !important; }
        }
      `}</style>

      {/* Black ground with the brand's teal transmission glow */}
      <div
        className="ln-motion pointer-events-none absolute inset-0"
        style={{ backgroundColor: GROUND }}>
        <div
          className="-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-[78%] h-[220%] w-[70%]"
          style={{
            background: `radial-gradient(closest-side, ${GLOW}, transparent 70%)`,
            animation: "ln-glow 2.4s ease-in-out infinite",
          }}
        />
      </div>

      {/* CRT scanlines + a slow sweeping beam */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 3px)",
        }}
      />
      <div
        className="ln-motion pointer-events-none absolute inset-x-0 top-0 h-1/3"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(22,216,142,0.06), transparent)",
          animation: "ln-scan 4.5s linear infinite",
        }}
      />

      {/* Hairline frame */}
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-white/10 ring-inset" />

      <button
        type="button"
        onClick={handleBannerClick}
        className="ln-motion group relative flex h-full w-full cursor-pointer flex-col justify-between pt-3 text-left">
        <div className="flex items-start justify-between gap-3 px-4">
          <div
            className="min-w-0"
            style={{ animation: `ln-enter 700ms ${EASE_OUT} both` }}>
            {/* Typed transmission line with a blinking cursor */}
            <p
              className={`flex items-center font-semibold text-[9px] leading-none ${isHindi ? "" : "uppercase tracking-[0.18em]"}`}
              style={{
                color: GREEN,
                fontFamily: MONO_FONT,
                textShadow: "0 0 18px rgba(22,216,142,0.55)",
              }}>
              <span
                className="inline-block truncate whitespace-nowrap"
                style={{ animation: "ln-type 4s steps(25, end) infinite" }}>
                {t("LEAKED_NEWS_BANNER_EYEBROW")}
              </span>
              <span
                className="ml-[0.2em] inline-block h-[1.1em] w-[0.5em] flex-shrink-0"
                style={{
                  backgroundColor: GREEN,
                  boxShadow: "0 0 12px rgba(22,216,142,0.72)",
                  animation: "ln-blink 0.8s steps(1, end) infinite",
                }}
              />
            </p>
            <h3
              className="mt-1.5 font-black text-[clamp(15px,4.6vw,19px)] leading-[1.08] tracking-[-0.02em]"
              style={{ color: INK }}>
              <span
                className="block truncate"
                style={{ animation: "ln-glitch 5s steps(1, end) infinite" }}>
                {t("LEAKED_NEWS_BANNER_TITLE")}
              </span>
              <span className="block truncate" style={{ color: GREEN }}>
                {t("LEAKED_NEWS_BANNER_TITLE_ACCENT")}
              </span>
            </h3>
          </div>

          <div
            className="flex flex-shrink-0 flex-col items-end gap-1.5"
            style={{
              animation:
                "ln-enter-mark 700ms cubic-bezier(0.34, 1.56, 0.64, 1) 300ms both",
            }}>
            <img
              src={leakedNewsLogo}
              alt=""
              aria-hidden
              className="size-9 rounded-lg shadow-[0_0_16px_rgba(22,216,142,0.45)] transition-transform duration-300 [animation:ln-float_4s_ease-in-out_infinite] group-hover:scale-110 group-active:scale-95"
            />
            <span
              className="flex items-center gap-1 rounded-full py-1 pr-2.5 pl-2 font-bold text-[10px] shadow-[0_0_12px_rgba(22,216,142,0.4)] transition-transform duration-300 group-active:scale-95"
              style={{ backgroundColor: GREEN, color: GREEN_INK }}>
              <Radio className="size-3" aria-hidden />
              {t("LEAKED_NEWS_BANNER_CTA")}
            </span>
          </div>
        </div>

        {/* Headline ticker, duplicated so the loop is seamless */}
        <div
          className="relative w-full overflow-hidden border-t py-1"
          style={{ borderColor: "rgba(22,216,142,0.18)" }}>
          <div
            className="flex w-max whitespace-nowrap"
            style={{ animation: "ln-ticker 18s linear infinite" }}>
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex items-center"
                aria-hidden={copy === 1}>
                {tickerItems.map((item) => (
                  <span
                    key={`${copy}-${item}`}
                    className="flex items-center gap-1.5 px-3 text-[9px] leading-none"
                    style={{ color: SUB, fontFamily: MONO_FONT }}>
                    <span
                      className="inline-block size-1 rounded-full"
                      style={{
                        backgroundColor: GREEN,
                        animation: "ln-pulse 1.6s ease-in-out infinite",
                      }}
                    />
                    {item}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </button>
    </BannerItem>
  );
}
