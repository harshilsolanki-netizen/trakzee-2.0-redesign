import { CalendarDays, Siren } from "lucide-react";
import { WidgetCard } from "@/components/dashboard/WidgetCard";
import { REMINDER_WIDGETS_DATA } from "@/data/oldAppFleet";
import type { WidgetId } from "@/dashboard/widgets";

type ReminderWidgetId = keyof typeof REMINDER_WIDGETS_DATA;

/** Shared 0.5x0.5 reminder card layout displaying Due and Overdue counts. */
function ReminderWidgetBase({ id }: { id: ReminderWidgetId & WidgetId }) {
  const data = REMINDER_WIDGETS_DATA[id];

  return (
    <WidgetCard id={id} hideFilterPill>
      <div className="flex h-full items-center justify-between select-none">
        {/* Left: Due */}
        <div className="flex flex-1 flex-col items-center justify-center text-center px-1">
          <CalendarDays
            className="h-6 w-6 text-[#0089FF] dark:text-sky-400 shrink-0"
            strokeWidth={2.1}
          />
          <span className="mt-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 leading-tight">
            Due
          </span>
          <span className="mt-1.5 text-[28px] font-black font-mono leading-none tracking-tight text-[#0089FF] dark:text-sky-400">
            {data.due}
          </span>
        </div>

        {/* Center vertical divider */}
        <div className="w-px self-stretch my-2 bg-border/80 shrink-0" />

        {/* Right: Overdue */}
        <div className="flex flex-1 flex-col items-center justify-center text-center px-1">
          <Siren
            className="h-6 w-6 text-rose-600 dark:text-rose-400 shrink-0"
            strokeWidth={2.1}
          />
          <span className="mt-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 leading-tight">
            Overdue
          </span>
          <span className="mt-1.5 text-[28px] font-black font-mono leading-none tracking-tight text-rose-600 dark:text-rose-400">
            {data.overdue}
          </span>
        </div>
      </div>
    </WidgetCard>
  );
}

export function DriverReminderWidget() {
  return <ReminderWidgetBase id="driver-reminder" />;
}

export function MaintenanceReminderWidget() {
  return <ReminderWidgetBase id="maintenance-reminder" />;
}

export function RenewalReminderWidget() {
  return <ReminderWidgetBase id="renewal-reminder" />;
}
