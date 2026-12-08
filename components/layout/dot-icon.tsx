import React, { useId } from "react";

// [cx, cy, radius, faded?]
type Dot = [number, number, number, boolean?];

const shapes: Dot[][] = [
  // cluster
  [[14, 22, 9], [32, 11, 7], [32, 32, 8, true]],
  // grid
  [8, 22, 36].flatMap((x) => [8, 22, 36].map((y): Dot => [x, y, 5, y === 36])),
  // quad
  [[12, 12, 9], [32, 12, 9], [12, 32, 9], [32, 32, 9, true]],
  // compass
  [[22, 7, 5.5], [37, 22, 5.5], [22, 37, 5.5], [7, 22, 5.5], [22, 22, 5.5, true]],
  // focus
  [[22, 22, 9], [9, 9, 5, true], [35, 9, 5, true], [9, 35, 5, true], [35, 35, 5, true]],
  // trend
  [[7, 37, 4, true], [16, 28, 5, true], [26, 18, 6], [36, 8, 7]],
  // orbit
  [[18, 26, 11], [35, 10, 7], [37, 36, 5, true]],
  // team
  [[22, 10, 8], [10, 32, 8], [34, 32, 8], [22, 24.5, 4, true]],
];

export function DotIcon({
  index = 0,
  size = 44,
  lava = false,
}: {
  index?: number;
  size?: number;
  lava?: boolean;
}) {
  const gradientId = `lava-${useId().replace(/:/g, "")}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill={lava ? `url(#${gradientId})` : "currentColor"}
      className="shrink-0"
      aria-hidden="true"
    >
      {lava && (
        <defs>
          {/* userSpaceOnUse spreads one gradient across all the dots */}
          <linearGradient id={gradientId} x1="0" y1="44" x2="44" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff9e29" />
            <stop offset="35%" stopColor="#ff4252" />
            <stop offset="65%" stopColor="#db1f9e" />
            <stop offset="100%" stopColor="#7a2eeb" />
          </linearGradient>
        </defs>
      )}
      {shapes[index % shapes.length].map(([cx, cy, r, faded], i) => (
        <circle key={i} cx={cx} cy={cy} r={r} opacity={faded ? (lava ? 0.7 : 0.45) : 1} />
      ))}
    </svg>
  );
}