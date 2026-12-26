"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { GoalRing } from "@/components/goal-ring";
import { BrandMark, Icon, type IconName } from "@/components/icon";
import { EquipmentConfirmModal } from "@/components/kitchen-equipment";
import { cookwareCatalog } from "@/lib/equipment";
import type { SearchItem } from "@/lib/search-index";
import {
  computeStreak,
  countRecentDays,
  kitchenActions,
  useKitchenReady,
  useKitchenSelector,
} from "@/lib/storage";

type NavItem = {
  href: string;
  label: string;
  mobileLabel?: string;
  icon: IconName;
  match?: (pathname: string) => boolean;
};

type NavSection = {
  title: string;
  items: NavItem[];
};

const navSections: NavSection[] = [
  {
    title: "选菜排餐",
    items: [
      { href: "/", label: "今天吃什么", mobileLabel: "首页", icon: "dashboard", match: (p) => p === "/" },
      { href: "/choose", label: "冰箱选菜", mobileLabel: "选菜", icon: "compass", match: (p) => p === "/choose" },
      { href: "/planner", label: "一周智能排菜", mobileLabel: "周计划", icon: "calendar", match: (p) => p === "/planner" },
      {
        href: "/recipes",
        label: "全部菜谱",
        mobileLabel: "菜谱",
        icon: "utensils",
        match: (p) => p === "/recipes" || p.startsWith("/recipes/"),
      },
      { href: "/collections", label: "场景专题", icon: "sparkles", match: (p) => p === "/collections" },
    ],
  },
  {
    title: "买菜备料",
    items: [
      { href: "/shopping", label: "购物清单", mobileLabel: "买菜", icon: "bag", match: (p) => p === "/shopping" },
    ],
  },
  {
    title: "新手成长",
    items: [
      {
        href: "/roadmap",
        label: "5 阶段学炒菜",
        icon: "map",
        match: (p) => p === "/roadmap" || p.startsWith("/skills/") || p.startsWith("/challenges/"),
      },
      { href: "/cards", label: "速查与翻车急救", icon: "cards", match: (p) => p === "/cards" },
      { href: "/tools", label: "厨房工具箱", icon: "sliders", match: (p) => p === "/tools" },
    ],
  },
  {
    title: "我的厨房",
    items: [
      { href: "/my-recipes", label: "私房菜谱", icon: "journal", match: (p) => p === "/my-recipes" },
      { href: "/reviews", label: "复盘记录", icon: "layers", match: (p) => p === "/reviews" },
      { href: "/profile", label: "厨房档案与备份", icon: "chart", match: (p) => p === "/profile" },
      { href: "/pantry", label: "厨房图鉴", icon: "book", match: (p) => p === "/pantry" },
      { href: "/safety", label: "厨房安全", icon: "shield", match: (p) => p === "/safety" },
    ],
  },
];

const mobileNavItems: NavItem[] = [
  navSections[0].items[0], // 首页
  navSections[0].items[1], // 选菜
  navSections[0].items[2], // 周计划
  navSections[1].items[0], // 买菜
  navSections[0].items[3], // 菜谱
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
  { test: (p) => p === "/", title: "今天吃什么" },
  { test: (p) => p === "/roadmap", title: "5 阶段学炒菜" },
  { test: (p) => p.startsWith("/skills/"), title: "技能关卡" },
  { test: (p) => p.startsWith("/challenges/"), title: "阶段毕业挑战" },
  { test: (p) => p === "/recipes" || p.startsWith("/recipes/category/"), title: "全部菜谱" },
  { test: (p) => p.startsWith("/recipes/"), title: "菜谱做法" },
  { test: (p) => p === "/collections", title: "场景专题菜谱" },
  { test: (p) => p === "/choose", title: "冰箱选菜" },
  { test: (p) => p === "/planner", title: "一周智能排菜" },
  { test: (p) => p === "/my-recipes", title: "我的私房菜谱" },
  { test: (p) => p === "/tools", title: "厨房工具箱" },
  { test: (p) => p === "/pantry", title: "厨房基础图鉴" },
  { test: (p) => p === "/cards", title: "速查与翻车急救" },
  { test: (p) => p === "/reviews", title: "复盘记录" },
  { test: (p) => p === "/shopping", title: "购物清单" },
  { test: (p) => p === "/profile", title: "我的厨房档案" },
  { test: (p) => p === "/safety", title: "厨房安全指南" },
];

// Module-level cache so search-index.json is fetched at most once across route navigations
let cachedSearchIndex: SearchItem[] | null = null;
let searchIndexPromise: Promise<SearchItem[]> | null = null;

function loadSearchIndex(): Promise<SearchItem[]> {
  if (cachedSearchIndex) return Promise.resolve(cachedSearchIndex);
  if (searchIndexPromise) return searchIndexPromise;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  searchIndexPromise = fetch(`${basePath}/search-index.json`)
    .then((res) => (res.ok ? (res.json() as Promise<SearchItem[]>) : []))
    .then((data) => {
      cachedSearchIndex = Array.isArray(data) ? data : [];
      return cachedSearchIndex;
    })
    .catch(() => {
      searchIndexPromise = null;
      return [];
    });
  return searchIndexPromise;
}

export function AppShell({
  children,
  totalSkills,
  totalRecipes,
}: {
  children: ReactNode;
  totalSkills: number;
  totalRecipes: number;
}) {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const router = useRouter();
  const ready = useKitchenReady();
  const pendingShopping = useKitchenSelector((s) => s.shopping.filter((item) => !item.checked).length);
  const completedSkillCount = useKitchenSelector((s) => s.progress.completedSkillIds.length);
  const completedRecipeCount = useKitchenSelector((s) => s.progress.completedRecipeIds.length);
  const weeklyGoal = useKitchenSelector((s) => s.progress.weeklyGoal);
  const activityDates = useKitchenSelector((s) => s.progress.activityDates);
  const reviewCount = useKitchenSelector((s) => s.reviews.length);
  const equipment = useKitchenSelector((s) => s.equipment);
  const { setWeeklyGoal, resetProgress } = kitchenActions;

  const [mobileMenu, setMobileMenu] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [equipmentModalOpen, setEquipmentModalOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchItems, setSearchItems] = useState<SearchItem[]>(() => cachedSearchIndex ?? []);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const ensureSearchLoaded = useCallback(() => {
    if (cachedSearchIndex) {
      if (searchItems.length === 0) setSearchItems(cachedSearchIndex);
      return;
    }
    setSearchLoading(true);
    void loadSearchIndex().then((items) => {
      setSearchItems(items);
      setSearchLoading(false);
    });
  }, [searchItems.length]);

  const pageTitle = pageTitleMap.find((entry) => entry.test(pathname))?.title ?? "灶台进化";
  const skillPercent = totalSkills ? Math.round((completedSkillCount / totalSkills) * 100) : 0;
  const recentDays = countRecentDays(activityDates, 7);
  const weeklyPercent = Math.min(100, Math.round((recentDays / Math.max(1, weeklyGoal)) * 100));
  const streakDays = computeStreak(activityDates);

  const primaryPotLabel = useMemo(() => {
    const first = equipment.cookware[0];
    const short = cookwareCatalog.find((c) => c.id === first)?.short ?? "未选锅具";
    const extra = equipment.cookware.length > 1 ? `+${equipment.cookware.length - 1}` : "";
    return `${short}${extra}`;
  }, [equipment.cookware]);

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
        ensureSearchLoaded();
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
  }, [ensureSearchLoaded]);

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

        <div className="sidebar-sections">
          {navSections.map((section) => (
            <div key={section.title} className="sidebar-group">
              <div className="sidebar-label">{section.title}</div>
              <nav className="sidebar-nav" aria-label={section.title}>
                {section.items.map((item) => {
                  const active = item.match ? item.match(pathname) : pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={active ? "active" : ""}
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon name={item.icon} size={17} />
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
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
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
                本周 {recentDays} / {weeklyGoal} 天 · 关卡 {completedSkillCount}/{totalSkills}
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
              我的厨房
            </Link>
            <Icon name="chevron" size={13} className="topbar-sep" />
            <strong>{pageTitle}</strong>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className={`topbar-equip-pill${ready && !equipment.configured ? " unconfigured" : ""}`}
              title="点击随时修改你的锅具、蒸锅与用餐人数"
              onClick={() => setEquipmentModalOpen(true)}
            >
              <Icon name="pot" size={14} />
              <span>
                {ready && !equipment.configured
                  ? "设置锅具"
                  : `${primaryPotLabel} · ${equipment.servingsScale || 2}人份`}
              </span>
            </button>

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
                  aria-label="搜索菜谱、食材、减脂、翻车急救"
                  placeholder="搜西红柿、减脂、炒糊…"
                  value={query}
                  onFocus={() => {
                    ensureSearchLoaded();
                    setSearchFocused(true);
                  }}
                  onChange={(event) => {
                    ensureSearchLoaded();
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
                  <kbd
                    onClick={() => {
                      ensureSearchLoaded();
                      searchInputRef.current?.focus();
                    }}
                  >
                    Ctrl K
                  </kbd>
                )}
              </form>

              {searchFocused && query.trim().length > 0 && (
                <div className="search-dropdown" role="listbox" aria-label="搜索结果">
                  {searchLoading && searchItems.length === 0 ? (
                    <div className="search-empty">正在加载搜索索引…</div>
                  ) : searchResults.length > 0 ? (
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
                      没有找到“{query.trim()}”，试试搜“西红柿”“减脂”“三文鱼”“粘锅”或“少油”。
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
              <span className="mobile-nav-icon-wrap">
                <Icon name={item.icon} size={18} />
                {item.href === "/shopping" && pendingShopping > 0 && (
                  <span className="mobile-nav-badge">{pendingShopping > 99 ? "99+" : pendingShopping}</span>
                )}
              </span>
              <span>{item.mobileLabel ?? item.label}</span>
            </Link>
          );
        })}
      </nav>

      <EquipmentConfirmModal
        open={equipmentModalOpen}
        actionTitle="全局设置我的锅具与工具（全站实时同步）"
        dishes={[]}
        onClose={() => setEquipmentModalOpen(false)}
        onConfirm={() => setEquipmentModalOpen(false)}
      />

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
                    className={weeklyGoal === value ? "selected" : ""}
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
                    {completedSkillCount}
                    <small>/{totalSkills}</small>
                  </strong>
                  <span>已完成关卡</span>
                </div>
                <div>
                  <strong>
                    {completedRecipeCount}
                    <small>/{totalRecipes}</small>
                  </strong>
                  <span>已做菜谱</span>
                </div>
                <div>
                  <strong>
                    {reviewCount}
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
              所有进度、锅具装备、收藏、复盘和购物清单都保存在当前浏览器中，可在「厨房档案」随时一键 JSON 备份迁移。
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
                  disabled={!ready || (!completedSkillCount && !completedRecipeCount)}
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
