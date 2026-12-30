import React, { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { RefreshCw, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useEtCompliance,
  type EtComplianceView,
  type EtReportSubTab,
} from "@/compliance/EtComplianceContext";
import {
  ET_COMPANIES,
  type EtEntityType,
} from "@/data/etComplianceData";
import { EtComplianceDashboardView } from "@/components/compliance/EtComplianceDashboardView";
import { EtApprovalDashboardView } from "@/components/compliance/EtApprovalDashboardView";
import { EtTripAssignmentView } from "@/components/compliance/EtTripAssignmentView";
import { EtEhsAuditView } from "@/components/compliance/EtEhsAuditView";
import { EtDocumentView } from "@/components/compliance/EtDocumentView";
import { EtSlideOverDrawer } from "@/components/compliance/EtComplianceUi";
import { SelectDropdown } from "@/components/ui/select-dropdown";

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
  const navigate = useNavigate();
  const {
    companyId,
    setCompanyId,
    setEntityType,
    pendingApprovalBadge,
    setSelectedVehicleId,
    setSelectedDriverId,
  } = useEtCompliance();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftCompanyId, setDraftCompanyId] = useState(companyId);
  const [docDrawerType, setDocDrawerType] = useState<EtEntityType | null>(null);

  const normalizedView: EtComplianceView = DASHBOARD_TABS.some((t) => t.id === activeView)
    ? activeView
    : "dashboard";

  const activeContextCount = companyId !== ET_COMPANIES[0].id ? 1 : 0;

  const handleOpenEntity = (eType: EtEntityType, eId: string) => {
    setEntityType(eType);
    if (eType === "vehicle") {
      if (eId) setSelectedVehicleId(eId);
    } else {
      if (eId) setSelectedDriverId(eId);
    }
    setDocDrawerType(eType);
  };

  const openContextDrawer = () => {
    setDraftCompanyId(companyId);
    setDrawerOpen(true);
  };

  const applyContextDrawer = () => {
    setCompanyId(draftCompanyId);
    setDrawerOpen(false);
    toast.success("Company context updated");
  };

  const resetContextDrawer = () => {
    setDraftCompanyId(ET_COMPANIES[0].id);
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

        {/* Right Toolbar: Exact match to SafetyDashboardPage.tsx */}
        <div className="relative z-10 flex items-center gap-2 shrink-0 pb-1.5 pr-[10px]">
          <button
            type="button"
            onClick={() => toast.success("Compliance evaluation refreshed")}
            title="Refresh"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-[#0089FF]/50 cursor-pointer transition-colors active:scale-95 shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5 stroke-[2.2]" />
          </button>

          <button
            type="button"
            onClick={openContextDrawer}
            className={cn(
              "inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-all hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:border-[#0089FF]/50 cursor-pointer shadow-2xs active:scale-95 shrink-0",
              drawerOpen && "border-[#0089FF] text-[#0089FF]",
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            <span>Company</span>
            {activeContextCount > 0 && (
              <span className="h-4 min-w-4 px-1 rounded-full bg-[#0089FF] text-white text-[10px] font-bold flex items-center justify-center">
                {activeContextCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Main White Content Container */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white dark:bg-slate-900 border-t border-[#DFE3EB] dark:border-slate-800">
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4">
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

      {/* Trakzee Slide-Over Company & Navigation Drawer */}
      <EtSlideOverDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Company & Shortcuts"
        subtitle="Company-scoped Compliance"
        onReset={resetContextDrawer}
        onApply={applyContextDrawer}
        applyLabel="Apply"
      >
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
              Company
            </label>
            <SelectDropdown
              value={draftCompanyId}
              options={ET_COMPANIES.map((c) => ({ value: c.id, label: c.name }))}
              onChange={setDraftCompanyId}
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Compliance Settings &amp; Reports
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setEntityType("vehicle");
                  setDocDrawerType("vehicle");
                }}
                className="text-left px-3 py-2 rounded-md border border-[#DFE3EB] hover:border-[#0089FF] hover:text-[#0089FF] font-semibold cursor-pointer"
              >
                Vehicle Document Compliance
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  setEntityType("driver");
                  setDocDrawerType("driver");
                }}
                className="text-left px-3 py-2 rounded-md border border-[#DFE3EB] hover:border-[#0089FF] hover:text-[#0089FF] font-semibold cursor-pointer"
              >
                Driver Document Compliance
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate({ to: "/setting", search: { tab: "et_compliance_bulk" } });
                }}
                className="text-left px-3 py-2 rounded-md border border-[#DFE3EB] hover:border-[#0089FF] hover:text-[#0089FF] font-semibold cursor-pointer"
              >
                Bulk Compliance Upload
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate({ to: "/setting", search: { tab: "et_compliance_config" } });
                }}
                className="text-left px-3 py-2 rounded-md border border-[#DFE3EB] hover:border-[#0089FF] hover:text-[#0089FF] font-semibold cursor-pointer"
              >
                Compliance Configuration Rules
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate({ to: "/report", search: { type: "et-vehicle-compliance" } });
                }}
                className="text-left px-3 py-2 rounded-md border border-[#DFE3EB] hover:border-[#0089FF] hover:text-[#0089FF] font-semibold cursor-pointer"
              >
                Open Compliance Reports
              </button>
            </div>
          </div>
        </div>
      </EtSlideOverDrawer>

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
