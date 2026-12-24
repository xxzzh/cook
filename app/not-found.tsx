import { EmptyState } from "@/components/page-ui";

export default function NotFound() {
  return (
    <div className="inner-page">
      <section className="panel">
        <h1 className="sr-only">页面未找到</h1>
        <EmptyState
          icon="map"
          title="这一页找不到了"
          description="回到学习概览或学习路线，继续你的厨房进化之旅。"
          href="/"
          action="返回学习概览"
        />
      </section>
    </div>
  );
}
