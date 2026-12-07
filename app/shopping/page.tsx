import type { Metadata } from "next";
import { PageHeader } from "@/components/page-ui";
import { ShoppingList } from "@/components/shopping-list";
import { recipes } from "@/data";

export const metadata: Metadata = { title: "购物清单" };

export default function ShoppingPage() {
  return <div className="container inner-page"><PageHeader icon="bag" title="购物清单" description="按菜谱备齐食材，买到一项就勾一项。" theme="sage" />
    <ShoppingList titles={Object.fromEntries(recipes.map(({ id, title }) => [id, title]))} />
  </div>;
}
