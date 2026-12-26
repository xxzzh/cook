"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";

type TimerItem = {
  id: string;
  label: string;
  totalSeconds: number;
  remaining: number;
  running: boolean;
  deadline: number | null;
  done: boolean;
};

const timerPresets = [
  { label: "青菜焯水", seconds: 90 },
  { label: "炒土豆丝", seconds: 150 },
  { label: "煎鸡排单面", seconds: 180 },
  { label: "葱香蒸水蛋", seconds: 480 },
  { label: "煮意面", seconds: 540 },
  { label: "小火炖汤", seconds: 900 },
];

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.16;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.56);
    });
  } catch {
    // Ignore audio restrictions if muted
  }
}

function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function MultiBurnerTimers() {
  const [timers, setTimers] = useState<TimerItem[]>([
    { id: "t-1", label: "青菜焯水", totalSeconds: 90, remaining: 90, running: false, deadline: null, done: false },
    { id: "t-2", label: "蒸水蛋", totalSeconds: 480, remaining: 480, running: false, deadline: null, done: false },
  ]);
  const [customLabel, setCustomLabel] = useState("");
  const [customMins, setCustomMins] = useState(5);
  const [customSecs, setCustomSecs] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const hasRunning = timers.some((t) => t.running);
  useEffect(() => {
    if (!hasRunning) return;
    const interval = window.setInterval(() => {
      const now = Date.now();
      let dinged = false;
      setTimers((prev) =>
        prev.map((timer) => {
          if (!timer.running || timer.deadline === null) return timer;
          const left = Math.max(0, Math.ceil((timer.deadline - now) / 1000));
          if (left === 0 && !timer.done) {
            dinged = true;
            return { ...timer, remaining: 0, running: false, deadline: null, done: true };
          }
          return { ...timer, remaining: left };
        }),
      );
      if (dinged && soundRef.current) playGentleChime();
    }, 200);
    return () => window.clearInterval(interval);
  }, [hasRunning]);

  function addTimer(label: string, totalSeconds: number) {
    if (totalSeconds <= 0) return;
    setTimers((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: label.trim() || `灶头计时 ${prev.length + 1}`,
        totalSeconds,
        remaining: totalSeconds,
        running: false,
        deadline: null,
        done: false,
      },
    ]);
  }

  function toggleTimer(id: string) {
    setTimers((prev) =>
      prev.map((timer) => {
        if (timer.id !== id) return timer;
        if (timer.running) {
          const left = timer.deadline ? Math.max(0, Math.ceil((timer.deadline - Date.now()) / 1000)) : timer.remaining;
          return { ...timer, remaining: left, running: false, deadline: null };
        }
        const start = timer.remaining === 0 ? timer.totalSeconds : timer.remaining;
        return { ...timer, remaining: start, running: true, deadline: Date.now() + start * 1000, done: false };
      }),
    );
  }

  function resetTimer(id: string) {
    setTimers((prev) =>
      prev.map((timer) =>
        timer.id === id ? { ...timer, remaining: timer.totalSeconds, running: false, deadline: null, done: false } : timer,
      ),
    );
  }

  return (
    <section className="practice-panel">
      <div className="tool-heading">
        <div>
          <span className="eyebrow">MULTI-BURNER TIMERS</span>
          <h2>多灶头同步计时台</h2>
        </div>
        <button
          type="button"
          className={`button small ${soundEnabled ? "outline" : "secondary"}`}
          onClick={() => setSoundEnabled((v) => !v)}
        >
          <Icon name="bell" size={14} /> {soundEnabled ? "到点提示音：开" : "到点提示音：关"}
        </button>
      </div>

      <div className="preset-strip">
        <span className="preset-label">常用快捷计时：</span>
        {timerPresets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="preset-chip"
            onClick={() => addTimer(preset.label, preset.seconds)}
          >
            <Icon name="plus" size={12} /> {preset.label} ({formatClock(preset.seconds)})
          </button>
        ))}
      </div>

      <div className="timers-grid">
        {timers.map((timer) => {
          const pct = Math.round(((timer.totalSeconds - timer.remaining) / Math.max(1, timer.totalSeconds)) * 100);
          return (
            <article
              key={timer.id}
              className={`timer-card${timer.running ? " running" : ""}${timer.done ? " done" : ""}`}
            >
              <div className="timer-card-head">
                <strong>{timer.label}</strong>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`移除计时器 ${timer.label}`}
                  onClick={() => setTimers((prev) => prev.filter((item) => item.id !== timer.id))}
                >
                  <Icon name="close" size={15} />
                </button>
              </div>
              <div className="timer-digits">{formatClock(timer.remaining)}</div>
              <div className="course-progress">
                <span style={{ width: `${pct}%` }} />
              </div>
              {timer.done && <p className="timer-alert">时间到！请立即检查锅里状态与熟度信号。</p>}
              <div className="row-actions timer-card-actions">
                <button type="button" className="button dark small" onClick={() => toggleTimer(timer.id)}>
                  <Icon name={timer.running ? "pause" : "play"} size={13} />
                  {timer.running ? "暂停" : timer.done ? "重新开始" : "开始"}
                </button>
                <button type="button" className="button outline small" onClick={() => resetTimer(timer.id)}>
                  <Icon name="reset" size={13} /> 重置
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <form
        className="custom-timer-form"
        onSubmit={(event) => {
          event.preventDefault();
          addTimer(customLabel, Math.max(0, customMins) * 60 + Math.max(0, customSecs));
          setCustomLabel("");
        }}
      >
        <input
          type="text"
          placeholder="新增计时名称（如：焖米饭）"
          value={customLabel}
          onChange={(event) => setCustomLabel(event.target.value)}
        />
        <label>
          <input
            type="number"
            min={0}
            max={120}
            value={customMins}
            onChange={(event) => setCustomMins(Number(event.target.value))}
          />
          分
        </label>
        <label>
          <input
            type="number"
            min={0}
            max={59}
            value={customSecs}
            onChange={(event) => setCustomSecs(Number(event.target.value))}
          />
          秒
        </label>
        <button type="submit" className="button primary small">
          <Icon name="plus" size={14} /> 添加计时器
        </button>
      </form>
    </section>
  );
}
