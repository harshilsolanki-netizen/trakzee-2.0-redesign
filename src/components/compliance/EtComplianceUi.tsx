import React, { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileImage,
  FileText,
  HelpCircle,
  Pin,
  RotateCcw,
  Search,
  ShieldAlert,
  Star,
  X,
  XCircle,
} from "lucide-react";
import type { ColumnConfigItem } from "@/components/report/ColumnConfigModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useSidebarState } from "@/lib/useSidebarState";
import type { EtDocFile } from "@/data/etComplianceData";

export function EtLicensePlate({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded border border-[#DFE3EB] dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800 font-mono text-[11px] font-bold tracking-wide text-slate-800 dark:text-slate-100 whitespace-nowrap",
        className,
      )}
    >
      {children}
    </span>
  );
}

const STATUS_STYLES: Record<string, string> = {
  Compliant: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
  Passed: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
  Valid: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
  Success: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",
  Allow: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60",

  "Non-Compliant": "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
  "System Rejected": "bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600",
  Failed: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
  Expired: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",
  Block: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60",

  "Pending Approval": "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
  "Expiring Soon": "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
  Pending: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",
  Warn: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60",

  "Pending Information": "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  "Not Uploaded": "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  "Not Done": "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
  Disabled: "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700",
  Off: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

export function EtStatusBadge({
  status,
  size = "sm",
  className,
}: {
  status?: string | null;
  size?: "xs" | "sm";
  className?: string;
}) {
  const label = status || "—";
  const style =
    STATUS_STYLES[label] ||
    "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border font-semibold whitespace-nowrap",
        size === "xs" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-0.5 text-[11px]",
        style,
        className,
      )}
    >
      {label}
    </span>
  );
}

export function EtOverallStatusCell({
  status,
  reasons,
  entityLabel,
  entitySubtitle,
}: {
  status: string;
  reasons: string[];
  entityLabel?: string;
  entitySubtitle?: string;
}) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [hoverPos, setHoverPos] = useState<{
    left: number;
    top: number;
    bottom: number;
    openUp: boolean;
  } | null>(null);

  const Icon =
    status === "Compliant"
      ? CheckCircle2
      : status === "Non-Compliant"
        ? XCircle
        : status === "Pending Approval"
          ? Clock
          : HelpCircle;

  const ReasonIcon =
    status === "Non-Compliant"
      ? XCircle
      : status === "Pending Approval"
        ? AlertTriangle
        : status === "Pending Information"
          ? HelpCircle
          : CheckCircle2;

  const reasonIconClass =
    status === "Non-Compliant"
      ? "text-rose-500"
      : status === "Pending Approval"
        ? "text-amber-500"
        : status === "Pending Information"
          ? "text-slate-400"
          : "text-emerald-500";

  const badgeTone = STATUS_STYLES[status] || "bg-slate-100 text-slate-600 border-slate-200";

  const showHoverCard = () => {
    if (!triggerRef.current || typeof window === "undefined") return;
    const rect = triggerRef.current.getBoundingClientRect();
    const cardWidth = 310;
    const left = Math.max(12, Math.min(rect.right - cardWidth, window.innerWidth - cardWidth - 12));
    const estimatedHeight = 84 + Math.max(1, reasons.length) * 24;
    const openUp = rect.bottom + estimatedHeight > window.innerHeight - 12 && rect.top > estimatedHeight;
    setHoverPos({
      left,
      top: rect.bottom + 6,
      bottom: window.innerHeight - rect.top + 6,
      openUp,
    });
  };

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={showHoverCard}
        onMouseLeave={() => setHoverPos(null)}
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold cursor-default select-none",
          badgeTone,
        )}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{status}</span>
        {reasons.length > 0 && status !== "Compliant" && (
          <span className="ml-0.5 inline-flex items-center justify-center rounded-full bg-white/70 dark:bg-slate-900/50 px-1.5 text-[10px] font-bold">
            {reasons.length}
          </span>
        )}
      </span>

      {hoverPos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            style={{
              left: `${hoverPos.left}px`,
              ...(hoverPos.openUp
                ? { bottom: `${hoverPos.bottom}px` }
                : { top: `${hoverPos.top}px` }),
            }}
            className="fixed z-[90] w-[310px] rounded-xl border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-900 p-3 shadow-xl pointer-events-none animate-in fade-in duration-100"
          >
            {(entityLabel || entitySubtitle) && (
              <div className="flex items-start justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  {entityLabel && (
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {entityLabel}
                    </div>
                  )}
                  {entitySubtitle && (
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {entitySubtitle}
                    </div>
                  )}
                </div>
                <EtStatusBadge status={status} size="xs" />
              </div>
            )}

            <div className="space-y-1.5">
              {reasons.length > 0 ? (
                reasons.map((reason, idx) => (
                  <div
                    key={`${idx}-${reason}`}
                    className="flex items-start gap-1.5 text-[11px] leading-snug text-slate-700 dark:text-slate-200"
                  >
                    <ReasonIcon className={cn("w-3.5 h-3.5 shrink-0 mt-0.5", reasonIconClass)} />
                    <span>{reason}</span>
                  </div>
                ))
              ) : (
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                  <span>All mandatory compliance requirements met</span>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

/** Trakzee 2.0 native "All fields" field-selector + search input bar */
export function EtFieldSearchBar({
  fields,
  selectedField,
  onSelectField,
  query,
  onQueryChange,
  placeholder = "Search in all fields...",
  className,
}: {
  fields: { id: string; label: string }[];
  selectedField: string;
  onSelectField: (fieldId: string) => void;
  query: string;
  onQueryChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const activeLabel =
    selectedField === "ALL" || selectedField === "all"
      ? "All fields"
      : fields.find((f) => f.id === selectedField)?.label || "All fields";

  return (
    <div
      className={cn(
        "relative flex h-8 items-center rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xs focus-within:ring-2 focus-within:ring-[#0089FF]/20 focus-within:border-[#0089FF] transition-all overflow-hidden",
        className,
      )}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            title="Select specific column to search"
            className="flex h-full items-center gap-1 border-r border-[#DFE3EB] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0 select-none"
          >
            <span className="max-w-[84px] truncate">{activeLabel}</span>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-64 w-48 overflow-y-auto text-xs p-1 rounded-lg z-[65] select-none">
          <DropdownMenuItem
            onClick={() => onSelectField("ALL")}
            className={cn(
              "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm",
              selectedField === "ALL" ? "bg-muted font-semibold" : "font-medium",
            )}
          >
            <span>All fields</span>
            {selectedField === "ALL" && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
          </DropdownMenuItem>
          <DropdownMenuSeparator className="my-1 -mx-1" />
          {fields.map((f) => (
            <DropdownMenuItem
              key={f.id}
              onClick={() => onSelectField(f.id)}
              className={cn(
                "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm",
                selectedField === f.id ? "bg-muted font-semibold" : "font-medium",
              )}
            >
              <span className="truncate">{f.label}</span>
              {selectedField === f.id && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <Search className="ml-2.5 h-3.5 w-3.5 text-muted-foreground shrink-0" />
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder={
          selectedField === "ALL" ? placeholder : `Search ${activeLabel}...`
        }
        className="h-full w-36 sm:w-48 bg-transparent px-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none font-medium"
      />
      {query && (
        <button
          type="button"
          onClick={() => onQueryChange("")}
          aria-label="Clear search"
          className="mr-1.5 rounded-full p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

/** Trakzee 2.0 native IconButton used in Settings and Reports headers */
export function EtToolbarIconButton({
  label,
  onClick,
  disabled,
  children,
  className,
}: {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={label}
            onClick={onClick}
            disabled={disabled}
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed",
              className,
            )}
          >
            {children}
          </button>
        </TooltipTrigger>
        <TooltipContent side="bottom">{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/** Trakzee 2.0 Slide-Over Filter Drawer matching FuelFilterDrawer */
export function EtSlideOverDrawer({
  open,
  onClose,
  title,
  subtitle,
  onReset,
  onApply,
  applyLabel = "Apply Filters",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  onReset?: () => void;
  onApply?: () => void;
  applyLabel?: string;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[360px] flex-col bg-white dark:bg-slate-900 border-l border-[#DFE3EB]/90 dark:border-slate-800 shadow-2xl animate-in slide-in-from-right duration-200">
        <div className="flex h-[52px] items-center justify-between border-b border-slate-100 dark:border-slate-800 px-5 shrink-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</h2>
            {subtitle && <span className="text-[11px] text-slate-400 font-medium">{subtitle}</span>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-7 w-7 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">{children}</div>

        <div className="border-t border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 px-5 py-3 flex items-center justify-between gap-2 shrink-0">
          {onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          ) : (
            <div />
          )}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 items-center rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Close
            </button>
            {onApply && (
              <button
                type="button"
                onClick={onApply}
                className="inline-flex h-8 items-center rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-4 text-xs font-semibold text-white cursor-pointer"
              >
                {applyLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/** Trakzee 2.0 Right-Side Detail Panel matching ObjectSettingPage Add/Edit Vehicle drawer */
export function EtDetailDrawer({
  open,
  onClose,
  title,
  headerExtra,
  tabs,
  activeTab,
  onTabChange,
  width = "lg",
  footer,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  headerExtra?: React.ReactNode;
  tabs?: { id: string; label: string }[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
  width?: "md" | "lg" | "xl";
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { isCollapsed } = useSidebarState();
  if (!open) return null;

  const widthCls =
    width === "md"
      ? "max-w-[540px] sm:max-w-[580px]"
      : width === "xl"
        ? "max-w-[940px] lg:max-w-[980px] xl:max-w-[1020px]"
        : "max-w-[680px] lg:max-w-[740px]";

  return (
    <>
      <div
        onClick={onClose}
        className={cn(
          "fixed top-[45px] bottom-0 right-0 z-40 bg-black/40 backdrop-blur-xs transition-opacity duration-300 cursor-pointer animate-in fade-in duration-200",
          isCollapsed ? "left-0 sm:left-[60px]" : "left-0 sm:left-[200px]",
        )}
      />
      <aside
        className={cn(
          "fixed right-0 top-[45px] bottom-0 z-50 flex w-full flex-col border-l border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden animate-in slide-in-from-right duration-200 select-none",
          widthCls,
        )}
      >
        <header className="flex h-14 items-center justify-between border-b border-[#DFE3EB] dark:border-slate-800 px-6 bg-white dark:bg-slate-900 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white truncate">
              {title}
            </h2>
            {headerExtra}
          </div>
          <button
            type="button"
            aria-label="Close panel"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {tabs && tabs.length > 0 && (
          <div className="flex items-center border-b border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 px-6 shrink-0 h-10">
            <div className="flex items-center gap-8 h-full">
              {tabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange?.(tab.id)}
                    className={cn(
                      "relative h-full flex items-center px-0.5 text-xs transition-colors cursor-pointer border-b-2 focus:outline-none",
                      isActive
                        ? "border-[#0089FF] text-[#0089FF] font-bold -mb-[1px]"
                        : "border-transparent text-muted-foreground font-medium hover:text-foreground hover:border-slate-300",
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-4 custom-scrollbar text-xs select-text">
          {children}
        </div>

        {footer && (
          <>
            <div className="mx-6 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />
            <footer className="flex h-14 items-center justify-between px-6 bg-white dark:bg-slate-900 shrink-0 select-none">
              {footer}
            </footer>
          </>
        )}
      </aside>
    </>
  );
}

/** Trakzee 2.0 Settings Shell matching ShuttlePointPage & CompanySettingPage (bg-[#F0F0F0] p-[10px] -> rounded-xl white card) */
export function EtSettingShell({
  title,
  toolbar,
  subHeader,
  children,
  footer,
}: {
  title: string;
  toolbar?: React.ReactNode;
  subHeader?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F0F0F0] dark:bg-slate-950 p-[10px]">
      <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-white dark:bg-slate-900 rounded-xl border border-[#DFE3EB]/80 dark:border-slate-800 shadow-2xs">
        <div className="relative z-20 flex min-h-[52px] flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 px-5 py-2 select-none shrink-0 border-b border-[#DFE3EB] dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFavorite((p) => !p)}
              className="p-1 -ml-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            >
              <Star
                className={cn(
                  "h-5 w-5 transition-colors",
                  isFavorite ? "fill-amber-400 text-amber-400" : "text-slate-400 stroke-[2]",
                )}
              />
            </button>
            <h1 className="text-[20px] font-semibold text-slate-900 dark:text-white tracking-tight">
              {title}
            </h1>
          </div>
          {toolbar}
        </div>

        {subHeader && (
          <div className="px-5 py-2.5 bg-[#F8FAFC] dark:bg-slate-800/40 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0">
            {subHeader}
          </div>
        )}

        <div className="flex-1 min-h-0 flex flex-col overflow-y-auto px-5 py-3">{children}</div>

        {footer && <div className="shrink-0">{footer}</div>}
      </div>
    </div>
  );
}

export function EtModal({
  open,
  onClose,
  title,
  subtitle,
  size = "lg",
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: "md" | "lg" | "xl" | "2xl";
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  if (!open) return null;
  const maxW =
    size === "md"
      ? "max-w-lg"
      : size === "lg"
        ? "max-w-2xl"
        : size === "xl"
          ? "max-w-4xl"
          : "max-w-5xl";

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]">
      <div
        className={cn(
          "w-full rounded-xl bg-white dark:bg-slate-900 border border-[#DFE3EB] dark:border-slate-700 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden",
          maxW,
        )}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/90 shrink-0">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
            {subtitle && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
        {footer && (
          <div className="px-5 py-3 border-t border-[#DFE3EB] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/90 flex items-center justify-end gap-2 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function EtDocPreview({ file }: { file: EtDocFile }) {
  const isImg = file.type?.startsWith("image/");
  return (
    <div className="rounded-xl border border-[#DFE3EB] dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 flex flex-col items-center justify-center min-h-[240px] text-center">
      <div className="w-14 h-14 rounded-xl bg-white dark:bg-slate-900 border border-[#DFE3EB] dark:border-slate-700 shadow-xs flex items-center justify-center mb-3">
        {isImg ? (
          <FileImage className="w-7 h-7 text-[#0089FF]" />
        ) : (
          <FileText className="w-7 h-7 text-rose-500" />
        )}
      </div>
      <div className="text-xs font-bold text-slate-800 dark:text-slate-100 break-all">{file.name}</div>
      <div className="text-[11px] text-slate-500 mt-1">
        {isImg ? "Image Document" : "PDF Document"} • {file.sizeMb || 1.2} MB
      </div>
      <div className="mt-4 w-full max-w-xs rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-white/80 dark:bg-slate-900/60 p-3 text-[11px] text-slate-500">
        Uploaded attachment stored with record ({file.type || "application/pdf"}).
      </div>
    </div>
  );
}

/** Shared table header cell supporting ColumnConfigModal sorting, pinning, and ordering */
export function EtColumnHeader({
  col,
  labelOverride,
  onToggleSort,
  stickyLeft,
  isLastPinned,
  className,
}: {
  col: ColumnConfigItem;
  labelOverride?: string;
  onToggleSort?: (colId: string) => void;
  stickyLeft?: number;
  isLastPinned?: boolean;
  className?: string;
}) {
  const isPinned = Boolean(col.pinned && stickyLeft !== undefined);
  const isSorted = Boolean(col.sortable && col.sortPriority !== null && col.sortPriority !== undefined);

  return (
    <th
      data-col-id={col.id}
      onClick={() => {
        if (col.sortable && onToggleSort) onToggleSort(col.id);
      }}
      style={isPinned ? { left: stickyLeft } : undefined}
      className={cn(
        "py-2.5 whitespace-nowrap select-none transition-colors",
        col.sortable && onToggleSort && "cursor-pointer hover:text-slate-900 dark:hover:text-white group/th",
        isPinned &&
          "sticky z-20 bg-[#EAF0F6] dark:bg-slate-800",
        isPinned &&
          isLastPinned &&
          "border-r border-[#DFE3EB] dark:border-slate-700 shadow-[2px_0_5px_-2px_rgba(15,23,42,0.08)]",
        className,
      )}
    >
      <div className="inline-flex items-center gap-1">
        {isPinned && <Pin className="h-3 w-3 text-[#0089FF] shrink-0" />}
        <span>{labelOverride || col.label}</span>
        {col.sortable && onToggleSort && (
          <span className="inline-flex items-center gap-0.5 shrink-0">
            {isSorted ? (
              <>
                {col.sortDir === "desc" ? (
                  <ChevronDown className="h-3.5 w-3.5 text-[#0089FF]" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5 text-[#0089FF]" />
                )}
                {col.sortPriority && col.sortPriority > 1 && (
                  <span className="text-[9px] font-bold text-[#0089FF]">{col.sortPriority}</span>
                )}
              </>
            ) : (
              <ArrowUpDown className="h-3 w-3 opacity-0 group-hover/th:opacity-60 transition-opacity" />
            )}
          </span>
        )}
      </div>
    </th>
  );
}
