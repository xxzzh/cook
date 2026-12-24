import type { Metadata } from "next";
import { PageHeader } from "@/components/page-ui";
import { ReferenceCards } from "@/components/reference-cards";
import { cards } from "@/data/cards";
import { getCardIllustration } from "@/data/tutorials";

export const metadata: Metadata = { title: "厨房速查卡" };

export default function CardsPage() {
  const cardItems = cards.map((card) => ({ ...card, illustration: getCardIllustration(card.id) }));
  return (
    <div className="inner-page">
      <PageHeader
        icon="cards"
        eyebrow="QUICK REFERENCE CARDS"
        title="厨房速查卡"
        description="随时查阅火候判断信号、家常调味起始比例与缺料时的替代食材。"
        theme="amber"
      />
      <ReferenceCards cards={cardItems} />
    </div>
  );
}
