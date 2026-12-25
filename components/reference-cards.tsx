"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { cardGroups } from "@/data/cards";
import { rescueCases, rescueCategories, type RescueCategory } from "@/data/rescue-guide";
import { tutorialIllustration } from "@/data/tutorials";
import type { Card, CardType } from "@/lib/types";
import { splitStepWithUnitHints } from "@/lib/units";

const groups = Object.entries(cardGroups) as [CardType, (typeof cardGroups)[CardType]][];
const rescueGroupList = Object.entries(rescueCategories) as [RescueCategory, string][];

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
  const [filter, setFilter] = useState<CardType | "all" | "rescue">("all");
  const [rescueFilter, setRescueFilter] = useState<RescueCategory | "all">("all");

  const visibleRescue = rescueCases.filter(
    (item) => rescueFilter === "all" || item.category === rescueFilter,
  );

  return (
    <>
      <div className="tabs" aria-label="筛选速查卡" role="group">
        <button type="button" className="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
          全部速查卡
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
        <button
          type="button"
          className="button"
          aria-pressed={filter === "rescue"}
          onClick={() => setFilter("rescue")}
        >
          <Icon name="warning" size={16} />
          翻车急救箱 ({rescueCases.length})
        </button>
      </div>

      {filter !== "rescue" && (filter === "all" || filter === "seasoning" || filter === "substitution") && (
        <div className="unit-banner">
          <Icon name="scale" size={16} />
          <span>
            <strong>量勺换算参考：</strong>1 茶匙 = 5 mL（细盐约 6 g、白糖约 4 g、淀粉约 3 g）· 1 汤匙 = 15 mL = 3 茶匙 · 1 小撮 ≈ 0.2–0.5 g
          </span>
        </div>
      )}

      {filter !== "rescue" && (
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
      )}

      {(filter === "all" || filter === "rescue") && (
        <section id="rescue" className="rescue-section" aria-labelledby="rescue-heading">
          <div className="section-title rescue-section-head">
            <div>
              <span className="eyebrow">COOKING TROUBLESHOOTING</span>
              <h2 id="rescue-heading">翻车急救箱 · 10 秒当场补救</h2>
              <p>炒到一半变咸、粘锅、出水或豆腐碎了别慌，按症状看第一行立刻救场。</p>
            </div>
            <div className="pill-options">
              <button
                type="button"
                className={rescueFilter === "all" ? "active" : ""}
                onClick={() => setRescueFilter("all")}
              >
                全部症状
              </button>
              {rescueGroupList.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={rescueFilter === key ? "active" : ""}
                  onClick={() => setRescueFilter(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="rescue-grid">
            {visibleRescue.map((item) => (
              <article key={item.id} id={`rescue-${item.id}`} className="panel rescue-card">
                <span className="rescue-cat-tag">{rescueCategories[item.category]}</span>
                <h3>{item.symptom}</h3>
                <div className="rescue-fix-box">
                  <strong>
                    <Icon name="sparkles" size={14} /> 当下立刻救场
                  </strong>
                  <AnnotatedText text={item.immediateFix} />
                </div>
                <p className="rescue-meta">
                  <strong>原因：</strong>
                  {item.why}
                </p>
                <p className="rescue-meta">
                  <strong>下次根治：</strong>
                  {item.nextTime}
                </p>
                <Link href={item.relatedHref} className="text-button rescue-link">
                  {item.relatedLabel} <Icon name="arrow" size={14} />
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
