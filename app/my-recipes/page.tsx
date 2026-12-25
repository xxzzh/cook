import type { Metadata } from "next";
import { CustomRecipesStudio } from "@/components/custom-recipes";
import { PageHeader } from "@/components/page-ui";

export const metadata: Metadata = {
  title: "我的私房菜谱",
  description: "记录属于自己的家常改良配方，支持全屏灶台专注模式、购物清单与本地备份。",
};

export default function MyRecipesPage() {
  return (
    <div className="inner-page">
      <PageHeader
        icon="utensils"
        eyebrow="MY PERSONAL RECIPE BOOK"
        title="我的私房菜谱"
        description="把你改良顺手的拿手菜和家人秘方记在这里，随时开启全屏专注做菜模式。"
        theme="amber"
      />
      <CustomRecipesStudio />
    </div>
  );
}
