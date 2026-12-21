import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from "recharts";
import { WidgetCard } from "@/components/dashboard/WidgetCard";
import { TRAILER_ALLOCATION_DATA } from "@/data/oldAppFleet";
import { cn } from "@/lib/utils";

function CustomAllocationTooltip({ active, payload }: any) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload as (typeof TRAILER_ALLOCATION_DATA)[number];

  return (
    <div className="relative z-50 rounded-lg border border-border/80 bg-popover px-2.5 py-1.5 text-popover-foreground shadow-xl pointer-events-none whitespace-nowrap">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: data.color }}
        />
        <span>
          {data.name}: {data.pct}% ({data.value})
        </span>
      </div>
    </div>
  );
}

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <g style={{ cursor: "pointer", outline: "none" }}>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 1}
        outerRadius={outerRadius + 4}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{
          filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.18))",
          cursor: "pointer",
        }}
      />
    </g>
  );
};

export function TrailerAllocationWidget() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeSlice =
    activeIndex !== null ? TRAILER_ALLOCATION_DATA[activeIndex] : null;

  return (
    <WidgetCard id="trailer-allocation" hideFilterPill>
      <div className="flex flex-col items-center justify-between h-full min-h-0 select-none gap-1">
        {/* Compact Theme Donut Chart */}
        <div className="relative h-[96px] w-[112px] shrink-0 my-auto">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                content={<CustomAllocationTooltip />}
                wrapperStyle={{ outline: "none", zIndex: 50, pointerEvents: "none" }}
              />
              <Pie
                data={[...TRAILER_ALLOCATION_DATA]}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                startAngle={90}
                endAngle={-270}
                innerRadius={24}
                outerRadius={42}
                paddingAngle={2.5}
                stroke="none"
                activeIndex={activeIndex ?? undefined}
                activeShape={renderActiveShape}
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                className="cursor-pointer outline-none"
              >
                {TRAILER_ALLOCATION_DATA.map((slice, idx) => (
                  <Cell
                    key={slice.name}
                    fill={slice.color}
                    className="cursor-pointer outline-none transition-opacity duration-150"
                    style={{
                      opacity: activeIndex === null || activeIndex === idx ? 1 : 0.65,
                    }}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            {activeSlice ? (
              <>
                <span
                  className="text-sm font-black font-mono leading-none"
                  style={{ color: activeSlice.color }}
                >
                  {activeSlice.value}
                </span>
                <span className="text-[8.5px] font-semibold text-muted-foreground mt-0.5 leading-none">
                  {activeSlice.pct}%
                </span>
              </>
            ) : (
              <>
                <span className="text-sm font-black font-mono text-foreground leading-none">
                  16
                </span>
                <span className="text-[8.5px] font-semibold uppercase tracking-wider text-muted-foreground mt-0.5 leading-none">
                  Total
                </span>
              </>
            )}
          </div>
        </div>

        {/* Bottom Legend matching reference items */}
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 w-full pb-0.5">
          {TRAILER_ALLOCATION_DATA.map((item, idx) => {
            const isHovered = activeIndex === idx;
            return (
              <div
                key={item.name}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)}
                className={cn(
                  "inline-flex items-center gap-1 text-[10px] leading-tight cursor-pointer rounded px-1 py-0.5 transition-colors",
                  isHovered ? "bg-muted font-bold" : "font-medium text-foreground/90",
                )}
              >
                <span
                  className="h-2 w-2 rounded-xs shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.name}</span>
                <span className="font-mono font-bold text-foreground">
                  {item.value}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </WidgetCard>
  );
}
