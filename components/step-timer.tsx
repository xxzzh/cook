"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icon";

function playStepChime() {
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.15;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.52);
    });
  } catch {
    // Ignore audio errors when muted or blocked
  }
  try {
    navigator.vibrate?.([160, 80, 160]);
  } catch {
    // Ignore vibration unsupported
  }
}

export function StepTimer({ seconds, stepNumber }: { seconds: number; stepNumber: number }) {
  const [remaining, setRemaining] = useState(seconds);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const ended = remaining === 0;

  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setDeadline(null);
        if (soundRef.current) playStepChime();
      }
    };
    const interval = window.setInterval(tick, 150);
    return () => window.clearInterval(interval);
  }, [deadline]);

  function toggle() {
    if (deadline !== null) {
      setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
      setDeadline(null);
      return;
    }
    const start = ended ? seconds : remaining;
    setRemaining(start);
    setDeadline(Date.now() + start * 1000);
  }

  const time = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  return (
    <div className={`step-timer${ended ? " timer-ended" : ""}`} aria-label={`第 ${stepNumber} 步计时器`}>
      <span className="timer-value" role="timer" aria-label={`剩余 ${remaining} 秒`}>
        <Icon name="clock" size={18} />
        {time}
      </span>
      <button type="button" className="button timer-button" onClick={toggle}>
        <Icon name={deadline === null ? "play" : "pause"} size={15} />
        {deadline !== null ? "暂停" : ended ? "再计一次" : "开始"}
      </button>
      <button
        type="button"
        className="button timer-button"
        onClick={() => {
          setDeadline(null);
          setRemaining(seconds);
        }}
      >
        <Icon name="reset" size={15} />
        重置
      </button>
      <button
        type="button"
        className="button timer-button"
        aria-pressed={soundOn}
        title={soundOn ? "到点响铃提醒已开启" : "已静音"}
        onClick={() => setSoundOn((v) => !v)}
      >
        <Icon name="bell" size={14} />
        {soundOn ? "响铃开" : "静音"}
      </button>
      <span className="timer-status" role="status">
        {ended ? "时间到，请检查这一步的观察信号。" : ""}
      </span>
    </div>
  );
}
