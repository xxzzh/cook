"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { GoalRing } from "@/components/goal-ring";
import { Icon } from "@/components/icon";
import { EmptyState } from "@/components/page-ui";
import { ShareCardButton } from "@/components/share-card";
import { tutorialIllustration } from "@/data/tutorials";
import { computeStreak, countRecentDays, localDateKey, useKitchen } from "@/lib/storage";
import type { Stage } from "@/lib/types";

export type ProfileRecipe = {
  id: string;
  title: string;
  categoryTitle: string;
  timeMinutes: number;
  difficulty: string;
  illustration: string;
};

export type ProfileStage = Pick<Stage, "id" | "level" | "title" | "goal" | "theme" | "skillIds">;

const stageBadgeTitles = [
  "厨房安全守门员",
  "基础刀火熟手",
  "控火调味进阶",
  "多技法料理师",
  "一桌三菜独立主厨",
];

export function KitchenProfile({
  stages,
  recipes,
  totalSkills,
}: {
  stages: readonly ProfileStage[];
  recipes: readonly ProfileRecipe[];
  totalSkills: number;
}) {
  const {
    state: { progress, reviews, shopping },
    ready,
    toggleFavorite,
    exportBackup,
    importBackup,
  } = useKitchen();

  const [backupMessage, setBackupMessage] = useState("");
  const [backupError, setBackupError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const completedSkills = useMemo(() => new Set(progress.completedSkillIds), [progress.completedSkillIds]);
  const completedRecipes = useMemo(() => new Set(progress.completedRecipeIds), [progress.completedRecipeIds]);
  const favoriteSet = useMemo(() => new Set(progress.favoriteRecipeIds), [progress.favoriteRecipeIds]);
  const activeDateSet = useMemo(() => new Set(progress.activityDates), [progress.activityDates]);

  const skillPercent = totalSkills ? Math.round((completedSkills.size / totalSkills) * 100) : 0;
  const streakDays = computeStreak(progress.activityDates);
  const recentWeek = countRecentDays(progress.activityDates, 7);

  const favoriteRecipes = useMemo(
    () => recipes.filter((r) => favoriteSet.has(r.id)),
    [recipes, favoriteSet],
  );

  // Generate last 28 days for activity heatmap
  const calendarDays = useMemo(() => {
    const days: { key: string; label: string; active: boolean; isToday: boolean }[] = [];
    const today = new Date();
    const todayKey = localDateKey(today);
    for (let offset = 27; offset >= 0; offset--) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      const key = localDateKey(date);
      days.push({
        key,
        label: `${date.getMonth() + 1}/${date.getDate()}`,
        active: activeDateSet.has(key),
        isToday: key === todayKey,
      });
    }
    return days;
  }, [activeDateSet]);

  function handleExport() {
    const payload = exportBackup();
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `zaotai-kitchen-backup-${localDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setBackupError(false);
    setBackupMessage("已导出本地 JSON 备份文件，换设备或清缓存前可随时导入恢复。");
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importBackup(text);
      setBackupError(!result.ok);
      setBackupMessage(result.message);
    } finally {
      event.target.value = "";
    }
  }

  return (
    <div className="profile-page detail-stack">
      <section className="panel profile-summary-card">
        <div className="profile-ring-col">
          <GoalRing percent={skillPercent} label="总技能" accent="#4d6d56" />
          <div>
            <span className="eyebrow">MY KITCHEN JOURNEY</span>
            <h2>
              已完成 {completedSkills.size} / {totalSkills} 个技能关卡
            </h2>
            <p className="muted">
              本周已下厨 {recentWeek} 天（目标 {progress.weeklyGoal} 天/周）· 连续打卡 {streakDays} 天
            </p>
            <div style={{ marginTop: 10 }}>
              <ShareCardButton
                label="生成足迹分享图"
                variant="small"
                data={{
                  kind: "profile",
                  completedSkills: completedSkills.size,
                  totalSkills,
                  completedRecipes: completedRecipes.size,
                  totalRecipes: recipes.length,
                  reviewsCount: reviews.length,
                  streakDays,
                  recentWeekDays: recentWeek,
                  weeklyGoal: progress.weeklyGoal,
                  heatmap: calendarDays,
                }}
              />
            </div>
          </div>
        </div>
        <div className="mini-stats profile-stats">
          <div>
            <strong>
              {completedRecipes.size}
              <small>/{recipes.length}</small>
            </strong>
            <span>已掌握菜谱</span>
          </div>
          <div>
            <strong>
              {favoriteRecipes.length}
              <small>道</small>
            </strong>
            <span>收藏菜谱</span>
          </div>
          <div>
            <strong>
              {reviews.length}
              <small>篇</small>
            </strong>
            <span>复盘记录</span>
          </div>
          <div>
            <strong>
              {shopping.filter((i) => !i.checked).length}
              <small>项</small>
            </strong>
            <span>待购食材</span>
          </div>
        </div>
      </section>

      <div className="profile-two-col">
        <section className="panel" aria-labelledby="heatmap-title">
          <h2 className="panel-title" id="heatmap-title">
            <Icon name="chart" size={19} />
            最近 28 天下厨足迹
          </h2>
          <div className="heatmap-grid" role="list" aria-label="最近 28 天活跃日历">
            {calendarDays.map((day) => (
              <div
                key={day.key}
                role="listitem"
                title={`${day.key}${day.active ? " · 有下厨记录" : ""}`}
                className={`heatmap-cell${day.active ? " active" : ""}${day.isToday ? " today" : ""}`}
              >
                <span>{day.label}</span>
              </div>
            ))}
          </div>
          <p className="heatmap-caption">
            每当你标记完成一个关卡、一道菜谱或写下一条复盘，当天的格子就会点亮。
          </p>
        </section>

        <section className="panel" aria-labelledby="badges-title">
          <h2 className="panel-title" id="badges-title">
            <Icon name="trophy" size={19} />
            5 阶段灶台徽章
          </h2>
          <ul className="stage-badge-list">
            {stages.map((stage) => {
              const done = stage.skillIds.filter((id) => completedSkills.has(id)).length;
              const unlocked = done === stage.skillIds.length;
              const pct = Math.round((done / stage.skillIds.length) * 100);
              return (
                <li key={stage.id} className={`stage-badge-row ${stage.theme}${unlocked ? " unlocked" : ""}`}>
                  <span className="stage-badge-chip">L{stage.level}</span>
                  <div className="stage-badge-info">
                    <div className="stage-badge-top">
                      <strong>{stageBadgeTitles[stage.level] ?? stage.title}</strong>
                      <span>
                        {unlocked ? "已点亮" : `${done}/${stage.skillIds.length} 关`}
                      </span>
                    </div>
                    <div className="course-progress">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="panel" aria-labelledby="favorites-title">
        <div className="section-top">
          <h2 className="panel-title" id="favorites-title" style={{ marginBottom: 0 }}>
            <Icon name="heart" size={19} />
            我收藏的菜谱 ({favoriteRecipes.length})
          </h2>
          <Link href="/recipes" className="text-button">
            去菜谱库发现更多 <Icon name="arrow" size={14} />
          </Link>
        </div>

        <div style={{ marginTop: 16 }}>
          {favoriteRecipes.length > 0 ? (
            <ul className="recipe-catalog-grid">
              {favoriteRecipes.map((recipe) => (
                <li key={recipe.id} className="catalog-card-wrap">
                  <Link href={`/recipes/${recipe.id}`} className="catalog-card">
                    <span className="catalog-card-photo">
                      <Image
                        src={tutorialIllustration(recipe.illustration)}
                        alt={recipe.title}
                        fill
                        sizes="(max-width: 700px) 48vw, 300px"
                      />
                      <span className="cover-badge">{recipe.categoryTitle}</span>
                      {completedRecipes.has(recipe.id) && (
                        <span className="done-badge">
                          <Icon name="check" size={12} /> 已掌握
                        </span>
                      )}
                    </span>
                    <span className="catalog-card-copy">
                      <strong>{recipe.title}</strong>
                      <span className="catalog-card-meta">
                        <span>
                          <Icon name="clock" size={13} /> {recipe.timeMinutes} 分钟
                        </span>
                        <span>{recipe.difficulty}</span>
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className="fav-float-btn active"
                    aria-label={`取消收藏 ${recipe.title}`}
                    disabled={!ready}
                    onClick={() => toggleFavorite(recipe.id)}
                  >
                    <Icon name="heartFilled" size={15} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon="heart"
              title="还没有收藏任何菜谱"
              description="在菜谱卡片或详情页点亮红心，想常做的拿手菜就会集中保存在这里。"
              href="/recipes"
              action="去逛逛菜谱分类"
            />
          )}
        </div>
      </section>

      <section className="panel backup-panel" aria-labelledby="backup-title">
        <div>
          <h2 className="panel-title" id="backup-title">
            <Icon name="layers" size={19} />
            本地数据备份与迁移
          </h2>
          <p className="muted">
            本站无需登录账号，所有关卡进度、收藏菜谱、做菜复盘与购物清单都保存在当前浏览器中。换手机或清理浏览器前，可一键导出 JSON 备份文件，随时导入恢复。
          </p>
        </div>

        <div className="row-actions">
          <button type="button" className="button dark" disabled={!ready} onClick={handleExport}>
            <Icon name="arrow" size={15} /> 导出 JSON 备份
          </button>
          <button
            type="button"
            className="button outline"
            disabled={!ready}
            onClick={() => fileInputRef.current?.click()}
          >
            <Icon name="plus" size={15} /> 导入备份文件
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="选择要导入的 JSON 备份文件"
            onChange={handleImport}
          />
        </div>

        {backupMessage && (
          <p className={backupError ? "field-error" : "inline-status"} role="status">
            {backupMessage}
          </p>
        )}
      </section>
    </div>
  );
}
