import { useEffect, useState } from "react";
import { Send, CheckCheck, Sparkles, ExternalLink, ShieldCheck } from "lucide-react";
import { useContacts } from "@/lib/site-content";
import { BotAvatar } from "./BotCard";
import { type BotData, botText, getDefaultTelegramDemo } from "@/data/bots";
import { useI18n } from "@/lib/i18n";

export default function BotTelegramSimulator({ bot }: { bot: BotData }) {
  const contacts = useContacts();
  const { lang } = useI18n();
  const b = botText(bot, lang);
  const isSpot = bot.slug === "synchrospot" || bot.slug === "synchro-spot";

  const demo = bot.i18n?.telegramDemo ?? getDefaultTelegramDemo(bot.slug);
  const buttons = demo.buttons && demo.buttons.length > 0 ? demo.buttons : getDefaultTelegramDemo(bot.slug).buttons!;

  const [activeReply, setActiveReply] = useState<string | null>(buttons[2]?.reply ?? buttons[0]?.reply ?? null);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setActiveReply(buttons[2]?.reply ?? buttons[0]?.reply ?? null);
  }, [bot.slug, demo]);

  if (!demo.enabled) return null;

  const handleActionClick = (replyText: string) => {
    setIsTyping(true);
    setActiveReply(null);
    setTimeout(() => {
      setIsTyping(false);
      setActiveReply(replyText);
    }, 380);
  };

  const metrics = demo.signalMetrics || [];

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            {isSpot ? "Как бот работает в Telegram (Демо)" : "Как бот выглядит в Telegram (Демо)"}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Нажмите на кнопки меню ниже, чтобы проверить ответы и отчёты бота в реальном времени
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 self-start sm:self-auto bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 px-3 py-1.5 rounded-full">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>Сервер 24/7</span>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-[28px] border border-slate-200/90 dark:border-sky-500/30 bg-slate-100/90 dark:bg-[#0c1424] shadow-xl dark:shadow-2xl backdrop-blur-xl transition-all">
        {/* Telegram Header */}
        <div className="flex items-center justify-between border-b border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#0f1b30] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="relative">
              <BotAvatar bot={bot} size={42} />
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-[#0f1b30] bg-emerald-500"></span>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                  {b.name}
                </span>
                <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[9px] font-bold text-sky-600 dark:text-sky-400">
                  BOT
                </span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{demo.subtitle || "в сети · Bybit / OKX / BingX"}</span>
              </div>
            </div>
          </div>

          <a
            href={contacts.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-bold text-sky-600 dark:text-sky-300 hover:bg-sky-500/20 transition-colors"
            title="Открыть в Telegram"
          >
            <Send size={13} />
            <span>Открыть</span>
          </a>
        </div>

        {/* Telegram Chat Area */}
        <div className="space-y-3.5 p-4 sm:p-5 text-xs sm:text-[13px] bg-slate-50/70 dark:bg-[#070d18]/90 min-h-[320px] flex flex-col justify-end">
          {/* Message 1: Signal detected */}
          <div className="self-start max-w-[92%] sm:max-w-[85%] rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121c2e] p-3.5 shadow-sm space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-white/5 pb-1">
              <span className={`font-bold flex items-center gap-1 ${isSpot ? "text-cyan-600 dark:text-cyan-400" : "text-sky-600 dark:text-sky-400"}`}>
                <Sparkles size={11} /> {demo.signalBadge}
              </span>
              <span className="font-mono">{demo.signalTime}</span>
            </div>
            <div className="font-mono font-bold text-slate-900 dark:text-white text-sm">
              {demo.signalPair}
            </div>
            <div className="grid grid-cols-2 gap-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
              {metrics.map((m, idx) => (
                <div key={idx}>
                  {m.label}:{" "}
                  <span
                    className={`font-bold ${
                      idx === 0
                        ? "text-slate-900 dark:text-white"
                        : idx === 1
                        ? isSpot
                          ? "text-cyan-600 dark:text-cyan-400"
                          : "text-rose-500"
                        : idx === 2
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-between pt-1">
              <span className="flex items-center gap-1">
                {isSpot && <ShieldCheck size={11} className="text-emerald-500" />}
                {demo.signalFooter}
              </span>
              <CheckCheck size={13} className="text-sky-500" />
            </div>
          </div>

          {/* Message 2: Take Profit Taken */}
          <div className="self-start max-w-[92%] sm:max-w-[85%] rounded-2xl rounded-tl-sm border border-emerald-500/30 bg-emerald-50/80 dark:bg-[#08221c] p-3.5 shadow-sm space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-emerald-700 dark:text-emerald-400 border-b border-emerald-500/15 pb-1">
              <span className="font-bold">{demo.tpBadge}</span>
              <span className="font-mono">{demo.tpTime}</span>
            </div>
            <div className="flex items-center justify-between gap-4 font-mono font-bold text-slate-900 dark:text-white text-sm">
              <span>{demo.tpPair}</span>
              <span className="text-emerald-600 dark:text-emerald-400">{demo.tpProfit}</span>
            </div>
            <p className="text-[11px] text-emerald-800/80 dark:text-emerald-200/80 leading-tight">
              {demo.tpDesc}
            </p>
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400/70 flex items-center justify-between pt-0.5">
              <span>{demo.tpFooter}</span>
              <CheckCheck size={13} className="text-emerald-500" />
            </div>
          </div>

          {/* Simulated Typing Indicator */}
          {isTyping && (
            <div className="self-start rounded-xl bg-white dark:bg-[#121c2e] px-3.5 py-2 shadow-sm text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-bounce"></span>
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-bounce [animation-delay:0.2s]"></span>
              <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-bounce [animation-delay:0.4s]"></span>
              <span className="text-[10px] font-mono ml-1">робот формирует ответ...</span>
            </div>
          )}

          {/* Dynamic Reply from Action Buttons */}
          {activeReply && !isTyping && (
            <div className="self-start max-w-[92%] sm:max-w-[85%] rounded-2xl rounded-tl-sm border border-sky-500/40 bg-sky-50/90 dark:bg-[#0c1f38] p-3 shadow-md space-y-1">
              <div className="text-[10px] uppercase font-bold text-sky-600 dark:text-sky-300">
                Команда выполнена:
              </div>
              <p className="font-mono text-xs text-slate-800 dark:text-slate-100 whitespace-pre-line leading-relaxed">
                {activeReply}
              </p>
            </div>
          )}
        </div>

        {/* Interactive Telegram Inline Buttons */}
        <div className="border-t border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0c1527] p-3 space-y-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 text-center">
            Нажмите кнопку для проверки ответа бота:
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            {buttons.slice(0, 3).map((btn, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleActionClick(btn.reply)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer text-center text-[11px] sm:text-xs"
              >
                <span>{btn.label}</span>
              </button>
            ))}

            <a
              href={contacts.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white px-3 py-2 transition-colors cursor-pointer text-center text-[11px] sm:text-xs font-bold shadow-md shadow-sky-500/20"
            >
              <span>🚀 Запустить бота</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
