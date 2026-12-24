import { Icon } from "@/components/icon";

export function GoalRing({
  percent,
  label = "掌握进度",
  small = false,
  accent = "#4d6d56",
}: {
  percent: number;
  label?: string;
  small?: boolean;
  accent?: string;
}) {
  const value = Math.min(100, Math.max(0, Math.round(percent)));
  return (
    <div
      className={`goal-ring${small ? " small-ring" : ""}`}
      style={{ background: `conic-gradient(${accent} ${value * 3.6}deg, #e9ebe3 0deg)` }}
      aria-label={`${label} ${value}%`}
    >
      <div>
        {small ? (
          <Icon name="target" size={16} />
        ) : (
          <>
            <span>
              {value}
              <small>%</small>
            </span>
            <em>{label}</em>
          </>
        )}
      </div>
    </div>
  );
}
