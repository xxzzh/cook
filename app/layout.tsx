import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SiteNav } from "@/components/site-nav";
import { KitchenProvider } from "@/lib/storage";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "灶台进化 · 小白的第一堂炒菜课", template: "%s · 灶台进化" },
  description: "从安全开火到一荤一素一汤，按关练习炒菜、火候和调味。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>
    <a className="skip-link" href="#main">跳到主内容</a>
    <SiteNav />
    <KitchenProvider><main id="main">{children}</main></KitchenProvider>
    <footer className="site-footer"><div className="container footer-inner">
      <span><Icon name="flame" size={17} />灶台进化</span>
      <Link href="/safety"><Icon name="shield" size={16} />厨房安全指南</Link>
    </div></footer>
  </body></html>;
}
