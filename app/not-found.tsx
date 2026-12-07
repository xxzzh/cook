import { EmptyState } from "@/components/page-ui";

export default function NotFound() {
  return <div className="container inner-page"><section className="panel"><h1 className="sr-only">页面未找到</h1><EmptyState icon="map" title="这一页找不到了" description="回到学习路线，从你的关卡继续。" href="/" action="返回学习路线" /></section></div>;
}
