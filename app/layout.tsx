import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { orderedSkills, recipes } from "@/data";
import { getGlobalSearchItems } from "@/lib/search-index";
import { KitchenProvider } from "@/lib/storage";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "灶台进化 · 让下厨，成为日常", template: "%s · 灶台进化" },
  description: "从第一次安全开火到独立端出一荤一素一汤，按阶段练习炒菜、火候与调味。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const searchItems = getGlobalSearchItems();
  return (
    <html lang="zh-CN">
      <body>
        <KitchenProvider>
          <AppShell
            searchItems={searchItems}
            totalSkills={orderedSkills.length}
            totalRecipes={recipes.length}
          >
            {children}
          </AppShell>
        </KitchenProvider>
      </body>
    </html>
  );
}
