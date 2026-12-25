"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { GoalRing } from "@/components/goal-ring";
import { BrandMark, Icon, type IconName } from "@/components/icon";
import type { SearchItem } from "@/lib/search-index";
import { computeStreak, countRecentDays, useKitchen } from "@/lib/storage";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
  match?: (pathname: string) => boolean;
};

const navItems: NavItem[] = [
  { href: "/", label: "学习概览", icon: "dashboard", match: (p) => p === "/" },
  {
    href: "/roadmap",
    label: "学习路线",
    icon: "map",
    match: (p) => p === "/roadmap" || p.startsWith("/skills/") || p.startsWith("/challenges/"),
  },
  {
    href: "/recipes",
    label: "菜谱分类",
    icon: "utensils",
    match: (p) => p === "/recipes" || p.startsWith("/recipes/"),
  },
  { href: "/collections", label: "场景专题", icon: "sparkles", match: (p) => p === "/collections" },
  { href: "/choose", label: "今晚做什么", icon: "compass", match: (p) => p === "/choose" },
  { href: "/planner", label: "一周菜单", icon: "calendar", match: (p) => p === "/planner" },
  { href: "/shopping", label: "购物清单", icon: "bag", match: (p) => p === "/shopping" },
  { href: "/my-recipes", label: "私房菜谱", icon: "journal", match: (p) => p === "/my-recipes" },
  { href: "/tools", label: "厨房工具箱", icon: "sliders", match: (p) => p === "/tools" },
  { href: "/pantry", label: "厨房图鉴", icon: "book", match: (p) => p === "/pantry" },
  { href: "/cards", label: "速查与急救", icon: "cards", match: (p) => p === "/cards" },
  { href: "/reviews", label: "复盘记录", icon: "layers", match: (p) => p === "/reviews" },
  { href: "/profile", label: "厨房档案", icon: "chart", match: (p) => p === "/profile" },
  { href: "/safety", label: "厨房安全", icon: "shield", match: (p) => p === "/safety" },
];

const mobileNavItems: NavItem[] = [
  navItems[0],
  navItems[1],
  navItems[2],
  navItems[4],
  navItems[5],
];

const quickTracks: { href: string; label: string; dot: string }[] = [
  { href: "/recipes/category/chinese", label: "中国家常菜", dot: "terracotta" },
  { href: "/recipes/category/western", label: "西餐日常料理", dot: "sage" },
  { href: "/recipes/category/japanese", label: "日餐温暖家常", dot: "sand" },
  { href: "/cards#rescue", label: "翻车急救箱", dot: "lavender" },
];

const kindLabels: Record<SearchItem["kind"], string> = {
  recipe: "菜谱",
  skill: "关卡",
  rescue: "急救",
  collection: "专题",
  card: "速查",
  pantry: "图鉴",
  safety: "安全",
};

const pageTitleMap: { test: (p: string) => boolean; title: string }[] = [
  { test: (p) => p === "/", title: "学习概览" },
  { test: (p) => p === "/roadmap", title: "学习路线" },
  { test: (p) => p.startsWith("/skills/"), title: "技能关卡" },
  { test: (p) => p.startsWith("/challenges/"), title: "阶段毕业挑战" },
  { test: (p) => p === "/recipes" || p.startsWith("/recipes/category/"), title: "菜谱分类" },
  { test: (p) => p.startsWith("/recipes/"), title: "练习菜谱" },
  { test: (p) => p === "/collections", title: "场景专题菜谱" },
  { test: (p) => p === "/choose", title: "今晚做什么" },
  { test: (p) => p === "/planner", title: "一周菜单计划" },
  { test: (p) => p === "/my-recipes", title: "我的私房菜谱" },
  { test: (p) => p === "/tools", title: "厨房工具箱" },
  { test: (p) => p === "/pantry", title: "厨房基础图鉴" },
  { test: (p) => p === "/cards", title: "厨房速查与急救" },
  { test: (p) => p === "/reviews", title: "复盘记录" },
  { test: (p) => p === "/shopping", title: "购物清单" },
  { test: (p) => p === "/profile", title: "我的厨房档案" },
  { test: (p) => p === "/safety", title: "厨房安全指南" },
];

export function AppShell({
  children,
  searchItems,
  totalSkills,
  totalRecipes,
}: {
  children: ReactNode;
  searchItems: SearchItem[];
  totalSkills: number;
  totalRecipes: number;
}) {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const {
    state: { progress, shopping, reviews },
    ready,
    setWeeklyGoal,
    resetProgress,
  } = useKitchen();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const pageTitle = pageTitleMap.find((entry) => entry.test(pathname))?.title ?? "灶台进化";
  const pendingShopping = shopping.filter((item) => !item.checked).length;
  const skillPercent = totalSkills ? Math.round((progress.completedSkillIds.length / totalSkills) * 100) : 0;
  const recentDays = countRecentDays(progress.activityDates, 7);
  const weeklyPercent = Math.min(100, Math.round((recentDays / Math.max(1, progress.weeklyGoal)) * 100));
  const streakDays = computeStreak(progress.activityDates);

  const searchResults = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    const terms = trimmed.split(/\s+/).filter(Boolean);
    return searchItems
      .filter((item) => terms.every((term) => item.keywords.includes(term)))
      .slice(0, 8);
  }, [query, searchItems]);

  useEffect(() => {
    setMobileMenu(false);
    setSearchFocused(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (event.key === "Escape") {
        setSearchFocused(false);
        setSettingsOpen(false);
        setMobileMenu(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const [todayLabel, setTodayLabel] = useState("");
  useEffect(() => {
    setTodayLabel(
      new Intl.DateTimeFormat("zh-CN", {
        month: "long",
        day: "numeric",
        weekday: "long",
      }).format(new Date()),
    );
  }, []);

  return (
    <div className="app-layout">
      <a className="skip-link" href="#main">
        跳到主内容
      </a>

      {mobileMenu && (
        <button
          type="button"
          className="mobile-backdrop"
          aria-label="关闭侧边导航"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar${mobileMenu ? " mobile-open" : ""}`} aria-label="厨房导航">
        <div className="sidebar-brand-row">
          <Link className="brand" href="/" aria-label="灶台进化首页">
            <span className="brand-icon">
              <BrandMark />
            </span>
            <span>
              灶台进化<small>ZAOTAI KITCHEN</small>
            </span>
          </Link>
          <button
            type="button"
            className="icon-btn sidebar-close"
            aria-label="收起导航"
            onClick={() => setMobileMenu(false)}
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="sidebar-label">你的厨房空间</div>
        <nav className="sidebar-nav" aria-label="主导航">
          {navItems.map((item) => {
            const active = item.match ? item.match(pathname) : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={active ? "active" : ""}
                aria-current={active ? "page" : undefined}
              >
                <Icon name={item.icon} size={18} />
                <span>{item.label}</span>
                {item.href === "/shopping" && pendingShopping > 0 && (
                  <span className="nav-count" aria-label={`待买 ${pendingShopping} 项`}>
                    {pendingShopping}
                  </span>
                )}
                {active && <span className="nav-active-dot" />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-divider" />
        <div className="sidebar-label sidebar-route-label">
          <span>常用直达</span>
          <Link href="/recipes">
            全部 <Icon name="chevron" size={12} />
          </Link>
        </div>
        <nav className="sidebar-nav track-nav" aria-label="快捷分类">
          {quickTracks.map((track) => (
            <Link key={track.href} href={track.href}>
              <span className={`track-dot ${track.dot}`} />
              <span>{track.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-quote">
            <span>“</span>
            <p>
              做饭不必赶路，
              <br />
              每一顿都有进步。
            </p>
            <Icon name="flame" size={26} />
          </div>
          <button
            type="button"
            className="sidebar-goal"
            onClick={() => {
              setResetMessage("");
              setConfirmReset(false);
              setSettingsOpen(true);
            }}
          >
            <GoalRing small percent={weeklyPercent || skillPercent} accent="#4d6d56" />
            <span>
              <strong>每周下厨节奏</strong>
              <small>
                本周 {recentDays} / {progress.weeklyGoal} 天 · 关卡 {progress.completedSkillIds.length}/{totalSkills}
              </small>
            </span>
            <Icon name="chevron" size={14} />
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="icon-btn mobile-menu-button"
              aria-label="展开导航"
              onClick={() => setMobileMenu((open) => !open)}
            >
              <Icon name="menu" size={20} />
            </button>
            <Link href="/" className="breadcrumb-root">
              我的厨房空间
            </Link>
            <Icon name="chevron" size={13} className="topbar-sep" />
            <strong>{pageTitle}</strong>
          </div>

          <div className="topbar-right">
            <div className="search-wrap" ref={searchBoxRef}>
              <form
                className="search-box"
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (searchResults[0]) {
                    router.push(searchResults[0].href);
                    setQuery("");
                    setSearchFocused(false);
                  } else if (query.trim()) {
                    router.push(`/recipes?q=${encodeURIComponent(query.trim())}`);
                    setSearchFocused(false);
                  }
                }}
              >
                <button type="submit" aria-label="搜索菜谱或技能">
                  <Icon name="search" size={15} />
                </button>
                <input
                  ref={searchInputRef}
                  type="search"
                  aria-label="搜索菜谱、食材、技能或安全指南"
                  placeholder="搜菜谱、食材、技能…"
                  value={query}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSearchFocused(true);
                  }}
                />
                {query ? (
                  <button
                    type="button"
                    aria-label="清除搜索"
                    onClick={() => {
                      setQuery("");
                      searchInputRef.current?.focus();
                    }}
                  >
                    <Icon name="close" size={13} />
                  </button>
                ) : (
                  <kbd onClick={() => searchInputRef.current?.focus()}>Ctrl K</kbd>
                )}
              </form>

              {searchFocused && query.trim().length > 0 && (
                <div className="search-dropdown" role="listbox" aria-label="搜索结果">
                  {searchResults.length > 0 ? (
                    <>
                      {searchResults.map((item) => (
                        <Link
                          key={item.id}
                          href={item.href}
                          className="search-result-item"
                          onClick={() => {
                            setQuery("");
                            setSearchFocused(false);
                          }}
                        >
                          <span className={`search-kind ${item.kind}`}>{kindLabels[item.kind]}</span>
                          <span className="search-result-copy">
                            <strong>{item.title}</strong>
                            <small>{item.subtitle}</small>
                          </span>
                          <Icon name="chevron" size={14} />
                        </Link>
                      ))}
                    </>
                  ) : (
                    <div className="search-empty">
                      没有找到“{query.trim()}”，试试搜“豆腐”“鸡肉”“土豆”“火候”或“意面”。
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              className="icon-btn"
              aria-label="厨房学习设置"
              onClick={() => {
                setResetMessage("");
                setConfirmReset(false);
                setSettingsOpen(true);
              }}
            >
              <Icon name="sliders" size={18} />
            </button>
            <span className="topbar-divider" />
            <button
              type="button"
              className="avatar"
              aria-label="打开厨房档案与节奏设置"
              onClick={() => {
                setResetMessage("");
                setConfirmReset(false);
                setSettingsOpen(true);
              }}
            >
              灶
            </button>
          </div>
        </header>

        <main id="main" className="app-content" tabIndex={-1}>
          <div className="date-line">
            <span className="status-dot" />
            <span>属于你的下厨时间</span>
            <span className="date-line-right">{todayLabel}</span>
          </div>

          {children}

          <footer className="page-footer">
            <span className="footer-brand">灶台进化 ZAOTAI</span>
            <span>每一顿热饭，都值得认真开始。</span>
            <Link href="/safety" className="footer-safety">
              <Icon name="shield" size={13} /> 厨房安全指南
            </Link>
          </footer>
        </main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="快捷底部导航">
        {mobileNavItems.map((item) => {
          const active = item.match ? item.match(pathname) : pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className={active ? "active" : ""}>
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {settingsOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSettingsOpen(false);
          }}
        >
          <div className="settings-dialog">
            <button
              type="button"
              className="icon-btn modal-close"
              aria-label="关闭设置"
              onClick={() => setSettingsOpen(false)}
            >
              <Icon name="close" size={18} />
            </button>
            <div className="settings-symbol">
              <Icon name="flame" size={24} />
            </div>
            <span className="eyebrow">MAKE IT YOUR OWN</span>
            <h2 id="settings-title">找到舒服的下厨节奏</h2>
            <p className="muted">少一点压力，多一点每天都想开火做顿热饭的期待。</p>

            <section className="settings-section">
              <h3>每周计划自己下厨几天？</h3>
              <div className="goal-options">
                {[2, 3, 5, 7].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={progress.weeklyGoal === value ? "selected" : ""}
                    onClick={() => setWeeklyGoal(value)}
                  >
                    {value}
                    <small>天/周</small>
                  </button>
                ))}
              </div>
            </section>

            <section className="settings-section">
              <h3>当前厨房足迹</h3>
              <div className="settings-stats">
                <div>
                  <strong>
                    {progress.completedSkillIds.length}
                    <small>/{totalSkills}</small>
                  </strong>
                  <span>已完成关卡</span>
                </div>
                <div>
                  <strong>
                    {progress.completedRecipeIds.length}
                    <small>/{totalRecipes}</small>
                  </strong>
                  <span>已做菜谱</span>
                </div>
                <div>
                  <strong>
                    {reviews.length}
                    <small>篇</small>
                  </strong>
                  <span>复盘笔记</span>
                </div>
                <div>
                  <strong>
                    {streakDays}
                    <small>天</small>
                  </strong>
                  <span>连续打卡</span>
                </div>
              </div>
            </section>

            <div className="settings-note">
              所有进度、收藏、复盘和购物清单都保存在当前浏览器中，不依赖云端账号。
            </div>

            {confirmReset ? (
              <div className="settings-reset-box">
                <p>确认清空所有关卡和菜谱的完成标记？收藏、复盘记录和购物清单会保留。</p>
                <div className="row-actions">
                  <button
                    type="button"
                    className="button danger"
                    onClick={() => {
                      if (resetProgress()) {
                        setConfirmReset(false);
                        setResetMessage("学习进度已重置。");
                      }
                    }}
                  >
                    确认重置
                  </button>
                  <button type="button" className="button secondary" onClick={() => setConfirmReset(false)}>
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <div className="settings-footer-actions">
                <button
                  type="button"
                  className="subtle-button"
                  disabled={!ready || (!progress.completedSkillIds.length && !progress.completedRecipeIds.length)}
                  onClick={() => {
                    setResetMessage("");
                    setConfirmReset(true);
                  }}
                >
                  <Icon name="reset" size={14} /> 重置学习进度
                </button>
                <button type="button" className="button dark" onClick={() => setSettingsOpen(false)}>
                  就按这个节奏来 <Icon name="check" size={15} />
                </button>
              </div>
            )}
            {resetMessage && (
              <p className="inline-status" role="status">
                {resetMessage}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
