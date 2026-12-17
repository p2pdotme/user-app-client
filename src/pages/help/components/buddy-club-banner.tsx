import { Coins } from "lucide-react";
import { useTranslation } from "react-i18next";
import aiko from "@/assets/images/buddy-club/aiko.svg";
import diego from "@/assets/images/buddy-club/diego.svg";
import buddyClubLogo from "@/assets/images/buddy-club/logo.svg";
import mariana from "@/assets/images/buddy-club/mariana.svg";
import priya from "@/assets/images/buddy-club/priya.svg";
import valentina from "@/assets/images/buddy-club/valentina.svg";
import { BannerItem } from "@/components";
import { useAnalytics } from "@/hooks";
import { EVENTS } from "@/lib/analytics";

const BUDDY_CLUB_URL = "https://buddy.club/";

// Buddy Club brand palette (its dark theme: bg, text, textMuted, primary, onPrimary)
const GROUND = "#121016";
const INK = "#F4F2F7";
const SUB = "#A9A2B4";
const ORANGE = "#FF5B2E";
const ORANGE_INK = "#15121C";

const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

// Buddy Club's own drawn faces: example people, not members
const FACES = [priya, valentina, aiko, mariana, diego] as const;

// "Hi" in the languages Buddy Club speaks. Shown as-is in every app
// language: the point is that it isn't yours.
const GREETINGS = ["नमस्ते!", "Olá!", "¡Hola!", "Sannu!", "Halo!"] as const;
const GREETING_SECONDS = 2;

export function BuddyClubBanner() {
  const { track } = useAnalytics();
  const { t } = useTranslation();

  const handleBannerClick = () => {
    track(EVENTS.FEATURE, {
      status: "banner_clicked",
      bannerName: "buddy_club",
      location: "homescreen",
    });
    window.open(BUDDY_CLUB_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <BannerItem bgColor="bg-[#121016]">
      <style>{`
        @keyframes bc-glow { 0%, 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); } 50% { opacity: 0.6; transform: translate(-50%, -50%) scale(1.08); } }
        @keyframes bc-enter { 0% { transform: translateY(8px); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } }
        @keyframes bc-enter-mark { 0% { transform: scale(0.7); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        @keyframes bc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes bc-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.5px); } }
        @keyframes bc-hi {
          0% { opacity: 0; transform: translateY(3px) scale(0.9); }
          3%, 17% { opacity: 1; transform: translateY(0) scale(1); }
          20%, 100% { opacity: 0; transform: translateY(-3px) scale(0.9); }
        }
        @media (prefers-reduced-motion: reduce) {
          .bc-motion, .bc-motion * { animation: none !important; }
          .bc-hi:not(:first-child) { display: none; }
        }
      `}</style>

      {/* Buddy Club's dark ground with its warm orange glow */}
      <div
        className="bc-motion pointer-events-none absolute inset-0"
        style={{ backgroundColor: GROUND }}>
        <div
          className="absolute top-1/2 left-[64%] h-[260%] w-[80%]"
          style={{
            background:
              "radial-gradient(closest-side, rgba(255,91,46,0.2), transparent 72%)",
            transform: "translate(-50%, -50%)",
            animation: "bc-glow 3.2s ease-in-out infinite",
          }}
        />
      </div>

      {/* Hairline frame */}
      <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-white/10 ring-inset" />

      <button
        type="button"
        onClick={handleBannerClick}
        className="bc-motion group relative flex h-full w-full cursor-pointer items-center justify-between gap-3 px-4 text-left">
        <div
          className="min-w-0 flex-1"
          style={{ animation: `bc-enter 700ms ${EASE_OUT} both` }}>
          <p
            className="font-bold text-[10px] leading-none"
            style={{ color: SUB }}>
            buddy<span style={{ color: ORANGE }}>.club</span>
          </p>
          <h3
            className="mt-1.5 font-black text-[clamp(15px,4.6vw,19px)] leading-[1.08] tracking-[-0.02em]"
            style={{ color: INK }}>
            {/* The earning leads, in orange */}
            <span className="block truncate" style={{ color: ORANGE }}>
              {t("BUDDY_CLUB_BANNER_TITLE")}
            </span>
            <span className="block truncate">
              {t("BUDDY_CLUB_BANNER_TITLE_END")}
            </span>
          </h3>
          <div className="mt-2 flex items-center gap-2">
            <div className="-space-x-1.5 flex flex-shrink-0">
              {FACES.map((face, i) => (
                <img
                  key={face}
                  src={face}
                  alt=""
                  aria-hidden
                  className="size-[18px] rounded-full"
                  style={{
                    boxShadow: `0 0 0 1.5px ${GROUND}`,
                    animation: `bc-bob 3s ease-in-out ${i * 0.18}s infinite`,
                  }}
                />
              ))}
            </div>
            <p
              className="line-clamp-2 text-[9px] leading-[1.25]"
              style={{ color: SUB }}>
              {t("BUDDY_CLUB_BANNER_SUBTITLE")}
            </p>
          </div>
        </div>

        <div
          className="flex flex-shrink-0 flex-col items-end gap-2"
          style={{
            animation:
              "bc-enter-mark 700ms cubic-bezier(0.34, 1.56, 0.64, 1) 300ms both",
          }}>
          <div className="relative">
            {/* "Hi" in turn in each language, out of the logo's bubble */}
            <div aria-hidden className="absolute top-0 right-[calc(100%-2px)]">
              {GREETINGS.map((hi, i) => (
                <span
                  key={hi}
                  className="bc-hi absolute top-0 right-0 whitespace-nowrap rounded-full rounded-br-sm px-1.5 py-0.5 font-bold text-[9px] leading-none"
                  style={{
                    backgroundColor: INK,
                    color: ORANGE_INK,
                    animation: `bc-hi ${GREETINGS.length * GREETING_SECONDS}s ${EASE_OUT} ${i * GREETING_SECONDS}s infinite both`,
                  }}>
                  {hi}
                </span>
              ))}
            </div>
            <img
              src={buddyClubLogo}
              alt=""
              aria-hidden
              className="size-10 drop-shadow-[0_0_14px_rgba(255,91,46,0.55)] transition-transform duration-300 [animation:bc-float_4s_ease-in-out_infinite] group-hover:scale-110 group-active:scale-95"
            />
          </div>
          <span
            className="flex items-center gap-1 rounded-full py-1 pr-2.5 pl-2 font-bold text-[10px] shadow-[0_0_12px_rgba(255,91,46,0.45)] transition-transform duration-300 group-active:scale-95"
            style={{ backgroundColor: ORANGE, color: ORANGE_INK }}>
            <Coins className="size-3" aria-hidden />
            {t("BUDDY_CLUB_BANNER_CTA")}
          </span>
        </div>
      </button>
    </BannerItem>
  );
}
