import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import coinsMeLogo from "@/assets/icons/coinsme-logo-light.svg";
import { BannerItem } from "@/components";
import { useAnalytics } from "@/hooks";
import { EVENTS } from "@/lib/analytics";

// The US Stocks tab; Gold is the tab next to it. Someone who is not signed in
// lands on Home after signing in, whichever Invest link they opened.
const INVEST_URL = "https://app.coins.me/invest?tab=stocks";

const NAVY = "#0F1A4A";
const GOLD = "#F6C453";

// Three of the stocks coins.me lists, by their exchange symbols
const TICKERS = [
  { symbol: "NVDA", className: "top-[12%] left-[2%]" },
  { symbol: "AAPL", className: "top-[6%] left-[44%]" },
  { symbol: "TSLA", className: "top-[33%] left-[18%]" },
] as const;

/** Stock symbols over a price line, and a stack of gold bars. */
function MarketArt() {
  return (
    <div
      className="pointer-events-none absolute inset-y-0 right-2 w-[42%] max-w-[190px]"
      aria-hidden>
      <svg
        viewBox="0 0 170 112"
        className="absolute inset-0 h-full w-full"
        preserveAspectRatio="xMaxYMid meet">
        <path
          d="M4 88 L24 76 L38 82 L58 62 L74 70 L96 46 L112 54 L138 30 L164 38"
          fill="none"
          stroke="#7EA2FF"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g style={{ animation: "ci-lift 4s ease-in-out infinite" }}>
          {[
            { x: 62, y: 84 },
            { x: 110, y: 84 },
            { x: 86, y: 62 },
          ].map(({ x, y }) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
              <path d="M8 0 H44 L52 20 H0 Z" fill={GOLD} />
              <path d="M8 0 H44 L46.4 6 H5.6 Z" fill="#FFE7A3" />
              <path d="M44 0 L52 20 H45 L38 0 Z" fill="#D79A2B" />
            </g>
          ))}
          <text
            x="112"
            y="78"
            textAnchor="middle"
            fontSize="8"
            fontWeight="800"
            fill="#7A4E08">
            PAXG
          </text>
        </g>
      </svg>

      {TICKERS.map(({ symbol, className }, i) => (
        <span
          key={symbol}
          className={`absolute rounded-full border border-white/20 bg-white/10 px-2 py-0.5 font-bold text-[9px] text-white leading-tight ${className}`}
          style={{ animation: `ci-bob 3.6s ease-in-out ${i * 0.5}s infinite` }}>
          {symbol}
        </span>
      ))}
    </div>
  );
}

export function CoinsMeInvestBanner() {
  const { track } = useAnalytics();
  const { t, i18n } = useTranslation();
  // Tight letter spacing breaks up Devanagari
  const tracking = i18n.language?.startsWith("hi") ? "" : "tracking-tight";

  const handleBannerClick = () => {
    track(EVENTS.FEATURE, {
      status: "banner_clicked",
      bannerName: "coinsme_invest",
      location: "homescreen",
    });
    window.open(INVEST_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <BannerItem bgColor="bg-gradient-to-br from-[#0F1A4A] to-[#2A3FB8]">
      <style>{`
        @keyframes ci-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes ci-lift { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2px); } }
        @media (prefers-reduced-motion: reduce) {
          .ci-motion * { animation: none !important; }
        }
      `}</style>

      <button
        type="button"
        onClick={handleBannerClick}
        className="ci-motion group relative flex h-full w-full cursor-pointer flex-col items-start justify-between px-4 py-2.5 text-left">
        <MarketArt />

        <div className="relative w-[58%]">
          {/* Narrower than the text below, to stay clear of the stock symbols */}
          <h3
            className={`max-w-[93%] text-balance font-extrabold text-[clamp(14px,4.2vw,17px)] text-white leading-[1.12] ${tracking}`}>
            {t("COINSME_INVEST_BANNER_TITLE")}
          </h3>
          <p className="mt-0.5 text-balance font-medium text-[11px] text-white/85 leading-tight">
            {t("COINSME_INVEST_BANNER_DESCRIPTION")}
          </p>
        </div>

        <div className="relative flex items-center gap-2">
          <span
            className="flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold text-[11px] transition-transform duration-300 group-active:scale-95"
            style={{ backgroundColor: GOLD, color: NAVY }}>
            {t("COINSME_INVEST_BANNER_CTA")}
            <ArrowRight className="size-3" aria-hidden />
          </span>
          <img
            src={coinsMeLogo}
            alt={t("COINSME_BANNER_ALT")}
            className="h-3 object-contain min-[360px]:h-4 min-[375px]:h-[18px]"
          />
        </div>
      </button>
    </BannerItem>
  );
}
