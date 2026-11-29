import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Sun, Moon, Globe } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { useI18n } from "@/lib/i18n";
import { useContent, useContacts } from "@/lib/site-content";
import { useSections } from "@/lib/sections";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useI18n();
  const { sections } = useSections();
  const c = useContent();
  const contacts = useContacts();
  const location = useLocation();
  const onHome = location.pathname === "/";
  const isSolid = scrolled || !onHome;

  const navMap: Record<string, { href: string; domId: string; label: string; always?: boolean }> = {
    hero: { href: "/#project", domId: "project", label: c("nav", "project", t("nav.project")) },
    products: { href: "/#bots", domId: "bots", label: c("nav", "bots", t("nav.bots")) },
    contact: { href: contacts.telegram, domId: "", label: c("nav", "contact", t("nav.contact")), always: true },
  };
  const enabledKeys = new Set(sections.filter((s) => s.enabled).map((s) => s.key));
  const navLinks = Object.entries(navMap)
    .filter(([key, v]) => v.always || enabledKeys.has(key))
    .map(([key, v]) => { const { domId, ...rest } = v; return { id: key, domId, ...rest }; });
  const navDomIds = navLinks.map((l) => l.domId).join(",");

  const logoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    if (onHome) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.location.href = "/";
    }
  };
  const shellText = !isSolid
    ? "text-white/85 hover:text-white"
    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white";
  const controlText = !isSolid
    ? "text-white/85 hover:text-white hover:bg-white/10"
    : "text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    if (mobileOpen) {
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? (window.scrollY / h) * 100 : 0);
      setScrolled(window.scrollY > 20);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = navDomIds.split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [navDomIds]);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const id = href.split("#")[1];
    const el = id ? document.getElementById(id) : null;
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", href);
      setMobileOpen(false);
    }
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-transparent focus:text-[#2563EB] focus:rounded-lg"
      >
        {t("ui.skip")}
      </a>

      <header
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          isSolid
            ? "bg-white/95 dark:bg-gray-950/95 border-b border-gray-100 dark:border-gray-800 shadow-sm backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" aria-label="TradingAutoPilot" onClick={logoClick} className="group flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="relative h-10 w-10 sm:h-12 sm:w-12 shrink-0 transition-transform group-hover:scale-105">
              <img
                src="/logo-light.png"
                alt="TradingAutoPilot logo"
                className="h-full w-full object-contain block dark:hidden"
                width={48}
                height={48}
              />
              <img
                src="/logo-dark.png"
                alt="TradingAutoPilot logo"
                className="h-full w-full object-contain hidden dark:block"
                width={48}
                height={48}
              />
            </div>
            <span
              className={`text-[17px] sm:text-[20px] font-extrabold tracking-[-0.055em] transition-opacity group-hover:opacity-80 ${
                isSolid
                  ? "bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 bg-clip-text text-transparent dark:from-cyan-300 dark:via-blue-300 dark:to-violet-300"
                  : "text-white"
              }`}
            >
              TradingAutoPilot
            </span>
          </Link>

          {/* 24/7 Live Bot Status Pill */}
          <div className="hidden lg:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>{lang === "en" ? "Bots Online · 24/7" : "Сервер активен · 24/7"}</span>
          </div>

          <nav className="hidden md:flex items-center gap-8" aria-label="Main">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchor(e, link.href)}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className={`text-sm font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${active === link.domId ? (isSolid ? "text-blue-600 dark:text-cyan-300" : "text-white") : shellText}`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={toggleTheme}
              className={`p-2 sm:p-2.5 rounded-lg transition-colors ${controlText}`}
              title={theme === "dark" ? t("ui.themeLight") : t("ui.themeDark")}
              aria-label={theme === "dark" ? t("ui.themeLight") : t("ui.themeDark")}
            >
              {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              onClick={() => setLang(lang === "ru" ? "en" : "ru")}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${controlText}`}
              aria-label="Language"
            >
              <Globe size={15} />
              <span>{lang === "ru" ? "RU" : "EN"}</span>
            </button>

            <a
              href="/#bots"
              onClick={(e) => handleAnchor(e, "/#bots")}
              className={`hidden sm:inline-flex px-5 py-2.5 border text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                !isSolid
                  ? "border-white/40 bg-white/10 text-white hover:bg-white/20"
                  : "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-200 dark:border-blue-300/30 dark:bg-blue-400/10 hover:bg-blue-500/20 dark:hover:bg-blue-400/20"
              }`}
            >
              {c("nav", "cta", lang === "en" ? "View bots" : "Смотреть роботов")}
            </a>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-lg focus:outline-none"
              aria-label={t("ui.menu")}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden bg-white/95 dark:bg-gray-950/95 border-t border-gray-100 dark:border-gray-800 px-4 sm:px-6 py-4 space-y-2 backdrop-blur-xl shadow-xl">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchor(e, link.href)}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="block text-sm font-medium text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-cyan-300 py-2.5 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/#bots"
              onClick={(e) => handleAnchor(e, "/#bots")}
              className="block w-full text-center px-5 py-3 border border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-200 dark:border-blue-300/30 dark:bg-blue-400/10 text-sm font-semibold rounded-xl cursor-pointer"
            >
              {c("nav", "cta", lang === "en" ? "View bots" : "Смотреть роботов")}
            </a>
          </div>
        )}

        <div
          className="absolute bottom-0 left-0 h-[2px] bg-[#2563EB] transition-[width] duration-150"
          style={{ width: progress + "%" }}
          aria-hidden="true"
        />
      </header>
    </>
  );
}
