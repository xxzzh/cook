import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-ui";
import { ReviewWorkspace } from "@/components/review-workspace";
import { recipes } from "@/data";

export const metadata: Metadata = { title: "复盘记录" };

export default function ReviewsPage() {
  return (
    <div className="inner-page">
      <PageHeader
        icon="journal"
        eyebrow="COOKING JOURNAL"
        title="复盘记录"
        description="每做完一道菜记下一个观察和一个小改动，让下一次下厨越来越稳。"
        theme="violet"
      />
      <Suspense fallback={<p className="panel muted">正在读取复盘表单…</p>}>
        <ReviewWorkspace recipes={recipes.map(({ id, title }) => ({ id, title }))} />
      </Suspense>
    </div>
  );
}
