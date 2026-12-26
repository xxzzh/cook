import Link from "next/link";
import { Icon } from "@/components/icon";

const tempGuide = [
  {
    name: "禽肉（鸡胸 / 鸡腿 / 鸭肉）",
    tempC: 74,
    bar: 86,
    tone: "rose",
    note: "用干净温度计从侧面插入最厚处中心，避开骨头和锅底。",
  },
  {
    name: "剩菜彻底复热",
    tempC: 74,
    bar: 86,
    tone: "rose",
    note: "汤汁煮沸、固体食物中心温度达到 74°C 再食用。",
  },
  {
    name: "猪牛绞肉 / 肉丸",
    tempC: 71,
    bar: 80,
    tone: "amber",
    note: "肉色受腌料影响不可靠，各块最厚处均应达标。",
  },
  {
    name: "蛋类混合菜（蒸蛋 / 蛋卷）",
    tempC: 71,
    bar: 80,
    tone: "amber",
    note: "蛋液全部凝固无流动生蛋液，中心达到 71°C。",
  },
  {
    name: "鱼片 / 鳕鱼 / 三文鱼",
    tempC: 63,
    bar: 68,
    tone: "sage",
    note: "鱼肉呈不透明片状易拨开，最厚处中心至少 63°C。",
  },
  {
    name: "冰箱冷藏安全线",
    tempC: 4,
    bar: 18,
    tone: "blue",
    note: "易腐食材室温不超过 2 小时（>32°C 时不超过 1 小时），尽快分装浅盒冷藏。",
  },
];

export function SafeTempGuide() {
  return (
    <section className="practice-panel">
      <div className="tool-heading">
        <div>
          <span className="eyebrow">SAFE INTERNAL TEMPERATURES</span>
          <h2>安全中心温度与熟度对照表</h2>
        </div>
        <Link href="/safety" className="text-button">
          阅读完整厨房安全指南 <Icon name="arrow" size={14} />
        </Link>
      </div>

      <div className="temp-guide-grid">
        {tempGuide.map((item) => (
          <article key={item.name} className={`temp-card ${item.tone}`}>
            <div className="temp-card-top">
              <strong>{item.name}</strong>
              <span className="temp-badge">
                {item.tempC <= 4 ? `≤ ${item.tempC}°C` : `≥ ${item.tempC}°C`}
              </span>
            </div>
            <div className="temp-bar-track">
              <span className="temp-bar-fill" style={{ width: `${item.bar}%` }} />
            </div>
            <p>{item.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
