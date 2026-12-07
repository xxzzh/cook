"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";
import { TutorialVideo } from "@/components/tutorial-video";
import { cardGroups } from "@/data/cards";
import type { Tutorial } from "@/data/tutorials";
import type { Card, CardType } from "@/lib/types";

const groups = Object.entries(cardGroups) as [CardType, typeof cardGroups[CardType]][];

export function ReferenceCards({ cards }: { cards: readonly (Card & { tutorial: Tutorial })[] }) {
  const [filter, setFilter] = useState<CardType | "all">("all");
  return <>
    <div className="tabs" aria-label="筛选速查卡" role="group">
      <button type="button" className="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>全部</button>
      {groups.map(([id, group]) => <button type="button" className="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}><Icon name={group.icon} size={16} />{group.title}</button>)}
    </div>
    <div className="reference-grid">{cards.filter((card) => filter === "all" || card.type === filter).map((card) => {
      const group = cardGroups[card.type];
      return <article className={`panel reference-card ${group.theme}`} key={card.id}>
        <span className="reference-label stage-number"><Icon name={group.icon} size={17} />{group.title}</span>
        <h2>{card.title}</h2><TutorialVideo tutorial={card.tutorial} title={card.title} compact />
        <p>{card.content}</p><p className="card-action">{card.action}</p>
      </article>;
    })}</div>
  </>;
}
