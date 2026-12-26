import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import coinsMeLogo from "@/assets/icons/coinsme-logo-light.svg";
import ball from "@/assets/images/coinsme/ball.svg";
import firework from "@/assets/images/coinsme/firework.svg";
import jersey from "@/assets/images/coinsme/jersey.svg";
import star from "@/assets/images/coinsme/star.svg";
import { BannerItem } from "@/components";
import { useAnalytics } from "@/hooks";
import { EVENTS } from "@/lib/analytics";

// Save Together, home of the New Year challenge. Keep it free of a query
// string: coins.me brings people back here after sign-in only without one.
const CHALLENGE_URL = "https://app.coins.me/squad";

// Colours of the campaign card in the coins.me app
const NAVY = "#172176";
const MINT = "#7EE2A8";

/**
 * The football pitch from the campaign card in the coins.me app: a captain's
 * jersey wearing the four stars of the challenge, a ball and two fireworks.
 */
function PitchArt() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <div
        className="-right-[14%] -top-[25%] absolute h-[158%] w-[52%] overflow-hidden rounded-[50%]"
        style={{
          background:
            "repeating-linear-gradient(100deg, rgba(255,255,255,0.035) 0 17px, transparent 17px 35px), linear-gradient(150deg, #26AF67, #0E703F)",
          boxShadow:
            "0 0 0 2px rgba(255,219,114,0.5), 0 0 0 7px rgba(255,215,117,0.11), 0 0 0 16px rgba(255,215,117,0.04)",
        }}>
        <i className="absolute top-0 left-[41%] h-full rotate-[10deg] border-white/40 border-l-[1.5px]" />
        <i className="absolute top-1/4 left-[19%] h-[52%] w-[48%] rounded-full border-[1.5px] border-white/40" />
      </div>

      <img
        src={firework}
        alt=""
        className="absolute top-[4%] right-[29%] w-9"
        style={{ animation: "cm-twinkle 3.2s ease-in-out infinite" }}
      />
      <img
        src={firework}
        alt=""
        className="absolute top-[26%] right-[1%] w-7"
        style={{ animation: "cm-twinkle 3.2s ease-in-out 1.6s infinite" }}
      />

      <div className="absolute top-[7%] right-[9%] h-[86%] w-[clamp(66px,20vw,76px)] rotate-[8deg]">
        <div className="absolute inset-x-0 top-0 flex justify-center gap-px">
          {[4, 0, 0, 4].map((drop, i) => (
            <img
              key={i}
              src={star}
              alt=""
              className="size-3.5"
              style={{
                marginTop: drop,
                animation: `cm-star 4.8s ease-out ${i * 0.35}s infinite`,
              }}
            />
          ))}
        </div>
        <img
          src={jersey}
          alt=""
          className="absolute bottom-0 w-full origin-top drop-shadow-[0_4px_2px_rgba(0,36,30,0.32)]"
          style={{ animation: "cm-sway 4.8s ease-in-out infinite" }}
        />
      </div>

      <img
        src={ball}
        alt=""
        className="absolute right-[5%] bottom-[8%] size-7 drop-shadow-[1px_3px_1px_rgba(6,54,31,0.44)]"
        style={{ animation: "cm-bounce 2.4s infinite" }}
      />
    </div>
  );
}

interface CoinsMeBannerProps {
  /** Screen the banner is on, to tell its taps apart in analytics. */
  location?: "homescreen" | "buy_completed" | "sell_completed";
}

export function CoinsMeBanner({ location = "homescreen" }: CoinsMeBannerProps) {
  const { track } = useAnalytics();
  const { t, i18n } = useTranslation();
  // Tight letter spacing breaks up Devanagari
  const tracking = i18n.language?.startsWith("hi") ? "" : "tracking-tight";

  const handleBannerClick = () => {
    track(EVENTS.FEATURE, {
      status: "banner_clicked",
      bannerName: "coinsme_swap",
      // Campaign on show, to tell its taps from the earlier banner's
      variant: "new_year_challenge",
      location,
    });
    window.open(CHALLENGE_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <BannerItem bgColor="bg-[#172176]">
      <style>{`
        @keyframes cm-sway { 0%, 100% { transform: rotate(-2deg); } 50% { transform: rotate(2.5deg); } }
        @keyframes cm-bounce {
          0%, 60%, 100% { transform: translateY(0) rotate(0deg); animation-timing-function: ease-out; }
          20% { transform: translateY(-16px) rotate(-70deg); animation-timing-function: ease-in; }
          40% { transform: translateY(0) rotate(-120deg); animation-timing-function: ease-out; }
          50% { transform: translateY(-4px) rotate(-60deg); animation-timing-function: ease-in; }
        }
        @keyframes cm-star { 0%, 14%, 100% { transform: scale(1); } 7% { transform: scale(1.4) rotate(14deg); } }
        @keyframes cm-twinkle { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(0.7); opacity: 0.35; } }
        @media (prefers-reduced-motion: reduce) {
          .cm-motion * { animation: none !important; }
        }
      `}</style>

      <button
        type="button"
        onClick={handleBannerClick}
        className="cm-motion group relative flex h-full w-full cursor-pointer flex-col items-start justify-between px-4 py-2.5 text-left">
        <PitchArt />

        <div className="relative w-[60%]">
          <h3
            className={`text-balance font-extrabold text-[clamp(14px,4.2vw,17px)] text-white leading-[1.12] ${tracking}`}>
            {t("COINSME_BANNER_TITLE")}
          </h3>
          <p className="mt-0.5 text-balance font-medium text-[11px] text-white/85 leading-tight">
            {t("COINSME_BANNER_DESCRIPTION")}
          </p>
        </div>

        <div className="relative flex items-center gap-2">
          <span
            className="flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold text-[11px] transition-transform duration-300 group-active:scale-95"
            style={{ backgroundColor: MINT, color: NAVY }}>
            {t("COINSME_BANNER_CTA")}
            <ArrowRight className="size-3" aria-hidden />
          </span>
          <img
            src={coinsMeLogo}
            alt={t("COINSME_BANNER_ALT")}
            className="h-2.5 object-contain"
          />
        </div>
      </button>
    </BannerItem>
  );
}
