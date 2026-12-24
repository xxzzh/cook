import type { Metadata } from "next";
import { PageHeader } from "@/components/page-ui";
import { PantryGuide } from "@/components/pantry-guide";

export const metadata: Metadata = {
  title: "厨房基础图鉴",
  description: "一页搞懂常见锅具、中/西/日基础调味品、豆腐分类与蔬肉安全保鲜常识。",
};

export default function PantryPage() {
  return (
    <div className="inner-page">
      <PageHeader
        icon="book"
        eyebrow="KITCHEN ENCYCLOPEDIA"
        title="厨房基础图鉴"
        description="把新手最容易踩坑的锅具养护、调味区别与备料保鲜常识浓缩成一页随时可查。"
        theme="sage"
      />
      <PantryGuide />
    </div>
  );
}
