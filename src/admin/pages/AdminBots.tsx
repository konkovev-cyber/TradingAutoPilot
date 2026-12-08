import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Link } from "react-router-dom";
import { Plus, Edit2, Trash2, Save, X, ArrowUp, ArrowDown, ImageOff, Video, TrendingUp, HelpCircle, ExternalLink, RefreshCw } from "lucide-react";
import { extractYouTubeId } from "@/components/bots/BotVideo";
import {
  getDefaultBacktests,
  generateBacktestPoints,
  getDefaultHeroSpecs,
  getDefaultTelegramDemo,
  type BotBacktestPeriod,
  type BotHeroSpecs,
  type BotTelegramDemo,
} from "@/data/bots";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Json = any;

interface Bot {
  id?: string;
  slug: string;
  name: string;
  slogan: string;
  shortDesc: string;
  fullDesc?: string;
  badge: string;
  market: string;
  strategy: string;
  risk: string;
  pairs: string;
  suitable_for?: string;
  exchanges?: string;
  color: string;
  image_url: string | null;
  avatar_url?: string | null;
  avatar_dark_url?: string | null;
  in_development?: boolean;
  difficulty?: string;
  difficulty_tone?: string;
  features?: Json;
  returns?: Json;
  how_it_works?: Json;
  example_trade?: Json;
  capabilities?: Json;
  i18n?: Json;
  position?: number;
  meta_title?: string;
  meta_description?: string;
  og_image?: string;
  video_url?: string | null;
  video_title?: string | null;
  video_desc?: string | null;
  backtests?: BotBacktestPeriod[];
}

type ReturnRow = { period: string; value: string };
type StepRow = { title: string; desc: string };

const DIFFICULTIES = [
  { label: "Для новичков", tone: "starter" },
  { label: "Для продвинутых", tone: "advanced" },
  { label: "Высокий риск / высокая награда", tone: "aggressive" },
] as const;

const initialBot: Bot = {
  slug: "", name: "", slogan: "", shortDesc: "", fullDesc: "", badge: "",
  market: "", strategy: "", risk: "", pairs: "", suitable_for: "", exchanges: "", color: "#3b82f6", image_url: null,
  avatar_url: null, avatar_dark_url: null, in_development: false,
  difficulty: "", difficulty_tone: "",
  meta_title: "", meta_description: "", og_image: "",
  video_url: "", video_title: "", video_desc: "",
  backtests: [],
};

const EN_FIELDS: { key: string; label: string; multiline?: boolean }[] = [
  { key: "name", label: "Name" },
  { key: "slogan", label: "Слоган" },
  { key: "badge", label: "Бейдж" },
  { key: "market", label: "Рынок" },
  { key: "strategy", label: "Стратегия" },
  { key: "risk", label: "Риск" },
  { key: "pairs", label: "Пары" },
  { key: "shortDesc", label: "Краткое описание", multiline: true },
  { key: "fullDesc", label: "Полное описание (алгоритм)", multiline: true },
  { key: "suitableFor", label: "Подойдёт тем, кто (EN)", multiline: true },
];

export default function AdminBots() {
  const [bots, setBots] = useState<Bot[]>([]);
  const [editing, setEditing] = useState<Bot | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<string>("main");

  const [extra, setExtra] = useState<{
    features: string[];
    returns: ReturnRow[];
    how: StepRow[];
    example: StepRow[];
    capabilities: StepRow[];
    heroSpecs: BotHeroSpecs;
    telegramDemo: BotTelegramDemo;
    en: { features: string[]; how: StepRow[]; example: StepRow[] };
  }>({
    features: [],
    returns: [],
    how: [],
    example: [],
    capabilities: [],
    heroSpecs: getDefaultHeroSpecs(""),
    telegramDemo: getDefaultTelegramDemo(""),
    en: { features: [], how: [], example: [] },
  });

  const [i18n, setI18n] = useState<Record<string, any>>({});

  const fetchBots = async () => {
    try {
      const res = await fetch("/api/bots");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setBots(data);
          setLoading(false);
          return;
        }
      }
    } catch {
      // fallback
    }

    if (supabase) {
      try {
        const { data } = await supabase.from("bots").select("*").order("position");
        setBots(data ?? []);
      } catch {
        // ignore
      }
    }
    setLoading(false);
  };

  useEffect(() => { fetchBots(); }, []);

  const openEditor = (bot: Bot) => {
    const botBacktests: BotBacktestPeriod[] =
      Array.isArray(bot.backtests) && bot.backtests.length > 0
        ? bot.backtests
        : getDefaultBacktests(bot.slug);
    setEditing({
      ...bot,
      backtests: botBacktests,
    });
    setError("");
    setActiveTab("main");
    setI18n(bot.i18n && typeof bot.i18n === "object" ? { ...bot.i18n } : {});
    const en = bot.i18n?.en ?? {};
    setExtra({
      features: Array.isArray(bot.features) ? bot.features.map(String) : [],
      returns: Array.isArray(bot.returns)
        ? bot.returns.map((r: Json) => ({ period: String(r?.period ?? ""), value: String(r?.value ?? "") }))
        : [],
      how: Array.isArray(bot.how_it_works)
        ? bot.how_it_works.map((s: Json) => ({ title: String(s?.title ?? ""), desc: String(s?.desc ?? "") }))
        : [],
      example: Array.isArray(bot.example_trade)
        ? bot.example_trade.map((s: Json) => ({ title: String(s?.title ?? ""), desc: String(s?.desc ?? "") }))
        : [],
      capabilities: Array.isArray(bot.capabilities) && bot.capabilities.length > 0
        ? bot.capabilities.map((s: Json) => ({ title: String(s?.title ?? ""), desc: String(s?.desc ?? "") }))
        : ((bot.slug === "synchrobot" || (bot as any).id === "synchrobot" || bot.slug === "synchrospot" || (bot as any).id === "synchrospot")
            ? [
                { title: "3 биржи и до 5 аккаунтов", desc: "Bybit, OKX, BingX. До 5 аккаунтов одновременно: demo и реальные" },
                { title: "Гибкий выбор монет", desc: "Списком или вручную с индивидуальной настройкой каждой пары" },
                { title: "Закрытие в 1 клик", desc: "Мгновенное закрытие позиции по любой монете одной кнопкой" },
                { title: "Статистика и журнал", desc: "Открытые позиции, история сделок, PnL и «живой» журнал работы" },
                { title: "Надёжные уведомления", desc: "Отчёты в Telegram не теряются даже при временном обрыве связи" }
              ]
            : (bot.slug === "cryptohunter-ai" || (bot as any).id === "cryptohunter-ai")
              ? [
                  { title: "Сканер 200+ монет", desc: "Круглосуточный анализ спота и фьючерсов на Bybit, OKX и BingX без задержек" },
                  { title: "AI-оценка вероятности", desc: "Каждый сигнал получает рейтинг уверенности (0–100%) по 12+ рыночным метрикам" },
                  { title: "Готовые точки входа", desc: "Зона покупки/продажи, Stop-Loss и несколько целей Take-Profit в одном сообщении" },
                  { title: "Фильтр ложных пробоев", desc: "Отсекает рыночный шум и опасные входы перед резкими движениями BTC" },
                  { title: "Графики и алерты 24/7", desc: "Мгновенная доставка сетапов в Telegram с разметкой уровней на графике" }
                ]
              : []),
      heroSpecs: { ...getDefaultHeroSpecs(bot.slug), ...(bot.i18n?.heroSpecs || {}) },
      telegramDemo: { ...getDefaultTelegramDemo(bot.slug), ...(bot.i18n?.telegramDemo || {}) },
      en: {
        features: Array.isArray(en.features) ? en.features.map(String) : [],
        how: Array.isArray(en.how_it_works ?? en.howItWorks)
          ? (en.how_it_works ?? en.howItWorks).map((s: Json) => ({ title: String(s?.title ?? ""), desc: String(s?.desc ?? "") }))
          : [],
        example: Array.isArray(en.example_trade ?? en.exampleTrade)
          ? (en.example_trade ?? en.exampleTrade).map((s: Json) => ({ title: String(s?.title ?? ""), desc: String(s?.desc ?? "") }))
          : [],
      },
    });
  };

  const uploadImage = async (file: File, field: "image_url" | "avatar_url" | "avatar_dark_url" = "image_url") => {
    setUploading(true);
    try {
      if (supabase) {
        const path = Date.now() + "-" + file.name.replace(/\s+/g, "_");
        const { data, error: uploadError } = await supabase.storage.from("bot-images").upload(path, file);
        if (!uploadError && data) {
          const pub = supabase.storage.from("bot-images").getPublicUrl(data.path);
          if (editing) setEditing({ ...editing, [field]: pub.data.publicUrl });
        } else {
          // Fallback to base64 if storage bucket has issue
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === "string" && editing) {
              setEditing({ ...editing, [field]: reader.result });
            }
          };
          reader.readAsDataURL(file);
        }
      } else {
        // Fallback to base64 when Supabase not configured
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string" && editing) {
            setEditing({ ...editing, [field]: reader.result });
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      setError("Не удалось загрузить картинку");
    }
    setUploading(false);
  };

  const createNewBot = () => {
    const defaultBacktests = getDefaultBacktests("");
    setEditing({ ...initialBot, backtests: defaultBacktests });
    setActiveTab("main");
    setError("");
    setI18n({});
    setExtra({
      features: [],
      returns: [],
      how: [],
      example: [],
      capabilities: [],
      heroSpecs: getDefaultHeroSpecs(""),
      telegramDemo: getDefaultTelegramDemo(""),
      en: { features: [], how: [], example: [] },
    });
  };

  const buildI18n = (enBase: Record<string, any>): Json => {
    const en: Record<string, any> = {};
    EN_FIELDS.forEach(({ key }) => {
      const v = enBase[key];
      if (typeof v === "string" && v.trim() !== "") en[key] = v;
    });
    if (extra.en.features.filter((f) => f.trim() !== "").length > 0) en.features = extra.en.features.filter((f) => f.trim() !== "");
    if (extra.en.how.filter((s) => s.title.trim() !== "" || s.desc.trim() !== "").length > 0) en.howItWorks = extra.en.how.filter((s) => s.title.trim() !== "" || s.desc.trim() !== "");
    if (extra.en.example.filter((s) => s.title.trim() !== "" || s.desc.trim() !== "").length > 0) en.exampleTrade = extra.en.example.filter((s) => s.title.trim() !== "" || s.desc.trim() !== "");
    return {
      ...(Object.keys(en).length > 0 ? { en } : {}),
      heroSpecs: extra.heroSpecs,
      telegramDemo: extra.telegramDemo,
    };
  };

  const saveBot = async (bot: Bot) => {
    if (!bot.name.trim() || !bot.slug.trim()) {
      setError("Заполните Name и Slug — без них робот не сохранится");
      return;
    }
    setSaving(true);
    setError("");

    const targetId = bot.id || bot.slug;
    const isEditingExisting = Boolean(bot.id);

    // If creating new bot, check for duplicate slug
    if (!isEditingExisting && bots.some((b) => b.slug.toLowerCase() === bot.slug.toLowerCase())) {
      setError(`Робот с таким Slug "${bot.slug}" уже существует. Выберите другой уникальный Slug.`);
      setSaving(false);
      return;
    }

    const sanitizedBacktests = (bot.backtests || []).map((b) => {
      const roiNum = parseFloat(String(b.roi || "0").replace(/[^0-9.-]/g, "")) || 0;
      const days = b.period === "1M" ? 30 : b.period === "3M" ? 90 : b.period === "6M" ? 180 : b.period === "1Y" ? 365 : 720;
      return {
        ...b,
        roiValue: roiNum,
        points: b.points && b.points.length > 0 ? b.points : generateBacktestPoints(days, roiNum),
      };
    });

    const payload: Bot = {
      ...bot,
      backtests: sanitizedBacktests,
      video_desc: bot.video_desc?.trim() ? bot.video_desc : "",
      features: extra.features.filter((f) => f.trim() !== ""),
      returns: extra.returns.filter((r) => r.period.trim() !== "" || r.value.trim() !== ""),
      how_it_works: extra.how.filter((s) => s.title.trim() !== "" || s.desc.trim() !== ""),
      example_trade: extra.example.filter((s) => s.title.trim() !== "" || s.desc.trim() !== ""),
      capabilities: extra.capabilities.filter((s) => s.title.trim() !== "" || s.desc.trim() !== ""),
      i18n: buildI18n(i18n),
      suitable_for: bot.suitable_for?.trim() ? bot.suitable_for : "",
      exchanges: bot.exchanges?.trim() ? bot.exchanges : "",
    };

    try {
      if (isEditingExisting) {
        const patchRes = await fetch(`/api/bots/${encodeURIComponent(targetId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!patchRes.ok) {
          const errData = await patchRes.json().catch(() => ({}));
          throw new Error(errData.error || `Ошибка сохранения (${patchRes.status})`);
        }
      } else {
        const nextPos = bots.length > 0 ? Math.max(...bots.map((b) => b.position ?? 0)) + 1 : 1;
        const res = await fetch("/api/bots", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, position: nextPos }),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `Ошибка создания (${res.status})`);
        }
      }

      setEditing(null);
      await fetchBots();
    } catch (err: any) {
      console.error("Save bot error:", err);
      setError(err?.message || "Ошибка сохранения. Проверьте данные и уникальность Slug");
    }
    setSaving(false);
  };

  const deleteBot = async (idOrSlug: string) => {
    if (!confirm("Удалить этого робота?")) return;
    try {
      const res = await fetch(`/api/bots/${encodeURIComponent(idOrSlug)}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Не удалось удалить робота");
        return;
      }
      setBots(bots.filter((b) => b.id !== idOrSlug && b.slug !== idOrSlug));
      if (editing && (editing.id === idOrSlug || editing.slug === idOrSlug)) {
        setEditing(null);
      }
    } catch (e) {
      console.error("Delete bot error", e);
    }
  };

  // Смена позиции: меняем местами с соседним роботом и сохраняем оба
  const moveBot = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= bots.length) return;
    const a = bots[index];
    const b = bots[target];
    const posA = a.position ?? index + 1;
    const posB = b.position ?? target + 1;

    // Оптимистичное обновление UI
    const reordered = [...bots];
    reordered[index] = { ...b, position: posA };
    reordered[target] = { ...a, position: posB };
    setBots(reordered);

    try {
      const idA = a.id || a.slug;
      const idB = b.id || b.slug;
      await fetch(`/api/bots/${encodeURIComponent(idA)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ position: posB }),
      });
      await fetch(`/api/bots/${encodeURIComponent(idB)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ position: posA }),
      });

      if (supabase && a.id && b.id) {
        await supabase.from("bots").update({ position: posB }).eq("id", a.id);
        await supabase.from("bots").update({ position: posA }).eq("id", b.id);
      }
      await fetchBots();
    } catch (e) {
      console.error("Move bot error", e);
      await fetchBots();
    }
  };

  if (loading) return <div className="text-white">Загрузка...</div>;

  const inputCls = "bg-gray-800 border border-gray-700 text-white px-4 py-2 rounded-lg";

  const BOT_TABS = [
    { id: "main", label: "Основное" },
    { id: "video", label: "Видео (YouTube)" },
    { id: "backtests", label: "Бэктесты и графики" },
    { id: "desc", label: "Описание" },
    { id: "features", label: "Что умеет (пункты)" },
    { id: "capabilities", label: "Что умеет (карточки)" },
    { id: "telegram", label: "Telegram-демо и Hero" },
    { id: "how", label: "Что делает (шаги)" },
    { id: "example", label: "Пример сделки" },
    { id: "returns", label: "Доходность" },
    { id: "seo", label: "SEO" },
    { id: "en", label: "EN версия" },
  ];

  const stepsEditor = (
    label: string,
    rows: StepRow[],
    onChange: (rows: StepRow[]) => void,
    addLabel: string
  ) => (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
      <div className="space-y-2">
        {rows.map((s, i) => (
          <div key={i} className="flex gap-2 items-start">
            <div className="flex-1 space-y-1">
              <input
                value={s.title}
                placeholder="Заголовок шага"
                onChange={(e) => onChange(rows.map((v, j) => (j === i ? { ...v, title: e.target.value } : v)))}
                className="w-full bg-gray-800 border border-gray-700 text-white px-3 py-1.5 rounded-lg text-sm"
              />
              <input
                value={s.desc}
                placeholder="Описание шага"
                onChange={(e) => onChange(rows.map((v, j) => (j === i ? { ...v, desc: e.target.value } : v)))}
                className="w-full bg-gray-800 border border-gray-700 text-white px-3 py-1.5 rounded-lg text-sm"
              />
            </div>
            <button onClick={() => onChange(rows.filter((_, j) => j !== i))}
              className="p-2 text-red-400 hover:text-red-300" aria-label="Удалить">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      <button onClick={() => onChange([...rows, { title: "", desc: "" }])}
        className="mt-2 flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300">
        <Plus size={14} /> {addLabel}
      </button>
    </div>
  );

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Роботы</h1>
          <p className="text-gray-400 text-sm mt-1">
            Порядок роботов на сайте задаётся стрелками. Картинка, доходность и шаги показываются в карточках и на детальной странице.
          </p>
        </div>
        <button onClick={createNewBot}
          className="flex items-center gap-2 px-4 py-2 bg-brand-blue hover:bg-blue-600 text-white rounded-lg transition-colors shrink-0">
          <Plus size={18} /> Добавить робота
        </button>
      </div>

      {editing && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">{editing.id ? "Редактирование робота" : "Новый робот"}</h2>
            <button onClick={() => setEditing(null)}><X size={20} className="text-gray-400" /></button>
          </div>

          {/* Таб-навигация */}
          <div className="flex flex-wrap gap-1 border-b border-gray-700 pb-2">
            {BOT_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-t-lg text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white"
                    : "bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ТАБ: Основное */}
          {activeTab === "main" && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <input placeholder="Name — название, например CryptoSuperStock" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className={inputCls} />
                <input placeholder="Slug — адрес страницы, например megagrid-ai" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value.replace(/[^a-zA-Z0-9-]/g, "") })} className={inputCls} />
                <input placeholder="Бейдж — плашка, например ХИТ продаж" value={editing.badge} onChange={(e) => setEditing({ ...editing, badge: e.target.value })} className={inputCls} />
                <input placeholder="Рынок, например Крипта" value={editing.market} onChange={(e) => setEditing({ ...editing, market: e.target.value })} className={inputCls} />
                <input placeholder="Стратегия, например Послотная сетка с ИИ" value={editing.strategy} onChange={(e) => setEditing({ ...editing, strategy: e.target.value })} className={inputCls} />
                <input placeholder="Пары, например BTC/USDT, ETH/USDT" value={editing.pairs} onChange={(e) => setEditing({ ...editing, pairs: e.target.value })} className={inputCls} />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Уровень сложности (бейдж на карточке)</label>
                  <select
                    value={editing.difficulty ?? ""}
                    onChange={(e) => {
                      const d = DIFFICULTIES.find((x) => x.label === e.target.value);
                      setEditing({ ...editing, difficulty: e.target.value, difficulty_tone: d?.tone ?? "" });
                    }}
                    className={`${inputCls} w-full appearance-none cursor-pointer`}
                    aria-label="Уровень сложности"
                  >
                    <option value="">Не указан</option>
                    {DIFFICULTIES.map((d) => (
                      <option key={d.tone} value={d.label}>{d.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Цвет робота (точки, иконки, чипы)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(editing.color) ? editing.color : "#3b82f6"}
                      onChange={(e) => setEditing({ ...editing, color: e.target.value })}
                      className="h-10 w-14 rounded-lg border border-gray-700 bg-gray-800 cursor-pointer"
                      aria-label="Цвет робота"
                    />
                    <input
                      value={editing.color}
                      onChange={(e) => setEditing({ ...editing, color: e.target.value })}
                      placeholder="#3b82f6"
                      className={inputCls + " flex-1"}
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Картинка робота (JPEG/PNG, кнопка сама зальёт в Storage)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadImage(f, "image_url");
                    }}
                    className="block w-full text-sm text-gray-400 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-gray-700 file:text-white file:cursor-pointer"
                  />
                  {uploading && <span className="text-xs text-gray-400">Загрузка...</span>}
                </div>
                <div className="flex items-center gap-3">
                  {editing.image_url ? (
                    <img src={editing.image_url} alt={editing.name} className="h-20 w-auto rounded-lg border border-gray-700" />
                  ) : (
                    <div className="h-20 w-32 rounded-lg border border-dashed border-gray-700 flex items-center justify-center text-gray-600">
                      <ImageOff size={20} />
                    </div>
                  )}
                  {editing.image_url && (
                    <button onClick={() => setEditing({ ...editing, image_url: null })}
                      className="text-xs text-red-400 hover:text-red-300">Убрать картинку</button>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Аватар для карточек (квадратный, светлая тема)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadImage(f, "avatar_url");
                    }}
                    className="block w-full text-sm text-gray-400 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-gray-700 file:text-white file:cursor-pointer"
                  />
                </div>
                <div className="flex items-center gap-3">
                  {editing.avatar_url ? (
                    <img src={editing.avatar_url} alt={editing.name} className="h-16 w-16 rounded-xl object-cover border border-gray-700" />
                  ) : (
                    <div className="h-16 w-16 rounded-xl border border-dashed border-gray-700 flex items-center justify-center text-gray-600">
                      <ImageOff size={18} />
                    </div>
                  )}
                  {editing.avatar_url && (
                    <button onClick={() => setEditing({ ...editing, avatar_url: null })}
                      className="text-xs text-red-400 hover:text-red-300">Убрать</button>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Аватар для тёмной темы (необязательно)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadImage(f, "avatar_dark_url");
                    }}
                    className="block w-full text-sm text-gray-400 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-gray-700 file:text-white file:cursor-pointer"
                  />
                </div>
                <div className="flex items-center gap-3">
                  {editing.avatar_dark_url ? (
                    <img src={editing.avatar_dark_url} alt={editing.name} className="h-16 w-16 rounded-xl object-cover border border-gray-700" />
                  ) : (
                    <div className="h-16 w-16 rounded-xl border border-dashed border-gray-700 flex items-center justify-center text-gray-600">
                      <ImageOff size={18} />
                    </div>
                  )}
                  {editing.avatar_dark_url && (
                    <button onClick={() => setEditing({ ...editing, avatar_dark_url: null })}
                      className="text-xs text-red-400 hover:text-red-300">Убрать</button>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none w-fit">
                <input
                  type="checkbox"
                  checked={editing.in_development === true}
                  onChange={(e) => setEditing({ ...editing, in_development: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-600 bg-gray-800 accent-amber-500 cursor-pointer"
                />
                <span className="text-sm text-gray-300">
                  В разработке <span className="text-gray-500">— показать янтарный бейдж «В разработке» на карточках и детальной странице</span>
                </span>
              </label>
            </div>
          )}

          {/* ТАБ: Видео */}
          {activeTab === "video" && (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Ссылка на видео YouTube
                </label>
                <div className="flex gap-2">
                  <input
                    placeholder="https://www.youtube.com/watch?v=VHHfbmwJaIg или https://youtu.be/..."
                    value={editing.video_url || ""}
                    onChange={(e) => setEditing({ ...editing, video_url: e.target.value })}
                    className={`${inputCls} flex-1`}
                  />
                  {editing.video_url && (
                    <a
                      href={editing.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0"
                    >
                      <ExternalLink size={14} /> Открыть
                    </a>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Поддерживаются обычные ссылки на YouTube (watch?v=...), короткие ссылки youtu.be/... и ссылки со встраиванием.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Заголовок видеообзора
                </label>
                <input
                  placeholder="SynchroTrade Bot — обзор стратегии Long & Short и торговля на реальном рынке"
                  value={editing.video_title || ""}
                  onChange={(e) => setEditing({ ...editing, video_title: e.target.value })}
                  className={`${inputCls} w-full`}
                />
                <p className="text-xs text-gray-400 mt-1">
                  Заголовок ролика над плеером на детальной странице бота.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Описание видео (индивидуальное для этого бота)
                </label>
                <textarea
                  rows={3}
                  placeholder="Посмотрите подробный видеоразбор алгоритма: логика входов в сделки, сканирование объёмов, автоматический контроль рисков и настройка на бирже."
                  value={editing.video_desc || ""}
                  onChange={(e) => setEditing({ ...editing, video_desc: e.target.value })}
                  className={`${inputCls} w-full text-sm leading-relaxed`}
                />
                <p className="text-xs text-gray-400 mt-1">
                  Если оставить пустым, будет использоваться общее описание из настроек сайта («О роботах» ➔ «botDetail»).
                </p>
              </div>

              {/* Инструкция по разрешению встраивания на YouTube */}
              <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-xs text-blue-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-blue-300 text-sm">
                  <HelpCircle size={16} />
                  Что делать, если в плеере пишет «Владелец запретил просмотр на других сайтах»?
                </div>
                <p className="leading-relaxed">
                  Это стандартная защита YouTube, когда у автора в настройках выключено внешнее встраивание. Чтобы видео воспроизводилось прямо внутри сайта:
                </p>
                <ol className="list-decimal list-inside space-y-1 pl-1 text-blue-100">
                  <li>Откройте видео в <strong>YouTube Studio</strong> (Творческая студия YouTube).</li>
                  <li>Перейдите во вкладку <strong>«Сведения»</strong> (Details) и нажмите <strong>«Развернуть»</strong> (Show more).</li>
                  <li>В блоке <strong>«Лицензия и распространение»</strong> включите галочку <strong>«Разрешить встраивание видео»</strong> (Allow embedding) и сохраните.</li>
                </ol>
                <p className="text-blue-300 font-medium pt-1">
                  💡 На самом сайте для посетителей также выведена кнопка «Смотреть на YouTube» и режим обложки, поэтому ролик всегда доступен в один клик.
                </p>
              </div>

              {editing.video_url && extractYouTubeId(editing.video_url) ? (
                <div className="mt-4 rounded-xl border border-gray-800 bg-gray-950/70 p-4">
                  <div className="text-xs font-semibold text-gray-400 mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Video size={14} className="text-red-500" />
                      Предпросмотр плеера:
                    </span>
                    <a
                      href={`https://www.youtube.com/watch?v=${extractYouTubeId(editing.video_url)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-red-400 hover:underline flex items-center gap-1 text-[11px]"
                    >
                      Проверить на YouTube <ExternalLink size={12} />
                    </a>
                  </div>
                  <div className="aspect-video w-full max-w-xl overflow-hidden rounded-xl border border-gray-800 bg-black shadow-lg">
                    <iframe
                      src={`https://www.youtube.com/embed/${extractYouTubeId(editing.video_url)}?rel=0`}
                      title="Предпросмотр видео"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                  </div>
                </div>
              ) : editing.video_url ? (
                <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                  Не удалось распознать ID видео. Убедитесь, что ссылка ведёт на ролик YouTube (например: https://www.youtube.com/watch?v=VHHfbmwJaIg).
                </div>
              ) : null}
            </div>
          )}

          {/* ТАБ: Бэктесты и графики */}
          {activeTab === "backtests" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-gray-800 bg-gray-950/60">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <TrendingUp size={16} className="text-emerald-400" />
                    Настройка бэктестов для интерактивного графика и калькулятора
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 max-w-2xl leading-relaxed">
                    Здесь вы можете задать параметры доходности для каждого из 5 периодов (1M, 3M, 6M, 1Y, ALL).
                    График эквити и расчет прибыли на странице бота будут динамически пересчитываться под указанный ROI.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const fresh = getDefaultBacktests(editing.slug);
                    setEditing({ ...editing, backtests: fresh });
                  }}
                  className="px-3 py-2 bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-600/30 rounded-lg text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <RefreshCw size={13} /> Заполнить по умолчанию
                </button>
              </div>

              {/* 5 Period Cards */}
              <div className="space-y-4">
                {(editing.backtests && editing.backtests.length > 0
                  ? editing.backtests
                  : getDefaultBacktests(editing.slug)
                ).map((periodItem, pIdx) => {
                  const updatePeriodField = (field: keyof BotBacktestPeriod, val: any) => {
                    const currentList = editing.backtests && editing.backtests.length > 0
                      ? [...editing.backtests]
                      : getDefaultBacktests(editing.slug);
                    currentList[pIdx] = { ...currentList[pIdx], [field]: val };
                    setEditing({ ...editing, backtests: currentList });
                  };

                  return (
                    <div
                      key={periodItem.period}
                      className="rounded-xl border border-gray-800 bg-gray-900/90 p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-1 rounded-md bg-blue-600/20 border border-blue-500/30 text-blue-400 font-mono font-bold text-xs">
                            {periodItem.period}
                          </span>
                          <input
                            value={periodItem.label}
                            onChange={(e) => updatePeriodField("label", e.target.value)}
                            placeholder="Название (например: 1 месяц)"
                            className="bg-transparent font-bold text-white text-sm border-b border-gray-700 focus:border-blue-500 focus:outline-none px-1"
                          />
                        </div>
                        <span className="text-xs text-gray-500">
                          Таймфрейм {periodItem.period}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        {/* ROI */}
                        <div>
                          <label className="block text-[11px] font-medium text-emerald-400 mb-1">
                            Доходность (ROI)
                          </label>
                          <input
                            value={periodItem.roi}
                            onChange={(e) => updatePeriodField("roi", e.target.value)}
                            placeholder="+18.4%"
                            className={`${inputCls} w-full text-xs font-semibold`}
                          />
                          <span className="text-[10px] text-gray-500 mt-0.5 block">
                            Например: +18.4%
                          </span>
                        </div>

                        {/* Win Rate */}
                        <div>
                          <label className="block text-[11px] font-medium text-cyan-400 mb-1">
                            Win Rate
                          </label>
                          <input
                            value={periodItem.winRate}
                            onChange={(e) => updatePeriodField("winRate", e.target.value)}
                            placeholder="74.8%"
                            className={`${inputCls} w-full text-xs`}
                          />
                          <span className="text-[10px] text-gray-500 mt-0.5 block">
                            % прибыльных сделок
                          </span>
                        </div>

                        {/* Max Drawdown */}
                        <div>
                          <label className="block text-[11px] font-medium text-indigo-400 mb-1">
                            Макс. просадка
                          </label>
                          <input
                            value={periodItem.maxDrawdown}
                            onChange={(e) => updatePeriodField("maxDrawdown", e.target.value)}
                            placeholder="-3.8%"
                            className={`${inputCls} w-full text-xs`}
                          />
                          <span className="text-[10px] text-gray-500 mt-0.5 block">
                            Макс. падение баланса
                          </span>
                        </div>

                        {/* Profit Factor */}
                        <div>
                          <label className="block text-[11px] font-medium text-violet-400 mb-1">
                            Профит-фактор
                          </label>
                          <input
                            value={periodItem.profitFactor}
                            onChange={(e) => updatePeriodField("profitFactor", e.target.value)}
                            placeholder="2.35"
                            className={`${inputCls} w-full text-xs`}
                          />
                          <span className="text-[10px] text-gray-500 mt-0.5 block">
                            Профит / убыток
                          </span>
                        </div>

                        {/* Trades Count */}
                        <div>
                          <label className="block text-[11px] font-medium text-amber-400 mb-1">
                            Всего сделок
                          </label>
                          <input
                            type="number"
                            value={periodItem.tradesCount ?? ""}
                            onChange={(e) => updatePeriodField("tradesCount", Number(e.target.value) || 0)}
                            placeholder="52"
                            className={`${inputCls} w-full text-xs`}
                          />
                          <span className="text-[10px] text-gray-500 mt-0.5 block">
                            Число сделок за период
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <div>
                        <label className="block text-[11px] font-medium text-gray-400 mb-1">
                          Пояснение / комментарий к периоду
                        </label>
                        <input
                          value={periodItem.description || ""}
                          onChange={(e) => updatePeriodField("description", e.target.value)}
                          placeholder="Умеренная активность рынка, бот успешно отрабатывал локальные уровни волатильности"
                          className={`${inputCls} w-full text-xs`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ТАБ: Описание */}
          {activeTab === "desc" && (
            <div className="space-y-4">
              <input placeholder="Слоган — короткая фраза под названием" value={editing.slogan} onChange={(e) => setEditing({ ...editing, slogan: e.target.value })} className={`${inputCls} w-full`} />
              <textarea placeholder="Краткое описание — 1-2 предложения" value={editing.shortDesc} onChange={(e) => setEditing({ ...editing, shortDesc: e.target.value })} className={`${inputCls} w-full`} rows={3} />
              <textarea placeholder="Полное описание — подробное объяснение алгоритма" value={editing.fullDesc ?? ""} onChange={(e) => setEditing({ ...editing, fullDesc: e.target.value })} className={`${inputCls} w-full`} rows={5} />
              <input placeholder="Риск — описание уровня риска" value={editing.risk} onChange={(e) => setEditing({ ...editing, risk: e.target.value })} className={`${inputCls} w-full`} />
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Подойдёт тем, кто (карточка на главной)</label>
                <input
                  value={editing.suitable_for ?? ""}
                  onChange={(e) => setEditing({ ...editing, suitable_for: e.target.value })}
                  placeholder="хочет автоматизировать поиск торговых возможностей и анализировать большое количество рынков"
                  className={`${inputCls} w-full`}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Доступные биржи (через запятую, карточка на главной)</label>
                <input
                  value={editing.exchanges ?? ""}
                  onChange={(e) => setEditing({ ...editing, exchanges: e.target.value })}
                  placeholder="BYBIT, BINGX, OKX"
                  className={`${inputCls} w-full`}
                />
              </div>
            </div>
          )}

          {/* ТАБ: Особенности */}
          {activeTab === "features" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Преимущества</label>
                <div className="space-y-2">
                  {extra.features.map((f, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input
                        value={f}
                        onChange={(e) => setExtra({ ...extra, features: extra.features.map((v, j) => (j === i ? e.target.value : v)) })}
                        className="flex-1 bg-gray-800 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                      />
                      <button onClick={() => setExtra({ ...extra, features: extra.features.filter((_, j) => j !== i) })}
                        className="p-2 text-red-400 hover:text-red-300" aria-label="Удалить">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button onClick={() => setExtra({ ...extra, features: [...extra.features, ""] })}
                  className="mt-2 flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300">
                  <Plus size={14} /> Добавить
                </button>
              </div>
            </div>
          )}

          {/* ТАБ: Доходность */}
          {activeTab === "returns" && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Доходность</label>
                <div className="space-y-2">
                  {extra.returns.map((r, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input
                        value={r.period}
                        placeholder="30 дней"
                        onChange={(e) => setExtra({ ...extra, returns: extra.returns.map((v, j) => (j === i ? { ...v, period: e.target.value } : v)) })}
                        className="w-24 bg-gray-800 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                      />
                      <input
                        value={r.value}
                        placeholder="+6.8%"
                        onChange={(e) => setExtra({ ...extra, returns: extra.returns.map((v, j) => (j === i ? { ...v, value: e.target.value } : v)) })}
                        className="flex-1 bg-gray-800 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                      />
                      <button onClick={() => setExtra({ ...extra, returns: extra.returns.filter((_, j) => j !== i) })}
                        className="p-2 text-red-400 hover:text-red-300" aria-label="Удалить">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button onClick={() => setExtra({ ...extra, returns: [...extra.returns, { period: "", value: "" }] })}
                  className="mt-2 flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300">
                  <Plus size={14} /> Добавить
                </button>
              </div>
            </div>
          )}

          {/* ТАБ: Как работает */}
          {activeTab === "how" && (
            <div className="space-y-4">
              {stepsEditor("Что делает бот (шаги на сайте)", extra.how, (rows) => setExtra({ ...extra, how: rows }), "Добавить шаг")}
            </div>
          )}

          {/* ТАБ: Что умеет бот (карточки) */}
          {activeTab === "capabilities" && (
            <div className="space-y-4">
              {stepsEditor("Карточки «Что умеет бот» (до 5 шт.)", extra.capabilities, (rows) => setExtra({ ...extra, capabilities: rows }), "Добавить карточку")}
            </div>
          )}

          {/* ТАБ: Telegram-демо и параметры Hero */}
          {activeTab === "telegram" && (
            <div className="space-y-6">
              {/* Hero Specs */}
              <div className="rounded-xl border border-gray-800 bg-gray-900/60 p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-white">Параметры в шапке страницы (Hero)</h4>
                  <button
                    type="button"
                    onClick={() => setExtra({ ...extra, heroSpecs: getDefaultHeroSpecs(editing.slug) })}
                    className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300"
                  >
                    <RefreshCw size={12} /> Сбросить по умолчанию
                  </button>
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Подзаголовок под названием</label>
                    <input
                      value={extra.heroSpecs.subtitle ?? ""}
                      onChange={(e) => setExtra({ ...extra, heroSpecs: { ...extra.heroSpecs, subtitle: e.target.value } })}
                      className={inputCls + " w-full text-sm"}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Бейдж рынка (вверху)</label>
                    <input
                      value={extra.heroSpecs.marketBadge ?? ""}
                      onChange={(e) => setExtra({ ...extra, heroSpecs: { ...extra.heroSpecs, marketBadge: e.target.value } })}
                      className={inputCls + " w-full text-sm"}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Направление (плашка 1)</label>
                    <input
                      value={extra.heroSpecs.direction ?? ""}
                      onChange={(e) => setExtra({ ...extra, heroSpecs: { ...extra.heroSpecs, direction: e.target.value } })}
                      className={inputCls + " w-full text-sm"}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Анализ (плашка 2)</label>
                    <input
                      value={extra.heroSpecs.analysis ?? ""}
                      onChange={(e) => setExtra({ ...extra, heroSpecs: { ...extra.heroSpecs, analysis: e.target.value } })}
                      className={inputCls + " w-full text-sm"}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Риск-контроль (плашка 3)</label>
                    <input
                      value={extra.heroSpecs.riskControl ?? ""}
                      onChange={(e) => setExtra({ ...extra, heroSpecs: { ...extra.heroSpecs, riskControl: e.target.value } })}
                      className={inputCls + " w-full text-sm"}
                    />
                  </div>
                </div>
              </div>

              {/* Telegram Demo Simulator */}
              <div className="rounded-xl border border-gray-800 bg-gray-900/60 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={extra.telegramDemo.enabled}
                      onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, enabled: e.target.checked } })}
                      className="h-4 w-4 rounded border-gray-600 bg-gray-800 accent-sky-500 cursor-pointer"
                    />
                    <span className="text-sm font-bold text-white">Показывать интерактивное Telegram-демо на странице бота</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setExtra({ ...extra, telegramDemo: getDefaultTelegramDemo(editing.slug) })}
                    className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300"
                  >
                    <RefreshCw size={12} /> Сбросить демо по умолчанию
                  </button>
                </div>

                {extra.telegramDemo.enabled && (
                  <div className="space-y-5 pt-2 border-t border-gray-800">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">Статус в шапке Telegram</label>
                      <input
                        value={extra.telegramDemo.subtitle ?? ""}
                        onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, subtitle: e.target.value } })}
                        className={inputCls + " w-full text-sm"}
                      />
                    </div>

                    {/* Signal Card */}
                    <div className="rounded-lg border border-gray-800 bg-gray-950/60 p-3.5 space-y-3">
                      <div className="text-xs font-bold text-sky-400 uppercase tracking-wider">Сообщение 1: Сигнал на вход</div>
                      <div className="grid md:grid-cols-3 gap-2.5">
                        <input
                          placeholder="Заголовок (напр. СИГНАЛ · SPOT)"
                          value={extra.telegramDemo.signalBadge ?? ""}
                          onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, signalBadge: e.target.value } })}
                          className={inputCls + " text-sm"}
                        />
                        <input
                          placeholder="Время (напр. 14:22)"
                          value={extra.telegramDemo.signalTime ?? ""}
                          onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, signalTime: e.target.value } })}
                          className={inputCls + " text-sm"}
                        />
                        <input
                          placeholder="Пара (напр. SOL / USDT · Bybit Spot)"
                          value={extra.telegramDemo.signalPair ?? ""}
                          onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, signalPair: e.target.value } })}
                          className={inputCls + " text-sm"}
                        />
                      </div>
                      <div className="grid md:grid-cols-2 gap-2.5">
                        {(extra.telegramDemo.signalMetrics || []).map((m, idx) => (
                          <div key={idx} className="flex gap-2">
                            <input
                              placeholder="Метка"
                              value={m.label}
                              onChange={(e) => {
                                const next = [...(extra.telegramDemo.signalMetrics || [])];
                                next[idx] = { ...next[idx], label: e.target.value };
                                setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, signalMetrics: next } });
                              }}
                              className={inputCls + " w-1/3 text-xs"}
                            />
                            <input
                              placeholder="Значение"
                              value={m.value}
                              onChange={(e) => {
                                const next = [...(extra.telegramDemo.signalMetrics || [])];
                                next[idx] = { ...next[idx], value: e.target.value };
                                setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, signalMetrics: next } });
                              }}
                              className={inputCls + " flex-1 text-xs"}
                            />
                          </div>
                        ))}
                      </div>
                      <input
                        placeholder="Подпись снизу сообщения"
                        value={extra.telegramDemo.signalFooter ?? ""}
                        onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, signalFooter: e.target.value } })}
                        className={inputCls + " w-full text-xs"}
                      />
                    </div>

                    {/* TP Card */}
                    <div className="rounded-lg border border-gray-800 bg-gray-950/60 p-3.5 space-y-3">
                      <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Сообщение 2: Закрытие по тейк-профиту</div>
                      <div className="grid md:grid-cols-2 gap-2.5">
                        <input
                          placeholder="Заголовок (напр. 🎯 ТЕЙК-ПРОФИТ ЗАКРЫТ)"
                          value={extra.telegramDemo.tpBadge ?? ""}
                          onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, tpBadge: e.target.value } })}
                          className={inputCls + " text-sm"}
                        />
                        <input
                          placeholder="Время (напр. 15:36)"
                          value={extra.telegramDemo.tpTime ?? ""}
                          onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, tpTime: e.target.value } })}
                          className={inputCls + " text-sm"}
                        />
                        <input
                          placeholder="Пара (напр. SOL / USDT)"
                          value={extra.telegramDemo.tpPair ?? ""}
                          onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, tpPair: e.target.value } })}
                          className={inputCls + " text-sm"}
                        />
                        <input
                          placeholder="Прибыль (напр. +1.85 USDT (+3.70%))"
                          value={extra.telegramDemo.tpProfit ?? ""}
                          onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, tpProfit: e.target.value } })}
                          className={inputCls + " text-sm"}
                        />
                      </div>
                      <input
                        placeholder="Описание закрытия"
                        value={extra.telegramDemo.tpDesc ?? ""}
                        onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, tpDesc: e.target.value } })}
                        className={inputCls + " w-full text-xs"}
                      />
                      <input
                        placeholder="Подпись снизу"
                        value={extra.telegramDemo.tpFooter ?? ""}
                        onChange={(e) => setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, tpFooter: e.target.value } })}
                        className={inputCls + " w-full text-xs"}
                      />
                    </div>

                    {/* Interactive Buttons */}
                    <div className="rounded-lg border border-gray-800 bg-gray-950/60 p-3.5 space-y-3">
                      <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">Интерактивные кнопки меню (3 шт.)</div>
                      {(extra.telegramDemo.buttons || []).map((btn, idx) => (
                        <div key={idx} className="space-y-2 border-b border-gray-800/80 pb-3 last:border-b-0 last:pb-0">
                          <input
                            placeholder={`Текст кнопки ${idx + 1}`}
                            value={btn.label}
                            onChange={(e) => {
                              const next = [...(extra.telegramDemo.buttons || [])];
                              next[idx] = { ...next[idx], label: e.target.value };
                              setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, buttons: next } });
                            }}
                            className={inputCls + " w-full text-sm font-medium"}
                          />
                          <textarea
                            rows={2}
                            placeholder={`Ответ бота при нажатии кнопки ${idx + 1}`}
                            value={btn.reply}
                            onChange={(e) => {
                              const next = [...(extra.telegramDemo.buttons || [])];
                              next[idx] = { ...next[idx], reply: e.target.value };
                              setExtra({ ...extra, telegramDemo: { ...extra.telegramDemo, buttons: next } });
                            }}
                            className={inputCls + " w-full text-xs font-mono"}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ТАБ: Пример сделки */}
          {activeTab === "example" && (
            <div className="space-y-4">
              {stepsEditor("Пример сделки (концептуальные шаги)", extra.example, (rows) => setExtra({ ...extra, example: rows }), "Добавить шаг")}
            </div>
          )}

          {/* ТАБ: SEO */}
          {activeTab === "seo" && (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Meta Title (заголовок вкладки)</span>
                  <span className={(editing.meta_title?.length ?? 0) > 60 ? "text-amber-400" : "text-gray-500"}>
                    {editing.meta_title?.length ?? 0} / 60 симв.
                  </span>
                </div>
                <input
                  value={editing.meta_title ?? ""}
                  onChange={(e) => setEditing({ ...editing, meta_title: e.target.value })}
                  placeholder={`Например: ${editing.name || "Робот"} — торговый бот для Bybit и Binance`}
                  className={`${inputCls} w-full`}
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>Meta Description (описание в поисковике)</span>
                  <span className={(editing.meta_description?.length ?? 0) > 160 ? "text-amber-400" : "text-gray-500"}>
                    {editing.meta_description?.length ?? 0} / 160 симв.
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={editing.meta_description ?? ""}
                  onChange={(e) => setEditing({ ...editing, meta_description: e.target.value })}
                  placeholder="Краткое привлекательное описание для поисковой выдачи Google и Яндекс..."
                  className={`${inputCls} w-full`}
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">OG Image URL (баннер превью в соцсетях)</label>
                <input
                  value={editing.og_image ?? ""}
                  onChange={(e) => setEditing({ ...editing, og_image: e.target.value })}
                  placeholder="https://... или оставьте пустым, чтобы использовать картинку робота"
                  className={`${inputCls} w-full`}
                />
              </div>
            </div>
          )}

          {/* ТАБ: EN версия */}
          {activeTab === "en" && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-3">
                {EN_FIELDS.map((f) => (
                  <div key={f.key} className={f.multiline ? "md:col-span-2" : ""}>
                    <label className="block text-xs font-medium text-gray-400 mb-1">{f.label}</label>
                    {f.multiline ? (
                      <textarea
                        rows={3}
                        value={String(i18n[f.key] ?? "")}
                        onChange={(e) => setI18n({ ...i18n, [f.key]: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                      />
                    ) : (
                      <input
                        value={String(i18n[f.key] ?? "")}
                        onChange={(e) => setI18n({ ...i18n, [f.key]: e.target.value })}
                        className="w-full bg-gray-800 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                      />
                    )}
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1">Преимущества (EN)</label>
                <div className="space-y-2">
                  {extra.en.features.map((f, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input
                        value={f}
                        onChange={(e) => setExtra({ ...extra, en: { ...extra.en, features: extra.en.features.map((v, j) => (j === i ? e.target.value : v)) } })}
                        className="flex-1 bg-gray-800 border border-gray-700 text-white px-3 py-2 rounded-lg text-sm"
                      />
                      <button onClick={() => setExtra({ ...extra, en: { ...extra.en, features: extra.en.features.filter((_, j) => j !== i) } })}
                        className="p-2 text-red-400 hover:text-red-300" aria-label="Удалить">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button onClick={() => setExtra({ ...extra, en: { ...extra.en, features: [...extra.en.features, ""] } })}
                  className="mt-2 flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300">
                  <Plus size={14} /> Добавить
                </button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {stepsEditor("Как работает (EN)", extra.en.how, (rows) => setExtra({ ...extra, en: { ...extra.en, how: rows } }), "Добавить шаг")}
                {stepsEditor("Пример сделки (EN)", extra.en.example, (rows) => setExtra({ ...extra, en: { ...extra.en, example: rows } }), "Добавить шаг")}
              </div>
            </div>
          )}

          {error && <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">{error}</div>}

          <div className="flex gap-2 justify-end">
            <button onClick={() => setEditing(null)} className="px-4 py-2 text-gray-400 hover:text-white">Отмена</button>
            <button onClick={() => saveBot(editing)} disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg">
              <Save size={18} /> {saving ? "Сохранение..." : "Сохранить"}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {bots.length === 0 && (
          <div className="text-gray-500 text-center py-8 bg-gray-900 border border-gray-800 rounded-xl">
            Роботов пока нет. Нажмите Добавить робота — он сразу появится на сайте.
          </div>
        )}
        {bots.map((bot, i) => (
          <div key={bot.id || bot.slug || i} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center gap-4">
            <div className="flex flex-col gap-1">
              <button onClick={() => moveBot(i, -1)} disabled={i === 0}
                className="p-1 text-gray-500 hover:text-white disabled:opacity-20" aria-label="Выше">
                <ArrowUp size={16} />
              </button>
              <button onClick={() => moveBot(i, 1)} disabled={i === bots.length - 1}
                className="p-1 text-gray-500 hover:text-white disabled:opacity-20" aria-label="Ниже">
                <ArrowDown size={16} />
              </button>
            </div>
            {bot.avatar_url ? (
              <img src={bot.avatar_url} alt={bot.name} className="w-12 h-12 rounded-xl object-cover border border-gray-800" />
            ) : bot.image_url ? (
              <img src={bot.image_url} alt={bot.name} className="w-16 h-12 rounded-lg object-cover border border-gray-800" />
            ) : (
              <div className="w-16 h-12 rounded-lg flex items-center justify-center border border-gray-800" style={{ backgroundColor: bot.color + "22" }}>
                <span className="font-bold text-sm" style={{ color: bot.color }}>{bot.name.charAt(0)}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-white font-bold truncate">{bot.name}</span>
                {bot.in_development && (
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded px-1.5 py-0.5">
                    В разработке
                  </span>
                )}
              </div>
              <div className="text-gray-400 text-sm truncate">{bot.slogan}</div>
              <div className="flex flex-wrap gap-2 mt-1">
                <span className="text-xs px-2 py-0.5 bg-gray-800 rounded text-gray-400">{bot.market}</span>
                <span className="text-xs px-2 py-0.5 bg-gray-800 rounded text-gray-400">{bot.strategy}</span>
              </div>
            </div>
            <Link to={`/bots/${bot.slug}`} className="text-xs text-gray-500 hover:text-brand-blue shrink-0 hidden md:block">
              /bots/{bot.slug}
            </Link>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => openEditor(bot)} className="p-2 text-gray-400 hover:text-white" aria-label="Редактировать"><Edit2 size={18} /></button>
              <button onClick={() => deleteBot(bot.id || bot.slug)} className="p-2 text-red-400 hover:text-red-300" aria-label="Удалить"><Trash2 size={18} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
