"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ImageLightbox } from "@/components/image-lightbox";
import { pantryEntries, pantrySections, type PantrySectionId } from "@/data/pantry-guide";
import { tutorialIllustration } from "@/data/tutorials";

export function PantryGuide() {
  const [section, setSection] = useState<"all" | PantrySectionId>("all");
  const [query, setQuery] = useState("");
  const [zoomed, setZoomed] = useState<{ src: string; alt: string; caption: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pantryEntries.filter((entry) => {
      if (section !== "all" && entry.section !== section) return false;
      if (!q) return true;
      const haystack = `${entry.title} ${entry.subtitle} ${entry.summary} ${entry.bestFor} ${entry.keyTip} ${entry.avoid}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [section, query]);

  const activeSectionMeta = pantrySections.find((s) => s.id === section);

  return (
    <div className="pantry-page">
      <div className="catalog-toolbar">
        <div className="pill-options" role="tablist" aria-label="图鉴分类">
          <button
            type="button"
            role="tab"
            aria-selected={section === "all"}
            className={section === "all" ? "active" : ""}
            onClick={() => setSection("all")}
          >
            全部词条 ({pantryEntries.length})
          </button>
          {pantrySections.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={section === item.id}
              className={section === item.id ? "active" : ""}
              onClick={() => setSection(item.id)}
            >
              {item.title}
            </button>
          ))}
        </div>

        <div className="catalog-search">
          <Icon name="search" size={15} />
          <input
            type="search"
            placeholder="搜锅具、生抽、味噌、解冻…"
            aria-label="搜索厨房基础图鉴"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" aria-label="清除搜索" onClick={() => setQuery("")}>
              <Icon name="close" size={13} />
            </button>
          )}
        </div>
      </div>

      {activeSectionMeta && <p className="pantry-section-desc">{activeSectionMeta.description}</p>}

      {(section === "all" || section === "cookware" || section === "seasonings") && !query.trim() && (
        <section className="panel wok-oil-showcase" aria-labelledby="wok-oil-title">
          <div className="wok-oil-head">
            <div>
              <span className="eyebrow">IRON WOK OIL VOLUME GUIDE</span>
              <h2 id="wok-oil-title">不同尺寸铁锅 · 10 mL 油到底有多少？</h2>
              <p>
                菜谱里常写的 2 茶匙（约 10 mL）在 24 cm 平底锅里很充裕，但倒进 32–36 cm 弧底铁锅只占锅径约 1/4，视觉上会显得极少。用下面两张对照图，一眼看清实际油面和铁锅顺手油位。
              </p>
            </div>
          </div>
          <div className="wok-oil-visuals">
            {[
              {
                src: tutorialIllustration("wok-oil-photo"),
                alt: "28 cm、32 cm、36 cm 三口不同尺寸铁锅中各倒入相同 10 mL 食用油的实拍视觉对比",
                caption: "实拍视角对比（左→右：28 cm / 32 cm / 36 cm 铁锅）：同样约 10 mL 油，锅越大看起来越少。",
                width: 1280,
                height: 720,
              },
              {
                src: tutorialIllustration("wok-oil-guide"),
                alt: "24/28/32/36 cm 铁锅对应 10 mL、15 mL、30 mL 的精确俯视油圈直径与 32 cm 剖面油位高度图",
                caption: "俯视比例与 32 cm 弧底剖面油位：铁锅新手常规炒一盘菜，推荐 12–15 mL（约 1 汤匙 / 掌心宽油面）。",
                width: 1440,
                height: 880,
              },
            ].map((item) => (
              <figure key={item.src}>
                <button
                  type="button"
                  className="zoomable-img-btn"
                  aria-label={`点击放大查看：${item.alt}`}
                  onClick={() => setZoomed(item)}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    sizes="(max-width: 900px) 94vw, 580px"
                  />
                  <span className="zoom-badge">
                    <Icon name="search" size={12} /> 点击放大
                  </span>
                </button>
                <figcaption>{item.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {filtered.length > 0 ? (
        <div className="pantry-grid">
          {filtered.map((entry) => (
            <article key={entry.id} id={entry.id} className={`panel pantry-card ${entry.theme}`}>
              <div className="pantry-card-top">
                <span className="pantry-badge">{entry.badge}</span>
                <span className="pantry-subtitle">{entry.subtitle}</span>
              </div>
              <h2>{entry.title}</h2>
              <p className="pantry-summary">{entry.summary}</p>
              <dl className="pantry-details">
                <div>
                  <dt>
                    <Icon name="utensils" size={14} /> 最适合
                  </dt>
                  <dd>{entry.bestFor}</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="circleCheck" size={14} /> 正确用法
                  </dt>
                  <dd>{entry.keyTip}</dd>
                </div>
                <div className="pantry-avoid">
                  <dt>
                    <Icon name="warning" size={14} /> 避坑雷区
                  </dt>
                  <dd>{entry.avoid}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel chooser-empty">
          <Icon name="book" size={26} />
          <h3>没有找到相关词条</h3>
          <p>试试搜“不粘锅”“生抽”“老抽”“淀粉”“豆腐”或清空搜索。</p>
          <button
            type="button"
            className="button outline"
            onClick={() => {
              setQuery("");
              setSection("all");
            }}
          >
            查看全部图鉴
          </button>
        </div>
      )}
      {zoomed && (
        <ImageLightbox
          src={zoomed.src}
          alt={zoomed.alt}
          caption={zoomed.caption}
          onClose={() => setZoomed(null)}
        />
      )}
    </div>
  );
}
