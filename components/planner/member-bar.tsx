"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { avoidanceCatalog } from "@/lib/equipment";
import { plannerSeriesList } from "@/lib/meal-planner-engine";
import {
  createNextMember,
  sharedPatternOptions,
  type SharedPatternId,
} from "@/lib/shared-schedule-engine";
import type { DietaryAvoidId, MealMember } from "@/lib/types";

const kcalPresets = [1300, 1500, 1700, 1900, 2200];

export function MemberBar({
  members,
  pattern,
  includeBreakfast,
  dinnerSharedDishes,
  ready,
  onChangeMembers,
  onRemoveMember,
  onChangePattern,
  onToggleBreakfast,
  onChangeDinnerDishes,
  onGenerateShared,
}: {
  members: readonly MealMember[];
  pattern: SharedPatternId;
  includeBreakfast: boolean;
  dinnerSharedDishes: 1 | 2 | 3;
  ready: boolean;
  onChangeMembers: (next: MealMember[]) => void;
  onRemoveMember: (memberId: string) => void;
  onChangePattern: (next: SharedPatternId) => void;
  onToggleBreakfast: (next: boolean) => void;
  onChangeDinnerDishes: (next: 1 | 2 | 3) => void;
  onGenerateShared: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingMember = members.find((m) => m.id === editingId) ?? null;

  function handleAddMember() {
    const next = createNextMember(members);
    if (!next) return;
    onChangeMembers([...members, next]);
    setEditingId(next.id);
  }

  function updateMember(id: string, patch: Partial<MealMember>) {
    onChangeMembers(members.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }

  function toggleMemberAvoid(member: MealMember, avoidId: DietaryAvoidId) {
    const has = member.avoidances.includes(avoidId);
    const nextAvoids = has
      ? member.avoidances.filter((a) => a !== avoidId)
      : [...member.avoidances, avoidId];
    updateMember(member.id, { avoidances: nextAvoids });
  }

  return (
    <section className="panel member-bar-panel" aria-label="多人共用成员与早午晚协作排餐">
      <div className="member-bar-head">
        <div>
          <span className="eyebrow">MULTI-MEMBER SHARED PLANNER · 1–6 MEMBERS</span>
          <h2>
            共用成员与早/午/晚协作排餐
            <small>（当前 {members.length} 人 · 可随时扩至 3–6 人）</small>
          </h2>
          <p className="muted">
            每人可设独立偏好与忌口：独享菜只看本人忌口不误伤他人，合吃菜自动取参与人忌口并集防冲突。
          </p>
        </div>

        <button
          type="button"
          className="button dark"
          disabled={!ready}
          onClick={onGenerateShared}
        >
          <Icon name="sparkles" size={15} /> 一键智能排{members.length > 1 ? `${members.length}人` : ""}早/午/晚一周
        </button>
      </div>

      {/* Member Pills Strip */}
      <div className="member-pills-row">
        {members.map((m) => {
          const isEditing = editingId === m.id;
          const seriesLabel =
            plannerSeriesList.find((s) => s.id === m.seriesId)?.shortTitle ?? "全系";
          return (
            <button
              key={m.id}
              type="button"
              className={`member-pill member-tone-${m.tone}${isEditing ? " active" : ""}`}
              aria-expanded={isEditing}
              onClick={() => setEditingId(isEditing ? null : m.id)}
            >
              <span className={`member-dot tone-${m.tone}`} aria-hidden="true" />
              <strong>{m.name}</strong>
              <small>
                {seriesLabel}
                {m.avoidances.length > 0 ? ` · 忌${m.avoidances.length}项` : ""}
              </small>
              <Icon name="sliders" size={12} />
            </button>
          );
        })}

        {members.length < 6 && (
          <button
            type="button"
            className="member-add-btn"
            disabled={!ready}
            onClick={handleAddMember}
          >
            <Icon name="plus" size={14} /> 添加成员（成员 {String.fromCharCode(65 + members.length)}）
          </button>
        )}
      </div>

      {/* Expandable Member Profile Editor */}
      {editingMember && (
        <div className="member-editor-card">
          <div className="member-editor-top">
            <div className="member-name-field">
              <span className={`member-dot tone-${editingMember.tone}`} aria-hidden="true" />
              <label htmlFor={`member-name-${editingMember.id}`}>成员称呼</label>
              <input
                id={`member-name-${editingMember.id}`}
                type="text"
                maxLength={12}
                value={editingMember.name}
                onChange={(e) => updateMember(editingMember.id, { name: e.target.value || `成员 ${editingMember.id}` })}
              />
            </div>

            <div className="member-editor-actions">
              {members.length > 1 && (
                <button
                  type="button"
                  className="subtle-button danger-text"
                  onClick={() => {
                    onRemoveMember(editingMember.id);
                    setEditingId(null);
                  }}
                >
                  <Icon name="trash" size={13} /> 移除 {editingMember.name}
                </button>
              )}
              <button
                type="button"
                className="subtle-button"
                onClick={() => setEditingId(null)}
              >
                <Icon name="check" size={13} /> 收起设置
              </button>
            </div>
          </div>

          <div className="member-editor-grid">
            <div className="member-field-group">
              <span className="field-label">个人口味 / 饮食系列（独享餐按此优先推荐）</span>
              <div className="pill-options">
                {plannerSeriesList.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={editingMember.seriesId === s.id ? "active" : ""}
                    onClick={() => updateMember(editingMember.id, { seriesId: s.id })}
                  >
                    {s.shortTitle}
                  </button>
                ))}
              </div>
            </div>

            <div className="member-field-group">
              <span className="field-label">每日热量参考目标（kcal / 天）</span>
              <div className="pill-options">
                {kcalPresets.map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={editingMember.dailyKcalTarget === k ? "active" : ""}
                    onClick={() => updateMember(editingMember.id, { dailyKcalTarget: k })}
                  >
                    {k} kcal
                  </button>
                ))}
              </div>
            </div>

            <div className="member-field-group full">
              <span className="field-label">
                {editingMember.name} 的个人忌口（仅拦截本人独享及参与合吃的菜，不影响其他成员独享）
              </span>
              <div className="pill-options">
                {avoidanceCatalog.map((a) => {
                  const active = editingMember.avoidances.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      className={active ? "active avoid-active" : ""}
                      onClick={() => toggleMemberAvoid(editingMember, a.id)}
                    >
                      {active ? "✕ " : ""}
                      {a.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shared Pattern & Breakfast Controls */}
      <div className="member-pattern-bar">
        {members.length > 1 && (
          <div className="member-pattern-group">
            <span className="field-label">多人合吃节奏</span>
            <div className="pill-options">
              {sharedPatternOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.desc}
                  className={pattern === opt.id ? "active" : ""}
                  onClick={() => onChangePattern(opt.id)}
                >
                  {opt.title}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="member-pattern-toggles">
          <label className="equip-strict-toggle">
            <input
              type="checkbox"
              checked={includeBreakfast}
              onChange={(e) => onToggleBreakfast(e.target.checked)}
            />
            <span>排入早餐（早/午/晚三餐）</span>
          </label>

          <div className="member-dinner-count">
            <span>合吃晚餐</span>
            <div className="pill-options">
              {([1, 2, 3] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={dinnerSharedDishes === n ? "active" : ""}
                  onClick={() => onChangeDinnerDishes(n)}
                >
                  {n} 道
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
