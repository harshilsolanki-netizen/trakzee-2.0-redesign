import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  History,
  Paperclip,
  ShieldAlert,
  SlidersHorizontal,
  XCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useEtCompliance } from "@/compliance/EtComplianceContext";
import {
  exportToCsv,
  formatDateDisplay,
  formatDateTimeDisplay,
} from "@/lib/etComplianceEngine";
import {
  EtDocPreview,
  EtDetailDrawer,
  EtFieldSearchBar,
  EtLicensePlate,
  EtSlideOverDrawer,
  EtStatusBadge,
} from "@/components/compliance/EtComplianceUi";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import {
  ET_COMPANIES,
  type EtComplianceItemConfig,
  type EtComplianceRecord,
  type EtDriver,
  type EtEntityType,
  type EtVehicle,
} from "@/data/etComplianceData";

interface ReviewCtx {
  entityId: string;
  entityLabel: string;
  itemConfig: EtComplianceItemConfig;
  recordId: string;
  openedRowVersion: number;
}

export function EtApprovalDashboardView() {
  const {
    companyVehicles,
    companyDrivers,
    vehicleEvals,
    driverEvals,
    companyConfig,
    auditLog,
    companyId,
    setCompanyId,
    company,
    currentUser,
    permissions,
    handleDecision,
  } = useEtCompliance();

  const [subTab, setSubTab] = useState<"matrix" | "audit">("matrix");
  const [entityType, setEntityType] = useState<EtEntityType>("vehicle");
  const [searchField, setSearchField] = useState("ALL");
  const [search, setSearch] = useState("");
  const [transporterFilter, setTransporterFilter] = useState("All");
  const [onlyPending, setOnlyPending] = useState(false);

  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [draftEntityType, setDraftEntityType] = useState<EtEntityType>("vehicle");
  const [draftCompanyId, setDraftCompanyId] = useState(companyId);
  const [draftTransporter, setDraftTransporter] = useState("All");
  const [draftOnlyPending, setDraftOnlyPending] = useState(false);

  const [auditFrom, setAuditFrom] = useState("2026-12-01");
  const [auditTo, setAuditTo] = useState("2027-01-31");
  const [auditCompanyFilter, setAuditCompanyFilter] = useState(companyId);
  const [auditEntityFilter, setAuditEntityFilter] = useState("All");
  const [auditPage, setAuditPage] = useState(1);
  const [auditPageSize, setAuditPageSize] = useState(20);

  const [reviewCtx, setReviewCtx] = useState<ReviewCtx | null>(null);
  const [action, setAction] = useState<"Approve" | "Reject">("Approve");
  const [remarks, setRemarks] = useState("");
  const [selectedFileIdx, setSelectedFileIdx] = useState(0);

  const entities = entityType === "vehicle" ? companyVehicles : companyDrivers;
  const evals = entityType === "vehicle" ? vehicleEvals : driverEvals;
  const items = entityType === "vehicle" ? companyConfig.vehicleItems : companyConfig.driverItems;
  const settings = entityType === "vehicle" ? companyConfig.vehicleSettings : companyConfig.driverSettings;
  const enabledItems = useMemo(() => items.filter((i) => i.isEnabled), [items]);

  const roleScopedEntities = useMemo(() => {
    if (permissions.ownOnly && currentUser.transporter) {
      return entities.filter((e) => e.transporter === currentUser.transporter);
    }
    return entities;
  }, [entities, permissions, currentUser]);

  const transporters = useMemo(
    () => ["All", ...new Set(roleScopedEntities.map((e) => e.transporter).filter(Boolean))],
    [roleScopedEntities],
  );

  const filteredEntities = useMemo(() => {
    const q = search.trim().toLowerCase();
    return roleScopedEntities.filter((e) => {
      if (q) {
        const resLabel = entityType === "vehicle" ? (e as EtVehicle).registrationNo : (e as EtDriver).name;
        if (searchField === "resource" && !resLabel.toLowerCase().includes(q)) return false;
        else if (searchField === "transporter" && !e.transporter.toLowerCase().includes(q)) return false;
        else if (searchField === "ALL" && !`${resLabel} ${e.transporter}`.toLowerCase().includes(q)) return false;
      }
      if (transporterFilter !== "All" && e.transporter !== transporterFilter) return false;
      if (onlyPending) {
        const ev = evals[e.id];
        if (!ev || ev.pendingItemsCount === 0) return false;
      }
      return true;
    });
  }, [roleScopedEntities, search, searchField, entityType, transporterFilter, onlyPending, evals]);

  const activeReviewData = useMemo(() => {
    if (!reviewCtx) return null;
    const ent = entities.find((e) => e.id === reviewCtx.entityId);
    const ev = evals[reviewCtx.entityId];
    const ie = ev?.itemEvaluations[reviewCtx.itemConfig.code];
    const rec = (ent?.records || []).find((r) => r.id === reviewCtx.recordId) || ie?.latestRecord;
    return { ent, ev, ie, record: rec };
  }, [reviewCtx, entities, evals]);

  const openReview = (ent: EtVehicle | EtDriver, itemCfg: EtComplianceItemConfig, rec: EtComplianceRecord) => {
    setReviewCtx({
      entityId: ent.id,
      entityLabel: entityType === "vehicle" ? (ent as EtVehicle).registrationNo : (ent as EtDriver).name,
      itemConfig: itemCfg,
      recordId: rec.id,
      openedRowVersion: rec.rowVersion || 1,
    });
    setAction("Approve");
    setRemarks("");
    setSelectedFileIdx(0);
  };

  const isMakerCheckerBlocked = Boolean(
    activeReviewData?.record &&
      settings.makerChecker &&
      activeReviewData.record.uploadedBy === currentUser.name,
  );
  const canApproveRecord = permissions.approve && !isMakerCheckerBlocked;
  const concurrencyConflict = Boolean(
    activeReviewData?.record &&
      reviewCtx &&
      (activeReviewData.record.rowVersion || 1) !== reviewCtx.openedRowVersion,
  );

  const handleSubmitDecision = () => {
    if (!reviewCtx || !activeReviewData?.record) return;
    if (concurrencyConflict) {
      toast.error(
        "Record was modified by another approver while you had it open. Reloading latest state.",
      );
      setReviewCtx((p) =>
        p ? { ...p, openedRowVersion: activeReviewData.record!.rowVersion || 1 } : null,
      );
      return;
    }
    if (!canApproveRecord) {
      toast.error("Your role or Maker-Checker policy prevents this action.");
      return;
    }
    if (action === "Reject" && !remarks.trim()) {
      toast.error("Remarks are mandatory when rejecting a compliance record.");
      return;
    }
    handleDecision({
      entityType,
      entityId: reviewCtx.entityId,
      recordId: activeReviewData.record.id,
      action,
      remarks: remarks.trim(),
    });
    setReviewCtx(null);
  };

  const cellStyle = (status: string) => {
    if (status === "Pending Approval")
      return "bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700/60 hover:border-amber-500 text-amber-900 dark:text-amber-200";
    if (status === "Rejected")
      return "bg-rose-50/90 dark:bg-rose-950/40 border-rose-300 dark:border-rose-700/60 hover:border-rose-500 text-rose-900 dark:text-rose-200";
    if (status === "System Rejected")
      return "bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-slate-500 text-slate-700 dark:text-slate-200";
    return "bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 hover:border-emerald-500 text-emerald-900 dark:text-emerald-200";
  };

  const filteredAudit = useMemo(() => {
    return auditLog.filter((l) => {
      if (auditCompanyFilter !== "ALL" && l.companyId !== auditCompanyFilter) return false;
      if (auditEntityFilter !== "All" && l.entityType !== auditEntityFilter) return false;
      const dStr = (l.changedTime || "").slice(0, 10);
      if (auditFrom && dStr && dStr < auditFrom) return false;
      if (auditTo && dStr && dStr > auditTo) return false;
      return true;
    });
  }, [auditLog, auditCompanyFilter, auditEntityFilter, auditFrom, auditTo]);

  const pagedAudit = useMemo(() => {
    const start = (auditPage - 1) * auditPageSize;
    return filteredAudit.slice(start, start + auditPageSize);
  }, [filteredAudit, auditPage, auditPageSize]);

  const handleExportAudit = () => {
    exportToCsv(
      "approval_audit_report.csv",
      ["Entity", "Entity Type", "Compliance Item", "Action", "Changed By", "Channel", "Changed Time", "Approved/Rejected By", "Action Time", "Comments"],
      filteredAudit.map((l) => [
        l.entityLabel,
        l.entityType,
        l.itemName,
        l.action,
        l.changedBy,
        l.channel,
        formatDateTimeDisplay(l.changedTime),
        l.actionBy,
        formatDateTimeDisplay(l.actionTime),
        l.comments,
      ]),
    );
  };

  const activeMatrixFilterCount =
    (transporterFilter !== "All" ? 1 : 0) + (onlyPending ? 1 : 0);

  const openMatrixFilterDrawer = () => {
    setDraftEntityType(entityType);
    setDraftCompanyId(companyId);
    setDraftTransporter(transporterFilter);
    setDraftOnlyPending(onlyPending);
    setFilterDrawerOpen(true);
  };

  const applyMatrixFilterDrawer = () => {
    setEntityType(draftEntityType);
    setCompanyId(draftCompanyId);
    setTransporterFilter(draftTransporter);
    setOnlyPending(draftOnlyPending);
    setFilterDrawerOpen(false);
  };

  const resetMatrixFilterDrawer = () => {
    setDraftEntityType("vehicle");
    setDraftTransporter("All");
    setDraftOnlyPending(false);
  };

  return (
    <div className="space-y-3">
      {/* Trakzee Underline Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE3EB] dark:border-slate-800">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setSubTab("matrix")}
            className={cn(
              "relative pb-2.5 pt-1 text-xs font-semibold transition-colors cursor-pointer",
              subTab === "matrix"
                ? "text-[#0089FF] border-b-2 border-[#0089FF]"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            Approval Matrix
          </button>
          <button
            type="button"
            onClick={() => setSubTab("audit")}
            className={cn(
              "relative inline-flex items-center gap-1.5 pb-2.5 pt-1 text-xs font-semibold transition-colors cursor-pointer",
              subTab === "audit"
                ? "text-[#0089FF] border-b-2 border-[#0089FF]"
                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            <History className="w-3.5 h-3.5" />
            View Audit
          </button>
        </div>
      </div>

      {subTab === "matrix" ? (
        <>
          {/* Trakzee Quick Filter Strip + Filter + Right Search */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2 border-b border-[#EFF2F7] dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 hover:text-[#0089FF] cursor-pointer"
                  >
                    <span className="text-slate-500">Resource:</span>
                    <strong className="text-slate-900 dark:text-white">
                      {entityType === "vehicle" ? "Vehicles" : "Drivers"}
                    </strong>
                    <ChevronDown className="h-3 w-3 opacity-60" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-40 text-xs p-1 rounded-lg z-50">
                  {(["vehicle", "driver"] as EtEntityType[]).map((opt) => (
                    <DropdownMenuItem
                      key={opt}
                      onClick={() => setEntityType(opt)}
                      className={cn(
                        "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm",
                        entityType === opt ? "bg-muted font-semibold" : "font-medium",
                      )}
                    >
                      <span>{opt === "vehicle" ? "Vehicles" : "Drivers"}</span>
                      {entityType === opt && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <span className="text-slate-300 dark:text-slate-700">|</span>

              <button
                type="button"
                onClick={openMatrixFilterDrawer}
                className="inline-flex items-center gap-1 hover:text-[#0089FF] cursor-pointer"
              >
                <span className="text-slate-500">Company:</span>
                <strong className="text-slate-900 dark:text-white">{company.name}</strong>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>

              <button
                type="button"
                onClick={openMatrixFilterDrawer}
                className="hidden sm:inline-flex items-center gap-1 hover:text-[#0089FF] cursor-pointer"
              >
                <span className="text-slate-500">Transporter:</span>
                <strong className="text-slate-900 dark:text-white">{transporterFilter}</strong>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>

              <button
                type="button"
                onClick={openMatrixFilterDrawer}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0089FF]/60 cursor-pointer shadow-2xs",
                  activeMatrixFilterCount > 0 && "border-[#0089FF] text-[#0089FF] bg-blue-50/40",
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filter</span>
                {activeMatrixFilterCount > 0 && (
                  <span className="h-4 min-w-4 px-1 rounded-full bg-[#0089FF] text-white text-[10px] font-bold flex items-center justify-center">
                    {activeMatrixFilterCount}
                  </span>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 ml-auto">
              <EtFieldSearchBar
                fields={[
                  { id: "resource", label: entityType === "vehicle" ? "Vehicle" : "Driver" },
                  { id: "transporter", label: "Transporter" },
                ]}
                selectedField={searchField}
                onSelectField={setSearchField}
                query={search}
                onQueryChange={setSearch}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 border-b border-[#DFE3EB] dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    <th className="px-3.5 py-2.5 sticky left-0 bg-[#EAF0F6] dark:bg-slate-800 z-20 border-r border-[#DFE3EB] dark:border-slate-700 whitespace-nowrap min-w-[140px]">
                      {entityType === "vehicle" ? "Vehicle Reg." : "Driver"}
                    </th>
                    <th className="px-3 py-2.5 border-r border-[#DFE3EB] dark:border-slate-700 whitespace-nowrap min-w-[130px]">
                      Transporter
                    </th>
                    {enabledItems.map((it) => (
                      <th key={it.code} className="px-2.5 py-2.5 border-r border-[#EFF2F7] dark:border-slate-800 text-center min-w-[125px]">
                        {it.name}
                        {it.isMandatory && <span className="text-rose-500 ml-0.5">*</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800 text-xs">
                  {filteredEntities.map((ent) => {
                    const ev = evals[ent.id];
                    const veh = ent as EtVehicle;
                    const drv = ent as EtDriver;
                    return (
                      <tr key={ent.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-3.5 py-2.5 sticky left-0 bg-white dark:bg-slate-900 z-10 border-r border-[#DFE3EB] dark:border-slate-700 whitespace-nowrap">
                          {entityType === "vehicle" ? (
                            <EtLicensePlate>{veh.registrationNo}</EtLicensePlate>
                          ) : (
                            <span className="font-semibold text-slate-800 dark:text-slate-100">{drv.name}</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 border-r border-[#DFE3EB] dark:border-slate-700 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                          {ent.transporter}
                        </td>
                        {enabledItems.map((it) => {
                          const ie = ev?.itemEvaluations[it.code];
                          const rec = ie?.latestRecord;
                          if (!rec) {
                            return (
                              <td
                                key={it.code}
                                className="px-2 py-2 border-r border-[#EFF2F7] dark:border-slate-800 text-center bg-slate-50/40 dark:bg-slate-900/40 text-[10px] text-slate-400"
                              >
                                —
                              </td>
                            );
                          }
                          return (
                            <td key={it.code} className="p-1.5 border-r border-[#EFF2F7] dark:border-slate-800 align-top">
                              <button
                                type="button"
                                onClick={() => openReview(ent, it, rec)}
                                className={cn("w-full text-left p-2 rounded-lg border transition cursor-pointer", cellStyle(rec.approvalStatus))}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-bold truncate">
                                    {rec.approvalStatus === "Pending Approval"
                                      ? "Pending"
                                      : rec.approvalStatus === "System Rejected"
                                        ? "Sys Rej."
                                        : rec.approvalStatus}
                                  </span>
                                  {rec.files?.length > 0 && <Paperclip className="w-3 h-3 shrink-0 opacity-70" />}
                                </div>
                                <div className="text-[10px] mt-1 opacity-85 truncate">
                                  {rec.isLifetime ? "Lifetime" : rec.expiryDate ? formatDateDisplay(rec.expiryDate) : "No expiry"}
                                </div>
                                {it.isVerification && rec.verificationResult && (
                                  <div className="text-[9px] font-semibold mt-0.5 uppercase">Res: {rec.verificationResult}</div>
                                )}
                                {ie?.hasPendingRenewal && ie.activeApproved && (
                                  <div className="text-[9px] font-semibold mt-0.5 text-emerald-700 dark:text-emerald-300">
                                    v{ie.activeApproved.version} active
                                  </div>
                                )}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                  {filteredEntities.length === 0 && (
                    <tr>
                      <td colSpan={enabledItems.length + 2} className="p-8 text-center text-slate-400">
                        No matching {entityType} records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2 border-t border-[#EFF2F7] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/40 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
              <span>
                {filteredEntities.length} {filteredEntities.length === 1 ? "record" : "records"}
              </span>
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-amber-300 border border-amber-500" /> Pending</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-rose-300 border border-rose-500" /> Rejected</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-slate-300 border border-slate-500" /> System Rejected</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-300 border border-emerald-500" /> Approved</span>
              </div>
            </div>
          </div>

          <EtSlideOverDrawer
            open={filterDrawerOpen}
            onClose={() => setFilterDrawerOpen(false)}
            title="Approval Matrix Filters"
            subtitle={company.name}
            onReset={resetMatrixFilterDrawer}
            onApply={applyMatrixFilterDrawer}
          >
            <div className="space-y-3.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
                  Resource Type
                </label>
                <SelectDropdown
                  value={draftEntityType}
                  options={[
                    { value: "vehicle", label: "Vehicles" },
                    { value: "driver", label: "Drivers" },
                  ]}
                  onChange={(v) => setDraftEntityType(v as EtEntityType)}
                />
              </div>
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
              <div>
                <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
                  Transporter
                </label>
                <SelectDropdown
                  value={draftTransporter}
                  options={transporters.map((t) => ({ value: t, label: t === "All" ? "All Transporters" : t }))}
                  onChange={setDraftTransporter}
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={draftOnlyPending}
                  onChange={(e) => setDraftOnlyPending(e.target.checked)}
                  className="accent-[#0089FF]"
                />
                Show only rows with pending approvals
              </label>
            </div>
          </EtSlideOverDrawer>
        </>
      ) : (
        <div className="rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs flex flex-col">
          <div className="p-3 border-b border-[#DFE3EB] dark:border-slate-800 flex flex-wrap items-center gap-2.5 bg-[#F8FAFC] dark:bg-slate-800/60">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500">From:</span>
              <input
                type="date"
                value={auditFrom}
                onChange={(e) => {
                  setAuditFrom(e.target.value);
                  setAuditPage(1);
                }}
                className="h-8 border border-[#DFE3EB] dark:border-slate-700 rounded-md px-2 bg-white dark:bg-slate-800"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500">To:</span>
              <input
                type="date"
                value={auditTo}
                onChange={(e) => {
                  setAuditTo(e.target.value);
                  setAuditPage(1);
                }}
                className="h-8 border border-[#DFE3EB] dark:border-slate-700 rounded-md px-2 bg-white dark:bg-slate-800"
              />
            </div>
            <div className="w-36">
              <SelectDropdown
                value={auditEntityFilter}
                options={[
                  { value: "All", label: "All Entities" },
                  { value: "vehicle", label: "Vehicle Only" },
                  { value: "driver", label: "Driver Only" },
                ]}
                onChange={(val) => {
                  setAuditEntityFilter(val);
                  setAuditPage(1);
                }}
              />
            </div>
            <div className="w-52">
              <SelectDropdown
                value={auditCompanyFilter}
                options={[
                  { value: "ALL", label: "All Companies" },
                  ...ET_COMPANIES.map((c) => ({ value: c.id, label: c.name })),
                ]}
                onChange={(val) => {
                  setAuditCompanyFilter(val);
                  setAuditPage(1);
                }}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap">
                  <th className="px-4 py-2.5">Entity</th>
                  <th className="px-3 py-2.5">Type</th>
                  <th className="px-3 py-2.5">Compliance Item</th>
                  <th className="px-3 py-2.5">Action</th>
                  <th className="px-3 py-2.5">Changed By</th>
                  <th className="px-3 py-2.5">Channel</th>
                  <th className="px-3 py-2.5">Changed Time</th>
                  <th className="px-3 py-2.5">Decision By</th>
                  <th className="px-3 py-2.5">Action Time</th>
                  <th className="px-4 py-2.5">Comments</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
                {pagedAudit.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 font-semibold whitespace-nowrap">
                      {l.entityType === "vehicle" ? <EtLicensePlate>{l.entityLabel}</EtLicensePlate> : l.entityLabel}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-[#DFE3EB] dark:border-slate-700 text-[10px] font-semibold uppercase text-slate-600 dark:text-slate-300">
                        {l.entityType}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">{l.itemName}</td>
                    <td className="px-3 py-2.5 font-medium">{l.action}</td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{l.changedBy}</td>
                    <td className="px-3 py-2.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-[#DFE3EB] dark:border-slate-700 text-[10px] font-medium">
                        {l.channel}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{formatDateTimeDisplay(l.changedTime)}</td>
                    <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{l.actionBy || "—"}</td>
                    <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">{formatDateTimeDisplay(l.actionTime)}</td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300 max-w-[220px]">{l.comments || "—"}</td>
                  </tr>
                ))}
                {pagedAudit.length === 0 && (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-slate-400">
                      No audit records in the selected date range.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <TablePaginationBar
            page={auditPage}
            pageSize={auditPageSize}
            totalRows={filteredAudit.length}
            pageSizeOptions={[20, 50, 100]}
            onPageChange={setAuditPage}
            onPageSizeChange={(sz) => {
              setAuditPageSize(sz);
              setAuditPage(1);
            }}
            onReset={() => {
              setAuditFrom("2026-12-01");
              setAuditTo("2027-01-31");
              setAuditCompanyFilter(companyId);
              setAuditEntityFilter("All");
              setAuditPage(1);
            }}
            onExport={() => handleExportAudit()}
          />
        </div>
      )}

      {/* Side Panel Review Drawer (Matches Trakzee Add/Edit Detail Panel) */}
      <EtDetailDrawer
        open={Boolean(reviewCtx && activeReviewData?.record)}
        onClose={() => setReviewCtx(null)}
        title={
          reviewCtx ? `Review — ${reviewCtx.entityLabel} (${reviewCtx.itemConfig.name})` : ""
        }
        width="lg"
        headerExtra={
          activeReviewData?.record && (
            <EtStatusBadge status={activeReviewData.record.approvalStatus} size="xs" />
          )
        }
        footer={
          activeReviewData?.record ? (
            <>
              <div className="text-[11px] text-slate-400">
                Uploaded by {activeReviewData.record.uploadedBy} • {formatDateTimeDisplay(activeReviewData.record.uploadedAt)}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setReviewCtx(null)}
                  className="inline-flex h-8 items-center justify-center rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                {activeReviewData.record.approvalStatus === "Pending Approval" && (
                  <button
                    type="button"
                    disabled={!canApproveRecord}
                    onClick={handleSubmitDecision}
                    className={cn(
                      "inline-flex h-8 items-center justify-center rounded-md px-5 text-xs font-semibold text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
                      action === "Reject" ? "bg-rose-600 hover:bg-rose-700" : "bg-[#0089FF] hover:bg-[#0070d6]",
                    )}
                  >
                    Submit {action}
                  </button>
                )}
              </div>
            </>
          ) : null
        }
      >
        {reviewCtx && activeReviewData?.record && (
          <div className="space-y-4">
            {concurrencyConflict && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-300 text-rose-800 dark:text-rose-200 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Concurrent modification detected!</strong>
                  <div className="text-[11px] mt-0.5">
                    This record changed after the panel was opened. Submitting will reload the latest state.
                  </div>
                </div>
              </div>
            )}

            {isMakerCheckerBlocked && (
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Maker-Checker Enabled</strong>
                  <div className="text-[11px] mt-0.5">
                    The uploader (<strong>{currentUser.name}</strong>) cannot approve or reject their own submitted record.
                  </div>
                </div>
              </div>
            )}

            {!permissions.approve && (
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 border border-[#DFE3EB] dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>Read-only access</strong> — Role ({currentUser.role}) does not have Approve / Reject rights.
                </div>
              </div>
            )}

            {/* Entered Values */}
            <div className="bg-[#F8FAFC] dark:bg-slate-800/60 rounded-xl border border-[#DFE3EB] dark:border-slate-700 p-4 space-y-2.5">
              <div className="font-bold uppercase tracking-wider text-[11px] text-slate-600 dark:text-slate-300">
                Entered Values (v{activeReviewData.record.version})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                <div>
                  <div className="text-[10px] text-slate-400">Document Number</div>
                  <div className="font-semibold text-slate-800 dark:text-slate-100">
                    {activeReviewData.record.documentNumber || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Issue Date</div>
                  <div className="font-semibold text-slate-800 dark:text-slate-100">
                    {formatDateDisplay(activeReviewData.record.issueDate)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Expiry Date</div>
                  <div className="font-semibold text-slate-800 dark:text-slate-100">
                    {activeReviewData.record.isLifetime
                      ? "Lifetime"
                      : formatDateDisplay(activeReviewData.record.expiryDate)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Uploaded By</div>
                  <div className="font-semibold text-slate-800 dark:text-slate-100">
                    {activeReviewData.record.uploadedBy || "—"}
                  </div>
                </div>
                {reviewCtx.itemConfig.isVerification && (
                  <div>
                    <div className="text-[10px] text-slate-400">Verification Result</div>
                    <EtStatusBadge status={activeReviewData.record.verificationResult || "Pending"} size="xs" />
                  </div>
                )}
              </div>
            </div>

            {activeReviewData.ev?.activeApproved &&
              activeReviewData.ev.activeApproved.id !== activeReviewData.record.id && (
                <div className="bg-emerald-50/70 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/60 p-3 space-y-1">
                  <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                    Current Approved Version (v{activeReviewData.ev.activeApproved.version})
                  </div>
                  <div className="text-[11px] text-emerald-900 dark:text-emerald-200">
                    Doc #: <strong>{activeReviewData.ev.activeApproved.documentNumber || "—"}</strong> • Expiry:{" "}
                    <strong>
                      {activeReviewData.ev.activeApproved.isLifetime
                        ? "Lifetime"
                        : formatDateDisplay(activeReviewData.ev.activeApproved.expiryDate)}
                    </strong>
                  </div>
                </div>
              )}

            {/* File Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Uploaded Files ({activeReviewData.record.files?.length || 0})
                </h4>
              </div>
              {activeReviewData.record.files && activeReviewData.record.files.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {activeReviewData.record.files.map((f, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedFileIdx(idx)}
                      className={cn(
                        "px-2.5 py-1 rounded-md text-[11px] border cursor-pointer",
                        selectedFileIdx === idx
                          ? "bg-[#0089FF] text-white border-[#0089FF]"
                          : "bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-[#DFE3EB] dark:border-slate-700",
                      )}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              )}
              {activeReviewData.record.files?.length > 0 ? (
                <EtDocPreview file={activeReviewData.record.files[selectedFileIdx] || activeReviewData.record.files[0]} />
              ) : (
                <div className="p-6 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-center text-xs text-slate-500">
                  No file attached to this record.
                </div>
              )}
            </div>

            {activeReviewData.record.approvalStatus === "Pending Approval" ? (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={!canApproveRecord}
                    onClick={() => setAction("Approve")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 py-2 rounded-lg border font-semibold transition cursor-pointer disabled:opacity-40",
                      action === "Approve"
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white dark:bg-slate-800 text-emerald-700 border-emerald-300 hover:bg-emerald-50",
                    )}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={!canApproveRecord}
                    onClick={() => setAction("Reject")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 py-2 rounded-lg border font-semibold transition cursor-pointer disabled:opacity-40",
                      action === "Reject"
                        ? "bg-rose-600 text-white border-rose-600"
                        : "bg-white dark:bg-slate-800 text-rose-700 border-rose-300 hover:bg-rose-50",
                    )}
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </button>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-slate-700 dark:text-slate-200">
                      Remarks {action === "Reject" && <span className="text-rose-600">* (required on Reject)</span>}
                    </label>
                    <span className="text-[10px] text-slate-400">{remarks.length}/250</span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={250}
                    disabled={!canApproveRecord}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder={
                      action === "Reject"
                        ? "Explain why this record is rejected..."
                        : "Optional approval comments..."
                    }
                    className="w-full px-3 py-2 border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 rounded-lg focus:outline-none focus:border-[#0089FF] disabled:opacity-60"
                  />
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-[#DFE3EB] dark:border-slate-700 text-slate-600 dark:text-slate-300">
                Actioned by <strong>{activeReviewData.record.approvedBy || "—"}</strong> on{" "}
                {formatDateTimeDisplay(activeReviewData.record.actionTime)}.
                {activeReviewData.record.remarks && (
                  <div className="mt-1 italic text-slate-700 dark:text-slate-200">
                    Remarks: "{activeReviewData.record.remarks}"
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </EtDetailDrawer>
    </div>
  );
}
