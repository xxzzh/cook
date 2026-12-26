import type {
  CustomRecipe,
  DayKey,
  DietaryAvoidId,
  MealMember,
  MealSlot,
  SharedWeeklySchedule,
  WeeklyPlan,
} from "@/lib/types";

const orderedDays: readonly DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const orderedSlots: readonly MealSlot[] = ["breakfast", "lunch", "dinner"];
const avoidOrder: readonly DietaryAvoidId[] = ["seafood", "pork", "beef", "dairy", "peanuts", "spicy"];

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const b64 =
    typeof btoa === "function" ? btoa(binary) : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(token: string): string | null {
  try {
    const norm = token.replace(/-/g, "+").replace(/_/g, "/");
    const padded = norm + "=".repeat((4 - (norm.length % 4)) % 4);
    let bytes: Uint8Array;
    if (typeof atob === "function") {
      const bin = atob(padded);
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } else {
      bytes = Uint8Array.from(Buffer.from(padded, "base64"));
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export type SharedWeeklyPlanPayload = {
  plan: WeeklyPlan;
  servings: number;
};

export function encodeWeeklyPlanShare(
  plan: WeeklyPlan,
  servings = 2,
  recipeIdList?: readonly string[],
): string {
  // v2 ultra-short format when recipeIdList is given: maps built-in IDs to base36 indices (~95 bytes total URL!)
  const s = Math.min(6, Math.max(1, Math.round(servings)));
  if (recipeIdList && recipeIdList.length > 0) {
    const indexMap = new Map(recipeIdList.map((id, idx) => [id, idx.toString(36)]));
    const body = orderedDays
      .map((k) =>
        plan[k]
          .map((id) => {
            const idxCode = indexMap.get(id);
            return idxCode !== undefined ? idxCode : `~${id}`;
          })
          .join(","),
      )
      .join(";");
    return `2.${s}.${body}`;
  }
  const body = orderedDays.map((k) => plan[k].join(",")).join(";");
  return toBase64Url(`1|${s}|${body}`);
}

export function decodeWeeklyPlanShare(
  token: string,
  recipeIdList?: readonly string[],
): SharedWeeklyPlanPayload | null {
  const trimmed = token.trim();
  if (!trimmed) return null;

  // v2 ultra-short readable format: "2.<servings>.<mon>;<tue>;...;<sun>"
  if (trimmed.startsWith("2.") && recipeIdList && recipeIdList.length > 0) {
    const firstDot = trimmed.indexOf(".");
    const secondDot = trimmed.indexOf(".", firstDot + 1);
    if (secondDot < 0) return null;
    const servingsNum = Number(trimmed.slice(firstDot + 1, secondDot));
    const dayChunks = trimmed.slice(secondDot + 1).split(";");
    if (!Number.isFinite(servingsNum) || dayChunks.length !== 7) return null;
    const plan: WeeklyPlan = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
    for (let i = 0; i < 7; i++) {
      plan[orderedDays[i]] = dayChunks[i]
        ? dayChunks[i]
            .split(",")
            .map((tok) => {
              const t = tok.trim();
              if (!t) return "";
              if (t.startsWith("~")) return t.slice(1);
              const idx = Number.parseInt(t, 36);
              return Number.isInteger(idx) && idx >= 0 && idx < recipeIdList.length
                ? recipeIdList[idx]
                : "";
            })
            .filter(Boolean)
            .slice(0, 8)
        : [];
    }
    return { plan, servings: Math.min(6, Math.max(1, Math.round(servingsNum))) };
  }

  const raw = fromBase64Url(trimmed);
  if (!raw) return null;

  // Compact delimiter format v1
  if (raw.startsWith("1|")) {
    const parts = raw.split("|");
    if (parts.length !== 3) return null;
    const servingsNum = Number(parts[1]);
    const dayChunks = parts[2].split(";");
    if (!Number.isFinite(servingsNum) || dayChunks.length !== 7) return null;
    const plan: WeeklyPlan = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
    for (let i = 0; i < 7; i++) {
      plan[orderedDays[i]] = dayChunks[i]
        ? dayChunks[i]
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean)
            .slice(0, 8)
        : [];
    }
    return { plan, servings: Math.min(6, Math.max(1, Math.round(servingsNum))) };
  }

  // Fallback JSON format
  try {
    const parsed = JSON.parse(raw) as { v?: number; s?: number; d?: unknown };
    if (parsed?.v !== 1 || !Array.isArray(parsed.d) || parsed.d.length !== 7) return null;
    const plan: WeeklyPlan = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
    for (let i = 0; i < 7; i++) {
      const list = parsed.d[i];
      plan[orderedDays[i]] = Array.isArray(list)
        ? list.filter((x): x is string => typeof x === "string" && x.length > 0).slice(0, 8)
        : [];
    }
    const servings = typeof parsed.s === "number" && parsed.s >= 1 && parsed.s <= 6 ? Math.round(parsed.s) : 2;
    return { plan, servings };
  } catch {
    return null;
  }
}

export type SharedCustomRecipeDraft = Omit<CustomRecipe, "id" | "createdAt">;

/**
 * Compact v3 format for Multi-Member Shared Weekly Schedule (早/午/晚 × 1..6 members):
 * "3.<members>|<day0>;<day1>;...;<day6>"
 * Keeps a full multi-member schedule crisp and QR-scannable!
 */
export function encodeSharedScheduleShare(
  schedule: SharedWeeklySchedule,
  recipeIdList?: readonly string[],
): string {
  const indexMap = recipeIdList ? new Map(recipeIdList.map((id, idx) => [id, idx.toString(36)])) : null;
  const memberIds = schedule.members.map((m) => m.id);

  const membersPart = schedule.members
    .map((m) => {
      let avoidMask = 0;
      m.avoidances.forEach((a) => {
        const bit = avoidOrder.indexOf(a);
        if (bit >= 0) avoidMask |= 1 << bit;
      });
      const isDefaultName = m.name === `成员 ${m.id}`;
      const namePart = isDefaultName ? "" : `:${encodeURIComponent(m.name)}`;
      return `${m.id}:${avoidMask.toString(36)}:${Math.round(m.dailyKcalTarget / 50).toString(36)}${namePart}`;
    })
    .join(",");

  const daysPart = orderedDays
    .map((day) =>
      orderedSlots
        .map((slot) =>
          schedule.days[day][slot]
            .map((entry) => {
              const rCode = indexMap?.get(entry.recipeId) ?? `~${entry.recipeId}`;
              let mask = 0;
              entry.eaters.forEach((eid) => {
                const idx = memberIds.indexOf(eid);
                if (idx >= 0) mask |= 1 << idx;
              });
              const mCode = mask.toString(36);
              return entry.servings === entry.eaters.length
                ? `${rCode}.${mCode}`
                : `${rCode}.${mCode}.${entry.servings}`;
            })
            .join(","),
        )
        .join("/"),
    )
    .join(";");

  return `3.${membersPart}~${daysPart}`;
}

export function decodeSharedScheduleShare(
  token: string,
  recipeIdList?: readonly string[],
): SharedWeeklySchedule | null {
  const trimmed = token.trim();
  if (!trimmed.startsWith("3.")) return null;

  const body = trimmed.slice(2);
  const tildeIdx = body.indexOf("~");
  if (tildeIdx < 0) return null;

  const membersRaw = body.slice(0, tildeIdx).split(",").filter(Boolean);
  const daysRaw = body.slice(tildeIdx + 1).split(";");
  if (membersRaw.length === 0 || daysRaw.length !== 7) return null;

  const members: MealMember[] = membersRaw.slice(0, 6).map((chunk, idx) => {
    const parts = chunk.split(":");
    const id = parts[0] || String.fromCharCode(65 + idx);
    const avoidMask = Number.parseInt(parts[1] || "0", 36) || 0;
    const kcalUnits = Number.parseInt(parts[2] || "0", 36) || 34;
    let name = `成员 ${id}`;
    if (parts[3]) {
      try {
        name = decodeURIComponent(parts.slice(3).join(":"));
      } catch {
        name = `成员 ${id}`;
      }
    }
    const avoidances: DietaryAvoidId[] = [];
    avoidOrder.forEach((a, bit) => {
      if ((avoidMask & (1 << bit)) !== 0) avoidances.push(a);
    });
    return {
      id,
      name,
      tone: idx % 6,
      seriesId: "balanced-all",
      avoidances,
      dailyKcalTarget: Math.min(4500, Math.max(800, kcalUnits * 50)),
    };
  });

  const days = {} as SharedWeeklySchedule["days"];
  const now = Date.now();
  for (let dIdx = 0; dIdx < 7; dIdx++) {
    const day = orderedDays[dIdx];
    const slotChunks = daysRaw[dIdx].split("/");
    const daySlots = { breakfast: [], lunch: [], dinner: [] } as SharedWeeklySchedule["days"][DayKey];

    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const slot = orderedSlots[sIdx];
      const entriesRaw = (slotChunks[sIdx] || "").split(",").filter(Boolean);
      entriesRaw.forEach((tok, eIdx) => {
        const parts = tok.split(".");
        if (parts.length < 2) return;
        let recipeId = "";
        if (parts[0].startsWith("~")) {
          recipeId = parts[0].slice(1);
        } else if (recipeIdList) {
          const rIdx = Number.parseInt(parts[0], 36);
          if (Number.isInteger(rIdx) && rIdx >= 0 && rIdx < recipeIdList.length) {
            recipeId = recipeIdList[rIdx];
          }
        }
        if (!recipeId) return;
        const mask = Number.parseInt(parts[1], 36) || 0;
        const eaters: string[] = [];
        members.forEach((m, mIdx) => {
          if ((mask & (1 << mIdx)) !== 0) eaters.push(m.id);
        });
        if (eaters.length === 0) return;
        const servings = parts[2] ? Math.min(12, Math.max(1, Number(parts[2]) || eaters.length)) : eaters.length;
        daySlots[slot].push({
          entryId: `${day}-${slot}-${recipeId}-s${eIdx}`,
          recipeId,
          eaters,
          servings,
          updatedAt: now,
        });
      });
    }
    days[day] = daySlots;
  }

  return { members, days };
}

export function encodeCustomRecipeShare(recipe: SharedCustomRecipeDraft): string {
  const compact = {
    v: 1,
    t: recipe.title,
    g: recipe.tag,
    m: recipe.timeMinutes,
    s: recipe.servings,
    n: recipe.notes,
    i: recipe.ingredients.map((item) => [item.name, item.amount]),
    p: recipe.steps.map((step) => [step.phase, step.text, step.successSignal, step.timerSeconds ?? 0]),
  };
  return toBase64Url(JSON.stringify(compact));
}

export function decodeCustomRecipeShare(token: string): SharedCustomRecipeDraft | null {
  const raw = fromBase64Url(token.trim());
  if (!raw) return null;
  try {
    const obj = JSON.parse(raw) as Record<string, unknown>;
    if (obj?.v !== 1 || typeof obj.t !== "string" || !obj.t.trim()) return null;
    if (!Array.isArray(obj.i) || !Array.isArray(obj.p)) return null;
    const ingredients = obj.i
      .filter((row): row is [string, string] => Array.isArray(row) && typeof row[0] === "string")
      .map(([name, amount]) => ({ name: name.trim(), amount: String(amount ?? "适量").trim() || "适量" }))
      .filter((x) => x.name);
    const steps = obj.p
      .filter((row): row is [string, string, string, number] => Array.isArray(row) && typeof row[1] === "string")
      .map(([phase, text, signal, timer], idx) => ({
        phase: String(phase || `第 ${idx + 1} 步`).trim(),
        text: String(text).trim(),
        successSignal: String(signal || "状态达标即可进入下一步。").trim(),
        timerSeconds: typeof timer === "number" && timer > 0 ? Math.round(timer) : undefined,
      }))
      .filter((x) => x.text);
    if (ingredients.length === 0 || steps.length === 0) return null;
    return {
      title: obj.t.trim(),
      tag: typeof obj.g === "string" ? obj.g : "家常私房",
      timeMinutes: typeof obj.m === "number" && obj.m > 0 ? Math.round(obj.m) : 15,
      servings: typeof obj.s === "number" && obj.s > 0 ? Math.round(obj.s) : 2,
      notes: typeof obj.n === "string" ? obj.n : "",
      ingredients,
      steps,
    };
  } catch {
    return null;
  }
}
