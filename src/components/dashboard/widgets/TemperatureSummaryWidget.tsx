import { WidgetCard } from "@/components/dashboard/WidgetCard";
import { TEMPERATURE_WIDGET_DATA } from "@/data/oldAppFleet";

function TemperatureThermometerIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Thermometer outer body */}
      <path
        d="M14 9C14 5.68629 16.6863 3 20 3C23.3137 3 26 5.68629 26 9V38.1707C28.9999 40.1714 31 43.5886 31 47.5C31 53.5751 26.0751 58.5 20 58.5C13.9249 58.5 9 53.5751 9 47.5C9 43.5886 11.0001 40.1714 14 38.1707V9Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      {/* Inner mercury stem & bulb */}
      <circle cx="20" cy="47.5" r="5" fill="currentColor" />
      <rect x="18.2" y="18" width="3.6" height="27" rx="1.8" fill="currentColor" />
      {/* Scale tick marks on right */}
      <line x1="29.5" y1="12" x2="36.5" y2="12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="29.5" y1="17" x2="34" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="29.5" y1="22" x2="34" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="29.5" y1="27" x2="36.5" y2="27" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="29.5" y1="32" x2="34" y2="32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="29.5" y1="37" x2="36.5" y2="37" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function TemperatureSummaryWidget() {
  return (
    <WidgetCard
      id="temperature-alert"
      hideFilterPill
      className="bg-cyan-500/10 dark:bg-cyan-950/25 border-cyan-500/30 dark:border-cyan-500/20"
    >
      <div className="flex flex-col justify-between h-full select-none">
        {/* Top-right Min / Max Temp readings */}
        <div className="flex flex-col items-end text-right leading-tight">
          <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
            Min Temp. {TEMPERATURE_WIDGET_DATA.minTemp}
          </span>
          <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 mt-0.5">
            Max Temp. {TEMPERATURE_WIDGET_DATA.maxTemp}
          </span>
        </div>

        {/* Bottom row: Thermometer icon on left, Alerts count & vehicle % pill on right */}
        <div className="flex items-end justify-between gap-1.5 mt-auto pt-1">
          <TemperatureThermometerIcon className="h-16 w-11 shrink-0 text-cyan-600 dark:text-cyan-400" />

          <div className="flex flex-col items-end text-right min-w-0">
            <span className="text-[30px] font-black font-mono leading-none tracking-tight text-rose-600 dark:text-rose-400">
              {TEMPERATURE_WIDGET_DATA.alertsCount}
            </span>
            <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 leading-tight mt-0.5">
              Alerts
            </span>
            <span className="mt-1.5 inline-flex items-center justify-center rounded-md bg-[#06A8E0] px-2.5 py-1 text-[10.5px] font-semibold leading-none text-white shadow-2xs whitespace-nowrap">
              {TEMPERATURE_WIDGET_DATA.vehiclesPctLabel}
            </span>
          </div>
        </div>
      </div>
    </WidgetCard>
  );
}
