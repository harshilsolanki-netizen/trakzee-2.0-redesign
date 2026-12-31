import React, { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  History,
  Lock,
  Play,
  RotateCcw,
  Settings,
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
  getOrderedVisibleColumns,
  getPrintableColumns,
  getStickyBodyCellStyle,
  sortRowsByColumnSettings,
  toggleColumnSort,
  useStickyColumnOffsets,
} from "@/lib/etColumnUtils";
import {
  EtColumnHeader,
  EtDetailDrawer,
  EtFieldSearchBar,
  EtLicensePlate,
  EtStatusBadge,
  EtToolbarIconButton,
} from "@/components/compliance/EtComplianceUi";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import {
  ColumnConfigModal,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import {
  ET_COMPANIES,
  type EtEhsAuditRecord,
  type EtEhsChecklistItem,
} from "@/data/etComplianceData";

const EHS_VEHICLE_COLUMNS: ColumnConfigItem[] = [
  { id: "vehicle", label: "Vehicle", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "type", label: "Type", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "transporter", label: "Transporter", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "branch", label: "Branch", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "ehsStatus", label: "EHS Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "overallStatus", label: "Compliance Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 5 },
  { id: "lastAudit", label: "Last Audit", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  { id: "validTill", label: "Valid Till", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 7 },
  { id: "failedItems", label: "Failed Items", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 8 },
];

export function EtEhsAuditView() {
  const {
    companyVehicles,
    companyDrivers,
    vehicleEvals,
    companyConfig,
    ehsAudits,
    permissions,
    company,
    companyId,
    setCompanyId,
    handleSubmitEhsAudit,
  } = useEtCompliance();

  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);
  const [searchField, setSearchField] = useState("ALL");
  const [search, setSearch] = useState("");
  const [transporterFilter, setTransporterFilter] = useState("All");
  const [ehsStatusFilter, setEhsStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>({
    columns: EHS_VEHICLE_COLUMNS,
    frozenColumnsCount: 1,
  });

  // Side drawer audit state
  const [auditVehicleId, setAuditVehicleId] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<"checklist" | "history">("checklist");
  const [location, setLocation] = useState("Hinjewadi Phase 2 Gate 3");
  const [driverId, setDriverId] = useState(companyDrivers[0]?.id || "");
  const [odometer, setOdometer] = useState("68240");
  const [responses, setResponses] = useState<Record<string, boolean>>({});

  const [selectedHistoryAudit, setSelectedHistoryAudit] = useState<EtEhsAuditRecord | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(20);

  const tableRef = useRef<HTMLTableElement>(null);

  const activeColumns = useMemo(
    () => getOrderedVisibleColumns(columnSettings.columns),
    [columnSettings.columns],
  );

  const transporters = useMemo(
    () => ["All", ...new Set(companyVehicles.map((v) => v.transporter).filter(Boolean))],
    [companyVehicles],
  );

  const filteredVehicles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companyVehicles.filter((v) => {
      const ev = vehicleEvals[v.id];
      const ehsStat = ev?.ehsSummary?.status || "Not Done";
      if (q) {
        if (searchField === "vehicle" && !v.registrationNo.toLowerCase().includes(q)) return false;
        else if (searchField === "type" && !v.vehicleType.toLowerCase().includes(q)) return false;
        else if (searchField === "transporter" && !v.transporter.toLowerCase().includes(q)) return false;
        else if (searchField === "branch" && !v.branch.toLowerCase().includes(q)) return false;
        else if (
          searchField === "ALL" &&
          !`${v.registrationNo} ${v.vehicleType} ${v.transporter} ${v.branch}`.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (transporterFilter !== "All" && v.transporter !== transporterFilter) return false;
      if (ehsStatusFilter !== "All" && ehsStat !== ehsStatusFilter) return false;
      return true;
    });
  }, [companyVehicles, vehicleEvals, search, searchField, transporterFilter, ehsStatusFilter]);

  const sortedVehicles = useMemo(
    () =>
      sortRowsByColumnSettings(filteredVehicles, columnSettings.columns, (v, colId) => {
        const ev = vehicleEvals[v.id];
        const latestAudit = ev?.ehsSummary?.latestAudit;
        const failedCount = latestAudit
          ? (latestAudit.responses || []).filter((r) => !r.passed).length
          : latestAudit === undefined
            ? -1
            : 0;
        switch (colId) {
          case "vehicle":
            return v.registrationNo;
          case "type":
            return v.vehicleType;
          case "transporter":
            return v.transporter;
          case "branch":
            return v.branch;
          case "ehsStatus":
            return ev?.ehsSummary?.status || "Not Done";
          case "overallStatus":
            return ev?.overallStatus || "Pending Information";
          case "lastAudit":
            return latestAudit?.auditDate || "";
          case "validTill":
            return ev?.ehsSummary?.validTill || "";
          case "failedItems":
            return failedCount < 0 ? null : failedCount;
          default:
            return "";
        }
      }),
    [filteredVehicles, columnSettings.columns, vehicleEvals],
  );

  const { offsets: stickyOffsets, lastPinnedId } = useStickyColumnOffsets(
    activeColumns,
    tableRef,
    [sortedVehicles.length, page, pageSize],
  );

  const auditVehicle = auditVehicleId
    ? companyVehicles.find((v) => v.id === auditVehicleId) || null
    : null;
  const auditVehEval = auditVehicle ? vehicleEvals[auditVehicle.id] : null;

  const enabledItems = useMemo(
    () =>
      [...(companyConfig.ehs?.items || [])]
        .filter((i) => i.isEnabled)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [companyConfig.ehs],
  );

  const modules = useMemo(() => {
    const map: Record<string, EtEhsChecklistItem[]> = {};
    enabledItems.forEach((it) => {
      if (!map[it.module]) map[it.module] = [];
      map[it.module].push(it);
    });
    return Object.entries(map);
  }, [enabledItems]);

  const lastFailedItemIds = useMemo(() => {
    const last = auditVehEval?.ehsSummary?.latestAudit;
    if (!last) return new Set<string>();
    return new Set((last.responses || []).filter((r) => !r.passed).map((r) => r.itemId));
  }, [auditVehEval]);

  const companyAudits = useMemo(
    () =>
      ehsAudits
        .filter((a) => a.companyId === company.id)
        .sort((a, b) => new Date(b.auditTime).getTime() - new Date(a.auditTime).getTime()),
    [ehsAudits, company.id],
  );

  const pagedAudits = useMemo(() => {
    const start = (historyPage - 1) * historyPageSize;
    return companyAudits.slice(start, start + historyPageSize);
  }, [companyAudits, historyPage, historyPageSize]);

  const vehicleAuditHistory = useMemo(
    () => (auditVehicle ? companyAudits.filter((a) => a.vehicleId === auditVehicle.id) : []),
    [companyAudits, auditVehicle],
  );

  const handleOpenAuditDrawer = (vehicleId: string) => {
    if (!permissions.performEhs) {
      toast.error("Your role does not have permission to perform EHS Audits.");
      return;
    }
    setAuditVehicleId(vehicleId);
    setDrawerTab("checklist");
    setResponses({});
  };

  const handleExportVehicles = () => {
    const printableCols = getPrintableColumns(columnSettings.columns);
    if (printableCols.length === 0) {
      toast.error("No printable columns selected in Column Settings.");
      return;
    }
    const headers = printableCols.map((c) => c.label);
    const rows = sortedVehicles.map((v) => {
      const ev = vehicleEvals[v.id];
      const latest = ev?.ehsSummary?.latestAudit;
      const failedCount = latest ? (latest.responses || []).filter((r) => !r.passed).length : 0;
      return printableCols.map((col) => {
        switch (col.id) {
          case "vehicle":
            return v.registrationNo;
          case "type":
            return v.vehicleType;
          case "transporter":
            return v.transporter;
          case "branch":
            return v.branch;
          case "ehsStatus":
            return ev?.ehsSummary?.status || "Not Done";
          case "overallStatus":
            return ev?.overallStatus || "—";
          case "lastAudit":
            return latest ? `${formatDateDisplay(latest.auditDate)} (${latest.auditorName})` : "—";
          case "validTill":
            return ev?.ehsSummary?.validTill ? formatDateDisplay(ev.ehsSummary.validTill) : "—";
          case "failedItems":
            return latest ? String(failedCount) : "—";
          default:
            return "—";
        }
      });
    });
    exportToCsv(`ehs_audit_vehicles_${company.id}.csv`, headers, rows);
  };

  const answeredCount = enabledItems.filter((it) => responses[it.id] !== undefined).length;
  const failedMandatory = enabledItems.filter((it) => it.isMandatory && responses[it.id] === false);
  const allAnswered = answeredCount === enabledItems.length;
  const computedResult = failedMandatory.length > 0 ? "Failed" : allAnswered ? "Passed" : "Incomplete";

  const handleSubmit = () => {
    if (!auditVehicle) return;
    if (!allAnswered) {
      toast.error(
        `Please answer all ${enabledItems.length} enabled checklist items before submitting (${answeredCount}/${enabledItems.length} done).`,
      );
      return;
    }
    if (!location.trim() || !odometer.trim()) {
      toast.error("Audit Location and Odometer reading are required.");
      return;
    }
    const driver = companyDrivers.find((d) => d.id === driverId);
    handleSubmitEhsAudit({
      vehicleId: auditVehicle.id,
      vehicleRegNo: auditVehicle.registrationNo,
      driverId: driver?.id || "",
      driverName: driver?.name || "—",
      location: location.trim(),
      odometer: Number(odometer) || 0,
      result: failedMandatory.length > 0 ? "Failed" : "Passed",
      responses: enabledItems.map((it) => ({
        itemId: it.id,
        label: it.label,
        module: it.module,
        isMandatory: it.isMandatory,
        passed: Boolean(responses[it.id]),
      })),
    });
    setAuditVehicleId(null);
    setResponses({});
  };

  if (!companyConfig.ehs?.enabled) {
    return (
      <div className="rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
        EHS Audit is currently <strong>disabled</strong> for {company.name}. Enable it under{" "}
        <strong>Compliance Configuration &gt; EHS Checklist</strong>.
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full space-y-3">
      {!permissions.performEhs && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-2 text-xs text-amber-900 dark:text-amber-300 flex items-center gap-2 shrink-0">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Only <strong>EHS Auditor</strong> (or Admin if granted) can submit EHS Audits. History remains viewable.
          </span>
        </div>
      )}

      {/* Trakzee Report / Dashboard Quick Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1 hover:text-[#0089FF] cursor-pointer"
              >
                <span className="text-slate-500">Company:</span>
                <strong className="text-slate-900 dark:text-white">{company.name}</strong>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
            </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-64 text-xs p-1 rounded-lg z-50">
              {ET_COMPANIES.map((c) => (
                <DropdownMenuItem
                  key={c.id}
                  onClick={() => {
                    setCompanyId(c.id);
                    setTransporterFilter("All");
                  }}
                  className={cn(
                    "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm",
                    companyId === c.id ? "bg-muted font-semibold" : "font-medium",
                  )}
                >
                  <span>{c.name}</span>
                  {companyId === c.id && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <span className="text-slate-300 dark:text-slate-700">|</span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1 hover:text-[#0089FF] cursor-pointer"
              >
                <span className="text-slate-500">Transporter:</span>
                <strong className="text-slate-900 dark:text-white">{transporterFilter}</strong>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52 text-xs p-1 rounded-lg z-50">
              {transporters.map((t) => (
                <DropdownMenuItem
                  key={t}
                  onClick={() => setTransporterFilter(t)}
                  className={cn(
                    "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm",
                    transporterFilter === t ? "bg-muted font-semibold" : "font-medium",
                  )}
                >
                  <span>{t === "All" ? "All Transporters" : t}</span>
                  {transporterFilter === t && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="hidden sm:inline-flex items-center gap-1 hover:text-[#0089FF] cursor-pointer"
              >
                <span className="text-slate-500">EHS Status:</span>
                <strong className="text-slate-900 dark:text-white">{ehsStatusFilter}</strong>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44 text-xs p-1 rounded-lg z-50">
              {["All", "Passed", "Failed", "Expired", "Not Done"].map((s) => (
                <DropdownMenuItem
                  key={s}
                  onClick={() => setEhsStatusFilter(s)}
                  className={cn(
                    "cursor-pointer text-xs flex items-center justify-between px-2.5 py-1.5 rounded-sm",
                    ehsStatusFilter === s ? "bg-muted font-semibold" : "font-medium",
                  )}
                >
                  <span>{s === "All" ? "All EHS Statuses" : s}</span>
                  {ehsStatusFilter === s && <Check className="h-3.5 w-3.5 text-[#0089FF]" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <EtFieldSearchBar
            fields={[
              { id: "vehicle", label: "Vehicle" },
              { id: "type", label: "Type" },
              { id: "transporter", label: "Transporter" },
              { id: "branch", label: "Branch" },
            ]}
            selectedField={searchField}
            onSelectField={setSearchField}
            query={search}
            onQueryChange={setSearch}
          />

          <button
            type="button"
            onClick={() => {
              setSelectedHistoryAudit(null);
              setHistoryDrawerOpen(true);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0089FF] hover:text-[#0089FF] cursor-pointer shadow-2xs"
          >
            <History className="h-3.5 w-3.5 text-[#0089FF]" />
            <span>View Audit ({companyAudits.length})</span>
          </button>

          <EtToolbarIconButton label="Column Settings" onClick={() => setColumnModalOpen(true)}>
            <Settings className="h-[18px] w-[18px] stroke-[2.2]" />
          </EtToolbarIconButton>
        </div>
      </div>

          {/* Single Unified Report-Style Vehicle Table Card */}
          <div className="flex-1 min-h-0 flex flex-col rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
            <div className="flex-1 min-h-0 overflow-auto">
              {sortedVehicles.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-slate-400">
                  No vehicles matching current filters.
                </div>
              ) : (
                <table ref={tableRef} className="w-full text-left border-collapse">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/50 border-b border-[#DFE3EB] dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {activeColumns.map((col, colIdx) => (
                        <EtColumnHeader
                          key={col.id}
                          col={col}
                          onToggleSort={(id) =>
                            setColumnSettings((p) => ({
                              ...p,
                              columns: toggleColumnSort(p.columns, id),
                            }))
                          }
                          stickyLeft={stickyOffsets[col.id]}
                          isLastPinned={col.id === lastPinnedId}
                          className={colIdx === 0 ? "px-4" : "px-3"}
                        />
                      ))}
                      <th className="px-4 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800 text-xs">
                    {sortedVehicles
                      .slice(
                        (Math.min(page, Math.max(1, Math.ceil(sortedVehicles.length / pageSize))) - 1) * pageSize,
                        Math.min(page, Math.max(1, Math.ceil(sortedVehicles.length / pageSize))) * pageSize,
                      )
                      .map((v) => {
                      const ev = vehicleEvals[v.id];
                      const latestAudit = ev?.ehsSummary?.latestAudit;
                      const failedCount = latestAudit
                        ? (latestAudit.responses || []).filter((r) => !r.passed).length
                        : 0;
                      return (
                        <tr key={v.id} className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          {activeColumns.map((col, colIdx) => {
                            const sticky = getStickyBodyCellStyle(col, stickyOffsets, lastPinnedId);
                            const pad = colIdx === 0 ? "px-4" : "px-3";
                            switch (col.id) {
                              case "vehicle":
                                return (
                                  <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                                    <EtLicensePlate>{v.registrationNo}</EtLicensePlate>
                                  </td>
                                );
                              case "type":
                                return (
                                  <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap", sticky.className)}>
                                    {v.vehicleType}
                                  </td>
                                );
                              case "transporter":
                                return (
                                  <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap", sticky.className)}>
                                    {v.transporter}
                                  </td>
                                );
                              case "branch":
                                return (
                                  <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap", sticky.className)}>
                                    {v.branch}
                                  </td>
                                );
                              case "ehsStatus":
                                return (
                                  <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                                    <EtStatusBadge status={ev?.ehsSummary?.status || "Not Done"} size="xs" />
                                  </td>
                                );
                              case "overallStatus":
                                return (
                                  <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                                    <EtStatusBadge status={ev?.overallStatus || "Pending Information"} size="xs" />
                                  </td>
                                );
                              case "lastAudit":
                                return (
                                  <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap", sticky.className)}>
                                    {latestAudit ? (
                                      <span>
                                        {formatDateDisplay(latestAudit.auditDate)}{" "}
                                        <span className="text-slate-400">• {latestAudit.auditorName}</span>
                                      </span>
                                    ) : (
                                      <span className="text-slate-400">—</span>
                                    )}
                                  </td>
                                );
                              case "validTill":
                                return (
                                  <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap", sticky.className)}>
                                    {ev?.ehsSummary?.validTill ? formatDateDisplay(ev.ehsSummary.validTill) : "—"}
                                  </td>
                                );
                              case "failedItems":
                                return (
                                  <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                                    {failedCount > 0 ? (
                                      <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">
                                        {failedCount} failed
                                      </span>
                                    ) : (
                                      <span className="text-slate-400">{latestAudit ? "0" : "—"}</span>
                                    )}
                                  </td>
                                );
                              default:
                                return null;
                            }
                          })}
                          <td className="px-4 py-2.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => handleOpenAuditDrawer(v.id)}
                              disabled={!permissions.performEhs}
                              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-[#0089FF] hover:bg-[#0089FF] hover:text-white border border-sky-200 dark:border-sky-800/60 text-[11px] font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Play className="w-3 h-3" />
                              Begin Checking
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
            <TablePaginationBar
              page={Math.min(page, Math.max(1, Math.ceil(sortedVehicles.length / pageSize)))}
              pageSize={pageSize}
              totalRows={sortedVehicles.length}
              pageSizeOptions={[10, 20, 50, 100]}
              onPageChange={setPage}
              onPageSizeChange={(sz) => {
                setPageSize(sz);
                setPage(1);
              }}
              onReset={() => {
                setSearch("");
                setTransporterFilter("All");
                setEhsStatusFilter("All");
                setPage(1);
              }}
              onExport={() => handleExportVehicles()}
              downloadLabel="Download"
              className="border-t border-[#EFF2F7] dark:border-slate-800"
            />
          </div>

          <ColumnConfigModal
            open={columnModalOpen}
            onClose={() => setColumnModalOpen(false)}
            settings={columnSettings}
            onSave={setColumnSettings}
            defaultColumns={EHS_VEHICLE_COLUMNS}
            hideDetailTab
            hidePreferenceTab
          />

      {/* View Audit Side Panel Drawer */}
      <EtDetailDrawer
        open={historyDrawerOpen}
        onClose={() => {
          setHistoryDrawerOpen(false);
          setSelectedHistoryAudit(null);
        }}
        title={
          selectedHistoryAudit
            ? `EHS Audit — ${selectedHistoryAudit.vehicleRegNo}`
            : `View Audit (${companyAudits.length})`
        }
        headerExtra={
          selectedHistoryAudit && (
            <EtStatusBadge status={selectedHistoryAudit.result} size="xs" />
          )
        }
        width="xl"
        footer={
          <div className="flex w-full justify-end">
            {selectedHistoryAudit ? (
              <button
                type="button"
                onClick={() => setSelectedHistoryAudit(null)}
                className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
              >
                Back to List
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setHistoryDrawerOpen(false)}
                className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            )}
          </div>
        }
      >
        {selectedHistoryAudit ? (
          <div className="space-y-4 text-xs">
            <button
              type="button"
              onClick={() => setSelectedHistoryAudit(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0089FF] hover:underline cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Audit History</span>
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-lg bg-[#F8FAFC] border border-[#DFE3EB]">
              <div>
                <div className="text-[10px] text-slate-400">Audit Date</div>
                <div className="font-semibold text-slate-800">{formatDateTimeDisplay(selectedHistoryAudit.auditTime)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Auditor</div>
                <div className="font-semibold text-slate-800">{selectedHistoryAudit.auditorName}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Location</div>
                <div className="font-semibold text-slate-800">{selectedHistoryAudit.location}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Odometer / Valid Till</div>
                <div className="font-semibold text-slate-800">
                  {selectedHistoryAudit.odometer} km • {formatDateDisplay(selectedHistoryAudit.validTill)}
                </div>
              </div>
            </div>

            <div className="border border-[#DFE3EB] rounded-lg overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EAF0F6]/70 text-[11px] font-semibold uppercase text-slate-600 border-b border-[#DFE3EB]">
                  <tr>
                    <th className="px-3 py-2">Checklist Item</th>
                    <th className="px-3 py-2">Module</th>
                    <th className="px-3 py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7]">
                  {(selectedHistoryAudit.responses || []).map((r) => (
                    <tr key={r.itemId} className={cn(!r.passed && "bg-rose-50/40")}>
                      <td className="px-3 py-2 font-medium text-slate-800">
                        {r.label} {r.isMandatory && <span className="text-rose-600 font-bold">*</span>}
                      </td>
                      <td className="px-3 py-2 text-slate-500">{r.module}</td>
                      <td className="px-3 py-2 text-right">
                        <EtStatusBadge status={r.passed ? "Passed" : "Failed"} size="xs" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap">
                    <th className="px-4 py-2.5">Vehicle</th>
                    <th className="px-3 py-2.5">Audit Date / Time</th>
                    <th className="px-3 py-2.5">Auditor</th>
                    <th className="px-3 py-2.5">Location</th>
                    <th className="px-3 py-2.5 text-right">Odometer</th>
                    <th className="px-3 py-2.5">Failed Items</th>
                    <th className="px-3 py-2.5">Valid Till</th>
                    <th className="px-4 py-2.5">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
                  {pagedAudits.map((a) => {
                    const failedItems = (a.responses || []).filter((r) => !r.passed);
                    return (
                      <tr
                        key={a.id}
                        onClick={() => setSelectedHistoryAudit(a)}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer transition"
                      >
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <EtLicensePlate>{a.vehicleRegNo}</EtLicensePlate>
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {formatDateTimeDisplay(a.auditTime)}
                        </td>
                        <td className="px-3 py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap">
                          {a.auditorName}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">{a.location}</td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300 text-right whitespace-nowrap font-mono">
                          {a.odometer} km
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap">
                          {failedItems.length > 0 ? (
                            <span className="text-rose-700 font-semibold">{failedItems.length} failed</span>
                          ) : (
                            <span className="text-slate-400">0</span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {formatDateDisplay(a.validTill)}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <EtStatusBadge status={a.result} size="xs" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <TablePaginationBar
              page={historyPage}
              pageSize={historyPageSize}
              totalRows={companyAudits.length}
              pageSizeOptions={[20, 50, 100]}
              onPageChange={setHistoryPage}
              onPageSizeChange={(sz) => {
                setHistoryPageSize(sz);
                setHistoryPage(1);
              }}
              showReset={false}
              showExport={false}
            />
          </div>
        )}
      </EtDetailDrawer>

      {/* Perform EHS Audit Right-Side Detail Panel (Same Pattern as Compliance Documents Panel) */}
      <EtDetailDrawer
        open={Boolean(auditVehicle)}
        onClose={() => setAuditVehicleId(null)}
        title={auditVehicle?.registrationNo || ""}
        headerExtra={
          auditVehEval && (
            <EtStatusBadge status={auditVehEval.ehsSummary?.status || "Not Done"} size="xs" />
          )
        }
        width="md"
        tabs={[
          { id: "checklist", label: "Inspection Checklist" },
          { id: "history", label: "Vehicle Details & History" },
        ]}
        activeTab={drawerTab}
        onTabChange={(id) => setDrawerTab(id as "checklist" | "history")}
        footer={
          drawerTab === "checklist" ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setResponses({});
                  toast.info("Checklist reset.");
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFE3EB] bg-white px-4 text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAuditVehicleId(null)}
                  className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className={cn(
                    "h-9 px-5 rounded-md text-white text-xs font-semibold cursor-pointer",
                    failedMandatory.length > 0
                      ? "bg-rose-600 hover:bg-rose-700"
                      : "bg-[#0089FF] hover:bg-[#0070d6]",
                  )}
                >
                  Submit EHS Audit {computedResult !== "Incomplete" ? `(${computedResult})` : ""}
                </button>
              </div>
            </>
          ) : (
            <div className="flex w-full justify-end">
              <button
                type="button"
                onClick={() => setAuditVehicleId(null)}
                className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          )
        }
      >
        {auditVehicle && (
          drawerTab === "checklist" ? (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#1E293B] dark:text-white">
                    {auditVehicle.transporter} • {auditVehicle.branch} • {auditVehicle.vehicleType}
                  </span>
                  <span className="rounded-full bg-[#EBF5FF] px-2 py-0.5 text-[11px] font-semibold text-[#0089FF]">
                    {answeredCount} of {enabledItems.length} Checked
                  </span>
                </div>
                {computedResult !== "Incomplete" && (
                  <EtStatusBadge status={computedResult} size="xs" />
                )}
              </div>

              {/* Editable Fields Stacked Top-to-Bottom (Trakzee 2.0 Standard Form Controls) */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Audit Location <span className="text-red-500 font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter Audit Location"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs font-medium text-foreground placeholder:text-muted-foreground/60 shadow-2xs focus:border-[#0089FF] focus:ring-2 focus:ring-[#0089FF]/20 focus:outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Driver Present
                  </label>
                  <SelectDropdown
                    value={driverId}
                    options={companyDrivers.map((d) => ({ value: d.id, label: d.name }))}
                    onChange={setDriverId}
                    placeholder="Select Driver"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Odometer (km) <span className="text-red-500 font-bold">*</span>
                  </label>
                  <input
                    type="number"
                    value={odometer}
                    onChange={(e) => setOdometer(e.target.value)}
                    placeholder="Enter Odometer (km)"
                    className="h-8 w-full rounded-md border border-input/80 bg-background px-3 text-xs font-medium text-foreground placeholder:text-muted-foreground/60 shadow-2xs focus:border-[#0089FF] focus:ring-2 focus:ring-[#0089FF]/20 focus:outline-none transition-all"
                  />
                </div>
              </div>

              {failedMandatory.length > 0 && (
                <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <strong>Audit will be marked FAILED (non-overridable mandatory safety requirement)</strong>
                    <div className="text-[11px] mt-0.5">
                      Failed mandatory item(s): {failedMandatory.map((i) => i.label).join(", ")}
                    </div>
                  </div>
                </div>
              )}

              <div className="border border-[#DFE3EB] dark:border-slate-800 rounded-md overflow-hidden divide-y divide-[#DFE3EB] dark:divide-slate-800">
                {modules.map(([modName, modItems]) => (
                  <div key={modName}>
                    <div className="px-3 py-1.5 bg-[#EAF0F6] dark:bg-slate-800/70 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#2F3542] dark:text-slate-200">
                      <span>{modName}</span>
                      <span className="font-medium text-slate-500">
                        {modItems.filter((i) => responses[i.id] !== undefined).length}/{modItems.length}
                      </span>
                    </div>
                    <div className="divide-y divide-[#EFF2F7] dark:divide-slate-800 bg-white dark:bg-slate-900">
                      {modItems.map((it) => {
                        const prevFailed = lastFailedItemIds.has(it.id);
                        const val = responses[it.id];
                        return (
                          <div
                            key={it.id}
                            className={cn(
                              "px-3 py-2 flex items-center justify-between gap-2.5",
                              prevFailed && "bg-amber-50/70 dark:bg-amber-950/20 border-l-4 border-amber-500",
                            )}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-semibold text-[#2F3542] dark:text-slate-100 leading-tight flex flex-wrap items-center gap-1.5">
                                <span>{it.label}</span>
                                {it.isMandatory && <span className="text-rose-600 font-bold">*</span>}
                                {prevFailed && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 text-[9px] font-bold uppercase">
                                    Failed Last Audit
                                  </span>
                                )}
                              </div>
                              {it.hint && <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{it.hint}</div>}
                            </div>

                            <div className="inline-flex rounded-md border border-[#DFE3EB] dark:border-slate-700 overflow-hidden shrink-0">
                              <button
                                type="button"
                                onClick={() => setResponses((p) => ({ ...p, [it.id]: true }))}
                                className={cn(
                                  "inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
                                  val === true
                                    ? "bg-emerald-600 text-white"
                                    : "bg-white dark:bg-slate-800 text-emerald-700 hover:bg-emerald-50",
                                )}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Pass
                              </button>
                              <button
                                type="button"
                                onClick={() => setResponses((p) => ({ ...p, [it.id]: false }))}
                                className={cn(
                                  "inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold border-l border-[#DFE3EB] dark:border-slate-700 transition cursor-pointer",
                                  val === false
                                    ? "bg-rose-600 text-white"
                                    : "bg-white dark:bg-slate-800 text-rose-700 hover:bg-rose-50",
                                )}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Fail
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="divide-y divide-[#F1F5F9] border border-[#DFE3EB] rounded-md">
                <div className="flex items-center gap-3 px-3.5 py-2.5">
                  <div className="w-32 shrink-0 font-medium text-[#2F3542]">Vehicle</div>
                  <div className="font-semibold text-slate-800">{auditVehicle.registrationNo}</div>
                </div>
                <div className="flex items-center gap-3 px-3.5 py-2.5">
                  <div className="w-32 shrink-0 font-medium text-[#2F3542]">Type / Transporter</div>
                  <div className="text-slate-700">{auditVehicle.vehicleType} • {auditVehicle.transporter}</div>
                </div>
                <div className="flex items-center gap-3 px-3.5 py-2.5">
                  <div className="w-32 shrink-0 font-medium text-[#2F3542]">Branch</div>
                  <div className="text-slate-700">{auditVehicle.branch}</div>
                </div>
                <div className="flex items-center gap-3 px-3.5 py-2.5">
                  <div className="w-32 shrink-0 font-medium text-[#2F3542]">Overall Compliance</div>
                  <div>
                    <EtStatusBadge status={auditVehEval?.overallStatus || "Pending Information"} size="xs" />
                  </div>
                </div>
              </div>

              <div className="border border-[#DFE3EB] rounded-md overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EAF0F6] text-[11px] font-semibold uppercase text-[#2F3542] border-b border-[#DFE3EB] whitespace-nowrap">
                    <tr>
                      <th className="px-3 py-2.5">Audit Date</th>
                      <th className="px-3 py-2.5">Auditor</th>
                      <th className="px-3 py-2.5">Location</th>
                      <th className="px-3 py-2.5">Valid Till</th>
                      <th className="px-3 py-2.5">Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF2F7]">
                    {vehicleAuditHistory.map((h) => (
                      <tr key={h.id}>
                        <td className="px-3 py-2 whitespace-nowrap">{formatDateTimeDisplay(h.auditTime)}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{h.auditorName}</td>
                        <td className="px-3 py-2">{h.location}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{formatDateDisplay(h.validTill)}</td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <EtStatusBadge status={h.result} size="xs" />
                        </td>
                      </tr>
                    ))}
                    {vehicleAuditHistory.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                          No previous EHS audits recorded for this vehicle.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )
        )}
      </EtDetailDrawer>
    </div>
  );
}
