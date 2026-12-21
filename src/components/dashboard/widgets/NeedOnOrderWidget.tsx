import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { WidgetCard } from "@/components/dashboard/WidgetCard";
import { NEED_ON_ORDER_DATA } from "@/data/oldAppFleet";

function CustomNeedOrderTooltip({ active, payload, label }: any) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload as (typeof NEED_ON_ORDER_DATA)[number];
  const total = row.needed + row.onOrder;

  return (
    <div className="rounded-lg border border-border/80 bg-popover px-3 py-2 text-popover-foreground shadow-xl text-xs">
      <div className="font-bold text-foreground mb-1">{label}</div>
      <div className="space-y-0.5 font-mono">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 font-sans text-muted-foreground">
            <span className="h-2 w-2 rounded-xs bg-[#38bdf8]" /> On order
          </span>
          <span className="font-bold text-foreground">{row.onOrder}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 font-sans text-muted-foreground">
            <span className="h-2 w-2 rounded-xs bg-[#6366f1]" /> Needed
          </span>
          <span className="font-bold text-foreground">{row.needed}</span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-border/60 pt-1 mt-1">
          <span className="font-sans font-semibold text-muted-foreground">Total</span>
          <span className="font-bold text-foreground">{total}</span>
        </div>
      </div>
    </div>
  );
}

export function NeedOnOrderWidget() {
  return (
    <WidgetCard
      id="need-on-order"
      info="Stock procurement comparison showing Needed vs On order quantities across stock categories."
    >
      <div className="flex flex-col h-full min-h-0 justify-between select-none py-0.5">
        {/* Stacked Bar Chart */}
        <div className="flex-1 w-full min-h-[220px] pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...NEED_ON_ORDER_DATA]}
              margin={{ top: 8, right: 16, left: -12, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="currentColor"
                className="text-border/40"
              />
              <XAxis
                dataKey="category"
                stroke="#94a3b8"
                fontSize={11}
                interval={0}
                tickLine={false}
                axisLine={{ stroke: "#cbd5e1" }}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#cbd5e1" }}
                domain={[0, 125]}
                ticks={[0, 25, 50, 75, 100, 125]}
              />
              <Tooltip
                cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                content={<CustomNeedOrderTooltip />}
              />
              <Bar
                dataKey="needed"
                stackId="stock"
                fill="#6366f1"
                barSize={46}
                name="Needed"
              />
              <Bar
                dataKey="onOrder"
                stackId="stock"
                fill="#38bdf8"
                radius={[4, 4, 0, 0]}
                barSize={46}
                name="On order"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Bottom Centered Legend matching application format */}
        <div className="flex items-center justify-center gap-6 pt-2 border-t border-border/50 text-xs font-medium text-slate-700 dark:text-slate-300 shrink-0">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#38bdf8] shrink-0" /> On order
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#6366f1] shrink-0" /> Needed
          </span>
        </div>
      </div>
    </WidgetCard>
  );
}
