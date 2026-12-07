import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/page-ui";
import { ReviewWorkspace } from "@/components/review-workspace";
import { recipes } from "@/data";

export const metadata: Metadata = { title: "复盘记录" };

export default function ReviewsPage() {
  return <div className="container inner-page"><PageHeader icon="journal" title="复盘记录" description="记下一个观察和一个改动，让下一餐有迹可循。" theme="violet" />
    <Suspense fallback={<p className="panel muted">正在读取复盘表单…</p>}><ReviewWorkspace recipes={recipes.map(({ id, title }) => ({ id, title }))} /></Suspense>
  </div>;
}
