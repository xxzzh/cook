"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { cardGroups } from "@/data/cards";
import { tutorialIllustration } from "@/data/tutorials";
import type { Card, CardType } from "@/lib/types";
import { splitStepWithUnitHints } from "@/lib/units";

const groups = Object.entries(cardGroups) as [CardType, (typeof cardGroups)[CardType]][];

function AnnotatedText({ text, className }: { text: string; className?: string }) {
  const segments = splitStepWithUnitHints(text);
  return (
    <p className={className}>
      {segments.map((seg, index) =>
        seg.unitHint ? (
          <span key={index} className="unit-annotated">
            {seg.text}
            <span className="unit-inline-hint">（{seg.unitHint}）</span>
          </span>
        ) : (
          <span key={index}>{seg.text}</span>
        ),
      )}
    </p>
  );
}

export function ReferenceCards({ cards }: { cards: readonly (Card & { illustration: string })[] }) {
  const [filter, setFilter] = useState<CardType | "all">("all");
  return (
    <>
      <div className="tabs" aria-label="筛选速查卡" role="group">
        <button type="button" className="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          全部
        </button>
        {groups.map(([id, group]) => (
          <button
            type="button"
            className="button"
            key={id}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            <Icon name={group.icon} size={16} />
            {group.title}
          </button>
        ))}
      </div>

      {(filter === "all" || filter === "seasoning" || filter === "substitution") && (
        <div className="unit-banner">
          <Icon name="scale" size={16} />
          <span>
            <strong>量勺换算参考：</strong>1 茶匙 = 5 mL（细盐约 6 g、白糖约 4 g、淀粉约 3 g）· 1 汤匙 = 15 mL = 3 茶匙 · 1 小撮 ≈ 0.2–0.5 g
          </span>
        </div>
      )}

      <div className="reference-grid">
        {cards
          .filter((card) => filter === "all" || card.type === filter)
          .map((card) => {
            const group = cardGroups[card.type];
            return (
              <article className={`panel reference-card ${group.theme}`} key={card.id}>
                <div className="card-visual-frame">
                  <Image
                    src={tutorialIllustration(card.illustration)}
                    alt={card.title}
                    fill
                    sizes="(max-width: 760px) 92vw, 340px"
                  />
                </div>
                <span className="reference-label stage-number">
                  <Icon name={group.icon} size={16} />
                  {group.title}
                </span>
                <h2>{card.title}</h2>
                <AnnotatedText text={card.content} />
                <AnnotatedText text={card.action} className="card-action" />
              </article>
            );
          })}
      </div>
    </>
  );
}
