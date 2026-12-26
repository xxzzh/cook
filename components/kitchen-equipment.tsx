"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import {
  avoidanceCatalog,
  cookwareCatalog,
  equipmentPresets,
  evaluateRecipeEquipment,
  getWokOilAdvice,
  summarizeEquipment,
  toolCatalog,
} from "@/lib/equipment";
import { useKitchen } from "@/lib/storage";
import type { CookwareId, DietaryAvoidId, KitchenEquipment, KitchenToolId } from "@/lib/types";

type CheckableDish = {
  id: string;
  title: string;
  tools: readonly string[];
};

function EquipmentPickerBody({
  draft,
  onChange,
}: {
  draft: KitchenEquipment;
  onChange: (next: KitchenEquipment) => void;
}) {
  function toggleCookware(id: CookwareId) {
    const exists = draft.cookware.includes(id);
    const next = exists ? draft.cookware.filter((c) => c !== id) : [...draft.cookware, id];
    onChange({ ...draft, cookware: next });
  }

  function toggleTool(id: KitchenToolId) {
    const exists = draft.tools.includes(id);
    const next = exists ? draft.tools.filter((t) => t !== id) : [...draft.tools, id];
    onChange({ ...draft, tools: next });
  }

  function toggleAvoidance(id: DietaryAvoidId) {
    const list = draft.avoidances ?? [];
    const exists = list.includes(id);
    const next = exists ? list.filter((a) => a !== id) : [...list, id];
    onChange({ ...draft, avoidances: next });
  }

  return (
    <div className="equip-picker-body">
      <div className="equip-section">
        <span className="chooser-filter-label">快捷套用常见厨房配置</span>
        <div className="equip-preset-row">
          {equipmentPresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="equip-preset-btn"
              onClick={() =>
                onChange({
                  ...draft,
                  cookware: [...preset.cookware],
                  tools: [...preset.tools],
                })
              }
            >
              <strong>{preset.label}</strong>
              <small>{preset.desc}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="equip-section">
        <span className="chooser-filter-label">1. 你手里有哪些锅？（可多选：大锅 / 铁锅 / 平底锅 / 汤锅）</span>
        <div className="equip-check-grid">
          {cookwareCatalog.map((item) => {
            const active = draft.cookware.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                className={`equip-check-card${active ? " active" : ""}`}
                onClick={() => toggleCookware(item.id)}
              >
                <span className="equip-check-head">
                  <strong>{item.label}</strong>
                  <span className="equip-check-dot">
                    {active && <Icon name="check" size={12} />}
                  </span>
                </span>
                <small>{item.desc}</small>
              </button>
            );
          })}
        </div>
      </div>

      <div className="equip-section">
        <span className="chooser-filter-label">2. 还有哪些辅助工具？（特别是：有没有蒸锅？）</span>
        <div className="equip-tools-row">
          {toolCatalog.map((tool) => {
            const active = draft.tools.includes(tool.id);
            return (
              <button
                key={tool.id}
                type="button"
                aria-pressed={active}
                className={`equip-tool-chip${active ? " active" : ""}`}
                onClick={() => toggleTool(tool.id)}
              >
                <span className="equip-check-dot">
                  {active && <Icon name="check" size={11} />}
                </span>
                <span>
                  <strong>{tool.label}</strong>
                  <small>{tool.desc}</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="equip-section">
        <span className="chooser-filter-label">3. 长期忌口与过敏原（全站选菜、智能排一周自动避开）</span>
        <div className="pill-options">
          {avoidanceCatalog.map((item) => {
            const active = (draft.avoidances ?? []).includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className={active ? "active" : ""}
                onClick={() => toggleAvoidance(item.id)}
              >
                {active && <Icon name="check" size={12} />}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function KitchenEquipmentBar({
  compatibleCount,
  totalCount,
  strictOnly,
  onToggleStrict,
  title = "我的锅具与工具",
}: {
  compatibleCount?: number;
  totalCount?: number;
  strictOnly?: boolean;
  onToggleStrict?: (next: boolean) => void;
  title?: string;
}) {
  const {
    state: { equipment },
    ready,
    setEquipment,
  } = useKitchen();

  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState<KitchenEquipment | null>(null);

  const isOpen = expanded || (ready && !equipment.configured);
  const activeDraft = draft ?? equipment;
  const oilHint = getWokOilAdvice(equipment);

  function openEditor() {
    setDraft(equipment);
    setExpanded(true);
  }

  function saveDraft() {
    if (activeDraft.cookware.length === 0) return;
    setEquipment({ ...activeDraft, configured: true });
    setDraft(null);
    setExpanded(false);
  }

  return (
    <section
      className={`panel equip-bar-panel${!equipment.configured && ready ? " needs-setup" : ""}`}
      aria-label="厨房锅具与工具设置"
    >
      <div className="equip-bar-top">
        <div className="equip-bar-copy">
          <div className="equip-bar-title-row">
            <span className="equip-bar-icon">
              <Icon name="pot" size={17} />
            </span>
            <strong>{title}</strong>
            {!equipment.configured && ready && (
              <span className="equip-first-badge">请先确认锅具，确保推荐菜做得出来</span>
            )}
          </div>
          <p className="equip-bar-summary">
            <span>{summarizeEquipment(equipment)}</span>
            {typeof compatibleCount === "number" && typeof totalCount === "number" && (
              <em>
                当前可做 <strong>{compatibleCount}</strong> / {totalCount} 道菜
              </em>
            )}
          </p>
          {oilHint && !isOpen && <small className="equip-oil-hint">{oilHint}</small>}
        </div>

        <div className="equip-bar-actions">
          {typeof strictOnly === "boolean" && onToggleStrict && (
            <label className="checkbox-pill">
              <input
                type="checkbox"
                checked={strictOnly}
                onChange={(e) => onToggleStrict(e.target.checked)}
              />
              <span>只推现有锅具能做的菜</span>
            </label>
          )}
          <button
            type="button"
            className="button outline small"
            onClick={() => (isOpen && equipment.configured ? setExpanded(false) : openEditor())}
          >
            <Icon name="sliders" size={14} />
            {isOpen && equipment.configured ? "收起设置" : "修改锅具 / 工具"}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="equip-bar-drawer">
          <EquipmentPickerBody draft={activeDraft} onChange={(next) => setDraft(next)} />
          <div className="equip-drawer-foot">
            {activeDraft.cookware.length === 0 ? (
              <span className="field-error">请至少选择 1 种锅具（如铁锅、平底锅或汤锅）。</span>
            ) : (
              <span className="muted" style={{ fontSize: 12.5 }}>
                设置会保存在本地，选菜、排一周菜单和加购物清单时都会自动校验你的锅具。
              </span>
            )}
            <div className="row-actions">
              {equipment.configured && (
                <button
                  type="button"
                  className="button outline small"
                  onClick={() => {
                    setDraft(null);
                    setExpanded(false);
                  }}
                >
                  取消
                </button>
              )}
              <button
                type="button"
                className="button dark small"
                disabled={!ready || activeDraft.cookware.length === 0}
                onClick={saveDraft}
              >
                <Icon name="check" size={14} /> 确认保存我的锅具与工具
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function EquipmentConfirmModal({
  open,
  actionTitle,
  dishes,
  onClose,
  onConfirm,
}: {
  open: boolean;
  actionTitle: string;
  dishes: readonly CheckableDish[];
  onClose: () => void;
  onConfirm: (compatibleDishIds: string[], nextEquipment: KitchenEquipment) => void;
}) {
  const {
    state: { equipment },
    setEquipment,
  } = useKitchen();

  const [draft, setDraft] = useState<KitchenEquipment>(equipment);

  if (!open) return null;

  const checks = dishes.map((dish) => ({
    dish,
    result: evaluateRecipeEquipment(dish, draft),
  }));
  const compatible = checks.filter((c) => c.result.compatible);
  const incompatible = checks.filter((c) => !c.result.compatible);

  function handleProceed(includeAll: boolean) {
    if (draft.cookware.length === 0) return;
    const saved: KitchenEquipment = { ...draft, configured: true };
    setEquipment(saved);
    const ids = includeAll ? dishes.map((d) => d.id) : compatible.map((c) => c.dish.id);
    onConfirm(ids, saved);
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="先确认你的锅具与工具"
      onClick={onClose}
    >
      <div className="settings-dialog equip-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="icon-btn modal-close" aria-label="关闭弹窗" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
        <span className="eyebrow">BEFORE YOU COOK OR SHOP</span>
        <h2>{actionTitle}</h2>
        <p className="muted">
          先确认你现在手边是大锅、铁锅、平底锅还是汤锅，以及有没有蒸锅等工具，避免食材买回来才发现缺锅具做不了。
        </p>

        <div style={{ marginTop: 14 }}>
          <EquipmentPickerBody draft={draft} onChange={setDraft} />
        </div>

        {dishes.length > 0 && (
          <div className={`equip-check-summary${incompatible.length > 0 ? " has-warn" : " all-ok"}`}>
            {incompatible.length === 0 ? (
              <p>
                <Icon name="circleCheck" size={16} />
                <span>
                  太好了！待加入的 <strong>{dishes.length}</strong> 道菜用你当前的锅具都能顺利做出来。
                </span>
              </p>
            ) : (
              <div>
                <p>
                  <Icon name="warning" size={16} />
                  <span>
                    以下 <strong>{incompatible.length}</strong> 道菜与你当前锅具不匹配：
                  </span>
                </p>
                <ul className="equip-warn-list">
                  {incompatible.map(({ dish, result }) => (
                    <li key={dish.id}>
                      <strong>{dish.title}</strong>：缺少 {result.missingRequired.join("、")}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="row-actions" style={{ marginTop: 16 }}>
          {incompatible.length > 0 && compatible.length > 0 ? (
            <>
              <button
                type="button"
                className="button dark"
                disabled={draft.cookware.length === 0}
                onClick={() => handleProceed(false)}
              >
                <Icon name="check" size={15} /> 仅加入做得出来的 {compatible.length} 道菜
              </button>
              <button
                type="button"
                className="button outline"
                disabled={draft.cookware.length === 0}
                onClick={() => handleProceed(true)}
              >
                全部仍加入
              </button>
            </>
          ) : (
            <button
              type="button"
              className="button dark"
              disabled={draft.cookware.length === 0 || (dishes.length > 0 && compatible.length === 0)}
              onClick={() => handleProceed(false)}
            >
              <Icon name="check" size={15} />
              {dishes.length > 0 && compatible.length === 0
                ? "当前锅具暂无法做这道菜（请勾选对应锅具）"
                : "确认锅具并继续"}
            </button>
          )}
          <button type="button" className="button outline" onClick={onClose}>
            取消
          </button>
        </div>
      </div>
    </div>
  );
}
