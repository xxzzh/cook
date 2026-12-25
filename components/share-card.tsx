"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { localDateKey } from "@/lib/storage";

type ProfileShareData = {
  kind: "profile";
  completedSkills: number;
  totalSkills: number;
  completedRecipes: number;
  totalRecipes: number;
  reviewsCount: number;
  streakDays: number;
  recentWeekDays: number;
  weeklyGoal: number;
  heatmap: readonly { key: string; active: boolean }[];
};

type DishShareData = {
  kind: "dish";
  title: string;
  categoryTitle: string;
  timeMinutes: number;
  difficulty: string;
  imageSrc?: string;
  defaultNote?: string;
};

export type ShareCardData = ProfileShareData | DishShareData;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3,
) {
  const chars = [...text];
  let line = "";
  let lineIndex = 0;
  for (let i = 0; i < chars.length; i++) {
    const candidate = line + chars[i];
    if (ctx.measureText(candidate).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineIndex * lineHeight);
      line = chars[i];
      lineIndex++;
      if (lineIndex >= maxLines - 1) {
        let rest = line + chars.slice(i + 1).join("");
        while (ctx.measureText(rest + "…").width > maxWidth && rest.length > 1) {
          rest = rest.slice(0, -1);
        }
        ctx.fillText(rest + (i + 1 < chars.length ? "…" : ""), x, y + lineIndex * lineHeight);
        return;
      }
    } else {
      line = candidate;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lineIndex * lineHeight);
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function renderCardToCanvas(canvas: HTMLCanvasElement, data: ShareCardData, customNote: string) {
  const W = 1080;
  const H = 1440;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background warm rice paper
  ctx.fillStyle = "#f6f3eb";
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative circles
  ctx.fillStyle = "rgba(77, 109, 86, 0.06)";
  ctx.beginPath();
  ctx.arc(930, 180, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(184, 98, 70, 0.06)";
  ctx.beginPath();
  ctx.arc(140, 1280, 200, 0, Math.PI * 2);
  ctx.fill();

  // Inner editorial paper frame
  drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 40);
  ctx.fillStyle = "#fefefa";
  ctx.fill();
  ctx.strokeStyle = "#e6dfd3";
  ctx.lineWidth = 2;
  ctx.stroke();

  const dateText = localDateKey().replace(/-/g, " · ");

  // Top editorial eyebrow bar
  ctx.fillStyle = "#45634f";
  ctx.font = "600 24px 'Noto Sans SC', 'PingFang SC', sans-serif";
  ctx.fillText("灶台进化 · ZAOTAI KITCHEN", 112, 132);

  ctx.fillStyle = "#8a8376";
  ctx.textAlign = "right";
  ctx.font = "500 24px Georgia, serif";
  ctx.fillText(dateText, W - 112, 132);
  ctx.textAlign = "left";

  // Thin divider
  ctx.strokeStyle = "#ece6db";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(112, 162);
  ctx.lineTo(W - 112, 162);
  ctx.stroke();

  if (data.kind === "dish") {
    // Photo card
    const imgX = 112;
    const imgY = 204;
    const imgW = W - 224;
    const imgH = 580;

    ctx.save();
    drawRoundedRect(ctx, imgX, imgY, imgW, imgH, 32);
    ctx.clip();
    ctx.fillStyle = "#ebe6dc";
    ctx.fillRect(imgX, imgY, imgW, imgH);

    if (data.imageSrc) {
      const img = await loadImage(data.imageSrc);
      if (img) {
        const scale = Math.max(imgW / img.width, imgH / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
      }
    }
    ctx.restore();

    // Tag pill
    const pillText = `今日出锅 · ${data.categoryTitle}`;
    ctx.font = "600 24px 'Noto Sans SC', 'PingFang SC', sans-serif";
    const pillW = ctx.measureText(pillText).width + 44;
    drawRoundedRect(ctx, 112, 834, pillW, 48, 24);
    ctx.fillStyle = "#eef3ee";
    ctx.fill();
    ctx.fillStyle = "#45634f";
    ctx.fillText(pillText, 134, 866);

    // Dish Title
    ctx.fillStyle = "#26231e";
    ctx.font = "700 66px 'Noto Serif SC', 'Songti SC', Georgia, serif";
    drawWrappedText(ctx, data.title, 112, 962, W - 224, 82, 2);

    // Metadata strip
    ctx.fillStyle = "#6c655a";
    ctx.font = "500 28px 'Noto Sans SC', 'PingFang SC', sans-serif";
    ctx.fillText(`耗时约 ${data.timeMinutes} 分钟   ·   难度：${data.difficulty}`, 112, 1044);

    // Reflection card
    drawRoundedRect(ctx, 112, 1094, W - 224, 168, 24);
    ctx.fillStyle = "#f7f4ec";
    ctx.fill();
    ctx.fillStyle = "#b86246";
    ctx.font = "700 44px Georgia, serif";
    ctx.fillText("“", 142, 1154);

    ctx.fillStyle = "#3a352d";
    ctx.font = "500 29px 'Noto Serif SC', 'PingFang SC', sans-serif";
    const note = customNote.trim() || "每一顿亲手炒出的热饭，都在让我更从容。";
    drawWrappedText(ctx, note, 186, 1152, W - 336, 44, 3);
  } else {
    // Profile Card
    const pct = data.totalSkills ? Math.round((data.completedSkills / data.totalSkills) * 100) : 0;

    ctx.fillStyle = "#b86246";
    ctx.font = "600 24px 'Noto Sans SC', 'PingFang SC', sans-serif";
    ctx.fillText("MY KITCHEN JOURNEY", 112, 232);

    ctx.fillStyle = "#26231e";
    ctx.font = "700 62px 'Noto Serif SC', 'Songti SC', Georgia, serif";
    ctx.fillText("我的灶台成长足迹", 112, 314);

    ctx.fillStyle = "#6c655a";
    ctx.font = "500 28px 'Noto Sans SC', 'PingFang SC', sans-serif";
    ctx.fillText(
      `本周下厨 ${data.recentWeekDays} / ${data.weeklyGoal} 天 · 连续打卡 ${data.streakDays} 天`,
      112,
      368,
    );

    // Progress Ring + Big Stats Card
    drawRoundedRect(ctx, 112, 418, W - 224, 304, 30);
    ctx.fillStyle = "#f7f5ef";
    ctx.fill();

    // Draw circular ring
    const cx = 258;
    const cy = 570;
    const radius = 92;
    ctx.lineWidth = 18;
    ctx.strokeStyle = "#e4dfd4";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#45634f";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct) / 100);
    ctx.stroke();

    ctx.fillStyle = "#26231e";
    ctx.textAlign = "center";
    ctx.font = "700 50px Georgia, serif";
    ctx.fillText(`${pct}%`, cx, cy + 12);
    ctx.fillStyle = "#7a7367";
    ctx.font = "500 22px 'Noto Sans SC', sans-serif";
    ctx.fillText("技能进度", cx, cy + 44);
    ctx.textAlign = "left";

    // 4 Stat Blocks
    const stats = [
      { value: `${data.completedSkills}/${data.totalSkills}`, label: "已完成关卡" },
      { value: `${data.completedRecipes}/${data.totalRecipes}`, label: "已掌握菜谱" },
      { value: `${data.reviewsCount}`, label: "做菜复盘" },
      { value: `${data.streakDays} 天`, label: "连续打卡" },
    ];
    stats.forEach((stat, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = 432 + col * 260;
      const sy = 472 + row * 118;
      ctx.fillStyle = "#26231e";
      ctx.font = "700 44px Georgia, serif";
      ctx.fillText(stat.value, sx, sy + 36);
      ctx.fillStyle = "#7a7367";
      ctx.font = "500 24px 'Noto Sans SC', sans-serif";
      ctx.fillText(stat.label, sx, sy + 74);
    });

    // 28-day mini heatmap
    ctx.fillStyle = "#26231e";
    ctx.font = "600 28px 'Noto Sans SC', sans-serif";
    ctx.fillText("最近 28 天下厨热力图", 112, 804);

    const cols = 7;
    const cellW = 108;
    const cellH = 66;
    const gap = 16;
    data.heatmap.slice(0, 28).forEach((day, idx) => {
      const c = idx % cols;
      const r = Math.floor(idx / cols);
      const x = 112 + c * (cellW + gap);
      const y = 834 + r * (cellH + gap);
      drawRoundedRect(ctx, x, y, cellW, cellH, 16);
      ctx.fillStyle = day.active ? "#4d6d56" : "#efeae0";
      ctx.fill();
    });

    // Editorial quote at bottom
    const note = customNote.trim() || "做饭不必赶路，每一顿热饭都在让你更从容。";
    ctx.fillStyle = "#4d463c";
    ctx.font = "500 28px 'Noto Serif SC', 'PingFang SC', serif";
    drawWrappedText(ctx, `“${note}”`, 112, 1218, W - 224, 42, 2);
  }

  // Footer
  ctx.strokeStyle = "#ece6db";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(112, 1300);
  ctx.lineTo(W - 112, 1300);
  ctx.stroke();

  ctx.fillStyle = "#45634f";
  ctx.font = "600 22px 'Noto Sans SC', sans-serif";
  ctx.fillText("灶台进化 · 零基础做饭进阶指南", 112, 1348);

  ctx.fillStyle = "#8a8376";
  ctx.textAlign = "right";
  ctx.font = "500 22px Georgia, serif";
  ctx.fillText("xxzzh.github.io/cook", W - 112, 1348);
  ctx.textAlign = "left";
}

export function ShareCardButton({
  data,
  label = "生成分享卡片",
  variant = "outline",
}: {
  data: ShareCardData;
  label?: string;
  variant?: "dark" | "outline" | "small";
}) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(
    data.kind === "dish"
      ? data.defaultNote ?? "今天自己亲手做了这道菜，火候和味道都比上次更顺手！"
      : "做饭不必赶路，每一顿热饭都在让你更从容。",
  );
  const [downloaded, setDownloaded] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    let active = true;
    void renderCardToCanvas(canvasRef.current, data, note).then(() => {
      if (active) setDownloaded(false);
    });
    return () => {
      active = false;
    };
  }, [open, data, note]);

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    const slug = data.kind === "dish" ? data.title : "kitchen-footprint";
    link.download = `zaotai-${slug}-${localDateKey()}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setDownloaded(true);
  }

  const buttonClass =
    variant === "dark" ? "button dark" : variant === "small" ? "button outline small" : "button outline";

  return (
    <>
      <button type="button" className={buttonClass} onClick={() => setOpen(true)}>
        <Icon name="share" size={15} /> {label}
      </button>

      {open && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="生成精美分享图"
          onClick={() => setOpen(false)}
        >
          <div className="settings-dialog share-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="icon-btn modal-close"
              aria-label="关闭分享弹窗"
              onClick={() => setOpen(false)}
            >
              <Icon name="close" size={18} />
            </button>
            <span className="eyebrow">EDITORIAL SHARE CARD</span>
            <h2>{data.kind === "dish" ? "生成今日出锅打卡图" : "生成我的灶台足迹名片"}</h2>
            <p className="muted">本地高清生成 3:4 竖版图片，适合发朋友圈、小红书或留作下厨纪念。</p>

            <div className="share-preview-wrap">
              <canvas ref={canvasRef} className="share-preview-canvas" />
            </div>

            <div className="field" style={{ marginTop: 14 }}>
              <label htmlFor="share-note-input">卡片寄语（实时更新预览）</label>
              <input
                id="share-note-input"
                type="text"
                maxLength={60}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="row-actions" style={{ marginTop: 14 }}>
              <button type="button" className="button dark" onClick={handleDownload}>
                <Icon name="download" size={15} /> 保存高清 PNG 图片
              </button>
              <button type="button" className="button outline" onClick={() => setOpen(false)}>
                关闭
              </button>
            </div>

            {downloaded && (
              <p className="inline-status" role="status">
                已开始下载高清 PNG 图片，去相册或下载目录即可分享。
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
