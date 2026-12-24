import type { Metadata } from "next";
import { PageHeader } from "@/components/page-ui";
import { ShoppingList } from "@/components/shopping-list";
import { recipes } from "@/data";

export const metadata: Metadata = { title: "购物清单" };

export default function ShoppingPage() {
  return (
    <div className="inner-page">
      <PageHeader
        icon="bag"
        eyebrow="MARKET CHECKLIST"
        title="购物清单"
        description="按菜谱一键备齐食材，也可随时手动补充，买到一项就勾一项。"
        theme="sage"
      />
      <ShoppingList titles={Object.fromEntries(recipes.map(({ id, title }) => [id, title]))} />
    </div>
  );
}
