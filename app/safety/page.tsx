import type { Metadata } from "next";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { PageHeader } from "@/components/page-ui";
import { safetyTopics } from "@/data/safety";
import { getSafetyIllustration, tutorialIllustration } from "@/data/tutorials";

export const metadata: Metadata = { title: "厨房安全指南" };

function normalizeSafetyDetail(id: string, detail: string) {
  if (id === "oil-fire") {
    return detail.replace("（台湾 119）", "（中国大陆及台湾均为 119，香港 999）");
  }
  return detail;
}

export default function SafetyPage() {
  return (
    <div className="inner-page">
      <PageHeader
        icon="shield"
        eyebrow="KITCHEN SAFETY FIRST"
        title="厨房安全指南"
        description="开火、用刀、生熟分开、判断熟度与冷藏保存前，先确认最安全可靠的做法。"
        theme="rose"
      />
      <div className="reference-grid safety-grid">
        {safetyTopics.map(({ id, title, icon, detail, sources }) => (
          <section className={`panel reference-card ${icon === "flame" ? "rose" : "amber"}`} key={id}>
            <div className="card-visual-frame safety-visual-frame">
              <Image
                src={tutorialIllustration(getSafetyIllustration(id))}
                alt={title}
                fill
                sizes="(max-width: 760px) 92vw, 480px"
              />
            </div>
            <h2 className="safety-topic-title">
              <Icon name={icon} size={20} />
              {title}
            </h2>
            <p>{normalizeSafetyDetail(id, detail)}</p>
            <div className="sources">
              {sources.map((source) => (
                <a className="text-link" key={source.href} href={source.href} target="_blank" rel="noreferrer">
                  {source.label}
                  <Icon name="arrow" size={14} />
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="panel safety-faq-card" aria-labelledby="safety-faq-title">
        <h2 className="panel-title" id="safety-faq-title">
          <Icon name="sparkles" size={19} />
          新手最常问的两个安全习惯
        </h2>
        <div className="safety-faq-grid">
          <div>
            <h3>为什么课程建议“不直接在水龙头下冲洗生鸡肉”？</h3>
            <p>
              在水流下冲洗生禽肉容易把肉表面的致病菌随水花飞溅到水槽、台面和周边餐具上，引起交叉污染。表面水分用厨房纸轻按吸干即可；若需去血水，可改用冷水盆浸泡轻捞或沸水焯水后再彻底清洗器皿。
            </p>
          </div>
          <div>
            <h3>家里暂时没有食品温度计怎么办？</h3>
            <p>
              温度计是最可靠的标准（十几元即可备一支探针温度计）。在添置前，务必把肉块切得大小均匀并小火多留一点熟透时间：切开最厚一块确认中心无生粉红肉芯、流出清澈肉汁而非血水，再出锅食用。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
