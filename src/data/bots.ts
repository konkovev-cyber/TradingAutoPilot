export interface BotStep { title: string; desc: string }

export type Lang = "ru" | "en";

export interface BotText {
  name: string;
  slogan: string;
  shortDesc: string;
  fullDesc: string;
  badge: string;
  market: string;
  strategy: string;
  risk: string;
  pairs: string;
  suitableFor?: string;
  exchanges?: string;
  features: string[];
  howItWorks: BotStep[];
  exampleTrade: BotStep[];
  capabilities?: BotStep[];
}

export interface BotReturn { period: string; value: string }

export interface BacktestPoint {
  date: string;
  equity: number; // based on $1000 initial deposit
  pnl: number;    // cumulative profit in $
  trade?: string; // note / trade description
}

export interface BotBacktestPeriod {
  period: string;       // e.g. "1M", "3M", "6M", "1Y", "ALL"
  label: string;        // e.g. "1 месяц", "3 месяца", "6 месяцев", "1 год", "Всё время"
  roi: string;          // e.g. "+18.4%"
  roiValue: number;     // e.g. 18.4
  winRate: string;      // e.g. "74.8%"
  maxDrawdown: string;  // e.g. "-3.8%"
  profitFactor: string; // e.g. "2.35"
  tradesCount: number;  // e.g. 52
  description?: string; // e.g. "Низковолатильный период, умеренная активность рынка"
  points: BacktestPoint[];
}

export interface BotHeroSpecs {
  subtitle?: string;
  marketBadge?: string;
  direction?: string;
  analysis?: string;
  riskControl?: string;
}

export interface BotTelegramDemo {
  enabled: boolean;
  subtitle?: string;
  signalBadge?: string;
  signalTime?: string;
  signalPair?: string;
  signalMetrics?: { label: string; value: string }[];
  signalFooter?: string;
  tpBadge?: string;
  tpTime?: string;
  tpPair?: string;
  tpProfit?: string;
  tpDesc?: string;
  tpFooter?: string;
  buttons?: { label: string; reply: string }[];
}

export function getDefaultHeroSpecs(slug: string): BotHeroSpecs {
  if (slug === "synchrospot" || slug === "synchro-spot") {
    return {
      subtitle: "Алгоритмический торговый комплекс",
      marketBadge: "Только Спот",
      direction: "ТОЛЬКО СПОТ",
      analysis: "5 фильтров + AI",
      riskControl: "Без плеча и SL",
    };
  }
  if (slug === "cryptohunter-ai" || slug === "cryptohunter") {
    return {
      subtitle: "Робот-скринер торговых сигналов для Bybit",
      marketBadge: "Только Bybit · Скринер",
      direction: "AI-СКРИНЕР",
      analysis: "Нейросеть + Объёмы",
      riskControl: "SL / TP в сигнале",
    };
  }
  return {
    subtitle: "Алгоритмический торговый комплекс",
    marketBadge: "Фьючерсы & Спот",
    direction: "LONG & SHORT",
    analysis: "Объемы и тренд",
    riskControl: "Stop-Loss / TP",
  };
}

export function getDefaultTelegramDemo(slug: string): BotTelegramDemo {
  if (slug === "synchrospot" || slug === "synchro-spot") {
    return {
      enabled: true,
      subtitle: "в сети · Bybit / OKX / BingX",
      signalBadge: "СИГНАЛ НА ПОКУПКУ · SPOT",
      signalTime: "14:22",
      signalPair: "SOL / USDT · Bybit Spot",
      signalMetrics: [
        { label: "Покупка", value: "$142.50" },
        { label: "Сумма", value: "25.00 USDT" },
        { label: "Тейк", value: "+1.50% (трейлинг)" },
        { label: "Фильтры", value: "5 из 5 ✓" },
      ],
      signalFooter: "Строго на споте — без плеча и ликвидации",
      tpBadge: "🎯 ТЕЙК-ПРОФИТ ЗАКРЫТ · SPOT",
      tpTime: "15:36",
      tpPair: "SOL / USDT",
      tpProfit: "+1.85 USDT (+3.70%)",
      tpDesc: "Трейлинг зафиксировал прибыль на пике отскока за вычетом комиссий биржи.",
      tpFooter: "Сделка закрыта · Баланс USDT пополнен",
      buttons: [
        {
          label: "📊 Открытые сделки",
          reply: "📊 Открытые спот-позиции (2):\n• SOL/USDT: +1.8% (усредн. 0/2 · трейлинг)\n• AVAX/USDT: +0.6% (ожидает импульса)\nЗащита от обвалов BTC активна.",
        },
        {
          label: "💰 Баланс и PnL",
          reply: "💰 Статистика SynchroSpot:\n• За 7 дней: +8.40 USDT\n• За 30 дней: +24.10 USDT (63 сделки)\n• Винрейт: 89% · За всё время: +31.70 USDT",
        },
        {
          label: "⚙️ Режим торговли",
          reply: "⚙️ Режим торговли: «Сбалансированный»\nДоступно в 1 клик: Осторожный / Сбалансированный / Активный.\nКарантин глубокой просадки: 0 монет.",
        },
      ],
    };
  }
  if (slug === "synchrobot" || slug === "synchro-bot") {
    return {
      enabled: true,
      subtitle: "в сети · Bybit / OKX / BingX",
      signalBadge: "ВСПЛЕСК ОБЪЁМА · LONG",
      signalTime: "14:22",
      signalPair: "DOT / USDT · Bybit USDT-M",
      signalMetrics: [
        { label: "Вход", value: "$4.821" },
        { label: "Стоп", value: "$4.690" },
        { label: "Тейк", value: "$5.012" },
        { label: "Объём", value: "×3.4 всплеск" },
      ],
      signalFooter: "🛡 Защитные ордера выставлены на бирже",
      tpBadge: "🎯 ТЕЙК-ПРОФИТ ЗАКРЫТ",
      tpTime: "15:36",
      tpPair: "DOT / USDT",
      tpProfit: "+2.11 USDT (+4.22%)",
      tpDesc: "Трейлинг-стоп зафиксировал прибыль по верхней границе импульса.",
      tpFooter: "Сделка закрыта · Баланс пополнен",
      buttons: [
        {
          label: "📊 Открытые сделки",
          reply: "📊 В сделке 2 поз.:\n• DOT/USDT (LONG +1.8% · усредн. 3)\n• NOT/USDT (SHORT +0.9% · усредн. 3)\nТрейлинг-стоп активен.",
        },
        {
          label: "💰 Баланс и PnL",
          reply: "💰 Баланс: 67.58 USDT\nИтог бэктеста за 60 дн: +35.17%\nСделок в плюс: 100% (70 из 70).",
        },
        {
          label: "⚙️ Настройки",
          reply: "⚙️ Настройки аккаунта:\n• Биржа: Bybit REAL #3\n• Макс. одновременно: 2 позиции\n• Монеты: 22 активные пары",
        },
      ],
    };
  }
  if (slug === "cryptohunter-ai" || slug === "cryptohunter") {
    return {
      enabled: true,
      subtitle: "в сети · AI-скринер Bybit (200+ пар)",
      signalBadge: "🎯 AI-СИГНАЛ · LONG (92%)",
      signalTime: "14:22",
      signalPair: "SUI / USDT · Bybit",
      signalMetrics: [
        { label: "Вход", value: "$3.420 – $3.455" },
        { label: "Стоп-лосс", value: "$3.340" },
        { label: "Тейки", value: "$3.580 / $3.710" },
        { label: "Аномалия", value: "×4.1 объём" },
      ],
      signalFooter: "Подтверждено нейросетью на 15m + 1H + 4H",
      tpBadge: "✅ СИГНАЛ ОТРАБОТАН · TP2",
      tpTime: "16:10",
      tpPair: "SUI / USDT",
      tpProfit: "+7.45% (R:R 1:2.8)",
      tpDesc: "Цена достигла второй цели. Сработало автосопровождение по уровню.",
      tpFooter: "Отчёт сохранён в статистику AI-модели",
      buttons: [
        {
          label: "🎯 Свежий сигнал",
          reply: "🔥 Активный сигнал (Bybit): ARB/USDT (SHORT)\n• Вход: $0.912 · Стоп: $0.935\n• Цели: $0.880 / $0.852\n• Уверенность AI: 89% (дисбаланс стакана).",
        },
        {
          label: "📊 Статистика точности",
          reply: "📊 Тестовый пул CryptoHunter AI:\n• Биржа: только Bybit (200+ пар)\n• Средний R:R по сетапам: 1 : 2.6\n• Статус: закрытое бета-тестирование.",
        },
        {
          label: "⚙️ Фильтры скринера",
          reply: "⚙️ Активные AI-фильтры скринера:\n• Всплески объёма и открытого интереса на Bybit\n• Дивергенции RSI/MACD на старших ТФ\n• Фильтр ложных пробоев и сквизов BTC.",
        },
      ],
    };
  }
  return {
    enabled: false,
    subtitle: "в сети · Bybit / OKX / BingX",
    signalBadge: "СИГНАЛ · LONG",
    signalTime: "14:22",
    signalPair: "BTC / USDT",
    signalMetrics: [
      { label: "Вход", value: "$68,400" },
      { label: "Стоп", value: "$67,200" },
      { label: "Тейк", value: "$70,500" },
      { label: "Объём", value: "×2.5" },
    ],
    signalFooter: "🛡 Защитные ордера выставлены",
    tpBadge: "🎯 ТЕЙК-ПРОФИТ ЗАКРЫТ",
    tpTime: "15:36",
    tpPair: "BTC / USDT",
    tpProfit: "+4.20 USDT (+3.07%)",
    tpDesc: "Позиция закрыта по целевому тейк-профиту.",
    tpFooter: "Сделка закрыта · Баланс пополнен",
    buttons: [
      { label: "📊 Открытые сделки", reply: "📊 Активные позиции: 1" },
      { label: "💰 Баланс и PnL", reply: "💰 Доходность за 30 дней: +11.3%" },
      { label: "⚙️ Настройки", reply: "⚙️ Биржа: Bybit · Автоматический режим" },
    ],
  };
}

export interface BotData extends Omit<BotText, "features" | "howItWorks" | "exampleTrade"> {
  slug: string;
  color: string;
  colorDim: string;
  imageUrl?: string;
  avatarUrl?: string;
  avatarDarkUrl?: string;
  difficulty?: string;
  difficultyTone?: "starter" | "advanced" | "aggressive";
  inDevelopment?: boolean;
  videoUrl?: string;
  videoTitle?: string;
  videoDesc?: string;
  backtests?: BotBacktestPeriod[];
  features: string[];
  howItWorks: BotStep[];
  exampleTrade: BotStep[];
  capabilities?: BotStep[];
  returns: BotReturn[];
  i18n?: {
    ru?: Partial<BotText>;
    en?: Partial<BotText>;
    telegramDemo?: BotTelegramDemo;
    heroSpecs?: BotHeroSpecs;
  };
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
}

export function generateBacktestPoints(
  days: number,
  finalRoiPercent: number,
  endBalance: number = 1000 * (1 + finalRoiPercent / 100)
): BacktestPoint[] {
  const points: BacktestPoint[] = [];
  const steps = Math.min(28, days);
  const now = new Date();
  const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const initialEquity = 1000;
  const totalProfit = endBalance - initialEquity;

  for (let i = 0; i <= steps; i++) {
    const progress = i / steps;
    const time = new Date(start.getTime() + progress * (now.getTime() - start.getTime()));
    const dateStr = time.toLocaleDateString("ru-RU", { day: "2-digit", month: "short" });
    
    // Add realistic market equity curve: steady uptrend with small healthy pullbacks
    const variance = i === 0 || i === steps ? 0 : Math.sin(i * 1.8) * 0.04 - Math.cos(i * 0.7) * 0.02;
    const curvedProgress = Math.pow(progress, 0.95);
    const equity = Math.round(initialEquity + totalProfit * Math.max(0, curvedProgress + variance));
    const pnl = equity - initialEquity;

    points.push({
      date: dateStr,
      equity,
      pnl,
      trade: i === steps ? "Текущий баланс" : i % 5 === 0 ? "Фиксация серии ордеров" : undefined,
    });
  }
  return points;
}

export function getDefaultBacktests(slug: string): BotBacktestPeriod[] {
  if (slug === "synchrospot" || slug === "synchro-spot") {
    return [
      {
        period: "50_60",
        label: "$50 · 60 дн.",
        roi: "+67.20%",
        roiValue: 67.2,
        winRate: "100%",
        maxDrawdown: "18.50 USDT",
        profitFactor: "—",
        tradesCount: 21,
        points: generateBacktestPoints(60, 67.2),
      },
      {
        period: "100_60",
        label: "$100 · 60 дн.",
        roi: "+66.96%",
        roiValue: 66.96,
        winRate: "100%",
        maxDrawdown: "36.99 USDT",
        profitFactor: "—",
        tradesCount: 21,
        points: generateBacktestPoints(60, 66.96),
      },
      {
        period: "300_60",
        label: "$300 · 60 дн.",
        roi: "+27.21%",
        roiValue: 27.21,
        winRate: "100%",
        maxDrawdown: "61.42 USDT",
        profitFactor: "—",
        tradesCount: 67,
        points: generateBacktestPoints(60, 27.21),
      },
      {
        period: "300_90",
        label: "$300 · 90 дн.",
        roi: "+31.32%",
        roiValue: 31.32,
        winRate: "100%",
        maxDrawdown: "76.00 USDT",
        profitFactor: "—",
        tradesCount: 46,
        points: generateBacktestPoints(90, 31.32),
      },
      {
        period: "400_90",
        label: "$400 · 90 дн.",
        roi: "+31.22%",
        roiValue: 31.22,
        winRate: "100%",
        maxDrawdown: "101.45 USDT",
        profitFactor: "—",
        tradesCount: 46,
        points: generateBacktestPoints(90, 31.22),
      },
      {
        period: "1000_60",
        label: "$1000 · 60 дн.",
        roi: "+24.47%",
        roiValue: 24.47,
        winRate: "100%",
        maxDrawdown: "149.53 USDT",
        profitFactor: "—",
        tradesCount: 64,
        points: generateBacktestPoints(60, 24.47),
      },
    ];
  }
  if (slug === "synchrobot") {
    return [
      {
        period: "1M",
        label: "1 месяц",
        roi: "+12.4%",
        roiValue: 12.4,
        winRate: "76.8%",
        maxDrawdown: "-3.2%",
        profitFactor: "2.35",
        tradesCount: 48,
        points: generateBacktestPoints(30, 12.4),
      },
      {
        period: "3M",
        label: "3 месяца",
        roi: "+38.6%",
        roiValue: 38.6,
        winRate: "75.2%",
        maxDrawdown: "-4.6%",
        profitFactor: "2.28",
        tradesCount: 142,
        points: generateBacktestPoints(90, 38.6),
      },
      {
        period: "6M",
        label: "6 месяцев",
        roi: "+78.4%",
        roiValue: 78.4,
        winRate: "74.1%",
        maxDrawdown: "-5.1%",
        profitFactor: "2.18",
        tradesCount: 294,
        points: generateBacktestPoints(180, 78.4),
      },
      {
        period: "1Y",
        label: "1 год",
        roi: "+186.2%",
        roiValue: 186.2,
        winRate: "73.5%",
        maxDrawdown: "-6.4%",
        profitFactor: "2.12",
        tradesCount: 588,
        points: generateBacktestPoints(365, 186.2),
      },
      {
        period: "ALL",
        label: "Всё время",
        roi: "+342.8%",
        roiValue: 342.8,
        winRate: "73.8%",
        maxDrawdown: "-6.8%",
        profitFactor: "2.15",
        tradesCount: 1042,
        points: generateBacktestPoints(720, 342.8),
      },
    ];
  }

  if (slug === "megagrid-ai") {
    return [
      {
        period: "1M",
        label: "1 месяц",
        roi: "+10.8%",
        roiValue: 10.8,
        winRate: "86.2%",
        maxDrawdown: "-4.2%",
        profitFactor: "2.42",
        tradesCount: 240,
        points: generateBacktestPoints(30, 10.8),
      },
      {
        period: "3M",
        label: "3 месяца",
        roi: "+32.5%",
        roiValue: 32.5,
        winRate: "85.4%",
        maxDrawdown: "-5.8%",
        profitFactor: "2.31",
        tradesCount: 710,
        points: generateBacktestPoints(90, 32.5),
      },
      {
        period: "6M",
        label: "6 месяцев",
        roi: "+68.9%",
        roiValue: 68.9,
        winRate: "84.7%",
        maxDrawdown: "-6.9%",
        profitFactor: "2.24",
        tradesCount: 1480,
        points: generateBacktestPoints(180, 68.9),
      },
      {
        period: "1Y",
        label: "1 год",
        roi: "+154.3%",
        roiValue: 154.3,
        winRate: "84.1%",
        maxDrawdown: "-7.6%",
        profitFactor: "2.19",
        tradesCount: 2950,
        points: generateBacktestPoints(365, 154.3),
      },
      {
        period: "ALL",
        label: "Всё время",
        roi: "+298.5%",
        roiValue: 298.5,
        winRate: "84.3%",
        maxDrawdown: "-8.1%",
        profitFactor: "2.21",
        tradesCount: 5200,
        points: generateBacktestPoints(720, 298.5),
      },
    ];
  }

  return [
    {
      period: "1M",
      label: "1 месяц",
      roi: "+14.6%",
      roiValue: 14.6,
      winRate: "69.4%",
      maxDrawdown: "-5.1%",
      profitFactor: "2.18",
      tradesCount: 36,
      points: generateBacktestPoints(30, 14.6),
    },
    {
      period: "3M",
      label: "3 месяца",
      roi: "+44.8%",
      roiValue: 44.8,
      winRate: "68.7%",
      maxDrawdown: "-6.5%",
      profitFactor: "2.11",
      tradesCount: 112,
      points: generateBacktestPoints(90, 44.8),
    },
    {
      period: "6M",
      label: "6 месяцев",
      roi: "+92.5%",
      roiValue: 92.5,
      winRate: "68.2%",
      maxDrawdown: "-7.4%",
      profitFactor: "2.08",
      tradesCount: 228,
      points: generateBacktestPoints(180, 92.5),
    },
    {
      period: "1Y",
      label: "1 год",
      roi: "+210.4%",
      roiValue: 210.4,
      winRate: "67.8%",
      maxDrawdown: "-8.4%",
      profitFactor: "2.04",
      tradesCount: 460,
      points: generateBacktestPoints(365, 210.4),
    },
    {
      period: "ALL",
      label: "Всё время",
      roi: "+380.2%",
      roiValue: 380.2,
      winRate: "68.1%",
      maxDrawdown: "-8.9%",
      profitFactor: "2.06",
      tradesCount: 890,
      points: generateBacktestPoints(720, 380.2),
    },
  ];
}
export function colorDimFrom(color: string): string {
  const hex = /^#([0-9a-fA-F]{6})$/.exec(color.trim());
  if (!hex) return "rgba(59, 130, 246, 0.12)";
  const n = parseInt(hex[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, 0.12)`;
}

export function botText(bot: BotData, lang: Lang): BotData {
  const ov = (bot.i18n?.[lang] ?? {}) as Partial<BotText>;
  let pairsVal = ov.pairs || bot.pairs;
  if (pairsVal && (pairsVal.includes("Bybit") || pairsVal.includes("BingX") || pairsVal.includes("OKX"))) {
    pairsVal = lang === "ru"
      ? "BTC/USDT, ETH/USDT, SOL/USDT, XAUT/USDT, LTC/USDT и многие другие пары. Робот способен торговать любые активы, доступные на бирже"
      : "BTC/USDT, ETH/USDT, SOL/USDT, XAUT/USDT, LTC/USDT and many other pairs. The bot is capable of trading any assets available on the exchange";
  }

  const isSynchro = bot.slug === "synchrobot" || bot.slug === "synchro-bot" || (bot as any).id === "synchrobot";
  const isSynchroSpot = bot.slug === "synchrospot" || bot.slug === "synchro-spot" || (bot as any).id === "synchrospot";
  const isCryptoHunter = bot.slug === "cryptohunter-ai" || bot.slug === "cryptohunter" || (bot as any).id === "cryptohunter-ai";
  const synchroRuDesc = "SynchroTrade Bot — это робот для автоматической торговли бессрочными USDT-фьючерсами на биржах Bybit, OKX и BingX. Робот имеет уникально разработанный алгоритм и удобный интерфейс настроек. Вы управляете им прямо в Telegram: нажимаете кнопки в чате с ботом. Ничего устанавливать на компьютер или телефон не нужно, робот торгует на сервере круглосуточно, даже когда Telegram закрыт. Робот в режиме реального времени отслеживает изменения объёмов по заданным торговым парам и выявляет потенциальные точки входа для открытий сделок в Long или Short и далее ведет каждую сделку. Весь торговый процесс полностью автономный.";

  let shortDesc = ov.shortDesc || bot.shortDesc || "";
  let fullDesc = ov.fullDesc || bot.fullDesc || "";
  if (isSynchro && lang === "ru") {
    if (!fullDesc || fullDesc.includes("интеллектуальный криптотрейдинговый бот")) {
      fullDesc = synchroRuDesc;
    }
    if (!shortDesc || shortDesc.includes("Интеллектуальный криптотрейдинговый бот")) {
      shortDesc = synchroRuDesc;
    }
  }

  const defaultCapabilities: BotStep[] = [
    { title: "3 биржи и до 5 аккаунтов", desc: "Bybit, OKX, BingX. До 5 аккаунтов одновременно: demo и реальные" },
    { title: "Гибкий выбор монет", desc: "Списком или вручную с индивидуальной настройкой каждой пары" },
    { title: "Закрытие в 1 клик", desc: "Мгновенное закрытие позиции по любой монете одной кнопкой" },
    { title: "Статистика и журнал", desc: "Открытые позиции, история сделок, PnL и «живой» журнал работы" },
    { title: "Надёжные уведомления", desc: "Отчёты в Telegram не теряются даже при временном обрыве связи" }
  ];

  const defaultSpotCapabilities: BotStep[] = [
    { title: "3 биржи: Демо и Реальный", desc: "Bybit, OKX, BingX. На Bybit и OKX доступны виртуальные Demo-счета для теста" },
    { title: "Только спот, без плеча", desc: "Покупки за USDT на ваши средства. Нет ликвидаций, шортов и риска обнуления" },
    { title: "Защита от обвалов", desc: "Пауза при падении BTC ≥2.5%, фильтр падающих ножей, защита от делистинга и сбоев" },
    { title: "Режим «Карантин»", desc: "Глубоко упавшая монета не продаётся в минус: освобождает слот и ждёт возврата в плюс" },
    { title: "3 готовых режима", desc: "«Осторожный», «Сбалансированный» и «Активный» — переключение в Telegram в 1 клик" }
  ];

  const defaultHunterCapabilities: BotStep[] = [
    { title: "Скринер 200+ пар Bybit", desc: "Круглосуточный анализ рынка на бирже Bybit без задержек и пропусков" },
    { title: "AI-оценка вероятности", desc: "Каждый сигнал получает рейтинг уверенности (0–100%) по 12+ рыночным метрикам" },
    { title: "Готовые точки входа", desc: "Зона покупки/продажи, Stop-Loss и несколько целей Take-Profit в одном сообщении" },
    { title: "Фильтр ложных пробоев", desc: "Отсекает рыночный шум и опасные входы перед резкими движениями BTC" },
    { title: "Графики и алерты 24/7", desc: "Мгновенная доставка сетапов в Telegram с разметкой уровней на графике" }
  ];

  const botCapabilities = (bot.capabilities && bot.capabilities.length > 0)
    ? bot.capabilities
    : (isSynchro ? defaultCapabilities : (isSynchroSpot ? defaultSpotCapabilities : (isCryptoHunter ? defaultHunterCapabilities : [])));

  return {
    ...bot,
    name: ov.name || bot.name,
    slogan: ov.slogan || bot.slogan,
    shortDesc,
    fullDesc,
    badge: (ov.badge ?? "").trim() || bot.badge,
    market: ov.market || bot.market,
    strategy: ov.strategy || bot.strategy,
    risk: ov.risk || bot.risk,
    pairs: pairsVal,
    suitableFor: ov.suitableFor || bot.suitableFor,
    exchanges: ov.exchanges || bot.exchanges,
    features: ov.features && ov.features.length > 0 ? ov.features : bot.features,
    howItWorks: ov.howItWorks && ov.howItWorks.length > 0 ? ov.howItWorks : bot.howItWorks,
    exampleTrade: ov.exampleTrade && ov.exampleTrade.length > 0 ? ov.exampleTrade : bot.exampleTrade,
    capabilities: botCapabilities,
  };
}

export const bots: BotData[] = [
  {
    slug: "synchrobot",
    market: "Крипта",
    strategy: "Для торговли фьючерсов Long и Short",
    name: "SynchroBot",
    slogan: "Меньше ручного анализа — больше данных для принятия торговых решений",
    shortDesc: "SynchroTrade Bot — это робот для автоматической торговли бессрочными USDT-фьючерсами на биржах Bybit, OKX и BingX. Робот имеет уникально разработанный алгоритм и удобный интерфейс настроек. Вы управляете им прямо в Telegram: нажимаете кнопки в чате с ботом. Ничего устанавливать на компьютер или телефон не нужно, робот торгует на сервере круглосуточно, даже когда Telegram закрыт. Робот в режиме реального времени отслеживает изменения объёмов по заданным торговым парам и выявляет потенциальные точки входа для открытий сделок в Long или Short и далее ведет каждую сделку. Весь торговый процесс полностью автономный.",
    fullDesc: "SynchroTrade Bot — это робот для автоматической торговли бессрочными USDT-фьючерсами на биржах Bybit, OKX и BingX. Робот имеет уникально разработанный алгоритм и удобный интерфейс настроек. Вы управляете им прямо в Telegram: нажимаете кнопки в чате с ботом. Ничего устанавливать на компьютер или телефон не нужно, робот торгует на сервере круглосуточно, даже когда Telegram закрыт. Робот в режиме реального времени отслеживает изменения объёмов по заданным торговым парам и выявляет потенциальные точки входа для открытий сделок в Long или Short и далее ведет каждую сделку. Весь торговый процесс полностью автономный.",
    badge: "Полностью в автоматическом формате совершает торговые сделки на бирже.",
    imageUrl: "/synchro-bot.jpg",
    avatarUrl: "/synchro-hero-light.jpg",
    avatarDarkUrl: "/synchro-hero-dark.jpg",
    howItWorks: [
      { title: "Анализ рынка", desc: "Круглосуточно смотрит графики выбранных вами монет" },
      { title: "Сигнал на вход", desc: "Индикаторы и фильтр старшего таймфрейма должны подтвердить сигнал" },
      { title: "Вход с защитой", desc: "Открывает позицию и сразу ставит на бирже стоп-лосс и тейк-профит" },
      { title: "Ведёт позицию", desc: "Следит за ценой, подтягивает трейлинг-стоп, соблюдает ваши лимиты" },
      { title: "Закрывает и сообщает", desc: "Фиксирует прибыль или ограничивает убыток и присылает отчёт" },
    ],
    exampleTrade: [
      { title: "Всплеск объёма", desc: "Бот фиксирует синхронный рост объёма и ценовое движение на паре" },
      { title: "Вход в сделку", desc: "Алгоритм вычисляет оптимальную точку входа и открывает позицию в LONG или SHORT" },
      { title: "Сопровождение", desc: "Динамический контроль рисков и сопровождение позиции по заданным параметрам" },
      { title: "Фиксация прибыли", desc: "Сделка закрывается по тейк-профиту с защитой накопленной прибыли" },
    ],
    features: [
      "Анализ рынка в режиме реального времени",
      "Отслеживание изменений объёмов и цены по множеству торговых пар",
      "Поиск возможностей для сделок в LONG и SHORT",
      "Оценка рыночной ситуации и определение точных точек входа",
      "Контроль рисков и сокращение рутинного анализа трейдера",
    ],
    returns: [
      { period: "30 дней", value: "+7.9%" },
      { period: "90 дней", value: "+22.8%" },
      { period: "365 дней", value: "+78.4%" },
    ],
    videoUrl: "https://www.youtube.com/watch?v=VHHfbmwJaIg",
    videoTitle: "SynchroTrade Bot — обзор стратегии Long & Short и торговля на реальном рынке",
    backtests: getDefaultBacktests("synchrobot"),
    risk: "Контролируемый: математический расчёт точек входа и встроенный риск-менеджмент",
    pairs: "BTC/USDT, ETH/USDT, SOL/USDT, XAUT/USDT, LTC/USDT и многие другие пары. Робот способен торговать любые активы, доступные на бирже",
    color: "#00FFB2",
    colorDim: "rgba(0, 255, 178, 0.12)",
    difficulty: "Для новичков и профи",
    difficultyTone: "starter",
    suitableFor: "хочет автоматизировать поиск торговых возможностей и анализировать большое количество рынков",
    exchanges: "BYBIT, BINGX, OKX",
    i18n: {
      en: {
        name: "SynchroBot",
        slogan: "Less manual analysis — more actionable data for smart trading decisions",
        shortDesc: "An intelligent crypto trading bot analyzing the market in real time, tracking volume and price dynamics across pairs to spot LONG and SHORT opportunities.",
        fullDesc: "SynchroTrade Bot is an intelligent crypto trading bot that analyzes the market in real time, tracks volume and price dynamics across multiple trading pairs, and detects potential LONG and SHORT opportunities. Its algorithms evaluate market conditions, calculate optimal entry points, and manage risk, eliminating tedious routine for traders.\n\nLess manual analysis — more actionable data for smart trading decisions.",
        badge: "Volume & Price AI",
        market: "Crypto",
        strategy: "Real-time volume & price analysis",
        risk: "Controlled: mathematical entry calculation and built-in risk management",
        pairs: "BTC/USDT, ETH/USDT, SOL/USDT, XAUT/USDT, LTC/USDT and many other pairs. The bot is capable of trading any assets available on the exchange",
        suitableFor: "who want to automate trade opportunity discovery and analyze a large number of markets",
        exchanges: "BYBIT, BINGX, OKX",
        features: [
          "Real-time market depth and price stream analysis",
          "Tracking volume surges and price dynamics across multiple pairs",
          "Dual-direction setups: LONG and SHORT opportunities",
          "Market condition evaluation and precise entry points",
          "Automated risk control reducing trader routine",
        ],
        howItWorks: [
          { title: "Market Analysis", desc: "Monitors charts of your chosen coins 24/7" },
          { title: "Entry Signal", desc: "Indicators and higher timeframe filter must confirm the signal" },
          { title: "Protected Entry", desc: "Opens position and immediately places stop-loss and take-profit" },
          { title: "Position Management", desc: "Tracks price, trails stops, respects your risk limits" },
          { title: "Close & Report", desc: "Locks in profit or cuts loss and sends an instant report" },
        ],
        exampleTrade: [
          { title: "Volume Surge", desc: "The bot detects synchronized volume inflow and price movement" },
          { title: "Trade Entry", desc: "The algorithm calculates an optimal entry and opens a LONG or SHORT trade" },
          { title: "Management", desc: "Dynamic risk control and position tracking based on preset rules" },
          { title: "Profit Taking", desc: "Trade closes at target take-profit while securing accumulated gains" },
        ],
      },
    },
  },
  {
    slug: "synchrospot",
    market: "Крипта · Спот",
    strategy: "Спотовая торговля без плеча и ликвидаций",
    name: "SynchroSpot Bot",
    slogan: "Спотовый торговый робот в Telegram для бирж ByBit, BingX и OKX",
    shortDesc: "SynchroSpot Bot — автоматический помощник для торговли на спотовом рынке криптовалют на биржах Bybit, OKX и BingX. Вы подключаете аккаунт биржи и задаёте правила, а робот сам находит момент для покупки и продаёт при чистой прибыли. Всё управление — кнопками в Telegram, без плеча и риска ликвидации.",
    fullDesc: "SynchroSpot Bot — это интеллектуальный автоматический торговый робот в Telegram для спотовых рынков бирж Bybit, OKX и BingX.\n\nРобот создан для тех, кто хочет безопасно и прибыльно торговать криптовалютой без рутины и круглосуточного мониторинга графиков. Торговля ведётся строго на спотовом рынке: вы покупаете реальные монеты за USDT на свои деньги. Здесь нет кредитного плеча, коротких позиций (Short) и риска ликвидации — худший сценарий не потеря депозита, а монета на вашем балансе, которая ожидает возврата цены.\n\nРобот каждые несколько секунд сканирует рынок, проводит многофакторный анализ по 5 фильтрам подряд (RSI, MACD, Bollinger, свечной анализ, спред и объёмы) и покупает актив только при подтверждённом отскоке. Выход из сделки осуществляется строго в чистый плюс с учётом всех биржевых комиссий, а встроенный трейлинг ведёт растущую позицию до максимального пика.\n\nВсе настройки, уведомления с графиками сделок, статистика и журнал работы доступны прямо в Telegram-чате. Сервер работает круглосуточно 24/7.",
    badge: "Только спот, без плеча · Управление в Telegram",
    imageUrl: "/synchrospot-bot.jpg",
    avatarUrl: "/synchrospot-hero-light.jpg",
    avatarDarkUrl: "/synchrospot-hero-dark.jpg",
    howItWorks: [
      { title: "Анализ рынка", desc: "Каждые несколько секунд сканирует свечи, тренд 1H/4H, RSI, MACD и Bollinger" },
      { title: "5 проверок входа", desc: "Покупает только при подтверждённом отскоке, отсекая падающие ножи и пампы" },
      { title: "Контроль бюджета", desc: "Входит строго на заданную сумму, не трогает чужие монеты и личный баланс" },
      { title: "Докупки с шагом", desc: "При просадке усредняет позицию (до 2 раз) со снижением цели и средней цены" },
      { title: "Трейлинг и плюс", desc: "Ведёт позицию выше цели и закрывает в чистый плюс при откате от пика" },
    ],
    exampleTrade: [
      { title: "Сигнал и отскок", desc: "Бот фиксирует просадку монеты, зелёную свечу разворота и открывает позицию по рынку" },
      { title: "Защита и цель", desc: "Сразу рассчитывается цель чистой прибыли (+1%) с учётом всех комиссий биржи" },
      { title: "Сопровождение", desc: "При продолжении роста цель достигнута, но сделка не закрывается — включается трейлинг" },
      { title: "Продажа на пике", desc: "Цена откатывается от максимума на 0.4%, робот фиксирует прибыль и шлёт отчёт в Telegram" },
    ],
    features: [
      "Только спот без плеча: нет риска ликвидации и принудительного закрытия",
      "5 ступеней проверки входа: RSI, MACD, Bollinger, тренд 1H/4H и объёмы",
      "Трейлинг-выход: продажа строго в чистый плюс на пике движения цены",
      "Интеллектуальный режим «Карантин» вместо фиксации убытка",
      "3 готовых режима в 1 клик: Осторожный, Сбалансированный, Активный",
      "Управление через Telegram и отчёты с графиками по каждой сделке",
    ],
    returns: [
      { period: "7 дней", value: "+8.40 USDT" },
      { period: "30 дней", value: "+24.10 USDT" },
      { period: "Всё время", value: "+31.70 USDT" },
    ],
    videoUrl: "https://www.youtube.com/watch?v=YJ7-m4Zpxlc",
    videoTitle: "SynchroSpot Bot — обзор спотовой стратегии, 5 фильтров и торговля без плеча",
    risk: "Минимальный: только спот без плеча и ликвидаций, защита от обвала BTC и «падающих ножей», режим карантина вместо фиксации убытка",
    pairs: "BTC, ETH, SOL, XRP, BNB и любые другие ликвидные спотовые пары к USDT на биржах Bybit, BingX и OKX",
    color: "#00D2FF",
    colorDim: "rgba(0, 210, 255, 0.12)",
    difficulty: "Для новичков и профи",
    difficultyTone: "starter",
    suitableFor: "хочет безопасно торговать криптовалютой на споте без риска ликвидации, кредитных плеч и с полным контролем из Telegram",
    exchanges: "BYBIT, BINGX, OKX",
    i18n: {
      en: {
        name: "SynchroSpot Bot",
        slogan: "Spot crypto trading bot in Telegram for Bybit, BingX and OKX",
        shortDesc: "SynchroSpot Bot is an automated assistant for spot cryptocurrency trading on Bybit, OKX, and BingX. Connect your exchange account and set rules — the bot spots buy moments and sells strictly in net profit without leverage or liquidation risk.",
        fullDesc: "SynchroSpot Bot is an intelligent automated crypto trading bot operated completely via Telegram for spot markets on Bybit, OKX, and BingX.\n\nBuilt for traders who seek steady crypto profits without manual chart monitoring. Trading operates strictly on the spot market with no leverage, no shorting, and zero liquidation risk. Real coins are purchased with USDT; your personal coins outside the set budget remain untouched.\n\nThe algorithm scans pairs every few seconds through a 5-filter verification pipeline (RSI, MACD, Bollinger, 1H/4H trend, spread, and volume), buying only upon confirmed bounces. Exits occur strictly in net profit after exchange fees, while an integrated trailing stop tracks price surges to maximize gains.",
        badge: "Spot Only · No Leverage · Telegram Controlled",
        market: "Crypto · Spot",
        strategy: "Spot trading without leverage or liquidation",
        risk: "Minimal: spot only, no leverage or liquidation, BTC drop protection, falling knife filter, quarantine mode",
        pairs: "BTC, ETH, SOL, XRP, BNB and any liquid spot USDT pairs on Bybit, BingX and OKX",
        suitableFor: "who want safe, automated spot crypto trading with zero liquidation risk and full Telegram management",
        exchanges: "BYBIT, BINGX, OKX",
        features: [
          "Spot only, zero leverage: no forced liquidation risks",
          "5-stage entry verification: RSI, MACD, Bollinger, 1H/4H trend and volume",
          "Trailing profit exit: sells in net profit at the peak of the move",
          "Smart Quarantine mode instead of realizing losses",
          "3 instant preset modes: Conservative, Balanced, Active",
          "Complete Telegram control with rich chart notifications",
        ],
        howItWorks: [
          { title: "Market Analysis", desc: "Scans candles, 1H/4H trend, RSI, MACD, and Bollinger every few seconds" },
          { title: "5 Entry Filters", desc: "Buys only on confirmed bounces, filtering out falling knives and sudden pumps" },
          { title: "Budget Control", desc: "Allocates strictly within set budget; never touches external funds" },
          { title: "Stepped Averaging", desc: "Safely averages position upon pullbacks (up to 2 times), lowering the profit target" },
          { title: "Trailing Profit", desc: "Trails the rising price above the target and locks in net profit upon pullback" },
        ],
        exampleTrade: [
          { title: "Signal & Bounce", desc: "Detects dip with reversal green candle and executes market buy" },
          { title: "Target & Protection", desc: "Sets net profit target (+1%) factoring all exchange commissions" },
          { title: "Trailing Ride", desc: "As price rises above target, trailing mode activates to capture the peak" },
          { title: "Peak Exit", desc: "Sells on 0.4% pullback from peak, sending instant report with chart to Telegram" },
        ],
      },
    },
  },
  {
    slug: "cryptohunter-ai",
    inDevelopment: true,
    market: "Крипта · Только Bybit",
    strategy: "Робот-скринер торговых сигналов",
    name: "CryptoHunter AI",
    slogan: "Интеллектуальный робот-скринер для поиска точных торговых сигналов на Bybit 24/7",
    shortDesc: "Робот-скринер (сканер) нового поколения, созданный специально для биржи Bybit. Анализирует свыше 200 торговых пар в реальном времени, находит всплески объёма, дисбалансы стакана и присылает готовые сигналы с точкой входа, Stop-Loss и Take-Profit прямо в Telegram.",
    fullDesc: "CryptoHunter AI — это интеллектуальный робот-скринер (робот-сканер), созданный специально для поиска точных торговых сигналов на бирже Bybit.\n\nВместо того чтобы часами просматривать сотни графиков вручную, вы получаете уже отфильтрованные торговые идеи в Telegram. Нейросетевой скринер круглосуточно сканирует свыше 200 ликвидных пар на Bybit, сопоставляя всплески объёма, открытый интерес, структуру старших таймфреймов и аномалии ликвидности.\n\nКаждый сигнал содержит готовый торговый план: оптимальную зону входа, расчётный Stop-Loss, цели Take-Profit, соотношение риск/прибыль (R:R), рейтинг уверенности AI и скриншот графика с отмеченными уровнями. Сейчас робот-скринер находится на финальной стадии закрытого бета-тестирования и калибровки фильтров.",
    badge: "Робот-скринер · Только Bybit",
    imageUrl: "/cryptohunter-bot.jpg",
    avatarUrl: "/cryptohunter-hero-light.jpg",
    avatarDarkUrl: "/cryptohunter-hero-dark.jpg",
    howItWorks: [
      { title: "Глубокий скрининг Bybit", desc: "Непрерывно сканирует более 200 торговых пар на бирже Bybit в поисках аномалий" },
      { title: "AI-фильтрация шума", desc: "Отсеивает слабые сетапы и ложные пробои с учётом тренда BTC и старших таймфреймов" },
      { title: "Расчёт уровней", desc: "Автоматически вычисляет зону входа, защитный Stop-Loss и каскадные цели Take-Profit" },
      { title: "Мгновенный сигнал", desc: "Отправляет готовую карточку сигнала в Telegram с графиком и оценкой вероятности" },
      { title: "Контроль отработки", desc: "Сопровождает сигнал до достижения целей и фиксирует итоговую статистику" },
    ],
    exampleTrade: [
      { title: "Детекция аномалии", desc: "Скринер фиксирует аномальный приток объёма и пробой структуры на паре SUI/USDT (Bybit)" },
      { title: "AI-верификация", desc: "Нейросеть проверяет тренд 1H/4H и присваивает сетапу рейтинг уверенности 92%" },
      { title: "Отправка сигнала", desc: "В Telegram приходит карточка: вход $3.420–3.455, SL $3.340, TP1 $3.580, TP2 $3.710" },
      { title: "Достижение цели", desc: "Цена отрабатывает импульс до TP2 (+7.45%), робот присылает уведомление об итогах" },
    ],
    features: [
      "Робот-скринер: круглосуточный AI-мониторинг 200+ пар только на Bybit",
      "Готовые сигналы: зона входа, Stop-Loss, цели Take-Profit и R:R",
      "Рейтинг уверенности AI для каждого найденного торгового сетапа",
      "Детектор всплесков объёма, открытого интереса и дисбалансов стакана",
      "Мгновенные уведомления в Telegram с графиком и разметкой уровней",
      "Идеально для тех, кто торгует по точным сигналам без ручного поиска",
    ],
    returns: [
      { period: "Охват Bybit", value: "200+ пар" },
      { period: "Скорость сигнала", value: "< 1.5 сек" },
      { period: "Статус", value: "Бета-тест" },
    ],
    risk: "Информационный риск: сигнал — это аналитический инструмент; соблюдайте риск-менеджмент и лимиты на сделку",
    pairs: "200+ ликвидных пар (BTC, ETH, SOL, SUI, ARB, TON, AVAX и альткоины) — только биржа Bybit",
    color: "#7B61FF",
    colorDim: "rgba(123, 97, 255, 0.12)",
    difficulty: "Для новичков и профи",
    difficultyTone: "starter",
    suitableFor: "хочет получать готовые, отфильтрованные нейросетью торговые сигналы с биржи Bybit прямо в Telegram",
    exchanges: "ТОЛЬКО BYBIT",
    i18n: {
      en: {
        name: "CryptoHunter AI",
        slogan: "Intelligent AI screener bot for finding high-precision trading signals on Bybit 24/7",
        shortDesc: "Next-generation AI screener/scanner bot built exclusively for Bybit. Scans 200+ pairs in real time and sends ready-to-use signals with entry, Stop-Loss, and Take-Profit straight to Telegram.",
        fullDesc: "CryptoHunter AI is an intelligent screener/scanner bot designed exclusively for discovering high-precision trading signals on Bybit.\n\nInstead of spending hours manually scanning hundreds of charts, you receive pre-filtered trading setups directly in Telegram. The neural screener monitors over 200 liquid Bybit pairs around the clock, combining volume spikes, open interest, higher-timeframe structure, and liquidity anomalies.\n\nEvery signal includes a complete trade plan: optimal entry zone, calculated Stop-Loss, Take-Profit targets, risk-to-reward ratio, AI confidence score, and a chart snapshot. Currently in closed beta testing.",
        badge: "AI Screener · Bybit Only",
        market: "Crypto · Bybit Only",
        strategy: "AI signal screener & scanner",
        risk: "Market risk: signals are an analytical tool; always follow your personal risk-management limits",
        pairs: "200+ liquid pairs — exclusively on Bybit",
        suitableFor: "want ready-made, AI-filtered Bybit trading signals with entry zones, SL, and TP delivered straight to Telegram",
        exchanges: "BYBIT ONLY",
        features: [
          "AI screener: 24/7 monitoring of 200+ pairs exclusively on Bybit",
          "Complete signals: entry zone, Stop-Loss, Take-Profit targets & R:R",
          "AI confidence score for every detected setup",
          "Volume spike, open interest & order-book anomaly detector",
          "Instant Telegram alerts with annotated chart snapshots",
          "Built for traders who want verified signals without manual chart scanning",
        ],
        howItWorks: [
          { title: "Deep Bybit Screening", desc: "Continuously scans 200+ pairs on Bybit for market anomalies" },
          { title: "AI Noise Filtering", desc: "Filters out weak setups and fakeouts using BTC trend & higher timeframes" },
          { title: "Level Calculation", desc: "Automatically computes entry zone, Stop-Loss, and Take-Profit targets" },
          { title: "Instant Signal", desc: "Delivers a ready signal card to Telegram with chart and confidence score" },
          { title: "Outcome Tracking", desc: "Tracks signal execution to targets and records AI model statistics" },
        ],
        exampleTrade: [
          { title: "Anomaly Detection", desc: "Screener spots an unusual volume inflow and breakout on SUI/USDT (Bybit)" },
          { title: "AI Verification", desc: "Neural model checks 1H/4H trend and assigns a 92% confidence score" },
          { title: "Signal Delivery", desc: "Telegram alert arrives: entry $3.420–3.455, SL $3.340, TP1 $3.580, TP2 $3.710" },
          { title: "Target Reached", desc: "Price hits TP2 (+7.45%) and the bot sends an outcome summary" },
        ],
      },
    },
  },
]

export function getBot(slug: string): BotData | undefined {
  return bots.find(
    (b) =>
      b.slug === slug ||
      ((slug === "cryptosuperstock" || slug === "synchro-bot") && b.slug === "synchrobot") ||
      (slug === "synchro-spot" && b.slug === "synchrospot") ||
      (slug === "cryptohunter" && b.slug === "cryptohunter-ai")
  );
}
