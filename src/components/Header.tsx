import { NavLink } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "../i18n";
import { useClock } from "../hooks/useClock";
import { useTheme } from "../hooks/useTheme";

/** 앱 헤더 — 로고·서비스명·실시간 시계·언어/테마 토글 (REQ-COMMON-1·2·3) */
export function Header() {
  const { t, lang, setLang } = useI18n();
  const { clock } = useClock();
  const { theme, toggle } = useTheme();

  return (
    <header className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <NavLink to="/" className="flex items-center gap-2 no-underline">
          <img src="/logo.svg" alt="" width={32} height={32} className="rounded-md" />
          <span className="text-lg font-bold">
            {t("site.name")}
            {lang === "ko" && <span className="ml-2 text-xs opacity-70">{t("site.nameEn")}</span>}
          </span>
        </NavLink>

        {/* 우측 클러스터 — 시계·언어·테마가 한 덩어리로 개행한다. 항목을 따로 두면
            좁은 폭의 EN에서 토글만 왼쪽 줄에 남아 KO/EN 헤더 구조가 달라진다 (008 D1) */}
        <div className="ml-auto flex items-center gap-2">
          <span className="font-mono text-xl tabular-nums tracking-wider" aria-label="KST clock">
            {clock}
            <span className="ml-1 text-xs opacity-70">KST</span>
          </span>

          <div
            className="flex overflow-hidden rounded-md border border-white/30 text-sm"
            role="group"
            aria-label="Language"
          >
            {(["ko", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-2 py-1 ${lang === l ? "bg-secondary text-secondary-foreground font-semibold" : "text-primary-foreground/90"}`}
              >
                {l === "ko" ? "한" : "EN"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === "dark" ? "light mode" : "dark mode"}
            className="rounded-md border border-white/30 p-1.5"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>

      {/* 탭 네비 — 3페이지 스코프 (002 C3·007 D1). nowrap+축소 패딩으로 KO/EN 모두 1줄 유지 (008 D2) */}
      <nav className="mx-auto flex max-w-5xl gap-1 px-4">
        {(
          [
            { to: "/", label: t("nav.board") },
            { to: "/routes", label: t("nav.routes") },
            { to: "/map", label: t("nav.map") },
          ] as const
        ).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end
            className={({ isActive }) =>
              `rounded-t-md px-3 py-2 text-sm font-semibold no-underline whitespace-nowrap sm:px-4 ${
                isActive
                  ? "bg-background text-foreground"
                  : "text-primary-foreground/80 hover:bg-white/10"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
