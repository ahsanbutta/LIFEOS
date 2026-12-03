/** Circular SVG progress ring (no chart library needed). */

export default function ProgressRing({
  size = 88,
  stroke = 8,
  progress,
  color,
  trackColor = "#E9E9F2",
  children,
  label,
}: {
  size?: number;
  stroke?: number;
  /** 0–100. Values are clamped. */
  progress: number;
  color: string;
  trackColor?: string;
  children?: React.ReactNode;
  label?: string;
}) {
  const pct = Math.max(0, Math.min(100, progress));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${Math.round(pct)}% complete`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}
