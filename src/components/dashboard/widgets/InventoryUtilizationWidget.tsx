import { useState } from "react";
import { WidgetCard } from "@/components/dashboard/WidgetCard";
import { INVENTORY_UTILIZATION_DATA } from "@/data/oldAppFleet";
import type { Range } from "@/data/fleet";

export function InventoryUtilizationWidget() {
  const [range, setRange] = useState<Range>("today");
  const pct = INVENTORY_UTILIZATION_DATA.byRange[range] ?? INVENTORY_UTILIZATION_DATA.percentage;

  const cx = 100;
  const cy = 96;
  const r = 56;
  const startX = cx - r;
  const endTrackX = cx + r;

  // Angle runs from PI (left, 0%) to 0 (right, 100%)
  const clampedPct = Math.max(0, Math.min(100, pct));
  const theta = Math.PI * (1 - clampedPct / 100);
  const arcX = cx + r * Math.cos(theta);
  const arcY = cy - r * Math.sin(theta);

  // Position callout pill safely to the left of the active tip (or right if > 65%)
  const placeRight = clampedPct > 65;
  const badgeW = 38;
  const badgeH = 20;
  const badgeX = Math.max(4, Math.min(200 - badgeW - 4, placeRight ? arcX + 9 : arcX - badgeW - 9));
  const badgeY = Math.max(4, arcY - badgeH / 2);

  return (
    <WidgetCard
      id="inventory-utilization"
      range={range}
      onRangeChange={setRange}
      info="Percentage of total fleet parts and equipment inventory currently utilized."
    >
      <div className="flex h-full min-h-0 w-full flex-col items-center justify-center select-none overflow-hidden">
        <div className="w-full max-w-[192px] max-h-[108px] my-auto flex items-center justify-center">
          <svg
            viewBox="0 0 200 112"
            className="w-full max-h-[108px] h-auto overflow-visible"
            role="img"
            aria-label={`Inventory utilization ${pct}%`}
          >
            {/* Background Track Arc */}
            <path
              d={`M ${startX} ${cy} A ${r} ${r} 0 0 1 ${endTrackX} ${cy}`}
              fill="none"
              className="stroke-blue-100 dark:stroke-slate-800"
              strokeWidth="11"
              strokeLinecap="round"
            />

            {/* Active Filled Arc */}
            {clampedPct > 0 && (
              <path
                d={`M ${startX} ${cy} A ${r} ${r} 0 0 1 ${arcX.toFixed(2)} ${arcY.toFixed(2)}`}
                fill="none"
                stroke="#0052CC"
                className="dark:stroke-[#0089FF] transition-all duration-300"
                strokeWidth="11"
                strokeLinecap="round"
              />
            )}

            {/* Percentage Callout Pill pointing to active endpoint */}
            <g className="transition-all duration-300">
              {placeRight ? (
                <polygon
                  points={`${arcX + 5},${arcY} ${badgeX + 1},${badgeY + badgeH / 2 - 3.5} ${badgeX + 1},${badgeY + badgeH / 2 + 3.5}`}
                  fill="#0052CC"
                  className="dark:fill-[#0089FF]"
                />
              ) : (
                <polygon
                  points={`${arcX - 5},${arcY} ${badgeX + badgeW - 1},${badgeY + badgeH / 2 - 3.5} ${badgeX + badgeW - 1},${badgeY + badgeH / 2 + 3.5}`}
                  fill="#0052CC"
                  className="dark:fill-[#0089FF]"
                />
              )}
              <rect
                x={badgeX}
                y={badgeY}
                width={badgeW}
                height={badgeH}
                rx="4.5"
                fill="#0052CC"
                className="dark:fill-[#0089FF]"
              />
              <text
                x={badgeX + badgeW / 2}
                y={badgeY + badgeH / 2 + 3.5}
                textAnchor="middle"
                fill="#ffffff"
                fontSize="10.5"
                fontWeight="700"
              >
                {clampedPct}%
              </text>
            </g>

            {/* 0% and 100% endpoint labels */}
            <text
              x={startX - 10}
              y={cy + 3.5}
              textAnchor="end"
              className="fill-foreground font-semibold"
              fontSize="11"
            >
              0%
            </text>
            <text
              x={endTrackX + 10}
              y={cy + 3.5}
              textAnchor="start"
              className="fill-foreground font-semibold"
              fontSize="11"
            >
              100%
            </text>
          </svg>
        </div>
      </div>
    </WidgetCard>
  );
}
