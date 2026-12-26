"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { generateQrMatrix } from "@/lib/qr-matrix";

export function SyncShareModal({
  open,
  title,
  subtitle,
  shareUrl,
  onClose,
}: {
  open: boolean;
  title: string;
  subtitle: string;
  shareUrl: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const qrMatrix = useMemo(() => {
    if (!open || !shareUrl) return null;
    return generateQrMatrix(shareUrl);
  }, [open, shareUrl]);

  if (!open) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      setCopied(true);
    }
  }

  const quiet = 4;
  const size = qrMatrix ? qrMatrix.length + quiet * 2 : 0;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="settings-dialog sync-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="icon-btn modal-close" aria-label="关闭同步弹窗" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
        <span className="eyebrow">ZERO-BACKEND CROSS-DEVICE SYNC</span>
        <h2>{title}</h2>
        <p className="muted">{subtitle}</p>

        {qrMatrix ? (
          <div className="qr-stage">
            <svg
              className="qr-svg"
              viewBox={`0 0 ${size} ${size}`}
              role="img"
              aria-label="跨设备同步二维码"
              shapeRendering="crispEdges"
            >
              <rect width={size} height={size} fill="#ffffff" />
              {qrMatrix.map((row, r) =>
                row.map((dark, c) =>
                  dark ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c + quiet}
                      y={r + quiet}
                      width={1}
                      height={1}
                      fill="#111111"
                    />
                  ) : null,
                ),
              )}
            </svg>
            <small className="muted">
              手机相机或微信扫一扫，1 秒打开即可导入（V{Math.round((qrMatrix.length - 17) / 4)} 清晰码）
            </small>
          </div>
        ) : (
          <div className="settings-note" style={{ marginTop: 14 }}>
            当前配方内容较长，请直接使用下方「一键复制同步链接」发给手机或朋友，点开同样 1 秒导入！
          </div>
        )}

        <div className="sync-url-box">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="同步分享链接"
            onFocus={(e) => e.currentTarget.select()}
          />
        </div>

        <div className="row-actions" style={{ marginTop: 14 }}>
          <button type="button" className="button dark" onClick={() => void handleCopy()}>
            <Icon name={copied ? "check" : "share"} size={15} />
            {copied ? "已复制链接！去微信粘贴即可" : "一键复制同步链接"}
          </button>
          <button type="button" className="button outline" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
}
