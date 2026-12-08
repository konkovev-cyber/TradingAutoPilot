const express = require('express');
const path = require('path');
const { Pool } = require('pg');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Database connection
const connectionString = process.env.DATABASE_URL;
let pool = null;

if (connectionString) {
  pool = new Pool({
    connectionString,
    ssl: connectionString.includes('localhost') ? false : (process.env.PGSSLMODE === 'disable' ? false : undefined),
    connectionTimeoutMillis: 15000,
  });
  console.log('[DB] Connecting to PostgreSQL via DATABASE_URL...');
} else {
  console.warn('[DB] DATABASE_URL not set, running in memory-fallback mode');
}

let DEFAULT_SITE_CONTENT = {};
try {
  DEFAULT_SITE_CONTENT = require('./default-site-content.cjs').DEFAULT_SITE_CONTENT || {};
} catch (e) {
  console.warn('[Server] Could not load default-site-content.cjs:', e.message);
}

// In-memory fallback if DB is temporarily unreachable
const memoryStore = {
  leads: [],
  pageViews: [],
  bots: [],
  siteContent: { ...DEFAULT_SITE_CONTENT },
  siteSections: [],
};

// Initialize DB schema on startup
async function initDb(attempt = 1) {
  if (!pool) return;
  try {
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS leads (
          id SERIAL PRIMARY KEY,
          name TEXT,
          contact TEXT NOT NULL,
          bot TEXT,
          budget TEXT,
          message TEXT,
          status TEXT DEFAULT 'new',
          notes TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS message TEXT;
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS budget TEXT;
        ALTER TABLE leads ADD COLUMN IF NOT EXISTS notes TEXT;

        CREATE TABLE IF NOT EXISTS bots (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE,
          name TEXT NOT NULL,
          slogan TEXT,
          short_desc TEXT,
          full_desc TEXT,
          badge TEXT,
          market TEXT,
          strategy TEXT,
          risk TEXT,
          pairs TEXT,
          color TEXT,
          image_url TEXT,
          difficulty TEXT,
          difficulty_tone TEXT,
          features JSONB,
          returns JSONB,
          how_it_works JSONB,
          example_trade JSONB,
          i18n JSONB,
          position INT DEFAULT 0,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
        -- Add columns if upgrading from old schema
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS slogan TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS short_desc TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS full_desc TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS market TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS strategy TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS risk TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS pairs TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS image_url TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS difficulty TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS difficulty_tone TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS features JSONB;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS returns JSONB;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS how_it_works JSONB;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS example_trade JSONB;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS suitable_for TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS exchanges TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS in_development BOOLEAN DEFAULT FALSE;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS avatar_url TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS avatar_dark_url TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS i18n JSONB;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS meta_title TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS meta_description TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS og_image TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS video_url TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS video_title TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS video_desc TEXT;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS backtests JSONB;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS capabilities JSONB;
        ALTER TABLE bots ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

        CREATE TABLE IF NOT EXISTS site_content (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS site_sections (
          key TEXT PRIMARY KEY,
          title TEXT,
          enabled BOOLEAN DEFAULT true,
          position INT DEFAULT 0
        );
        ALTER TABLE site_sections ADD COLUMN IF NOT EXISTS title TEXT;

        CREATE TABLE IF NOT EXISTS page_views (
          id SERIAL PRIMARY KEY,
          path TEXT,
          referrer TEXT,
          user_agent TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS admin_users (
          id SERIAL PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT DEFAULT 'admin',
          created_at TIMESTAMPTZ DEFAULT NOW()
        );
      `);

      // Seed default admin: konkev@bk.ru / admin2026!
      const defaultAdminEmail = (process.env.ADMIN_EMAIL || 'konkev@bk.ru').toLowerCase();
      const defaultAdminPass = process.env.ADMIN_PASSWORD || 'admin2026!';
      const hash = crypto.createHash('sha256').update(defaultAdminPass).digest('hex');

      await client.query(`
        INSERT INTO admin_users (email, password_hash, role)
        VALUES ($1, $2, 'admin')
        ON CONFLICT (email) DO UPDATE SET password_hash = $2;
      `, [defaultAdminEmail, hash]);

      // Seed second admin: coinsoft / coin2026!
      const coinHash = crypto.createHash('sha256').update('coin2026!').digest('hex');
      await client.query(`
        INSERT INTO admin_users (email, password_hash, role)
        VALUES ($1, $2, 'admin')
        ON CONFLICT (email) DO UPDATE SET password_hash = $2;
      `, ['coinsoft', coinHash]);

      console.log(`[DB] Schema initialized. Admin users configured.`);

      try {
        await client.query(`
          UPDATE bots SET 
            video_url = 'https://www.youtube.com/watch?v=VHHfbmwJaIg',
            video_title = 'SynchroTrade Bot — обзор стратегии Long & Short и торговля на реальном рынке'
          WHERE (slug = 'synchrobot' OR slug = 'synchro-bot' OR id = 'synchrobot')
            AND (video_url IS NULL OR video_url = '');
        `);

        // Migration: sync synchrobot text, features, how_it_works, capabilities
        await client.query(`
          UPDATE bots SET 
            short_desc = $1,
            full_desc = $2,
            badge = $3,
            how_it_works = $4,
            features = $5,
            capabilities = $6
          WHERE (slug = 'synchrobot' OR slug = 'synchro-bot' OR id = 'synchrobot');
        `, [
          'SynchroTrade Bot — это робот для автоматической торговли бессрочными USDT-фьючерсами на биржах Bybit, OKX и BingX. Робот имеет уникально разработанный алгоритм и удобный интерфейс настроек. Вы управляете им прямо в Telegram: нажимаете кнопки в чате с ботом. Ничего устанавливать на компьютер или телефон не нужно, робот торгует на сервере круглосуточно, даже когда Telegram закрыт. Робот в режиме реального времени отслеживает изменения объёмов по заданным торговым парам и выявляет потенциальные точки входа для открытий сделок в Long или Short и далее ведет каждую сделку. Весь торговый процесс полностью автономный.',
          'SynchroTrade Bot — это робот для автоматической торговли бессрочными USDT-фьючерсами на биржах Bybit, OKX и BingX. Робот имеет уникально разработанный алгоритм и удобный интерфейс настроек. Вы управляете им прямо в Telegram: нажимаете кнопки в чате с ботом. Ничего устанавливать на компьютер или телефон не нужно, робот торгует на сервере круглосуточно, даже когда Telegram закрыт. Робот в режиме реального времени отслеживает изменения объёмов по заданным торговым парам и выявляет потенциальные точки входа для открытий сделок в Long или Short и далее ведет каждую сделку. Весь торговый процесс полностью автономный.',
          'Полностью в автоматическом формате совершает торговые сделки на бирже.',
          JSON.stringify([
            { title: 'Анализ рынка', desc: 'Круглосуточно смотрит графики выбранных вами монет' },
            { title: 'Сигнал на вход', desc: 'Индикаторы и фильтр старшего таймфрейма должны подтвердить сигнал' },
            { title: 'Вход с защитой', desc: 'Открывает позицию и сразу ставит на бирже стоп-лосс и тейк-профит' },
            { title: 'Ведёт позицию', desc: 'Следит за ценой, подтягивает трейлинг-стоп, соблюдает ваши лимиты' },
            { title: 'Закрывает и сообщает', desc: 'Фиксирует прибыль или ограничивает убыток и присылает отчёт' }
          ]),
          JSON.stringify([
            'работать с тремя биржами (Bybit, OKX, BingX) — на каждой один Демо и один Реальный аккаунт;',
            'выбирать монеты списком или вводить вручную и настраивать каждую монету отдельно;',
            'мгновенно закрывать позицию по одной монете одной кнопкой;',
            'показывать открытые позиции, историю сделок, статистику и «живой» журнал работы;',
            'надёжно доставлять уведомления — они не теряются, даже если на время пропала связь.'
          ]),
          JSON.stringify([
            { title: '3 биржи: Демо и Реальный', desc: 'Bybit, OKX, BingX. На каждой — 1 Демо и 1 Реальный аккаунт' },
            { title: 'Гибкий выбор монет', desc: 'Списком или вручную с индивидуальной настройкой каждой пары' },
            { title: 'Закрытие в 1 клик', desc: 'Мгновенное закрытие позиции по любой монете одной кнопкой' },
            { title: 'Статистика и журнал', desc: 'Открытые позиции, история сделок, PnL и «живой» журнал работы' },
            { title: 'Надёжные уведомления', desc: 'Отчёты в Telegram не теряются даже при временном обрыве связи' }
          ])
        ]);
      } catch (e) {
        console.error('[DB] video_url / synchrobot migration error:', e.message);
      }

      // Seed default bots if table is empty
      const botsCount = await client.query('SELECT COUNT(*) FROM bots');
      if (parseInt(botsCount.rows[0].count, 10) === 0) {
        const defaultBots = [
          {
            id: 'synchrobot',
            slug: 'synchrobot',
            name: 'SynchroBot',
            slogan: 'Меньше ручного анализа — больше данных для принятия торговых решений',
            short_desc: 'SynchroTrade Bot — это робот для автоматической торговли бессрочными USDT-фьючерсами на биржах Bybit, OKX и BingX. Робот имеет уникально разработанный алгоритм и удобный интерфейс настроек. Вы управляете им прямо в Telegram: нажимаете кнопки в чате с ботом. Ничего устанавливать на компьютер или телефон не нужно, робот торгует на сервере круглосуточно, даже когда Telegram закрыт. Робот в режиме реального времени отслеживает изменения объёмов по заданным торговым парам и выявляет потенциальные точки входа для открытий сделок в Long или Short и далее ведет каждую сделку. Весь торговый процесс полностью автономный.',
            full_desc: 'SynchroTrade Bot — это робот для автоматической торговли бессрочными USDT-фьючерсами на биржах Bybit, OKX и BingX. Робот имеет уникально разработанный алгоритм и удобный интерфейс настроек. Вы управляете им прямо в Telegram: нажимаете кнопки в чате с ботом. Ничего устанавливать на компьютер или телефон не нужно, робот торгует на сервере круглосуточно, даже когда Telegram закрыт. Робот в режиме реального времени отслеживает изменения объёмов по заданным торговым парам и выявляет потенциальные точки входа для открытий сделок в Long или Short и далее ведет каждую сделку. Весь торговый процесс полностью автономный.',
            badge: 'Полностью в автоматическом формате совершает торговые сделки на бирже.',
            market: 'Крипта',
            strategy: 'Для торговли фьючерсов Long и Short',
            video_url: 'https://www.youtube.com/watch?v=VHHfbmwJaIg',
            video_title: 'SynchroTrade Bot — обзор стратегии Long & Short и торговля на реальном рынке',
            risk: 'Контролируемый: математический расчёт точек входа и встроенный риск-менеджмент',
            pairs: 'BTC/USDT, ETH/USDT, SOL/USDT, XAUT/USDT, LTC/USDT и многие другие пары. Робот способен торговать любые активы, доступные на бирже',
            color: '#00FFB2',
            image_url: '/synchro-bot.jpg',
            difficulty: 'Для новичков и профи',
            difficulty_tone: 'starter',
            suitable_for: 'хочет автоматизировать поиск торговых возможностей и анализировать большое количество рынков',
            exchanges: 'BYBIT, BINGX, OKX',
            features: JSON.stringify(['Анализ рынка в режиме реального времени', 'Отслеживание изменений объёмов и цены по множеству торговых пар', 'Поиск возможностей для сделок в LONG и SHORT', 'Оценка рыночной ситуации и определение точных точек входа', 'Контроль рисков и сокращение рутинного анализа трейдера']),
            returns: JSON.stringify([{ period: '30 дней', value: '+7.9%' }, { period: '90 дней', value: '+22.8%' }, { period: '365 дней', value: '+78.4%' }]),
            how_it_works: JSON.stringify([{ title: 'Анализ рынка', desc: 'Круглосуточно смотрит графики выбранных вами монет' }, { title: 'Сигнал на вход', desc: 'Индикаторы и фильтр старшего таймфрейма должны подтвердить сигнал' }, { title: 'Вход с защитой', desc: 'Открывает позицию и сразу ставит на бирже стоп-лосс и тейк-профит' }, { title: 'Ведёт позицию', desc: 'Следит за ценой, подтягивает трейлинг-стоп, соблюдает ваши лимиты' }, { title: 'Закрывает и сообщает', desc: 'Фиксирует прибыль или ограничивает убыток и присылает отчёт' }]),
            example_trade: JSON.stringify([{ title: 'Всплеск объёма', desc: 'Бот фиксирует синхронный рост объёма и ценовое движение на паре' }, { title: 'Вход в сделку', desc: 'Алгоритм вычисляет оптимальную точку входа и открывает позицию в LONG или SHORT' }, { title: 'Сопровождение', desc: 'Динамический контроль рисков и сопровождение позиции по заданным параметрам' }, { title: 'Фиксация прибыли', desc: 'Сделка закрывается по тейк-профиту с защитой накопленной прибыли' }]),
            i18n: JSON.stringify({ en: { name: 'SynchroBot', slogan: 'Less manual analysis — more actionable data for smart trading decisions', badge: 'Volume & Price AI', market: 'Crypto', strategy: 'Real-time volume & price analysis', risk: 'Controlled: mathematical entry calculation and built-in risk management', pairs: 'BTC/USDT, ETH/USDT, SOL/USDT & more', suitable_for: 'who want to automate trade opportunity discovery and analyze a large number of markets', exchanges: 'BYBIT, BINGX, OKX' } }),
            position: 1,
          },
          {
            id: 'synchrospot',
            slug: 'synchrospot',
            name: 'SynchroSpot Bot',
            slogan: 'Безопасная спотовая торговля криптовалютой по 5 фильтрам подряд',
            short_desc: 'Автоматический Telegram-робот для бирж Bybit, OKX и BingX. Торгует строго на спотовом рынке за USDT на ваши средства: без кредитного плеча, шортов и ликвидаций.',
            full_desc: 'SynchroSpot Bot — это интеллектуальный автоматический торговый робот в Telegram для спотовых рынков бирж Bybit, OKX и BingX.\n\nРобот создан для тех, кто хочет безопасно и прибыльно торговать криптовалютой без рутины и круглосуточного мониторинга графиков. Торговля ведётся строго на спотовом рынке: вы покупаете реальные монеты за USDT на свои деньги. Здесь нет кредитного плеча, коротких позиций (Short) и риска ликвидации — худший сценарий не потеря депозита, а монета на вашем балансе, которая ожидает возврата цены.\n\nРобот каждые несколько секунд сканирует рынок, проводит многофакторный анализ по 5 фильтрам подряд (RSI, MACD, Bollinger, свечной анализ, спред и объёмы) и покупает актив только при подтверждённом отскоке. Выход из сделки осуществляется строго в чистый плюс с учётом всех биржевых комиссий, а встроенный трейлинг ведёт растущую позицию до максимального пика.\n\nВсе настройки, уведомления с графиками сделок, статистика и журнал работы доступны прямо в Telegram-чате. Сервер работает круглосуточно 24/7.',
            badge: 'ТОЛЬКО СПОТ · БЕЗ ПЛЕЧА',
            market: 'Крипта · Спот',
            strategy: 'Спот-алгоритм: 5 фильтров + трейлинг',
            video_url: 'https://www.youtube.com/watch?v=YJ7-m4Zpxlc',
            video_title: 'SynchroSpot Bot — обзор спотовой стратегии, 5 фильтров и торговля без плеча',
            risk: 'Минимальный: только спот на свои USDT без плеча и ликвидаций, защита от падения BTC и режим Карантина',
            pairs: 'SOL/USDT, ETH/USDT, AVAX/USDT, LINK/USDT, ARB/USDT, TON/USDT и десятки пар. Доступны пресеты и ручная настройка каждой монеты',
            color: '#00D2FF',
            image_url: '/synchrospot-bot.jpg',
            avatar_url: '/synchrospot-hero-light.jpg',
            avatar_dark_url: '/synchrospot-hero-dark.jpg',
            difficulty: 'Для новичков и профи',
            difficulty_tone: 'starter',
            suitable_for: 'хочет безопасно зарабатывать на споте без плеча, рисков ликвидации и круглосуточного сидения у графиков',
            exchanges: 'BYBIT, BINGX, OKX',
            features: JSON.stringify([
              'Только спот за свои USDT — без кредитного плеча и риска ликвидации',
              'Многофакторный вход по 5 фильтрам подряд (RSI, MACD, Bollinger, свечи, спред)',
              'Выход строго в чистый плюс с учётом комиссий биржи + умный трейлинг к пику',
              'Безопасное ступенчатое усреднение и защита «Карантин» при глубокой просадке',
              'Не трогает ваши личные монеты, которые уже были на аккаунте до запуска',
              '3 готовых режима (Осторожный, Сбалансированный, Активный) и тесты на Demo-счетах',
            ]),
            returns: JSON.stringify([
              { period: '30 дней (89% вин)', value: '+24.10 USDT' },
              { period: '7 дней', value: '+8.40 USDT' },
              { period: 'Всего (82 сделки)', value: '+31.70 USDT' },
            ]),
            how_it_works: JSON.stringify([
              { title: 'Многофакторный анализ', desc: 'Круглосуточно проверяет рынок по 5 фильтрам подряд: RSI, MACD, Bollinger, свечи, спред и объёмы' },
              { title: 'Вход строго на споте', desc: 'Покупает актив за USDT на свои средства без плеча, шортов и риска ликвидации' },
              { title: 'Ступенчатое усреднение', desc: 'При просадке безопасно докупает по шагу (до 2 раз) для снижения средней цены входа' },
              { title: 'Трейлинг-выход в плюс', desc: 'Отслеживает отскок и закрывает сделку строго в чистый плюс после комиссий на пике роста' },
              { title: 'Telegram-отчёт с графиком', desc: 'Мгновенно присылает карточку сделки, PnL и график входа-выхода прямо в ваш чат' },
            ]),
            example_trade: JSON.stringify([
              { title: 'Поиск отскока по 5 фильтрам', desc: 'SOL/USDT снижается, 5 индикаторов подтверждают перепроданность и готовность к росту' },
              { title: 'Покупка за USDT на споте', desc: 'Бот покупает SOL без плеча. Ваши личные монеты на балансе остаются нетронутыми' },
              { title: 'Усреднение и сопровождение', desc: 'При кратковременном снижении срабатывает плановая докупка, снижая точку безубытка' },
              { title: 'Трейлинг-фиксация прибыли', desc: 'Цена разворачивается вверх, трейлинг ведёт позицию к максимуму и продаёт в чистый плюс' },
            ]),
            capabilities: JSON.stringify([
              { title: '3 биржи и до 5 аккаунтов', desc: 'Bybit, OKX, BingX. До 5 аккаунтов одновременно: demo и реальные' },
              { title: 'Гибкий выбор монет', desc: 'Списком или вручную с индивидуальной настройкой каждой пары' },
              { title: 'Закрытие в 1 клик', desc: 'Мгновенное закрытие позиции по любой монете одной кнопкой' },
              { title: 'Статистика и журнал', desc: 'Открытые позиции, история сделок, PnL и «живой» журнал работы' },
              { title: 'Надёжные уведомления', desc: 'Отчёты в Telegram не теряются даже при временном обрыве связи' },
            ]),
            i18n: JSON.stringify({
              en: {
                name: 'SynchroSpot Bot',
                slogan: 'Safe spot crypto trading using 5 sequential market filters',
                badge: 'SPOT ONLY · NO LEVERAGE',
                market: 'Crypto · Spot',
                strategy: 'Spot algorithm: 5 filters + trailing',
                risk: 'Minimal: spot only with your own USDT, no leverage or liquidation, BTC crash pause & Quarantine mode',
                pairs: 'SOL/USDT, ETH/USDT, AVAX/USDT, LINK/USDT, ARB/USDT, TON/USDT & dozens of pairs',
                suitable_for: 'want to earn safely on spot markets without leverage, liquidation risk, or 24/7 chart watching',
                exchanges: 'BYBIT, BINGX, OKX',
              },
            }),
            position: 2,
          },
          {
            id: 'cryptohunter-ai',
            slug: 'cryptohunter-ai',
            name: 'CryptoHunter AI',
            slogan: 'Интеллектуальный робот-скринер для поиска точных торговых сигналов на Bybit 24/7',
            short_desc: 'Робот-скринер (сканер) нового поколения, созданный специально для биржи Bybit. Анализирует свыше 200 торговых пар в реальном времени, находит всплески объёма, дисбалансы стакана и присылает готовые сигналы с точкой входа, Stop-Loss и Take-Profit прямо в Telegram.',
            full_desc: 'CryptoHunter AI — это интеллектуальный робот-скринер (робот-сканер), созданный специально для поиска точных торговых сигналов на бирже Bybit.\n\nВместо того чтобы часами просматривать сотни графиков вручную, вы получаете уже отфильтрованные торговые идеи в Telegram. Нейросетевой скринер круглосуточно сканирует свыше 200 ликвидных пар на Bybit, сопоставляя всплески объёма, открытый интерес, структуру старших таймфреймов и аномалии ликвидности.\n\nКаждый сигнал содержит готовый торговый план: оптимальную зону входа, расчётный Stop-Loss, цели Take-Profit, соотношение риск/прибыль (R:R), рейтинг уверенности AI и скриншот графика с отмеченными уровнями. Сейчас робот-скринер находится на финальной стадии закрытого бета-тестирования и калибровки фильтров.',
            badge: 'Робот-скринер · Только Bybit',
            market: 'Крипта · Только Bybit',
            strategy: 'Робот-скринер торговых сигналов',
            risk: 'Информационный риск: сигнал — это аналитический инструмент; соблюдайте риск-менеджмент и лимиты на сделку',
            pairs: '200+ ликвидных пар (BTC, ETH, SOL, SUI, ARB, TON, AVAX и альткоины) — только биржа Bybit',
            color: '#7B61FF',
            image_url: '/cryptohunter-bot.jpg',
            avatar_url: '/cryptohunter-hero-light.jpg',
            avatar_dark_url: '/cryptohunter-hero-dark.jpg',
            in_development: true,
            difficulty: 'Для новичков и профи',
            difficulty_tone: 'starter',
            suitable_for: 'хочет получать готовые, отфильтрованные нейросетью торговые сигналы с биржи Bybit прямо в Telegram',
            exchanges: 'ТОЛЬКО BYBIT',
            features: JSON.stringify([
              'Робот-скринер: круглосуточный AI-мониторинг 200+ пар только на Bybit',
              'Готовые сигналы: зона входа, Stop-Loss, цели Take-Profit и R:R',
              'Рейтинг уверенности AI для каждого найденного торгового сетапа',
              'Детектор всплесков объёма, открытого интереса и дисбалансов стакана',
              'Мгновенные уведомления в Telegram с графиком и разметкой уровней',
              'Идеально для тех, кто торгует по точным сигналам без ручного поиска',
            ]),
            returns: JSON.stringify([
              { period: 'Охват Bybit', value: '200+ пар' },
              { period: 'Скорость сигнала', value: '< 1.5 сек' },
              { period: 'Статус', value: 'Бета-тест' },
            ]),
            how_it_works: JSON.stringify([
              { title: 'Глубокий скрининг Bybit', desc: 'Непрерывно сканирует более 200 торговых пар на бирже Bybit в поисках аномалий' },
              { title: 'AI-фильтрация шума', desc: 'Отсеивает слабые сетапы и ложные пробои с учётом тренда BTC и старших таймфреймов' },
              { title: 'Расчёт уровней', desc: 'Автоматически вычисляет зону входа, защитный Stop-Loss и каскадные цели Take-Profit' },
              { title: 'Мгновенный сигнал', desc: 'Отправляет готовую карточку сигнала в Telegram с графиком и оценкой вероятности' },
              { title: 'Контроль отработки', desc: 'Сопровождает сигнал до достижения целей и фиксирует итоговую статистику' },
            ]),
            example_trade: JSON.stringify([
              { title: 'Детекция аномалии', desc: 'Скринер фиксирует аномальный приток объёма и пробой структуры на паре SUI/USDT (Bybit)' },
              { title: 'AI-верификация', desc: 'Нейросеть проверяет тренд 1H/4H и присваивает сетапу рейтинг уверенности 92%' },
              { title: 'Отправка сигнала', desc: 'В Telegram приходит карточка: вход $3.420–3.455, SL $3.340, TP1 $3.580, TP2 $3.710' },
              { title: 'Достижение цели', desc: 'Цена отрабатывает импульс до TP2 (+7.45%), робот присылает уведомление об итогах' },
            ]),
            capabilities: JSON.stringify([
              { title: 'Скринер 200+ пар Bybit', desc: 'Круглосуточный анализ рынка на бирже Bybit без задержек и пропусков' },
              { title: 'AI-оценка вероятности', desc: 'Каждый сигнал получает рейтинг уверенности (0–100%) по 12+ рыночным метрикам' },
              { title: 'Готовые точки входа', desc: 'Зона покупки/продажи, Stop-Loss и несколько целей Take-Profit в одном сообщении' },
              { title: 'Фильтр ложных пробоев', desc: 'Отсекает рыночный шум и опасные входы перед резкими движениями BTC' },
              { title: 'Графики и алерты 24/7', desc: 'Мгновенная доставка сетапов в Telegram с разметкой уровней на графике' },
            ]),
            i18n: JSON.stringify({
              en: {
                name: 'CryptoHunter AI',
                slogan: 'Intelligent AI screener bot for finding high-precision trading signals on Bybit 24/7',
                badge: 'AI Screener · Bybit Only',
                market: 'Crypto · Bybit Only',
                strategy: 'AI signal screener & scanner',
                risk: 'Market risk: signals are an analytical tool; always follow your personal risk-management limits',
                pairs: '200+ liquid pairs — exclusively on Bybit',
                suitableFor: 'want ready-made, AI-filtered Bybit trading signals with entry zones, SL, and TP delivered straight to Telegram',
                exchanges: 'BYBIT ONLY',
              },
            }),
            position: 3,
          },
        ];

        for (const b of defaultBots) {
          await client.query(`
            INSERT INTO bots (id, slug, name, slogan, short_desc, full_desc, badge, market, strategy, risk, pairs, color, image_url, avatar_url, avatar_dark_url, video_url, video_title, in_development, difficulty, difficulty_tone, features, returns, how_it_works, example_trade, capabilities, i18n, position, suitable_for, exchanges)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29)
            ON CONFLICT (id) DO NOTHING;
          `, [b.id, b.slug, b.name, b.slogan, b.short_desc, b.full_desc, b.badge, b.market, b.strategy, b.risk, b.pairs, b.color, b.image_url, b.avatar_url ?? null, b.avatar_dark_url ?? null, b.video_url ?? null, b.video_title ?? null, b.in_development === true, b.difficulty, b.difficulty_tone, b.features, b.returns, b.how_it_works, b.example_trade, b.capabilities ?? null, b.i18n, b.position, b.suitable_for ?? null, b.exchanges ?? null]);
        }
        console.log('[DB] Default bots seeded.');
      }

      // Migration: replace legacy megagrid-ai with SynchroSpot Bot if synchrospot is not yet present
      try {
        await client.query(`DELETE FROM bots WHERE id = 'megagrid-ai' OR slug = 'megagrid-ai'`);
        const spotExists = await client.query(`SELECT 1 FROM bots WHERE id = 'synchrospot' OR slug = 'synchrospot'`);
        if (spotExists.rowCount === 0) {
          await client.query(`
            INSERT INTO bots (id, slug, name, slogan, short_desc, full_desc, badge, market, strategy, risk, pairs, color, image_url, avatar_url, avatar_dark_url, difficulty, difficulty_tone, features, returns, how_it_works, example_trade, capabilities, i18n, position, suitable_for, exchanges)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26)
            ON CONFLICT (id) DO NOTHING;
          `, [
            'synchrospot',
            'synchrospot',
            'SynchroSpot Bot',
            'Безопасная спотовая торговля криптовалютой по 5 фильтрам подряд',
            'Автоматический Telegram-робот для бирж Bybit, OKX и BingX. Торгует строго на спотовом рынке за USDT на ваши средства: без кредитного плеча, шортов и ликвидаций.',
            'SynchroSpot Bot — это интеллектуальный автоматический торговый робот в Telegram для спотовых рынков бирж Bybit, OKX и BingX.\n\nРобот создан для тех, кто хочет безопасно и прибыльно торговать криптовалютой без рутины и круглосуточного мониторинга графиков. Торговля ведётся строго на спотовом рынке: вы покупаете реальные монеты за USDT на свои деньги. Здесь нет кредитного плеча, коротких позиций (Short) и риска ликвидации — худший сценарий не потеря депозита, а монета на вашем балансе, которая ожидает возврата цены.\n\nРобот каждые несколько секунд сканирует рынок, проводит многофакторный анализ по 5 фильтрам подряд (RSI, MACD, Bollinger, свечной анализ, спред и объёмы) и покупает актив только при подтверждённом отскоке. Выход из сделки осуществляется строго в чистый плюс с учётом всех биржевых комиссий, а встроенный трейлинг ведёт растущую позицию до максимального пика.\n\nВсе настройки, уведомления с графиками сделок, статистика и журнал работы доступны прямо в Telegram-чате. Сервер работает круглосуточно 24/7.',
            'ТОЛЬКО СПОТ · БЕЗ ПЛЕЧА',
            'Крипта · Спот',
            'Спот-алгоритм: 5 фильтров + трейлинг',
            'Минимальный: только спот на свои USDT без плеча и ликвидаций, защита от падения BTC и режим Карантина',
            'SOL/USDT, ETH/USDT, AVAX/USDT, LINK/USDT, ARB/USDT, TON/USDT и десятки пар. Доступны пресеты и ручная настройка каждой монеты',
            '#00D2FF',
            '/synchrospot-bot.jpg',
            '/synchrospot-hero-light.jpg',
            '/synchrospot-hero-dark.jpg',
            'Для новичков и профи',
            'starter',
            JSON.stringify([
              'Только спот за свои USDT — без кредитного плеча и риска ликвидации',
              'Многофакторный вход по 5 фильтрам подряд (RSI, MACD, Bollinger, свечи, спред)',
              'Выход строго в чистый плюс с учётом комиссий биржи + умный трейлинг к пику',
              'Безопасное ступенчатое усреднение и защита «Карантин» при глубокой просадке',
              'Не трогает ваши личные монеты, которые уже были на аккаунте до запуска',
              '3 готовых режима (Осторожный, Сбалансированный, Активный) и тесты на Demo-счетах',
            ]),
            JSON.stringify([
              { period: '30 дней (89% вин)', value: '+24.10 USDT' },
              { period: '7 дней', value: '+8.40 USDT' },
              { period: 'Всего (82 сделки)', value: '+31.70 USDT' },
            ]),
            JSON.stringify([
              { title: 'Многофакторный анализ', desc: 'Круглосуточно проверяет рынок по 5 фильтрам подряд: RSI, MACD, Bollinger, свечи, спред и объёмы' },
              { title: 'Вход строго на споте', desc: 'Покупает актив за USDT на свои средства без плеча, шортов и риска ликвидации' },
              { title: 'Ступенчатое усреднение', desc: 'При просадке безопасно докупает по шагу (до 2 раз) для снижения средней цены входа' },
              { title: 'Трейлинг-выход в плюс', desc: 'Отслеживает отскок и закрывает сделку строго в чистый плюс после комиссий на пике роста' },
              { title: 'Telegram-отчёт с графиком', desc: 'Мгновенно присылает карточку сделки, PnL и график входа-выхода прямо в ваш чат' },
            ]),
            JSON.stringify([
              { title: 'Поиск отскока по 5 фильтрам', desc: 'SOL/USDT снижается, 5 индикаторов подтверждают перепроданность и готовность к росту' },
              { title: 'Покупка за USDT на споте', desc: 'Бот покупает SOL без плеча. Ваши личные монеты на балансе остаются нетронутыми' },
              { title: 'Усреднение и сопровождение', desc: 'При кратковременном снижении срабатывает плановая докупка, снижая точку безубытка' },
              { title: 'Трейлинг-фиксация прибыли', desc: 'Цена разворачивается вверх, трейлинг ведёт позицию к максимуму и продаёт в чистый плюс' },
            ]),
            JSON.stringify([
              { title: '3 биржи и до 5 аккаунтов', desc: 'Bybit, OKX, BingX. До 5 аккаунтов одновременно: demo и реальные' },
              { title: 'Гибкий выбор монет', desc: 'Списком или вручную с индивидуальной настройкой каждой пары' },
              { title: 'Закрытие в 1 клик', desc: 'Мгновенное закрытие позиции по любой монете одной кнопкой' },
              { title: 'Статистика и журнал', desc: 'Открытые позиции, история сделок, PnL и «живой» журнал работы' },
              { title: 'Надёжные уведомления', desc: 'Отчёты в Telegram не теряются даже при временном обрыве связи' },
            ]),
            JSON.stringify({
              en: {
                name: 'SynchroSpot Bot',
                slogan: 'Safe spot crypto trading using 5 sequential market filters',
                badge: 'SPOT ONLY · NO LEVERAGE',
                market: 'Crypto · Spot',
                strategy: 'Spot algorithm: 5 filters + trailing',
                risk: 'Minimal: spot only with your own USDT, no leverage or liquidation, BTC crash pause & Quarantine mode',
                pairs: 'SOL/USDT, ETH/USDT, AVAX/USDT, LINK/USDT, ARB/USDT, TON/USDT & dozens of pairs',
                suitable_for: 'want to earn safely on spot markets without leverage, liquidation risk, or 24/7 chart watching',
                exchanges: 'BYBIT, BINGX, OKX',
              },
            }),
            2,
            'хочет безопасно зарабатывать на споте без плеча, рисков ликвидации и круглосуточного сидения у графиков',
            'BYBIT, BINGX, OKX',
          ]);
          console.log('[DB] Migrated megagrid-ai -> synchrospot.');
        }
        await client.query(`
          UPDATE bots
          SET video_url = $1, video_title = $2
          WHERE (id = 'synchrospot' OR slug = 'synchrospot')
            AND (video_url IS NULL OR video_url = '');
        `, [
          'https://www.youtube.com/watch?v=YJ7-m4Zpxlc',
          'SynchroSpot Bot — обзор спотовой стратегии, 5 фильтров и торговля без плеча',
        ]);
      } catch (migErr) {
        console.warn('[DB] Migration synchrospot note:', migErr.message);
      }

      // Migration: replace legacy smartix with CryptoHunter AI (in_development = true)
      try {
        await client.query(`DELETE FROM bots WHERE id = 'smartix' OR slug = 'smartix'`);
        const hunterExists = await client.query(`SELECT 1 FROM bots WHERE id = 'cryptohunter-ai' OR slug = 'cryptohunter-ai'`);
        if (hunterExists.rowCount === 0) {
          await client.query(`
            INSERT INTO bots (id, slug, name, slogan, short_desc, full_desc, badge, market, strategy, risk, pairs, color, image_url, avatar_url, avatar_dark_url, in_development, difficulty, difficulty_tone, features, returns, how_it_works, example_trade, capabilities, i18n, position, suitable_for, exchanges)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27)
            ON CONFLICT (id) DO NOTHING;
          `, [
            'cryptohunter-ai',
            'cryptohunter-ai',
            'CryptoHunter AI',
            'Интеллектуальный бот по нахождению точных торговых сигналов 24/7',
            'AI-сканер нового поколения для поиска высоковероятных торговых сигналов на биржах Bybit, OKX и BingX. Анализирует сотни пар в реальном времени, находит всплески объёма, дисбалансы стакана и присылает готовые сетапы с точкой входа, Stop-Loss и Take-Profit прямо в Telegram.',
            'CryptoHunter AI — это интеллектуальный аналитический бот, созданный для автоматического поиска точных торговых сигналов по всему криптовалютному рынку.\n\nВместо того чтобы часами просматривать сотни графиков вручную, вы получаете уже отфильтрованные торговые идеи в Telegram. Нейросетевой движок одновременно отслеживает свыше 200 ликвидных пар на споте и фьючерсах, сопоставляя всплески объёма, открытый интерес, структуру старших таймфреймов и аномалии ликвидности.\n\nКаждый сигнал содержит готовый торговый план: оптимальную зону входа, расчётный Stop-Loss, цели Take-Profit, соотношение риск/прибыль (R:R), рейтинг уверенности AI и скриншот графика с отмеченными уровнями. Сейчас проект находится на финальной стадии закрытого бета-тестирования и калибровки фильтров.',
            'AI-сканер сигналов',
            'Крипта · Спот и Фьючерсы',
            'AI-сканер сигналов и аномалий',
            'Информационный риск: сигнал — это аналитический инструмент; соблюдайте риск-менеджмент и лимиты на сделку',
            '200+ ликвидных пар (BTC, ETH, SOL, SUI, ARB, TON, AVAX и альткоины) на Bybit, OKX и BingX',
            '#7B61FF',
            '/cryptohunter-bot.jpg',
            '/cryptohunter-hero-light.jpg',
            '/cryptohunter-hero-dark.jpg',
            true,
            'Для новичков и профи',
            'starter',
            JSON.stringify([
              'Круглосуточный AI-мониторинг 200+ пар на споте и фьючерсах',
              'Готовые сигналы: зона входа, Stop-Loss, цели Take-Profit и R:R',
              'Рейтинг уверенности AI для каждого найденного торгового сетапа',
              'Детектор всплесков объёма, открытого интереса и дисбалансов',
              'Мгновенные уведомления в Telegram с графиком и разметкой',
              'Подходит как для ручной торговли по сигналам, так и для авто-исполнения',
            ]),
            JSON.stringify([
              { period: 'Охват рынка', value: '200+ пар' },
              { period: 'Скорость сигнала', value: '< 1.5 сек' },
              { period: 'Статус', value: 'Бета-тест' },
            ]),
            JSON.stringify([
              { title: 'Глубокий скрининг 24/7', desc: 'Непрерывно сканирует более 200 торговых пар на Bybit, OKX и BingX в поисках аномалий' },
              { title: 'AI-фильтрация шума', desc: 'Отсеивает слабые сетапы и ложные пробои с учётом тренда BTC и старших таймфреймов' },
              { title: 'Расчёт уровней', desc: 'Автоматически вычисляет зону входа, защитный Stop-Loss и каскадные цели Take-Profit' },
              { title: 'Мгновенный сигнал', desc: 'Отправляет готовую карточку сигнала в Telegram с графиком и оценкой вероятности' },
              { title: 'Контроль отработки', desc: 'Сопровождает сигнал до достижения целей и фиксирует итоговую статистику' },
            ]),
            JSON.stringify([
              { title: 'Детекция аномалии', desc: 'Бот фиксирует аномальный приток объёма и пробой структуры на паре SUI/USDT' },
              { title: 'AI-верификация', desc: 'Нейросеть проверяет тренд 1H/4H и присваивает сетапу рейтинг уверенности 92%' },
              { title: 'Отправка сигнала', desc: 'В Telegram приходит карточка: вход $3.420–3.455, SL $3.340, TP1 $3.580, TP2 $3.710' },
              { title: 'Достижение цели', desc: 'Цена отрабатывает импульс до TP2 (+7.45%), бот присылает уведомление об итогах' },
            ]),
            JSON.stringify([
              { title: 'Сканер 200+ монет', desc: 'Круглосуточный анализ спота и фьючерсов на Bybit, OKX и BingX без задержек' },
              { title: 'AI-оценка вероятности', desc: 'Каждый сигнал получает рейтинг уверенности (0–100%) по 12+ рыночным метрикам' },
              { title: 'Готовые точки входа', desc: 'Зона покупки/продажи, Stop-Loss и несколько целей Take-Profit в одном сообщении' },
              { title: 'Фильтр ложных пробоев', desc: 'Отсекает рыночный шум и опасные входы перед резкими движениями BTC' },
              { title: 'Графики и алерты 24/7', desc: 'Мгновенная доставка сетапов в Telegram с разметкой уровней на графике' },
            ]),
            JSON.stringify({
              en: {
                name: 'CryptoHunter AI',
                slogan: 'Intelligent AI bot for finding high-precision trading signals 24/7',
                badge: 'AI Signal Scanner',
                market: 'Crypto · Spot & Futures',
                strategy: 'AI signal & anomaly screening',
                risk: 'Market risk: signals are an analytical tool; always follow your personal risk-management limits',
                pairs: '200+ liquid pairs across Bybit, OKX, and BingX',
                suitableFor: 'want ready-made, AI-filtered trading signals with entry zones, SL, and TP delivered straight to Telegram',
                exchanges: 'BYBIT, OKX, BINGX',
              },
            }),
            3,
            'хочет получать готовые, отфильтрованные нейросетью торговые сигналы с точками входа, SL и TP прямо в Telegram',
            'BYBIT, OKX, BINGX',
          ]);
          console.log('[DB] Migrated smartix -> cryptohunter-ai.');
        }
        await client.query(`
          UPDATE bots
          SET slogan = $1,
              short_desc = $2,
              full_desc = $3,
              badge = $4,
              market = $5,
              strategy = $6,
              pairs = $7,
              exchanges = $8,
              suitable_for = $9,
              features = $10::jsonb,
              returns = $11::jsonb,
              how_it_works = $12::jsonb,
              example_trade = $13::jsonb,
              capabilities = $14::jsonb
          WHERE (id = 'cryptohunter-ai' OR slug = 'cryptohunter-ai')
            AND exchanges = 'BYBIT, OKX, BINGX';
        `, [
          'Интеллектуальный робот-скринер для поиска точных торговых сигналов на Bybit 24/7',
          'Робот-скринер (сканер) нового поколения, созданный специально для биржи Bybit. Анализирует свыше 200 торговых пар в реальном времени, находит всплески объёма, дисбалансы стакана и присылает готовые сигналы с точкой входа, Stop-Loss и Take-Profit прямо в Telegram.',
          'CryptoHunter AI — это интеллектуальный робот-скринер (робот-сканер), созданный специально для поиска точных торговых сигналов на бирже Bybit.\n\nВместо того чтобы часами просматривать сотни графиков вручную, вы получаете уже отфильтрованные торговые идеи в Telegram. Нейросетевой скринер круглосуточно сканирует свыше 200 ликвидных пар на Bybit, сопоставляя всплески объёма, открытый интерес, структуру старших таймфреймов и аномалии ликвидности.\n\nКаждый сигнал содержит готовый торговый план: оптимальную зону входа, расчётный Stop-Loss, цели Take-Profit, соотношение риск/прибыль (R:R), рейтинг уверенности AI и скриншот графика с отмеченными уровнями. Сейчас робот-скринер находится на финальной стадии закрытого бета-тестирования и калибровки фильтров.',
          'Робот-скринер · Только Bybit',
          'Крипта · Только Bybit',
          'Робот-скринер торговых сигналов',
          '200+ ликвидных пар (BTC, ETH, SOL, SUI, ARB, TON, AVAX и альткоины) — только биржа Bybit',
          'ТОЛЬКО BYBIT',
          'хочет получать готовые, отфильтрованные нейросетью торговые сигналы с биржи Bybit прямо в Telegram',
          JSON.stringify([
            'Робот-скринер: круглосуточный AI-мониторинг 200+ пар только на Bybit',
            'Готовые сигналы: зона входа, Stop-Loss, цели Take-Profit и R:R',
            'Рейтинг уверенности AI для каждого найденного торгового сетапа',
            'Детектор всплесков объёма, открытого интереса и дисбалансов стакана',
            'Мгновенные уведомления в Telegram с графиком и разметкой уровней',
            'Идеально для тех, кто торгует по точным сигналам без ручного поиска',
          ]),
          JSON.stringify([
            { period: 'Охват Bybit', value: '200+ пар' },
            { period: 'Скорость сигнала', value: '< 1.5 сек' },
            { period: 'Статус', value: 'Бета-тест' },
          ]),
          JSON.stringify([
            { title: 'Глубокий скрининг Bybit', desc: 'Непрерывно сканирует более 200 торговых пар на бирже Bybit в поисках аномалий' },
            { title: 'AI-фильтрация шума', desc: 'Отсеивает слабые сетапы и ложные пробои с учётом тренда BTC и старших таймфреймов' },
            { title: 'Расчёт уровней', desc: 'Автоматически вычисляет зону входа, защитный Stop-Loss и каскадные цели Take-Profit' },
            { title: 'Мгновенный сигнал', desc: 'Отправляет готовую карточку сигнала в Telegram с графиком и оценкой вероятности' },
            { title: 'Контроль отработки', desc: 'Сопровождает сигнал до достижения целей и фиксирует итоговую статистику' },
          ]),
          JSON.stringify([
            { title: 'Детекция аномалии', desc: 'Скринер фиксирует аномальный приток объёма и пробой структуры на паре SUI/USDT (Bybit)' },
            { title: 'AI-верификация', desc: 'Нейросеть проверяет тренд 1H/4H и присваивает сетапу рейтинг уверенности 92%' },
            { title: 'Отправка сигнала', desc: 'В Telegram приходит карточка: вход $3.420–3.455, SL $3.340, TP1 $3.580, TP2 $3.710' },
            { title: 'Достижение цели', desc: 'Цена отрабатывает импульс до TP2 (+7.45%), робот присылает уведомление об итогах' },
          ]),
          JSON.stringify([
            { title: 'Скринер 200+ пар Bybit', desc: 'Круглосуточный анализ рынка на бирже Bybit без задержек и пропусков' },
            { title: 'AI-оценка вероятности', desc: 'Каждый сигнал получает рейтинг уверенности (0–100%) по 12+ рыночным метрикам' },
            { title: 'Готовые точки входа', desc: 'Зона покупки/продажи, Stop-Loss и несколько целей Take-Profit в одном сообщении' },
            { title: 'Фильтр ложных пробоев', desc: 'Отсекает рыночный шум и опасные входы перед резкими движениями BTC' },
            { title: 'Графики и алерты 24/7', desc: 'Мгновенная доставка сетапов в Telegram с разметкой уровней на графике' },
          ]),
        ]);
      } catch (migErr) {
        console.warn('[DB] Migration cryptohunter-ai note:', migErr.message);
      }

      // Seed site_content if empty or missing default sections
      try {
        const scCount = await client.query('SELECT COUNT(*) FROM site_content');
        if (parseInt(scCount.rows[0].count, 10) < Object.keys(DEFAULT_SITE_CONTENT).length) {
          console.log('[DB] Seeding default site_content...');
          for (const [k, v] of Object.entries(DEFAULT_SITE_CONTENT)) {
            await client.query(`
              INSERT INTO site_content (key, value, updated_at)
              VALUES ($1, $2, NOW())
              ON CONFLICT (key) DO NOTHING;
            `, [k, JSON.stringify(v)]);
          }
          console.log('[DB] Default site_content seeded successfully.');
        }

        // Seed site_sections if table is empty
        const secCount = await client.query('SELECT COUNT(*) FROM site_sections');
        if (parseInt(secCount.rows[0].count, 10) === 0) {
          console.log('[DB] Seeding default site_sections...');
          const DEFAULT_SECTIONS = [
            { key: "hero", title: "Шапка с графиком (Hero)", enabled: true, position: 1 },
            { key: "products", title: "Наши разработки (3 бота)", enabled: true, position: 2 },
            { key: "why", title: "Для чего нужны торговые боты", enabled: true, position: 3 },
            { key: "connect", title: "Подключение и безопасность", enabled: true, position: 4 },
            { key: "advantages", title: "Преимущества использования ботов", enabled: true, position: 5 },
            { key: "benefits", title: "Почему стоит выбрать нас", enabled: true, position: 6 },
            { key: "pricing", title: "Наши цены", enabled: true, position: 7 },
            { key: "conclusion", title: "Заключение", enabled: true, position: 8 },
            { key: "questions", title: "Остались вопросы?", enabled: true, position: 9 },
            { key: "faq", title: "Частые вопросы", enabled: false, position: 10 },
            { key: "calculator", title: "Калькулятор доходности", enabled: false, position: 11 },
            { key: "lead", title: "Форма заявки", enabled: false, position: 12 },
          ];
          for (const s of DEFAULT_SECTIONS) {
            await client.query(`
              INSERT INTO site_sections (key, title, enabled, position)
              VALUES ($1, $2, $3, $4)
              ON CONFLICT (key) DO NOTHING;
            `, [s.key, s.title, s.enabled, s.position]);
          }
          console.log('[DB] Default site_sections seeded.');
        }

        // Clean up pairs field for SynchroBot if it still contains exchange names or outdated list
        try {
          await client.query(`
            UPDATE bots SET pairs = 'BTC/USDT, ETH/USDT, SOL/USDT, XAUT/USDT, LTC/USDT и многие другие пары. Робот способен торговать любые активы, доступные на бирже'
            WHERE pairs ILIKE '%Bybit%' OR pairs ILIKE '%BingX%' OR pairs ILIKE '%OKX%' OR slug = 'synchrobot' OR slug = 'synchro-bot' OR id = 'synchrobot';
          `);
          await client.query(`
            UPDATE bots SET i18n = jsonb_set(
              COALESCE(i18n, '{}'::jsonb),
              '{ru,pairs}',
              '"BTC/USDT, ETH/USDT, SOL/USDT, XAUT/USDT, LTC/USDT и многие другие пары. Робот способен торговать любые активы, доступные на бирже"'
            )
            WHERE slug = 'synchrobot' OR slug = 'synchro-bot' OR id = 'synchrobot';
          `);
        } catch (e) {
          // ignore
        }
      } catch (err) {
        console.error('[DB] seed error:', err.message);
      }
    } finally {
      client.release();
    }
  } catch (err) {
    console.error(`[DB] Error initializing schema (attempt ${attempt}/5):`, err.message);
    if (attempt < 5) {
      setTimeout(() => initDb(attempt + 1), 3000);
    }
  }
}

initDb();

// Simple auth helper
function hashPassword(p) {
  return crypto.createHash('sha256').update(p).digest('hex');
}

function generateToken(email) {
  const payload = JSON.stringify({ email, exp: Date.now() + 7 * 24 * 3600 * 1000 });
  const signature = crypto.createHmac('sha256', process.env.JWT_SECRET || 'tap-secret-key-2026').update(payload).digest('hex');
  return Buffer.from(payload).toString('base64') + '.' + signature;
}

function verifyToken(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  try {
    const payloadStr = Buffer.from(parts[0], 'base64').toString('utf-8');
    const expectedSig = crypto.createHmac('sha256', process.env.JWT_SECRET || 'tap-secret-key-2026').update(payloadStr).digest('hex');
    if (parts[1] !== expectedSig) return null;
    const payload = JSON.parse(payloadStr);
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch (e) {
    return null;
  }
}

// ─────────────────────────────────────────
// TELEGRAM NOTIFICATIONS
// ─────────────────────────────────────────
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function getTelegramSettings() {
  let token = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  let chatId = (process.env.TELEGRAM_CHAT_ID || '').trim();
  let enabled = true;

  if (pool) {
    try {
      const q = await pool.query("SELECT value FROM site_content WHERE key = 'telegram_settings'");
      if (q.rows.length > 0 && q.rows[0].value) {
        const val = q.rows[0].value;
        if (val.bot_token) token = String(val.bot_token).trim();
        if (val.chat_id) chatId = String(val.chat_id).trim();
        if (val.enabled !== undefined) enabled = Boolean(val.enabled);
      }
    } catch (e) {
      // ignore
    }
  } else if (memoryStore.siteContent['telegram_settings']) {
    const val = memoryStore.siteContent['telegram_settings'];
    if (val.bot_token) token = String(val.bot_token).trim();
    if (val.chat_id) chatId = String(val.chat_id).trim();
    if (val.enabled !== undefined) enabled = Boolean(val.enabled);
  }

  return { token, chatId, enabled };
}

async function sendTelegramMessage(token, chatId, text) {
  if (!token || !chatId) {
    throw new Error('Telegram Bot Token или Chat ID не настроены');
  }
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(data.description || 'Telegram API returned error');
  }
  return true;
}

async function notifyTelegramNewLead(lead) {
  try {
    const { token, chatId, enabled } = await getTelegramSettings();
    if (!enabled || !token || !chatId) return;

    const time = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' });
    const text = `🔥 <b>Новая заявка на TradingAutoPilot!</b>\n\n` +
      `👤 <b>Имя:</b> ${escapeHtml(lead.name || 'Не указано')}\n` +
      `📞 <b>Контакт:</b> <code>${escapeHtml(lead.contact || '')}</code>\n` +
      `🤖 <b>Интересует робот:</b> ${escapeHtml(lead.bot || 'Любой')}\n` +
      (lead.budget ? `💰 <b>Бюджет:</b> ${escapeHtml(lead.budget)}\n` : '') +
      (lead.message ? `💬 <b>Вопрос / Сообщение:</b>\n<i>${escapeHtml(lead.message)}</i>\n` : '') +
      `\n🕒 <i>${time} (МСК)</i>`;

    await sendTelegramMessage(token, chatId, text);
    console.log(`[Telegram] Alert sent for lead #${lead.id}`);
  } catch (err) {
    console.error('[Telegram] Failed to send lead alert:', err.message);
  }
}

// ─────────────────────────────────────────
// API ROUTES
// ─────────────────────────────────────────

// Health check
app.get('/api/health', async (req, res) => {
  let dbOk = false;
  if (pool) {
    try {
      await pool.query('SELECT 1');
      dbOk = true;
    } catch (e) {
      dbOk = false;
    }
  }
  res.json({ status: 'ok', database: dbOk ? 'connected' : 'offline', timestamp: new Date().toISOString() });
});

// Auth Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email и пароль обязательны' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const defaultPass = process.env.ADMIN_PASSWORD || 'admin2026!';
  const inputHash = hashPassword(password);

  let authenticated = false;
  let userRole = 'admin';

  if (pool) {
    try {
      const q = await pool.query('SELECT * FROM admin_users WHERE email = $1', [cleanEmail]);
      if (q.rows.length > 0) {
        if (q.rows[0].password_hash === inputHash) {
          authenticated = true;
          userRole = q.rows[0].role || 'admin';
        }
      } else if (cleanEmail === 'konkev@bk.ru' && password === defaultPass) {
        // Fallback for initial login
        authenticated = true;
      }
    } catch (err) {
      console.error('[Auth Error]', err.message);
      // Fallback if DB is down
      if (cleanEmail === 'konkev@bk.ru' && password === defaultPass) {
        authenticated = true;
      }
    }
  } else {
    if (cleanEmail === 'konkev@bk.ru' && password === defaultPass) {
      authenticated = true;
    }
  }

  if (!authenticated) {
    return res.status(401).json({ error: 'Неверный email или пароль' });
  }

  const token = generateToken(cleanEmail);
  const user = {
    id: 'user-' + crypto.createHash('md5').update(cleanEmail).digest('hex').slice(0, 12),
    email: cleanEmail,
    role: userRole,
    app_metadata: { role: userRole },
    user_metadata: {},
  };

  res.json({
    access_token: token,
    token_type: 'bearer',
    user,
    session: {
      access_token: token,
      user,
    },
  });
});

// Leads: Submit from Landing page
app.post('/api/leads', async (req, res) => {
  const { name, contact, bot, budget, message } = req.body || {};
  if (!contact) {
    return res.status(400).json({ error: 'Контакт обязателен' });
  }

  let createdLead = null;

  if (pool) {
    try {
      const q = await pool.query(
        'INSERT INTO leads (name, contact, bot, budget, message, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [name || '', contact, bot || '', budget || '', message || '', 'new']
      );
      createdLead = q.rows[0];
    } catch (e) {
      console.error('[Leads Error]', e.message);
    }
  }

  if (!createdLead) {
    // Memory fallback
    createdLead = { id: Date.now(), name, contact, bot, budget, message: message || '', status: 'new', created_at: new Date().toISOString() };
    memoryStore.leads.unshift(createdLead);
  }

  // Trigger Telegram notification asynchronously
  notifyTelegramNewLead(createdLead).catch(err => console.error('[TG Notify Background]', err.message));

  res.status(201).json(createdLead);
});

// Leads: List (Admin)
app.get('/api/leads', async (req, res) => {
  if (pool) {
    try {
      const q = await pool.query('SELECT * FROM leads ORDER BY created_at DESC');
      return res.json(q.rows);
    } catch (e) {
      console.error('[Leads List Error]', e.message);
    }
  }
  res.json(memoryStore.leads);
});

// Leads: Update status and notes (Admin)
app.patch('/api/leads/:id', async (req, res) => {
  const { id } = req.params;
  const { status, notes } = req.body || {};
  if (pool) {
    try {
      const q = await pool.query(`
        UPDATE leads SET
          status = COALESCE($1, status),
          notes = CASE WHEN $2::text IS NOT NULL THEN $2::text ELSE notes END
        WHERE id = $3 RETURNING *;
      `, [status !== undefined ? status : null, notes !== undefined ? notes : null, id]);
      return res.json(q.rows[0] || {});
    } catch (e) {
      console.error('[Leads Update Error]', e.message);
      return res.status(500).json({ error: e.message });
    }
  }
  const item = memoryStore.leads.find(l => String(l.id) === String(id));
  if (item) {
    if (status !== undefined) item.status = status;
    if (notes !== undefined) item.notes = notes;
  }
  res.json(item || {});
});

// Leads: Delete (Admin)
app.delete('/api/leads/:id', async (req, res) => {
  const { id } = req.params;
  if (pool) {
    try {
      await pool.query('DELETE FROM leads WHERE id = $1', [id]);
      return res.json({ success: true });
    } catch (e) {
      console.error('[Leads Delete Error]', e.message);
    }
  }
  memoryStore.leads = memoryStore.leads.filter(l => String(l.id) !== String(id));
  res.json({ success: true });
});

// Telegram: Test notification
app.post('/api/telegram/test', async (req, res) => {
  const { bot_token, chat_id } = req.body || {};
  const current = await getTelegramSettings();
  const token = (bot_token || current.token || '').trim();
  const chatId = (chat_id || current.chatId || '').trim();

  if (!token || !chatId) {
    return res.status(400).json({ error: 'Пожалуйста, укажите Bot Token и Chat ID' });
  }

  try {
    const time = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' });
    const text = `🔔 <b>Тестовое уведомление от CoinSoft / TradingAutoPilot!</b>\n\n` +
      `✅ Интеграция с Telegram настроена успешно.\n` +
      `Все новые заявки с сайта будут мгновенно приходить в этот чат.\n\n` +
      `🕒 <i>${time} (МСК)</i>`;
    await sendTelegramMessage(token, chatId, text);
    res.json({ success: true, message: 'Тестовое уведомление успешно отправлено в Telegram!' });
  } catch (err) {
    res.status(400).json({ error: err.message || 'Ошибка отправки в Telegram' });
  }
});

// Bots: List
app.get('/api/bots', async (req, res) => {
  if (pool) {
    try {
      const q = await pool.query('SELECT * FROM bots ORDER BY position ASC, created_at ASC');
      if (q.rows.length > 0) {
        // Map snake_case DB columns → camelCase expected by AdminBots.tsx
        const rows = q.rows.map(r => ({
          ...r,
          shortDesc: r.short_desc || '',
          fullDesc: r.full_desc || '',
          how_it_works: r.how_it_works || [],
          example_trade: r.example_trade || [],
          capabilities: r.capabilities || [],
          features: r.features || [],
          returns: r.returns || [],
          backtests: r.backtests || [],
          videoUrl: r.video_url || '',
          videoTitle: r.video_title || '',
          videoDesc: r.video_desc || '',
          inDevelopment: Boolean(r.in_development),
          i18n: r.i18n || {},
        }));
        return res.json(rows);
      }
    } catch (e) {
      console.error('[Bots List Error]', e.message);
    }
  }
  res.json(memoryStore.bots);
});

// Bots: Upsert (INSERT new bot)
app.post('/api/bots', async (req, res) => {
  const bot = req.body || {};
  if (!bot.name) return res.status(400).json({ error: 'Missing name' });
  // Auto-generate id from slug or name if not provided
  const id = bot.id || bot.slug || bot.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  if (pool) {
    try {
      const q = await pool.query(`
        INSERT INTO bots (id, slug, name, slogan, short_desc, full_desc, badge, market, strategy, risk, pairs, color, image_url, difficulty, difficulty_tone, features, returns, how_it_works, example_trade, capabilities, i18n, position, meta_title, meta_description, og_image, suitable_for, exchanges, in_development, avatar_url, avatar_dark_url, video_url, video_title, video_desc, backtests)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34)
        ON CONFLICT (id) DO UPDATE SET
          slug = EXCLUDED.slug, name = EXCLUDED.name, slogan = EXCLUDED.slogan,
          short_desc = EXCLUDED.short_desc, full_desc = EXCLUDED.full_desc,
          badge = EXCLUDED.badge, market = EXCLUDED.market, strategy = EXCLUDED.strategy,
          risk = EXCLUDED.risk, pairs = EXCLUDED.pairs, color = EXCLUDED.color,
          image_url = EXCLUDED.image_url, difficulty = EXCLUDED.difficulty,
          difficulty_tone = EXCLUDED.difficulty_tone, features = EXCLUDED.features,
          returns = EXCLUDED.returns, how_it_works = EXCLUDED.how_it_works,
          example_trade = EXCLUDED.example_trade, capabilities = EXCLUDED.capabilities, i18n = EXCLUDED.i18n,
          position = EXCLUDED.position,
          meta_title = EXCLUDED.meta_title,
          meta_description = EXCLUDED.meta_description,
          og_image = EXCLUDED.og_image,
          suitable_for = EXCLUDED.suitable_for,
          exchanges = EXCLUDED.exchanges,
          in_development = EXCLUDED.in_development,
          avatar_url = COALESCE(EXCLUDED.avatar_url, bots.avatar_url),
          avatar_dark_url = COALESCE(EXCLUDED.avatar_dark_url, bots.avatar_dark_url),
          video_url = EXCLUDED.video_url,
          video_title = EXCLUDED.video_title,
          video_desc = EXCLUDED.video_desc,
          backtests = EXCLUDED.backtests
        RETURNING *;
      `, [
        id, bot.slug || id, bot.name, bot.slogan || '', bot.shortDesc || bot.short_desc || '',
        bot.fullDesc || bot.full_desc || '', bot.badge || '', bot.market || '', bot.strategy || '',
        bot.risk || '', bot.pairs || '', bot.color || '#3b82f6', bot.image_url || null,
        bot.difficulty || '', bot.difficulty_tone || '',
        JSON.stringify(bot.features || []), JSON.stringify(bot.returns || []),
        JSON.stringify(bot.how_it_works || []), JSON.stringify(bot.example_trade || []),
        JSON.stringify(bot.capabilities || []),
        JSON.stringify(bot.i18n || {}), bot.position || 0,
        bot.meta_title || bot.metaTitle || null,
        bot.meta_description || bot.metaDescription || null,
        bot.og_image || bot.ogImage || null,
        bot.suitable_for || bot.suitableFor || null,
        bot.exchanges || null,
        bot.in_development === true || bot.inDevelopment === true,
        bot.avatar_url || bot.avatarUrl || null,
        bot.avatar_dark_url || bot.avatarDarkUrl || null,
        bot.video_url || bot.videoUrl || null,
        bot.video_title || bot.videoTitle || null,
        bot.video_desc || bot.videoDesc || null,
        JSON.stringify(bot.backtests || []),
      ]);
      return res.json(q.rows[0]);
    } catch (e) {
      console.error('[Bots Upsert Error]', e.message);
      return res.status(500).json({ error: e.message });
    }
  }
  res.json({ ...bot, id });
});

// Bots: Update (PATCH by id or slug)
app.patch('/api/bots/:id', async (req, res) => {
  const { id } = req.params;
  const bot = req.body || {};
  if (pool) {
    try {
      const q = await pool.query(`
        UPDATE bots SET
          slug = COALESCE($2, slug), name = COALESCE($3, name), slogan = COALESCE($4, slogan),
          short_desc = COALESCE($5, short_desc), full_desc = COALESCE($6, full_desc),
          badge = COALESCE($7, badge), market = COALESCE($8, market), strategy = COALESCE($9, strategy),
          risk = COALESCE($10, risk), pairs = COALESCE($11, pairs), color = COALESCE($12, color),
          image_url = $13, difficulty = COALESCE($14, difficulty),
          difficulty_tone = COALESCE($15, difficulty_tone),
          features = COALESCE($16::jsonb, features), returns = COALESCE($17::jsonb, returns),
          how_it_works = COALESCE($18::jsonb, how_it_works), example_trade = COALESCE($19::jsonb, example_trade),
          i18n = COALESCE($20::jsonb, i18n), position = COALESCE($21, position),
          meta_title = COALESCE($22, meta_title),
          meta_description = COALESCE($23, meta_description),
          og_image = COALESCE($24, og_image),
          suitable_for = COALESCE($25, suitable_for),
          exchanges = COALESCE($26, exchanges),
          in_development = COALESCE($27, in_development),
          avatar_url = COALESCE($28, avatar_url),
          avatar_dark_url = COALESCE($29, avatar_dark_url),
          video_url = COALESCE($30, video_url),
          video_title = COALESCE($31, video_title),
          video_desc = COALESCE($32, video_desc),
          backtests = COALESCE($33::jsonb, backtests),
          capabilities = COALESCE($34::jsonb, capabilities)
        WHERE id = $1 OR slug = $1
        RETURNING *;
      `, [
        id, bot.slug || null, bot.name || null, bot.slogan || null,
        bot.shortDesc || bot.short_desc || null, bot.fullDesc || bot.full_desc || null,
        bot.badge || null, bot.market || null, bot.strategy || null,
        bot.risk || null, bot.pairs || null, bot.color || null,
        bot.image_url !== undefined ? bot.image_url : null,
        bot.difficulty || null, bot.difficulty_tone || null,
        bot.features ? JSON.stringify(bot.features) : null,
        bot.returns ? JSON.stringify(bot.returns) : null,
        bot.how_it_works ? JSON.stringify(bot.how_it_works) : null,
        bot.example_trade ? JSON.stringify(bot.example_trade) : null,
        bot.i18n ? JSON.stringify(bot.i18n) : null,
        bot.position !== undefined ? bot.position : null,
        bot.meta_title || bot.metaTitle || null,
        bot.meta_description || bot.metaDescription || null,
        bot.og_image || bot.ogImage || null,
        bot.suitable_for !== undefined ? (bot.suitable_for || bot.suitableFor) : null,
        bot.exchanges !== undefined ? bot.exchanges : null,
        bot.in_development !== undefined ? (bot.in_development === true || bot.inDevelopment === true) : null,
        bot.avatar_url !== undefined ? bot.avatar_url : (bot.avatarUrl !== undefined ? bot.avatarUrl : null),
        bot.avatar_dark_url !== undefined ? bot.avatar_dark_url : (bot.avatarDarkUrl !== undefined ? bot.avatarDarkUrl : null),
        bot.video_url !== undefined ? (bot.video_url || bot.videoUrl) : null,
        bot.video_title !== undefined ? (bot.video_title || bot.videoTitle) : null,
        bot.video_desc !== undefined ? (bot.video_desc || bot.videoDesc) : null,
        bot.backtests ? JSON.stringify(bot.backtests) : null,
        bot.capabilities ? JSON.stringify(bot.capabilities) : null,
      ]);

      if (q.rows.length > 0) {
        return res.json(q.rows[0]);
      }

      // If not updated (bot doesn't exist in DB yet) -> Upsert it
      const ins = await pool.query(`
        INSERT INTO bots (id, slug, name, slogan, short_desc, full_desc, badge, market, strategy, risk, pairs, color, image_url, difficulty, difficulty_tone, features, returns, how_it_works, example_trade, i18n, position, meta_title, meta_description, og_image, suitable_for, exchanges, in_development, avatar_url, avatar_dark_url, video_url, video_title, video_desc, backtests)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33)
        ON CONFLICT (id) DO UPDATE SET
          slug = EXCLUDED.slug, name = EXCLUDED.name, slogan = EXCLUDED.slogan,
          short_desc = EXCLUDED.short_desc, full_desc = EXCLUDED.full_desc,
          badge = EXCLUDED.badge, market = EXCLUDED.market, strategy = EXCLUDED.strategy,
          risk = EXCLUDED.risk, pairs = EXCLUDED.pairs, color = EXCLUDED.color,
          image_url = EXCLUDED.image_url, difficulty = EXCLUDED.difficulty,
          difficulty_tone = EXCLUDED.difficulty_tone, features = EXCLUDED.features,
          returns = EXCLUDED.returns, how_it_works = EXCLUDED.how_it_works,
          example_trade = EXCLUDED.example_trade, i18n = EXCLUDED.i18n,
          position = EXCLUDED.position,
          meta_title = EXCLUDED.meta_title,
          meta_description = EXCLUDED.meta_description,
          og_image = EXCLUDED.og_image,
          suitable_for = EXCLUDED.suitable_for,
          exchanges = EXCLUDED.exchanges,
          in_development = EXCLUDED.in_development,
          avatar_url = COALESCE(EXCLUDED.avatar_url, bots.avatar_url),
          avatar_dark_url = COALESCE(EXCLUDED.avatar_dark_url, bots.avatar_dark_url),
          video_url = EXCLUDED.video_url,
          video_title = EXCLUDED.video_title,
          video_desc = EXCLUDED.video_desc,
          backtests = EXCLUDED.backtests
        RETURNING *;
      `, [
        id, bot.slug || id, bot.name || id, bot.slogan || '',
        bot.shortDesc || bot.short_desc || '', bot.fullDesc || bot.full_desc || '',
        bot.badge || '', bot.market || '', bot.strategy || '',
        bot.risk || '', bot.pairs || '', bot.color || '#3b82f6', bot.image_url || null,
        bot.difficulty || '', bot.difficulty_tone || '',
        JSON.stringify(bot.features || []), JSON.stringify(bot.returns || []),
        JSON.stringify(bot.how_it_works || []), JSON.stringify(bot.example_trade || []),
        JSON.stringify(bot.i18n || {}), bot.position || 0,
        bot.meta_title || bot.metaTitle || null,
        bot.meta_description || bot.metaDescription || null,
        bot.og_image || bot.ogImage || null,
        bot.suitable_for || bot.suitableFor || null,
        bot.exchanges || null,
        bot.in_development === true || bot.inDevelopment === true,
        bot.avatar_url || bot.avatarUrl || null,
        bot.avatar_dark_url || bot.avatarDarkUrl || null,
        bot.video_url || bot.videoUrl || null,
        bot.video_title || bot.videoTitle || null,
        bot.video_desc || bot.videoDesc || null,
        JSON.stringify(bot.backtests || []),
      ]);
      return res.json(ins.rows[0] || {});
    } catch (e) {
      console.error('[Bots PATCH Error]', e.message);
      return res.status(500).json({ error: e.message });
    }
  }

  const idx = memoryStore.bots.findIndex(b => b.id === id || b.slug === id);
  if (idx >= 0) {
    memoryStore.bots[idx] = { ...memoryStore.bots[idx], ...bot, id };
  } else {
    memoryStore.bots.push({ ...bot, id });
  }
  res.json({ ...bot, id });
});

// Bots: Delete
app.delete('/api/bots/:id', async (req, res) => {
  const { id } = req.params;
  if (pool) {
    try {
      await pool.query('DELETE FROM bots WHERE id = $1 OR slug = $1', [id]);
      return res.json({ success: true });
    } catch (e) {
      console.error('[Bots Delete Error]', e.message);
      return res.status(500).json({ error: e.message });
    }
  }
  memoryStore.bots = memoryStore.bots.filter(b => b.id !== id && b.slug !== id);
  res.json({ success: true });
});

// Site Content: Get
app.get('/api/site-content', async (req, res) => {
  const merged = { ...DEFAULT_SITE_CONTENT, ...memoryStore.siteContent };
  if (pool) {
    try {
      const q = await pool.query('SELECT * FROM site_content');
      q.rows.forEach(r => { merged[r.key] = r.value; });
      return res.json(merged);
    } catch (e) {
      console.error('[Site Content Error]', e.message);
    }
  }
  res.json(merged);
});

// Site Content: Save
app.post('/api/site-content', async (req, res) => {
  const { key, value } = req.body || {};
  if (!key) return res.status(400).json({ error: 'Key is required' });

  if (pool) {
    try {
      await pool.query(`
        INSERT INTO site_content (key, value, updated_at)
        VALUES ($1, $2, NOW())
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW();
      `, [key, JSON.stringify(value)]);
      return res.json({ success: true, key });
    } catch (e) {
      console.error('[Site Content Save Error]', e.message);
    }
  }
  memoryStore.siteContent[key] = value;
  res.json({ success: true, key });
});

// Site Sections: Get
app.get('/api/site-sections', async (req, res) => {
  const fallbackSections = [
    { key: "hero", title: "Шапка с графиком (Hero)", enabled: true, position: 1 },
    { key: "products", title: "Наши разработки (3 бота)", enabled: true, position: 2 },
    { key: "why", title: "Для чего нужны торговые боты", enabled: true, position: 3 },
    { key: "connect", title: "Подключение и безопасность", enabled: true, position: 4 },
    { key: "advantages", title: "Преимущества использования ботов", enabled: true, position: 5 },
    { key: "benefits", title: "Почему стоит выбрать нас", enabled: true, position: 6 },
    { key: "pricing", title: "Наши цены", enabled: true, position: 7 },
    { key: "conclusion", title: "Заключение", enabled: true, position: 8 },
    { key: "questions", title: "Остались вопросы?", enabled: true, position: 9 },
    { key: "faq", title: "Частые вопросы", enabled: false, position: 10 },
    { key: "calculator", title: "Калькулятор доходности", enabled: false, position: 11 },
    { key: "lead", title: "Форма заявки", enabled: false, position: 12 },
  ];

  if (pool) {
    try {
      const q = await pool.query('SELECT * FROM site_sections ORDER BY position ASC');
      if (q.rows.length > 0) return res.json(q.rows);
    } catch (e) {
      console.error('[Site Sections Error]', e.message);
    }
  }
  res.json(memoryStore.siteSections && memoryStore.siteSections.length > 0 ? memoryStore.siteSections : fallbackSections);
});

// Site Sections: Save
app.post('/api/site-sections', async (req, res) => {
  const sections = Array.isArray(req.body) ? req.body : [req.body];
  if (pool) {
    try {
      for (const s of sections) {
        if (!s.key) continue;
        await pool.query(`
          INSERT INTO site_sections (key, title, enabled, position)
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (key) DO UPDATE SET
            title = COALESCE(EXCLUDED.title, site_sections.title),
            enabled = EXCLUDED.enabled,
            position = EXCLUDED.position;
        `, [s.key, s.title || '', s.enabled !== false, s.position || 0]);
      }
      return res.json({ success: true });
    } catch (e) {
      console.error('[Site Sections Save Error]', e.message);
    }
  }
  memoryStore.siteSections = sections;
  res.json({ success: true });
});

// Page Views: Record
app.post('/api/page-views', async (req, res) => {
  const { path: p, referrer } = req.body || {};
  const ua = req.headers['user-agent'] || '';

  if (pool) {
    try {
      await pool.query('INSERT INTO page_views (path, referrer, user_agent) VALUES ($1, $2, $3)', [p || '/', referrer || '', ua]);
      return res.json({ success: true });
    } catch (e) {
      // ignore
    }
  }
  memoryStore.pageViews.push({ path: p, referrer, user_agent: ua, created_at: new Date().toISOString() });
  res.json({ success: true });
});

// Stats: Summary (Admin Dashboard)
app.get('/api/stats', async (req, res) => {
  let leadsCount = 0;
  let newLeadsCount = 0;
  let todayLeadsCount = 0;
  let botsCount = 3;
  let viewsCount = 0;
  let viewsToday = 0;
  let views7d = 0;
  let viewsChart = [0, 0, 0, 0, 0, 0, 0];

  const dayKeys = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    dayKeys.push(d.toISOString().slice(0, 10));
  }

  if (pool) {
    try {
      const l = await pool.query('SELECT COUNT(*) FROM leads');
      leadsCount = parseInt(l.rows[0].count, 10);

      const nl = await pool.query("SELECT COUNT(*) FROM leads WHERE status = 'new'");
      newLeadsCount = parseInt(nl.rows[0].count, 10);

      const tl = await pool.query("SELECT COUNT(*) FROM leads WHERE created_at >= NOW() - INTERVAL '24 HOURS'");
      todayLeadsCount = parseInt(tl.rows[0].count, 10);

      const b = await pool.query('SELECT COUNT(*) FROM bots');
      botsCount = parseInt(b.rows[0].count, 10);

      const v = await pool.query('SELECT COUNT(*) FROM page_views');
      viewsCount = parseInt(v.rows[0].count, 10);

      const vt = await pool.query("SELECT COUNT(*) FROM page_views WHERE created_at >= CURRENT_DATE");
      viewsToday = parseInt(vt.rows[0].count, 10);

      const v7 = await pool.query("SELECT COUNT(*) FROM page_views WHERE created_at >= NOW() - INTERVAL '7 DAYS'");
      views7d = parseInt(v7.rows[0].count, 10);

      const vc = await pool.query(`
        SELECT TO_CHAR(created_at, 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
        FROM page_views
        WHERE created_at >= CURRENT_DATE - INTERVAL '6 DAYS'
        GROUP BY TO_CHAR(created_at, 'YYYY-MM-DD')
      `);
      const map = {};
      vc.rows.forEach(r => { map[r.day] = r.count; });
      viewsChart = dayKeys.map(k => map[k] || 0);
    } catch (e) {
      console.warn('[Stats Query Fallback]', e.message);
    }
  } else {
    leadsCount = memoryStore.leads.length;
    newLeadsCount = memoryStore.leads.filter(l => l.status === 'new').length;
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    todayLeadsCount = memoryStore.leads.filter(l => (l.created_at || '') >= dayAgo).length;
    botsCount = memoryStore.bots.length || 3;
    viewsCount = memoryStore.pageViews.length;
    const todayStr = new Date().toISOString().slice(0, 10);
    viewsToday = memoryStore.pageViews.filter(v => (v.created_at || '').slice(0, 10) === todayStr).length;
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    views7d = memoryStore.pageViews.filter(v => (v.created_at || '') >= weekAgo).length;
    viewsChart = dayKeys.map(k => memoryStore.pageViews.filter(v => (v.created_at || '').slice(0, 10) === k).length);
  }

  res.json({
    leads: leadsCount,
    newLeads: newLeadsCount,
    todayLeads: todayLeadsCount,
    bots: botsCount,
    views: viewsCount,
    viewsToday,
    views7d,
    viewsChart,
  });
});

// ─────────────────────────────────────────
// DYNAMIC SEO: SITEMAP.XML & ROBOTS.TXT
// ─────────────────────────────────────────
app.get('/sitemap.xml', async (req, res) => {
  try {
    let siteUrl = 'https://coinsofter.com';
    let robots = [];

    if (pool) {
      try {
        const metaQ = await pool.query("SELECT value FROM site_content WHERE key = 'meta'");
        if (metaQ.rows.length > 0 && metaQ.rows[0].value) {
          const m = metaQ.rows[0].value;
          if (m.site_url) siteUrl = String(m.site_url).trim().replace(/\/+$/, '');
        }
        const bQ = await pool.query('SELECT slug, created_at, COALESCE(updated_at, created_at) as last_mod FROM bots ORDER BY position ASC, id ASC');
        robots = bQ.rows;
      } catch (e) {
        console.error('[Sitemap Query Error]', e.message);
        try {
          const fallbackQ = await pool.query('SELECT slug, created_at FROM bots ORDER BY position ASC, id ASC');
          robots = fallbackQ.rows;
        } catch {}
      }
    } else {
      robots = memoryStore.bots || [];
    }

    if (!siteUrl || siteUrl === 'https://coinsofter.com') {
      const proto = req.headers['x-forwarded-proto'] || 'https';
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      if (host) siteUrl = `${proto}://${host}`;
    }

    const today = new Date().toISOString().slice(0, 10);
    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    xml += `  <url>\n    <loc>${siteUrl}/</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>\n`;

    for (const b of robots) {
      if (!b.slug) continue;
      const lastmod = (b.last_mod || b.created_at) ? new Date(b.last_mod || b.created_at).toISOString().slice(0, 10) : today;
      xml += `  <url>\n    <loc>${siteUrl}/bots/${encodeURIComponent(b.slug)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
    }

    xml += `</urlset>`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(xml);
  } catch (err) {
    console.error('[Sitemap Error]', err);
    return res.status(500).send('Error generating sitemap');
  }
});

app.get('/robots.txt', async (req, res) => {
  try {
    let siteUrl = 'https://coinsofter.com';
    let customRobots = null;

    if (pool) {
      try {
        const metaQ = await pool.query("SELECT value FROM site_content WHERE key = 'meta'");
        if (metaQ.rows.length > 0 && metaQ.rows[0].value) {
          const m = metaQ.rows[0].value;
          if (m.site_url) siteUrl = String(m.site_url).trim().replace(/\/+$/, '');
          if (m.robots_txt && String(m.robots_txt).trim()) customRobots = String(m.robots_txt).trim();
        }
      } catch (e) {
        console.error('[Robots Query Error]', e.message);
      }
    }

    if (!siteUrl || siteUrl === 'https://coinsofter.com') {
      const proto = req.headers['x-forwarded-proto'] || 'https';
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      if (host) siteUrl = `${proto}://${host}`;
    }

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');

    if (customRobots) {
      return res.send(customRobots);
    }

    const defaultRobots = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /admin/',
      'Disallow: /api/',
      '',
      `Sitemap: ${siteUrl}/sitemap.xml`,
    ].join('\n');

    return res.send(defaultRobots);
  } catch (err) {
    console.error('[Robots Error]', err);
    return res.status(500).send('User-agent: *\nAllow: /');
  }
});

// ─────────────────────────────────────────
// STATIC ASSETS & SPA ROUTING
// ─────────────────────────────────────────
const distDir = path.join(__dirname, 'dist');
app.use(express.static(distDir));

app.use((req, res) => {
  res.sendFile(path.join(distDir, 'index.html'));
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Server] TradingAutoPilot running on http://0.0.0.0:${PORT}`);
});
