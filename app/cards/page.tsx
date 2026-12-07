import type { Metadata } from "next";
import { PageHeader } from "@/components/page-ui";
import { ReferenceCards } from "@/components/reference-cards";
import { cards } from "@/data/cards";

export const metadata: Metadata = { title: "厨房速查卡" };

export default function CardsPage() {
  return <div className="container inner-page"><PageHeader icon="cards" title="厨房速查卡" description="查火候信号、调味起始比例和能替手的食材。" theme="amber" /><ReferenceCards cards={cards} /></div>;
}
