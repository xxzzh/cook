import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/app-shell";
import { PwaRegister } from "@/components/pwa-register";
import { orderedSkills, recipes } from "@/data";
import { KitchenProvider } from "@/lib/storage";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: { default: "灶台进化 · 让下厨，成为日常", template: "%s · 灶台进化" },
  description: `从第一次安全开火到独立端出一桌热饭，涵盖中餐、西餐、日餐 ${recipes.length} 道菜谱、智能一周排菜与灶台专注模式。`,
  manifest: `${basePath}/manifest.webmanifest`,
};

export const viewport: Viewport = {
  themeColor: "#f7f6f2",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <PwaRegister />
        <KitchenProvider>
          <AppShell totalSkills={orderedSkills.length} totalRecipes={recipes.length}>
            {children}
          </AppShell>
        </KitchenProvider>
      </body>
    </html>
  );
}
