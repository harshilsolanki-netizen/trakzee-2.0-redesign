import React, { useState } from "react";
import { toast } from "sonner";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useEtCompliance,
  type EtComplianceView,
  type EtReportSubTab,
} from "@/compliance/EtComplianceContext";
import { type EtEntityType } from "@/data/etComplianceData";
import { EtComplianceDashboardView } from "@/components/compliance/EtComplianceDashboardView";
import { EtApprovalDashboardView } from "@/components/compliance/EtApprovalDashboardView";
import { EtTripAssignmentView } from "@/components/compliance/EtTripAssignmentView";
import { EtEhsAuditView } from "@/components/compliance/EtEhsAuditView";
import { EtDocumentView } from "@/components/compliance/EtDocumentView";

const DASHBOARD_TABS: { id: EtComplianceView; label: string }[] = [
  { id: "dashboard", label: "Compliance Dashboard" },
  { id: "approvals", label: "Approval Dashboard" },
  { id: "assignment", label: "Route & Trip Check" },
  { id: "ehs", label: "EHS Audit" },
];

export function EtCompliancePage({
  activeView = "dashboard",
  onChangeView,
}: {
  activeView?: EtComplianceView;
  reportSubTab?: EtReportSubTab;
  onChangeView: (view: EtComplianceView, reportTab?: EtReportSubTab) => void;
}) {
  const {
    setEntityType,
    pendingApprovalBadge,
    setSelectedVehicleId,
    setSelectedDriverId,
  } = useEtCompliance();

  const [docDrawerType, setDocDrawerType] = useState<EtEntityType | null>(null);

  const normalizedView: EtComplianceView = DASHBOARD_TABS.some((t) => t.id === activeView)
    ? activeView
    : "dashboard";

  const handleOpenEntity = (eType: EtEntityType, eId: string) => {
    setEntityType(eType);
    if (eType === "vehicle") {
      if (eId) setSelectedVehicleId(eId);
    } else {
      if (eId) setSelectedDriverId(eId);
    }
    setDocDrawerType(eType);
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#F1F5F9] dark:bg-slate-950">
      {/* Trakzee Concave-Fillet Top Tab Strip (Exact match to SafetyDashboardPage.tsx) */}
      <div className="relative flex items-end justify-between h-[45px] pt-[10px] px-0 text-xs select-none shrink-0 bg-[#F1F5F9] dark:bg-slate-950">
        <div className="absolute left-0 right-0 bottom-0 h-px bg-[#DFE3EB] dark:bg-slate-800 z-0" />

        <div className="relative z-10 flex min-w-0 flex-1 items-end h-full pl-[10px] gap-1 overflow-x-auto no-scrollbar">
          {DASHBOARD_TABS.map((tab) => {
            const isActive = tab.id === normalizedView;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeView(tab.id)}
                className={cn(
                  "group relative flex shrink-0 cursor-pointer items-center gap-1.5 text-xs transition-all duration-150 select-none",
                  isActive
                    ? "h-[35px] px-4 rounded-t-lg bg-white dark:bg-slate-900 border-t border-l border-r border-[#DFE3EB] dark:border-slate-800 text-slate-800 dark:text-white font-semibold mb-[-1px] z-20 shadow-2xs"
                    : "h-[32px] px-3 rounded-t-md bg-transparent hover:bg-slate-200/60 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:text-slate-900 font-medium mb-0 z-10",
                )}
              >
                {isActive && (
                  <div className="absolute -left-[8px] bottom-0 w-[8px] h-[8px] overflow-hidden pointer-events-none z-20">
                    <svg className="w-full h-full" viewBox="0 0 8 8" fill="none">
                      <path
                        d="M 0 8 L 8 8 L 8 0 C 8 4.418 4.418 8 0 8 Z"
                        className="fill-white dark:fill-slate-900"
                      />
                      <path
                        d="M 0 8 C 4.418 8 8 4.418 8 0"
                        className="stroke-[#DFE3EB] dark:stroke-slate-800"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>
                )}
                {isActive && (
                  <div className="absolute -right-[8px] bottom-0 w-[8px] h-[8px] overflow-hidden pointer-events-none z-20">
                    <svg className="w-full h-full" viewBox="0 0 8 8" fill="none">
                      <path
                        d="M 8 8 L 0 8 L 0 0 C 0 4.418 3.582 8 8 8 Z"
                        className="fill-white dark:fill-slate-900"
                      />
                      <path
                        d="M 8 8 C 3.582 8 0 4.418 0 0"
                        className="stroke-[#DFE3EB] dark:stroke-slate-800"
                        strokeWidth="1"
                      />
                    </svg>
                  </div>
                )}
                {isActive && (
                  <div className="absolute -bottom-[2px] -left-[1px] -right-[1px] h-[4px] bg-white dark:bg-slate-900 z-30 pointer-events-none" />
                )}

                <span className="whitespace-nowrap">{tab.label}</span>
                {tab.id === "approvals" && pendingApprovalBadge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                    {pendingApprovalBadge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right Toolbar: Refresh */}
        <div className="relative z-10 flex items-center gap-2 shrink-0 pb-1.5 pr-[10px]">
          <button
            type="button"
            onClick={() => toast.success("Compliance evaluation refreshed")}
            title="Refresh"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-[#0089FF]/50 cursor-pointer transition-colors active:scale-95 shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 stroke-[2.2]" />
          </button>
        </div>
      </div>

      {/* Main White Content Container */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white dark:bg-slate-900 border-t border-[#DFE3EB] dark:border-slate-800">
        <div
          className={cn(
            "flex-1 min-h-0 flex flex-col p-3.5 sm:p-4",
            normalizedView === "assignment" ? "overflow-y-auto" : "overflow-hidden",
          )}
        >
          {normalizedView === "dashboard" && (
            <EtComplianceDashboardView
              onNavigate={(view) => onChangeView(view)}
              onOpenEntity={handleOpenEntity}
            />
          )}
          {normalizedView === "approvals" && <EtApprovalDashboardView />}
          {normalizedView === "assignment" && (
            <EtTripAssignmentView onNavigate={(view) => onChangeView(view)} />
          )}
          {normalizedView === "ehs" && <EtEhsAuditView />}
        </div>
      </div>

      {docDrawerType && (
        <EtDocumentView
          entityType={docDrawerType}
          inDrawer
          onCloseDrawer={() => setDocDrawerType(null)}
        />
      )}
    </div>
  );
}
