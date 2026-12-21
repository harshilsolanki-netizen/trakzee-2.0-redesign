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
import { RPM_USAGE_DATA } from "@/data/oldAppFleet";

function CustomRpmTooltip({ active, payload }: any) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload as (typeof RPM_USAGE_DATA)[number];

  return (
    <div className="rounded-lg border border-rose-500/40 bg-popover px-3 py-2 text-popover-foreground shadow-xl text-xs">
      <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 items-center">
        <span className="text-muted-foreground font-medium">Vehicle</span>
        <span className="font-mono font-bold text-foreground text-right">
          {row.vehicles}
        </span>
        <span className="text-muted-foreground font-medium">RPM</span>
        <span className="font-mono font-bold text-foreground text-right">
          {row.rpm}
        </span>
      </div>
    </div>
  );
}

export function RpmUsageWidget() {
  return (
    <WidgetCard
      id="rpm-usage"
      info="Engine RPM distribution segmented across fleet object count brackets."
    >
      <div className="flex flex-col h-full min-h-0 justify-between select-none py-0.5">
        <div className="flex-1 w-full min-h-[260px] pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={[...RPM_USAGE_DATA]}
              margin={{ top: 10, right: 10, left: 4, bottom: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="currentColor"
                className="text-border/40"
              />
              <XAxis
                dataKey="bracket"
                stroke="#94a3b8"
                fontSize={10.5}
                interval={0}
                tickLine={false}
                axisLine={{ stroke: "#cbd5e1" }}
                label={{
                  value: "Object count",
                  position: "insideBottom",
                  offset: -12,
                  fontSize: 11.5,
                  fill: "#94a3b8",
                }}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={10.5}
                width={46}
                tickLine={false}
                axisLine={{ stroke: "#cbd5e1" }}
                domain={[0, 12000]}
                ticks={[0, 2000, 4000, 6000, 8000, 10000, 12000]}
                label={{
                  value: "RPM",
                  angle: -90,
                  position: "insideLeft",
                  offset: 6,
                  fontSize: 11.5,
                  fill: "#94a3b8",
                }}
              />
              <Tooltip
                cursor={{ fill: "rgba(244, 63, 94, 0.08)" }}
                content={<CustomRpmTooltip />}
              />
              <Bar
                dataKey="rpm"
                fill="#e9547d"
                radius={[4, 4, 0, 0]}
                barSize={30}
                name="RPM"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </WidgetCard>
  );
}
