"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icon";

const tabs: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "学习路线", icon: "map" },
  { href: "/cards", label: "速查卡", icon: "cards" },
  { href: "/reviews", label: "复盘记录", icon: "journal" },
  { href: "/shopping", label: "购物清单", icon: "bag" },
];

export function SiteNav() {
  const pathname = usePathname();
  const lessonPath = /^\/(skills|recipes|challenges)\//.test(pathname);
  return <header className="site-header">
    <div className="container header-inner">
      <Link className="brand" href="/" aria-label="灶台进化首页"><span className="brand-icon"><Icon name="flame" size={22} /></span><span>灶台进化</span></Link>
      <nav className="site-nav" aria-label="主导航">
        {tabs.map(({ href, label, icon }) => {
          const active = pathname === href || (href === "/" && lessonPath);
          return <Link key={href} href={href} className={active ? "active" : ""} aria-current={active ? (pathname === href ? "page" : "location") : undefined}><Icon name={icon} size={18} /><span>{label}</span></Link>;
        })}
      </nav>
      <Link className="safety-nav" href="/safety"><Icon name="shield" size={18} />厨房安全</Link>
    </div>
  </header>;
}
