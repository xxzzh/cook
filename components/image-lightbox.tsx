"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type WheelEvent as ReactWheelEvent } from "react";
import { Icon } from "@/components/icon";

const ZOOM_MIN = 1;
const ZOOM_MAX = 2.6;
const ZOOM_STEP = 0.4;

export function ImageLightbox({
  src,
  alt,
  caption,
  onClose,
}: {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}) {
  const [scale, setScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });
  const [dragging, setDragging] = useState(false);

  const isZoomed = scale > 1.01;
  const percent = Math.round(scale * 100);

  function clampScale(next: number) {
    return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(next * 100) / 100));
  }

  function applyScale(next: number) {
    const clamped = clampScale(next);
    setScale(clamped);
    // 放大时轻微居中视口，缩小回 100% 时回到原点
    requestAnimationFrame(() => {
      const box = containerRef.current;
      if (!box) return;
      if (clamped <= 1.01) {
        box.scrollTo({ left: 0, top: 0, behavior: "smooth" });
      } else {
        const targetLeft = Math.max(0, (box.scrollWidth - box.clientWidth) / 2);
        const targetTop = Math.max(0, (box.scrollHeight - box.clientHeight) / 3);
        box.scrollTo({ left: targetLeft, top: targetTop, behavior: "smooth" });
      }
    });
  }

  function toggleQuickZoom() {
    applyScale(isZoomed ? 1 : 1.8);
  }

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      else if (event.key === "+" || event.key === "=") setScale((s) => clampScale(s + ZOOM_STEP));
      else if (event.key === "-") setScale((s) => clampScale(s - ZOOM_STEP));
      else if (event.key === "0") setScale(1);
    }
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  function handleMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    if (!isZoomed) return;
    const box = containerRef.current;
    if (!box) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: box.scrollLeft,
      scrollTop: box.scrollTop,
    };
    setDragging(true);
  }

  function handleMouseMove(event: ReactMouseEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return;
    const box = containerRef.current;
    if (!box) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      dragRef.current.moved = true;
    }
    box.scrollLeft = dragRef.current.scrollLeft - dx;
    box.scrollTop = dragRef.current.scrollTop - dy;
  }

  function handleMouseUp() {
    dragRef.current.active = false;
    setDragging(false);
  }

  function handleImageClick() {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    toggleQuickZoom();
  }

  function handleWheel(event: ReactWheelEvent<HTMLDivElement>) {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    setScale((s) => clampScale(s + (event.deltaY < 0 ? 0.25 : -0.25)));
  }

  return (
    <div
      className="modal-backdrop lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="大图预览"
      onClick={onClose}
    >
      <div className="lightbox-dialog" onClick={(event) => event.stopPropagation()}>
        <div className="lightbox-toolbar">
          <span className="lightbox-hint">
            {isZoomed
              ? `当前 ${percent}% · 按住可拖动查看，点击还原`
              : "点击图片快速放大至 180%，或用右侧按钮无级缩放"}
          </span>
          <div className="row-actions lightbox-zoom-controls">
            <button
              type="button"
              className="button outline small"
              disabled={scale <= ZOOM_MIN}
              aria-label="缩小图片"
              onClick={() => applyScale(scale - ZOOM_STEP)}
            >
              −
            </button>
            <button
              type="button"
              className="button outline small lightbox-pct-btn"
              onClick={toggleQuickZoom}
              title="点击切换 100% / 180%"
            >
              {percent}%
            </button>
            <button
              type="button"
              className="button outline small"
              disabled={scale >= ZOOM_MAX}
              aria-label="放大图片"
              onClick={() => applyScale(scale + ZOOM_STEP)}
            >
              +
            </button>
            <button
              type="button"
              className={`button small ${isZoomed ? "dark" : "outline"}`}
              onClick={toggleQuickZoom}
            >
              <Icon name="search" size={14} />
              {isZoomed ? "还原适配" : "放大细节"}
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label="关闭大图"
              onClick={onClose}
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>

        <div
          ref={containerRef}
          className={`lightbox-photo${isZoomed ? " is-magnified" : ""}${dragging ? " is-dragging" : ""}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
        >
          <div
            className="lightbox-zoom-surface"
            style={{ width: `${percent}%` }}
            onClick={handleImageClick}
            role="button"
            tabIndex={0}
            aria-label={isZoomed ? "点击还原图片大小" : "点击放大图片至 180%"}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggleQuickZoom();
              }
            }}
          >
            <Image
              src={src}
              alt={alt}
              width={1440}
              height={960}
              sizes="100vw"
              draggable={false}
              priority
            />
          </div>
        </div>

        {caption && <p className="lightbox-caption">{caption}</p>}
      </div>
    </div>
  );
}
