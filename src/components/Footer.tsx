import { Link } from "react-router-dom";

import { useBots } from "@/lib/use-bots";

import { useI18n } from "@/lib/i18n";

import { botText } from "@/data/bots";

import { useContent, useContacts } from "@/lib/site-content";

import {
  BybitIcon,
  BinanceIcon,
  OkxIcon,
} from "./ExchangeIcons";

const ICON_BY_NAME: Record<string, typeof BybitIcon> = {
  bybit: BybitIcon,
  binance: BinanceIcon,
  okx: OkxIcon,
};

export default function Footer() {
  const { t, lang } = useI18n();
  const bots = useBots();
  const contacts = useContacts();
  const c = useContent();

  const exchangesRaw = c("footer", "exchanges", null);
  const exchanges: string[] = Array.isArray(exchangesRaw)
    ? exchangesRaw.filter((x: any) => typeof x === "string" && x.trim())
    : ["BYBIT", "Binance", "OKX"];

  return (
    <footer className="py-12 sm:py-16 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 sm:gap-10 mb-10 sm:mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="relative h-8 w-8 shrink-0">
                <img
                  src="/logo-light.png"
                  alt="TradingAutoPilot logo"
                  className="h-full w-full object-contain block dark:hidden"
                  width={32}
                  height={32}
                />
                <img
                  src="/logo-dark.png"
                  alt="TradingAutoPilot logo"
                  className="h-full w-full object-contain hidden dark:block"
                  width={32}
                  height={32}
                />
              </div>
              <span className="bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 bg-clip-text text-xl font-extrabold tracking-[-0.055em] text-transparent dark:from-cyan-300 dark:via-blue-300 dark:to-violet-300">
                TradingAutoPilot
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{c("footer", "desc", t("footer.desc"))}</p>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">{c("footer", "robotsTitle", t("footer.robots"))}</h4>
            <ul className="space-y-2">
              {bots.map((b) => (
                <li key={b.slug}>
                  <Link to={`/bots/${b.slug}`} className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                    {botText(b, lang).name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">{c("footer", "supportTitle", t("footer.support"))}</h4>
            <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <li><a href={contacts.telegram} target="_blank" rel="noopener noreferrer" className="hover:text-gray-900 dark:hover:text-white transition-colors">Telegram</a></li>
              <li><Link to="/#bots" className="hover:text-gray-900 dark:hover:text-white transition-colors">{c("footer", "robotsTitle", t("footer.robots"))}</Link></li>
              <li><Link to="/#faq" className="hover:text-gray-900 dark:hover:text-white transition-colors">{c("footer", "knowledgeTitle", t("footer.knowledge") || "Knowledge base")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">{c("footer", "exchangesTitle", t("footer.exchanges"))}</h4>
            <div className="flex flex-wrap gap-1.5">
              {exchanges.map((name) => {
                const Icon = ICON_BY_NAME[name.toLowerCase()];
                return (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-2.5 py-1 rounded-md border border-gray-100 dark:border-gray-700 transition-colors hover:text-gray-900 dark:hover:text-white"
                  >
                    {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" /> : <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />}
                    {name}
                  </span>
                );
              })}
            </div>
            <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500">{c("footer", "moreExchanges", t("footer.moreExchanges"))}</p>
          </div>
        </div>

        <div className="border-t border-gray-100 dark:border-gray-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-gray-400 dark:text-gray-500">{c("footer", "copyright", t("footer.copyright"))}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 max-w-xl sm:text-right whitespace-pre-line">{c("footer", "risk", t("footer.risk"))}</p>
        </div>
      </div>
    </footer>
  );
}
