import type { Metadata } from "next";
import { PageHeader } from "@/components/page-ui";
import { ReferenceCards } from "@/components/reference-cards";
import { cards } from "@/data/cards";
import { getTutorial } from "@/data/tutorials";

export const metadata: Metadata = { title: "厨房速查卡" };

export default function CardsPage() {
  const cardLessons = cards.map((card) => ({ ...card, tutorial: getTutorial("card", card.id) }));
  return <div className="container inner-page"><PageHeader icon="cards" title="厨房速查卡" description="查火候信号、调味起始比例和能替手的食材。" theme="amber" /><ReferenceCards cards={cardLessons} /></div>;
}
