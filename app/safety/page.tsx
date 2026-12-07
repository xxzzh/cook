import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import { PageHeader } from "@/components/page-ui";
import { TutorialVideo } from "@/components/tutorial-video";
import { safetyTopics } from "@/data/safety";
import { getTutorial } from "@/data/tutorials";

export const metadata: Metadata = { title: "厨房安全指南" };

export default function SafetyPage() {
  return <div className="container inner-page"><PageHeader icon="shield" title="厨房安全指南" description="开火、用刀、判断熟度和保存食物前，先确认怎么做才安全。" />
    <div className="reference-grid safety-grid">{safetyTopics.map(({ id, title, icon, detail, sources }) => <section className={`panel reference-card ${icon === "flame" ? "rose" : "amber"}`} key={id}>
      <h2 className="safety-topic-title"><Icon name={icon} size={22} />{title}</h2><p>{detail}</p>
      <TutorialVideo tutorial={getTutorial("safety", id)} title={title} compact />
      <div className="sources">{sources.map((source) => <a className="text-link" key={source.href} href={source.href} target="_blank" rel="noreferrer">{source.label}<Icon name="arrow" size={14} /></a>)}</div>
    </section>)}</div>
  </div>;
}
