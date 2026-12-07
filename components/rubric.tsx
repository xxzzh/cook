"use client";

import { useState } from "react";
import type { Challenge } from "@/lib/types";

export function Rubric({ items }: { items: Challenge["rubric"] }) {
  const [scores, setScores] = useState<Record<string, number>>({});
  const total = Object.values(scores).reduce((sum, value) => sum + value, 0);
  const max = items.reduce((sum, item) => sum + item.points, 0);
  return <>
    <p className="muted">按结果评分。0 分未做到，1 分部分做到，满分完全做到。安全项有缺漏时先复练。</p>
    <p className="rubric-total" role="status">自评分数 {total} / {max} 分</p>
    <dl className="rubric">{items.map(({ criterion, points, evidence }, index) => <div className="rubric-row" key={criterion}>
      <dt><label htmlFor={`score-${index}`}><strong>{criterion}</strong></label><small id={`evidence-${index}`}>{evidence}</small></dt>
      <dd><select id={`score-${index}`} aria-describedby={`evidence-${index}`} value={scores[criterion] ?? 0} onChange={(event) => setScores((previous) => ({ ...previous, [criterion]: Number(event.target.value) }))}>
        {Array.from({ length: points + 1 }, (_, score) => <option key={score} value={score}>{score} 分</option>)}
      </select></dd>
    </div>)}</dl>
  </>;
}
