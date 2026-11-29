import { useState } from "react";
import { Send, CheckCheck, Sparkles, ExternalLink } from "lucide-react";
import { useContacts } from "@/lib/site-content";

export default function HeroTelegramMock() {
  const contacts = useContacts();
  const [activeReply, setActiveReply] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);

  const handleActionClick = (key: string, replyText: string) => {
    setIsTyping(true);
    setActiveReply(null);
    setTimeout(() => {
      setIsTyping(false);
      setActiveReply(replyText);
    }, 450);
  };

  return (
    <div className="relative mx-auto w-full max-w-md sm:max-w-lg overflow-hidden rounded-[28px] border border-slate-200/90 dark:border-sky-500/30 bg-slate-100/90 dark:bg-[#0c1424] shadow-2xl backdrop-blur-xl transition-all">
      {/* Telegram Header */}
      <div className="flex items-center justify-between border-b border-slate-200/90 dark:border-white/10 bg-white/95 dark:bg-[#0f1b30] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3">
          {/* Avatar with status indicator */}
          <div className="relative">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-blue-600 text-white font-bold shadow-md shadow-sky-500/20 text-sm">
              🤖
            </div>
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-[#0f1b30] bg-emerald-500"></span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                SynchroTrade Bot
              </span>
              <span className="rounded bg-sky-500/15 px-1 py-0.2 text-[9px] font-bold text-sky-600 dark:text-sky-400">
                BOT
              </span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>в сети · Bybit / OKX / BingX</span>
            </div>
          </div>
        </div>

        {/* Telegram Direct link icon */}
        <a
          href={contacts.telegram}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-xs font-bold text-sky-600 dark:text-sky-300 hover:bg-sky-500/20 transition-colors"
          title="Открыть в Telegram"
        >
          <Send size={13} />
          <span className="hidden sm:inline">Открыть</span>
        </a>
      </div>

      {/* Telegram Chat Area */}
      <div className="space-y-3.5 p-4 sm:p-5 text-xs sm:text-[13px] bg-slate-50/70 dark:bg-[#070d18]/90 min-h-[310px] flex flex-col justify-end">
        {/* Message 1: Signal detected */}
        <div className="self-start max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121c2e] p-3.5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-white/5 pb-1">
            <span className="font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1">
              <Sparkles size={11} /> ВСПЛЕСК ОБЪЁМА · LONG
            </span>
            <span className="font-mono">14:22</span>
          </div>
          <div className="font-mono font-bold text-slate-900 dark:text-white text-sm">
            DOT / USDT · Bybit USDT-M
          </div>
          <div className="grid grid-cols-2 gap-1 text-[11px] font-mono text-slate-600 dark:text-slate-300">
            <div>Вход: <span className="font-bold text-slate-900 dark:text-white">$4.821</span></div>
            <div>Стоп: <span className="text-rose-500 font-bold">$4.690</span></div>
            <div>Тейк: <span className="text-emerald-500 font-bold">$5.012</span></div>
            <div>Объём: <span className="text-amber-500 font-bold">×3.4 всплеск</span></div>
          </div>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-between pt-1">
            <span>🛡 Защитные ордера выставлены на бирже</span>
            <CheckCheck size={13} className="text-sky-500" />
          </div>
        </div>

        {/* Message 2: Take Profit Taken */}
        <div className="self-start max-w-[92%] rounded-2xl rounded-tl-sm border border-emerald-500/30 bg-emerald-50/80 dark:bg-[#08221c] p-3.5 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-emerald-700 dark:text-emerald-400 border-b border-emerald-500/20 pb-1">
            <span className="font-bold">🎯 ТЕЙК-ПРОФИТ ЗАКРЫТ</span>
            <span className="font-mono text-slate-400 dark:text-slate-500">15:36</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-mono font-bold text-slate-900 dark:text-white text-sm">
              DOT / USDT
            </span>
            <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
              +2.11 USDT (+4.22%)
            </span>
          </div>
          <p className="text-[11px] text-emerald-900/90 dark:text-emerald-200/90 leading-tight">
            Трейлинг-стоп зафиксировал прибыль по верхней границе импульса.
          </p>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400/70 flex items-center justify-between pt-0.5">
            <span>Сделка закрыта · Баланс пополнен</span>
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
          <div className="self-start max-w-[92%] rounded-2xl rounded-tl-sm border border-sky-500/40 bg-sky-50/90 dark:bg-[#0c1f38] p-3 shadow-md space-y-1">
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
          <button
            type="button"
            onClick={() =>
              handleActionClick(
                "positions",
                "📊 В сделке 2 поз.:\n• DOT/USDT (LONG +1.8% · усредн. 3)\n• NOT/USDT (SHORT +0.9% · усредн. 3)\nТрейлинг-стоп активен."
              )
            }
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer text-center text-[11px] sm:text-xs"
          >
            <span>📊 Открытые сделки</span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleActionClick(
                "balance",
                "💰 Баланс: 67.58 USDT\nИтог бэктеста за 60 дн: +35.17%\nСделок в плюс: 100% (70 из 70)."
              )
            }
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer text-center text-[11px] sm:text-xs"
          >
            <span>💰 Баланс и PnL</span>
          </button>

          <button
            type="button"
            onClick={() =>
              handleActionClick(
                "settings",
                "⚙️ Настройки аккаунта:\n• Биржа: Bybit REAL #3\n• Макс. одновременно: 2 позиции\n• Монеты: 22 активные пары"
              )
            }
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer text-center text-[11px] sm:text-xs"
          >
            <span>⚙️ Настройки</span>
          </button>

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
  );
}
