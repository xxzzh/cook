import type { Stage } from "@/lib/types";

export const stages = [
  { id: "survival", level: 0, title: "厨房生存", goal: "安全、从容地开始第一餐", description: "认识厨房，建立每次开火前的安全习惯。", theme: "rose", skillIds: ["stove", "tools", "measure", "separate", "cleanup"] },
  { id: "basics", level: 1, title: "基础操作", goal: "把四个基本动作做熟", description: "从切得均匀到炒出脆嫩，练出基本手感。", theme: "sage", skillIds: ["knife", "blanch", "egg", "greens"] },
  { id: "seasoning", level: 2, title: "火候与调味", goal: "看得懂锅，也调得准味", description: "读懂锅里的信号，练习加热和调味的顺序。", theme: "amber", skillIds: ["preheat", "aromatics", "salt", "balance"] },
  { id: "methods", level: 3, title: "基础烹饪法", goal: "按食材选做法", description: "用熟悉的动作完成炒、煎、煮、蒸。", theme: "violet", skillIds: ["stir-fry", "pan-fry", "simmer", "steam"] },
  { id: "meal", level: 4, title: "组合实战与复盘", goal: "独立端出一荤一素一汤", description: "排好三道菜的先后，把每次经验变成下一次的改变。", theme: "blue", skillIds: ["prep", "sequence", "reflect", "iterate"] },
] satisfies Stage[];
