import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Send, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useContent, useContacts } from "@/lib/site-content";
import { useBots } from "@/lib/use-bots";
import { botText } from "@/data/bots";
import { BotAvatar } from "./bots/BotCard";
import HeroProjectCarousel from "./HeroProjectCarousel";
import HeroTelegramMock from "./HeroTelegramMock";
import LiveTradeTicker from "./LiveTradeTicker";

function WaveLayer({ gradientId, withDefs, className, opacity }: { gradientId: string; withDefs?: boolean; className?: string; opacity?: number }) {
  return (
    <svg className={className} viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {withDefs && (
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6d28d9" />
            <stop offset="55%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M0,110 C240,190 480,190 720,110 C960,30 1200,30 1440,110 L1440,0 L0,0 Z"
        fill={`url(#${gradientId})`}
        opacity={opacity}
      />
    </svg>
  );
}

export default function Hero() {
  const { t, lang } = useI18n();
  const reduceMotion = useReducedMotion();
  const c = useContent();
  const contacts = useContacts();
  const bots = useBots();
  const [rightTab, setRightTab] = useState<"telegram" | "carousel">("telegram");
  const trust = [c("hero", "trust1", t("hero.trust1")), c("hero", "trust2", t("hero.trust2")), c("hero", "trust3", t("hero.trust3"))];
  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduceMotion ? 0 : 0.46, delay: reduceMotion ? 0 : delay, ease: "easeOut" as const },
  });

  return (
    <section id="project" className="relative isolate overflow-hidden bg-white pb-20 pt-[95px] sm:pt-[130px] md:pt-[160px] text-slate-900 transition-colors dark:bg-[#07091b] dark:text-white md:pb-32">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[190px] overflow-hidden">
        <div className={`absolute inset-y-0 left-0 flex w-[200%] opacity-40 ${reduceMotion ? "" : "hero-wave-track-rev"}`}>
          <WaveLayer gradientId="heroWaveBack" withDefs className="h-full w-1/2" />
          <WaveLayer gradientId="heroWaveBack" className="h-full w-1/2" />
        </div>
        <div className={`absolute inset-y-0 left-0 flex w-[200%] ${reduceMotion ? "" : "hero-wave-track"}`}>
          <WaveLayer gradientId="heroWaveFront" withDefs className="h-full w-1/2" />
          <WaveLayer gradientId="heroWaveFront" className="h-full w-1/2" />
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob animate-float-slow left-[-140px] top-1/3 h-[380px] w-[380px] bg-blue-400/10 dark:bg-cyan-400/10" />
        <div className="blob animate-float right-[-120px] top-24 h-[340px] w-[340px] bg-violet-400/10 dark:bg-violet-500/15" />
        <div className="blob animate-float-slow bottom-[-60px] left-1/3 h-[300px] w-[300px] bg-indigo-400/[0.07] dark:bg-blue-500/10" style={{ animationDelay: "-6s" }} />
        <div className="absolute inset-0 opacity-[0.035] dark:opacity-[0.05]" style={{ backgroundImage: "linear-gradient(rgba(30,64,175,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(30,64,175,0.4) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* 1. Live Signals Ticker Strip right at top of hero */}
        <div className="mb-8 sm:mb-12 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-sm">
          <LiveTradeTicker />
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <motion.div {...enter(0)} className="max-w-xl">
            <span className="mb-4 sm:mb-5 inline-flex items-center gap-2 rounded-lg border-2 border-dashed border-amber-400/80 bg-amber-50 px-3.5 py-1.5 sm:px-4 sm:py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-600 shadow-sm dark:border-amber-400/60 dark:bg-amber-400/10 dark:text-amber-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.85)]" />
              {c("hero", "badge", t("hero.badge"))}
            </span>
            <h1 className="text-balance text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.12] sm:leading-[1.08] tracking-[-0.04em] sm:tracking-[-0.045em] text-slate-900 dark:text-white">
              {c("hero", "heading1", t("hero.heading1"))}
              <span className="block bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-cyan-300 dark:via-blue-300 dark:to-violet-300">{c("hero", "heading2", t("hero.heading2"))}</span>
            </h1>
            <p className="mt-4 sm:mt-5 text-sm sm:text-base md:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {c("hero", "subtitle", t("hero.subtitle"))}
            </p>
            <div className="mt-6 sm:mt-7 flex flex-col gap-3 sm:flex-row">
              <a href="#bots" className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 sm:px-8 py-3.5 sm:py-4 text-sm font-bold text-white shadow-[0_18px_40px_-16px_rgba(37,99,235,0.7)] transition-all hover:-translate-y-0.5">
                {c("hero", "primary", t("hero.pick"))}
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </a>
              <a href={contacts.telegram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 sm:px-7 py-3.5 sm:py-4 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50 dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:bg-white/[0.12]">
                <Send size={16} className="text-blue-600 dark:text-cyan-300" />
                {c("cta", "contactBtn", t("cta.contactBtn"))}
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
              {trust.map((text, index) => {
                const Icon = [ShieldCheck, Zap, Sparkles][index % 3];
                return <span key={index} className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400"><Icon size={14} className="text-blue-600 dark:text-cyan-300" />{text}</span>;
              })}
            </div>
          </motion.div>

          {/* Right column: Interactive Telegram Bot Mock / Project Carousel Switcher */}
          <motion.div {...enter(0.18)} className="w-full">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800/90 p-1 border border-slate-200/80 dark:border-slate-700/80 shadow-xs">
                <button
                  type="button"
                  onClick={() => setRightTab("telegram")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    rightTab === "telegram"
                      ? "bg-sky-500 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  📱 Telegram-бот (Демо)
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab("carousel")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                    rightTab === "carousel"
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  💡 О проекте
                </button>
              </div>

              <div className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Сервер 24/7</span>
              </div>
            </div>

            {rightTab === "telegram" ? (
              <HeroTelegramMock />
            ) : (
              <HeroProjectCarousel />
            )}
          </motion.div>
        </div>

        <motion.div {...enter(0.26)} className="mt-16 -mx-6 px-6 lg:mx-0 lg:px-0">
          <div className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
            {bots.map((bot) => {
              const b = botText(bot, lang);
              const accent = bot.color === "#00FFB2" ? "#00c98d" : bot.color;
              return (
                <Link
                  key={bot.slug}
                  to={`/bots/${bot.slug}`}
                  className="group flex min-w-[260px] shrink-0 snap-start items-center gap-3.5 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md sm:min-w-0 dark:border-white/10 dark:bg-white/[0.05] dark:hover:border-white/25"
                >
                  <BotAvatar bot={bot} size={42} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: bot.color, boxShadow: `0 0 8px ${bot.color}` }} />
                      <span className="truncate text-sm font-bold text-slate-900 dark:text-white">{b.name}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs">
                      {bot.inDevelopment ? (
                        <span className="shrink-0 rounded border border-dashed border-amber-400/80 bg-amber-50 px-1.5 py-px text-[9px] font-extrabold uppercase tracking-wider text-amber-600 dark:border-amber-400/60 dark:bg-amber-400/10 dark:text-amber-300">
                          {c("products", "inDevelopment", t("products.inDevelopment"))}
                        </span>
                      ) : (
                        <span className="truncate" style={{ color: accent }}>{b.badge}</span>
                      )}
                      <span className="truncate text-slate-400 dark:text-gray-500"> · {b.strategy}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
