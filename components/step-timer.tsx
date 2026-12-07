"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";

export function StepTimer({ seconds, stepNumber }: { seconds: number; stepNumber: number }) {
  const [remaining, setRemaining] = useState(seconds);
  const [deadline, setDeadline] = useState<number | null>(null);
  const ended = remaining === 0;

  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) setDeadline(null);
    };
    const interval = window.setInterval(tick, 120);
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
  return <div className={`step-timer${ended ? " timer-ended" : ""}`} aria-label={`第 ${stepNumber} 步计时器`}>
    <span className="timer-value" role="timer" aria-label={`剩余 ${remaining} 秒`}><Icon name="clock" size={18} />{time}</span>
    <button type="button" className="button timer-button" onClick={toggle}><Icon name={deadline === null ? "play" : "pause"} size={16} />{deadline !== null ? "暂停" : ended ? "再计一次" : "开始"}</button>
    <button type="button" className="button timer-button" onClick={() => { setDeadline(null); setRemaining(seconds); }}><Icon name="reset" size={16} />重置</button>
    <span className="timer-status" role="status">{ended ? "时间到，检查这一步的成功信号。" : ""}</span>
  </div>;
}
