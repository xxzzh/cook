import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";

export function PageHeader({ icon, title, description, theme = "rose" }: { icon: IconName; title: string; description: string; theme?: string }) {
  return <header className={`page-heading ${theme}`}>
    <span className="heading-icon"><Icon name={icon} size={27} /></span>
    <h1>{title}</h1><p>{description}</p>
  </header>;
}

export function Breadcrumb({ label = "学习路线", href = "/#roadmap" }: { label?: string; href?: string }) {
  return <Link className="breadcrumb" href={href}><Icon name="back" size={16} />{label}</Link>;
}

export function Panel({ title, icon, className = "", children, id }: { title: string; icon: IconName; className?: string; children: ReactNode; id?: string }) {
  return <section id={id} className={`panel ${className}`}><h2 className="panel-title"><Icon name={icon} size={20} />{title}</h2>{children}</section>;
}

export function TextList({ items, checked = false }: { items: readonly string[]; checked?: boolean }) {
  return <ul className={checked ? "text-list checked-list" : "text-list"}>{items.map((item) => <li key={item}>{checked && <Icon name="check" size={17} />}{item}</li>)}</ul>;
}

export function EmptyState({ icon, title, description, href, action }: { icon: IconName; title: string; description: string; href?: string; action?: string }) {
  return <div className="empty-state"><span className="heading-icon"><Icon name={icon} size={24} /></span><h3>{title}</h3><p>{description}</p>
    {href && action && <Link className="button secondary" href={href}>{action}<Icon name="arrow" size={17} /></Link>}
  </div>;
}
