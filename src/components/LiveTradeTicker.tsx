import { useState, useId } from "react";
import { ArrowUpRight, TrendingUp } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface TickerTrade {
  exchange: "Bybit" | "OKX" | "BingX";
  pair: string;
  side: "LONG" | "SHORT";
  pnl: string;
  percent: string;
  timeAgo: string;
}

const LIVE_TRADES: TickerTrade[] = [
  { exchange: "Bybit", pair: "DOT/USDT", side: "LONG", pnl: "+2.11 USDT", percent: "+4.22%", timeAgo: "2 мин назад" },
  { exchange: "OKX", pair: "TRX/USDT", side: "LONG", pnl: "+3.47 USDT", percent: "+6.94%", timeAgo: "6 мин назад" },
  { exchange: "BingX", pair: "DASH/USDT", side: "SHORT", pnl: "+2.12 USDT", percent: "+4.24%", timeAgo: "11 мин назад" },
  { exchange: "Bybit", pair: "ADA/USDT", side: "LONG", pnl: "+1.82 USDT", percent: "+3.64%", timeAgo: "17 мин назад" },
  { exchange: "OKX", pair: "LINK/USDT", side: "LONG", pnl: "+2.26 USDT", percent: "+4.52%", timeAgo: "24 мин назад" },
  { exchange: "BingX", pair: "1INCH/USDT", side: "LONG", pnl: "+0.82 USDT", percent: "+3.28%", timeAgo: "31 мин назад" },
  { exchange: "Bybit", pair: "SOL/USDT", side: "SHORT", pnl: "+1.11 USDT", percent: "+2.22%", timeAgo: "39 мин назад" },
  { exchange: "OKX", pair: "APT/USDT", side: "LONG", pnl: "+4.03 USDT", percent: "+8.06%", timeAgo: "48 мин назад" },
  { exchange: "Bybit", pair: "XTZ/USDT", side: "LONG", pnl: "+1.73 USDT", percent: "+3.46%", timeAgo: "56 мин назад" },
  { exchange: "BingX", pair: "TIA/USDT", side: "LONG", pnl: "+1.53 USDT", percent: "+3.06%", timeAgo: "1 ч назад" },
];

export default function LiveTradeTicker() {
  const { lang } = useI18n();
  const [isPaused, setIsPaused] = useState(false);
  const uid = useId();

  // Exchange badge colors
  const getExchangeBadge = (exchange: TickerTrade["exchange"]) => {
    switch (exchange) {
      case "Bybit":
        return "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30";
      case "OKX":
        return "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30";
      case "BingX":
        return "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30";
    }
  };

  return (
    <div
      className="relative z-20 w-full overflow-hidden border-y border-slate-200/80 bg-slate-50/95 py-2.5 backdrop-blur-md transition-colors dark:border-slate-800/80 dark:bg-[#080d19]/90"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="Живая лента закрытых сделок"
    >
      <div className="mx-auto flex max-w-7xl items-center px-4 sm:px-6">
        {/* Left static label badge */}
        <div className="z-10 flex shrink-0 items-center gap-2 pr-4 sm:pr-6 border-r border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-[#080d19]/90">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            {lang === "en" ? "LIVE SIGNALS" : "ЖИВЫЕ СДЕЛКИ"}
          </span>
        </div>

        {/* Scrolling Ticker Track */}
        <div className="relative flex flex-1 overflow-hidden mask-gradient-x">
          <div
            className={`flex shrink-0 items-center gap-6 sm:gap-8 pl-4 ${
              isPaused ? "[animation-play-state:paused]" : ""
            }`}
            style={{
              animation: "tickerScroll 36s linear infinite",
            }}
          >
            {/* Duplicated list for seamless looping */}
            {[...LIVE_TRADES, ...LIVE_TRADES].map((trade, idx) => (
              <div
                key={`${uid}-${idx}`}
                className="inline-flex items-center gap-2.5 whitespace-nowrap text-xs font-mono"
              >
                {/* Exchange badge */}
                <span
                  className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${getExchangeBadge(
                    trade.exchange
                  )}`}
                >
                  {trade.exchange}
                </span>

                {/* Coin Pair */}
                <span className="font-bold text-slate-900 dark:text-white">
                  {trade.pair}
                </span>

                {/* Side badge */}
                <span
                  className={`rounded px-1 py-0.2 text-[9px] font-bold ${
                    trade.side === "LONG"
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : "bg-rose-500/15 text-rose-500"
                  }`}
                >
                  {trade.side}
                </span>

                {/* Profit */}
                <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center">
                  <ArrowUpRight size={13} className="shrink-0" />
                  {trade.pnl} ({trade.percent})
                </span>

                {/* Time ago */}
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-sans">
                  {trade.timeAgo}
                </span>

                {/* Dot separator */}
                <span className="text-slate-300 dark:text-slate-700">·</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes tickerScroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .mask-gradient-x {
          mask-image: linear-gradient(to right, transparent, black 4%, black 96%, transparent);
          -webkit-mask-image: linear-gradient(to right, transparent, black 4%, black 96%, transparent);
        }
      `}</style>
    </div>
  );
}
