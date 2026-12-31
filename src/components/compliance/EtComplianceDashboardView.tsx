import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Check,
  ChevronDown,
  ExternalLink,
  Settings,
  SlidersHorizontal,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useEtCompliance, type EtComplianceView } from "@/compliance/EtComplianceContext";
import { exportToCsv, formatDateDisplay } from "@/lib/etComplianceEngine";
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
  EtFieldSearchBar,
  EtLicensePlate,
  EtOverallStatusCell,
  EtSlideOverDrawer,
  EtStatusBadge,
  EtToolbarIconButton,
} from "@/components/compliance/EtComplianceUi";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import {
  ColumnConfigModal,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";
import {
  ET_COMPANIES,
  type EtDriver,
  type EtEntityType,
  type EtVehicle,
} from "@/data/etComplianceData";

const VEHICLE_DASHBOARD_COLUMNS: ColumnConfigItem[] = [
  { id: "resource", label: "Vehicle", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "typeOrLicense", label: "Type", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "transporter", label: "Transporter", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "branch", label: "Branch", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "mandatory", label: "Mandatory Items", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "ehsStatus", label: "EHS Audit", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 5 },
  { id: "ehsValidTill", label: "EHS Valid Till", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  { id: "status", label: "Compliance Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 7 },
];

const DRIVER_DASHBOARD_COLUMNS: ColumnConfigItem[] = [
  { id: "resource", label: "Driver", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "typeOrLicense", label: "License No.", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "transporter", label: "Transporter", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "branch", label: "Branch", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "mandatory", label: "Mandatory Items", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "status", label: "Compliance Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 5 },
];

export function EtComplianceDashboardView({
  onNavigate,
  onOpenEntity,
}: {
  onNavigate?: (view: EtComplianceView) => void;
  onOpenEntity: (entityType: EtEntityType, entityId: string) => void;
}) {
  const navigate = useNavigate();
  const {
    companyId,
    setCompanyId,
    entityType,
    setEntityType,
    companyVehicles,
    companyDrivers,
    vehicleEvals,
    driverEvals,
    companyConfig,
    currentUser,
    permissions,
    company,
  } = useEtCompliance();

  const [searchField, setSearchField] = useState("ALL");
  const [search, setSearch] = useState("");
  const [transporterFilter, setTransporterFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [itemFilter, setItemFilter] = useState("All");
  const [kpiFilter, setKpiFilter] = useState("All");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Draft values inside slide-over drawer
  const [draftEntityType, setDraftEntityType] = useState<EtEntityType>(entityType);
  const [draftCompanyId, setDraftCompanyId] = useState(companyId);
  const [draftTransporter, setDraftTransporter] = useState("All");
  const [draftBranch, setDraftBranch] = useState("All");
  const [draftVehicleType, setDraftVehicleType] = useState("All");
  const [draftStatus, setDraftStatus] = useState("All");
  const [draftItem, setDraftItem] = useState("All");

  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [vehicleColumnSettings, setVehicleColumnSettings] = useState<ReportColumnSettings>({
    columns: VEHICLE_DASHBOARD_COLUMNS,
    frozenColumnsCount: 1,
  });
  const [driverColumnSettings, setDriverColumnSettings] = useState<ReportColumnSettings>({
    columns: DRIVER_DASHBOARD_COLUMNS,
    frozenColumnsCount: 1,
  });

  const columnSettings =
    entityType === "vehicle" ? vehicleColumnSettings : driverColumnSettings;
  const setColumnSettings =
    entityType === "vehicle" ? setVehicleColumnSettings : setDriverColumnSettings;
  const defaultColumnsForEntity =
    entityType === "vehicle" ? VEHICLE_DASHBOARD_COLUMNS : DRIVER_DASHBOARD_COLUMNS;

  const tableRef = useRef<HTMLTableElement>(null);

  const entities = entityType === "vehicle" ? companyVehicles : companyDrivers;
  const evals = entityType === "vehicle" ? vehicleEvals : driverEvals;
  const itemsConfig =
    entityType === "vehicle" ? companyConfig.vehicleItems : companyConfig.driverItems;
  const enabledItems = useMemo(() => itemsConfig.filter((i) => i.isEnabled), [itemsConfig]);
  const mandatoryItems = useMemo(
    () => enabledItems.filter((i) => i.isMandatory),
    [enabledItems],
  );

  const activeColumns = useMemo(
    () => getOrderedVisibleColumns(columnSettings.columns),
    [columnSettings.columns],
  );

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
  const branches = useMemo(
    () => ["All", ...new Set(roleScopedEntities.map((e) => e.branch).filter(Boolean))],
    [roleScopedEntities],
  );
  const vehicleTypes = useMemo(
    () =>
      entityType === "vehicle"
        ? [
            "All",
            ...new Set((roleScopedEntities as EtVehicle[]).map((e) => e.vehicleType).filter(Boolean)),
          ]
        : ["All"],
    [roleScopedEntities, entityType],
  );

  const stats = useMemo(() => {
    const counts = {
      total: roleScopedEntities.length,
      compliant: 0,
      nonCompliant: 0,
      pendingApproval: 0,
      pendingInfo: 0,
      expiringSoon: 0,
    };
    roleScopedEntities.forEach((e) => {
      const ev = evals[e.id];
      if (!ev) return;
      if (ev.overallStatus === "Compliant") counts.compliant++;
      else if (ev.overallStatus === "Non-Compliant") counts.nonCompliant++;
      else if (ev.overallStatus === "Pending Approval") counts.pendingApproval++;
      else if (ev.overallStatus === "Pending Information") counts.pendingInfo++;
      if (ev.hasAnyExpiringSoon) counts.expiringSoon++;
    });
    return counts;
  }, [roleScopedEntities, evals]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return roleScopedEntities.filter((ent) => {
      const ev = evals[ent.id];
      if (!ev) return false;
      const veh = ent as EtVehicle;
      const drv = ent as EtDriver;

      if (q) {
        if (searchField === "resource") {
          const val = entityType === "vehicle" ? veh.registrationNo : drv.name;
          if (!val.toLowerCase().includes(q)) return false;
        } else if (searchField === "transporter") {
          if (!ent.transporter.toLowerCase().includes(q)) return false;
        } else if (searchField === "branch") {
          if (!ent.branch.toLowerCase().includes(q)) return false;
        } else if (searchField === "typeOrLicense") {
          const val = entityType === "vehicle" ? veh.vehicleType : drv.licenseNo;
          if (!val.toLowerCase().includes(q)) return false;
        } else {
          const text =
            entityType === "vehicle"
              ? `${veh.registrationNo} ${veh.vehicleType} ${ent.transporter} ${ent.branch}`.toLowerCase()
              : `${drv.name} ${drv.licenseNo} ${drv.phone} ${ent.transporter} ${ent.branch}`.toLowerCase();
          if (!text.includes(q)) return false;
        }
      }
      if (transporterFilter !== "All" && ent.transporter !== transporterFilter) return false;
      if (branchFilter !== "All" && ent.branch !== branchFilter) return false;
      if (entityType === "vehicle" && vehicleTypeFilter !== "All" && veh.vehicleType !== vehicleTypeFilter) {
        return false;
      }
      if (statusFilter !== "All" && ev.overallStatus !== statusFilter) return false;
      if (kpiFilter !== "All") {
        if (kpiFilter === "Expiring Soon") {
          if (!ev.hasAnyExpiringSoon) return false;
        } else if (ev.overallStatus !== kpiFilter) {
          return false;
        }
      }
      if (itemFilter !== "All") {
        const ie = ev.itemEvaluations[itemFilter];
        if (!ie || (ie.status === "Compliant" && ie.validityStatus === "Valid" && !ie.hasPendingRenewal)) {
          return false;
        }
      }
      return true;
    });
  }, [
    roleScopedEntities,
    evals,
    search,
    searchField,
    entityType,
    transporterFilter,
    branchFilter,
    vehicleTypeFilter,
    statusFilter,
    kpiFilter,
    itemFilter,
  ]);

  const sortedFiltered = useMemo(() => {
    return sortRowsByColumnSettings(filtered, columnSettings.columns, (ent, colId) => {
      const ev = evals[ent.id];
      const veh = ent as EtVehicle;
      const drv = ent as EtDriver;
      switch (colId) {
        case "resource":
          return entityType === "vehicle" ? veh.registrationNo : drv.name;
        case "typeOrLicense":
          return entityType === "vehicle" ? veh.vehicleType : drv.licenseNo;
        case "transporter":
          return ent.transporter;
        case "branch":
          return ent.branch;
        case "mandatory": {
          const compliantCount = mandatoryItems.filter(
            (it) => ev?.itemEvaluations?.[it.code]?.status === "Compliant",
          ).length;
          return compliantCount;
        }
        case "ehsStatus":
          return ev?.ehsSummary?.status || "Not Done";
        case "ehsValidTill":
          return ev?.ehsSummary?.validTill || "";
        case "status":
          return ev?.overallStatus || "Pending Information";
        default:
          return "";
      }
    });
  }, [filtered, columnSettings.columns, evals, entityType, mandatoryItems]);

  const { offsets: stickyOffsets, lastPinnedId } = useStickyColumnOffsets(
    activeColumns,
    tableRef,
    [sortedFiltered.length, page, pageSize, entityType],
  );

  const pagedRows = useMemo(() => {
    const safePage = Math.min(page, Math.max(1, Math.ceil(sortedFiltered.length / pageSize)));
    const start = (safePage - 1) * pageSize;
    return sortedFiltered.slice(start, start + pageSize);
  }, [sortedFiltered, page, pageSize]);

  const activeFilterCount =
    (transporterFilter !== "All" ? 1 : 0) +
    (branchFilter !== "All" ? 1 : 0) +
    (entityType === "vehicle" && vehicleTypeFilter !== "All" ? 1 : 0) +
    (statusFilter !== "All" ? 1 : 0) +
    (itemFilter !== "All" ? 1 : 0) +
    (kpiFilter !== "All" ? 1 : 0);

  const openDrawer = () => {
    setDraftEntityType(entityType);
    setDraftCompanyId(companyId);
    setDraftTransporter(transporterFilter);
    setDraftBranch(branchFilter);
    setDraftVehicleType(vehicleTypeFilter);
    setDraftStatus(statusFilter);
    setDraftItem(itemFilter);
    setDrawerOpen(true);
  };

  const applyDrawer = () => {
    if (draftEntityType !== entityType) {
      setEntityType(draftEntityType);
      setItemFilter("All");
      setKpiFilter("All");
    }
    setCompanyId(draftCompanyId);
    setTransporterFilter(draftTransporter);
    setBranchFilter(draftBranch);
    setVehicleTypeFilter(draftVehicleType);
    setStatusFilter(draftStatus);
    setItemFilter(draftItem);
    setDrawerOpen(false);
  };

  const handleResetFilters = () => {
    setSearch("");
    setTransporterFilter("All");
    setBranchFilter("All");
    setVehicleTypeFilter("All");
    setStatusFilter("All");
    setItemFilter("All");
    setKpiFilter("All");
    setDraftEntityType("vehicle");
    setDraftTransporter("All");
    setDraftBranch("All");
    setDraftVehicleType("All");
    setDraftStatus("All");
    setDraftItem("All");
  };

  const handleExport = () => {
    const printableCols = getPrintableColumns(columnSettings.columns);
    if (printableCols.length === 0) return;
    const headers = printableCols.map((c) => c.label);
    const rows = sortedFiltered.map((e) => {
      const ev = evals[e.id];
      const veh = e as EtVehicle;
      const drv = e as EtDriver;
      return printableCols.map((col) => {
        switch (col.id) {
          case "resource":
            return entityType === "vehicle" ? veh.registrationNo : drv.name;
          case "typeOrLicense":
            return entityType === "vehicle" ? veh.vehicleType : drv.licenseNo;
          case "transporter":
            return e.transporter;
          case "branch":
            return e.branch;
          case "mandatory":
            return mandatoryItems
              .map((it) => `${it.code}: ${ev?.itemEvaluations?.[it.code]?.status || "Not Uploaded"}`)
              .join("; ");
          case "ehsStatus":
            return ev?.ehsSummary?.status || "—";
          case "ehsValidTill":
            return ev?.ehsSummary?.validTill ? formatDateDisplay(ev.ehsSummary.validTill) : "—";
          case "status":
            return ev?.overallStatus || "—";
          default:
            return "—";
        }
      });
    });
    exportToCsv(`compliance_${entityType}_${company.id}.csv`, headers, rows);
  };

  const kpiCards = [
    { key: "All", label: "Total", value: stats.total, accent: "border-l-[#0089FF]", valCls: "text-slate-900 dark:text-white" },
    { key: "Compliant", label: "Compliant", value: stats.compliant, accent: "border-l-emerald-500", valCls: "text-emerald-600 dark:text-emerald-400" },
    { key: "Non-Compliant", label: "Non-Compliant", value: stats.nonCompliant, accent: "border-l-rose-500", valCls: "text-rose-600 dark:text-rose-400" },
    { key: "Pending Approval", label: "Pending Approval", value: stats.pendingApproval, accent: "border-l-amber-500", valCls: "text-amber-600 dark:text-amber-400" },
    { key: "Pending Information", label: "Pending Information", value: stats.pendingInfo, accent: "border-l-slate-400", valCls: "text-slate-600 dark:text-slate-300" },
    { key: "Expiring Soon", label: "Expiring Soon", value: stats.expiringSoon, accent: "border-l-orange-500", valCls: "text-orange-600 dark:text-orange-400" },
  ];

  const singleTableCard = (
    <div className="flex-1 min-h-0 flex flex-col rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
      <div className="flex-1 min-h-0 overflow-auto">
        {sortedFiltered.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs text-slate-400">
            No {entityType === "vehicle" ? "vehicles" : "drivers"} matching current filters.
          </div>
        ) : (
          <table ref={tableRef} className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/50 border-b border-[#DFE3EB] dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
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
                <th className="px-4 py-2.5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800 text-xs">
              {pagedRows.map((ent) => {
                const ev = evals[ent.id];
                if (!ev) return null;
                const veh = ent as EtVehicle;
                const drv = ent as EtDriver;
                return (
                  <tr
                    key={ent.id}
                    className={cn(
                      "group hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors",
                      !ent.isActive && "bg-slate-50/40 dark:bg-slate-900/40",
                    )}
                  >
                    {activeColumns.map((col, colIdx) => {
                      const sticky = getStickyBodyCellStyle(col, stickyOffsets, lastPinnedId);
                      const pad = colIdx === 0 ? "px-4" : "px-3";
                      switch (col.id) {
                        case "resource":
                          return (
                            <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                              {entityType === "vehicle" ? (
                                <div className="inline-flex items-center gap-2">
                                  <EtLicensePlate>{veh.registrationNo}</EtLicensePlate>
                                  {!ent.isActive && (
                                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold">
                                      Inactive
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <div>
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">{drv.name}</span>
                                    {!ent.isActive && (
                                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold">
                                        Inactive
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400">{drv.phone}</div>
                                </div>
                              )}
                            </td>
                          );
                        case "typeOrLicense":
                          return (
                            <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap", sticky.className)}>
                              {entityType === "vehicle" ? veh.vehicleType : drv.licenseNo}
                            </td>
                          );
                        case "transporter":
                          return (
                            <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap", sticky.className)}>
                              {ent.transporter}
                            </td>
                          );
                        case "branch":
                          return (
                            <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-500 dark:text-slate-400 whitespace-nowrap", sticky.className)}>
                              {ent.branch}
                            </td>
                          );
                        case "mandatory":
                          return (
                            <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5", sticky.className)}>
                              <div className="flex flex-wrap gap-1 max-w-[270px]">
                                {mandatoryItems.map((it) => {
                                  const ie = ev.itemEvaluations[it.code];
                                  const dotColor =
                                    ie?.status === "Compliant"
                                      ? ie.hasPendingRenewal
                                        ? "bg-emerald-100 text-emerald-800 border-amber-400 dark:bg-emerald-950/60 dark:text-emerald-200"
                                        : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60"
                                      : ie?.status === "Pending Approval"
                                        ? "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/50 dark:text-amber-300"
                                        : ie?.status === "Non-Compliant"
                                          ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300"
                                          : "bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400";
                                  return (
                                    <span
                                      key={it.code}
                                      title={`${it.name}: ${ie?.status || "Not Uploaded"}${ie?.effectiveRecord?.expiryDate ? ` (Exp: ${formatDateDisplay(ie.effectiveRecord.expiryDate)})` : ""}${ie?.hasPendingRenewal ? " • Renewal Pending" : ""}`}
                                      className={cn("inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-medium", dotColor)}
                                    >
                                      {it.code}
                                      {ie?.hasPendingRenewal && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                                    </span>
                                  );
                                })}
                              </div>
                            </td>
                          );
                        case "ehsStatus":
                          return (
                            <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                              <EtStatusBadge status={ev.ehsSummary.status} size="xs" />
                            </td>
                          );
                        case "ehsValidTill":
                          return (
                            <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap", sticky.className)}>
                              {ev.ehsSummary.validTill ? formatDateDisplay(ev.ehsSummary.validTill) : "—"}
                            </td>
                          );
                        case "status":
                          return (
                            <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5", sticky.className)}>
                              <EtOverallStatusCell
                                status={ev.overallStatus}
                                reasons={ev.reasons}
                                entityLabel={entityType === "vehicle" ? veh.registrationNo : drv.name}
                                entitySubtitle={ent.transporter}
                              />
                            </td>
                          );
                        default:
                          return null;
                      }
                    })}
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenEntity(entityType, ent.id)}
                        className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-[#0089FF] hover:bg-[#0089FF] hover:text-white border border-sky-200 dark:border-sky-800/60 text-[11px] font-semibold transition cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Documents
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
        page={Math.min(page, Math.max(1, Math.ceil(sortedFiltered.length / pageSize)))}
        pageSize={pageSize}
        totalRows={sortedFiltered.length}
        pageSizeOptions={[10, 20, 50, 100]}
        onPageChange={setPage}
        onPageSizeChange={(sz) => {
          setPageSize(sz);
          setPage(1);
        }}
        onReset={() => {
          handleResetFilters();
          setPage(1);
        }}
        onExport={() => handleExport()}
        downloadLabel="Download"
        className="border-t border-[#EFF2F7] dark:border-slate-800"
      />
    </div>
  );

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full space-y-3">
      {/* Trakzee Quick Filter Strip + Filter + Right Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 shrink-0">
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
                  onClick={() => {
                    setEntityType(opt);
                    setItemFilter("All");
                    setKpiFilter("All");
                  }}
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
                    setBranchFilter("All");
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

          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="hidden sm:inline-flex items-center gap-1 hover:text-[#0089FF] cursor-pointer"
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

          <button
            type="button"
            onClick={openDrawer}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0089FF]/60 cursor-pointer shadow-2xs",
              activeFilterCount > 0 && "border-[#0089FF] text-[#0089FF] bg-blue-50/40",
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filter</span>
            {activeFilterCount > 0 && (
              <span className="h-4 min-w-4 px-1 rounded-full bg-[#0089FF] text-white text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Right: Field Search + Column Settings + Export */}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <EtFieldSearchBar
            fields={[
              { id: "resource", label: entityType === "vehicle" ? "Vehicle" : "Driver" },
              { id: "typeOrLicense", label: entityType === "vehicle" ? "Type" : "License No." },
              { id: "transporter", label: "Transporter" },
              { id: "branch", label: "Branch" },
            ]}
            selectedField={searchField}
            onSelectField={setSearchField}
            query={search}
            onQueryChange={setSearch}
          />

          <EtToolbarIconButton label="Column Settings" onClick={() => setColumnModalOpen(true)}>
            <Settings className="h-[18px] w-[18px] stroke-[2.2]" />
          </EtToolbarIconButton>
        </div>
      </div>

      {permissions.ownOnly && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 rounded-lg px-3.5 py-2 text-xs">
          Viewing <strong>Transporter-scoped data</strong> for <strong>{currentUser.transporter}</strong> only.
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 shrink-0">
        {kpiCards.map((k) => {
          const isActive = kpiFilter === k.key;
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => setKpiFilter(k.key === kpiFilter ? "All" : k.key)}
              className={cn(
                "rounded-xl border border-l-4 px-3.5 py-2.5 text-left transition cursor-pointer bg-white dark:bg-slate-900",
                k.accent,
                isActive
                  ? "border-[#0089FF] ring-2 ring-[#0089FF]/20 shadow-sm"
                  : "border-[#DFE3EB] dark:border-slate-800 hover:border-slate-300",
              )}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {k.label}
              </div>
              <div className={cn("text-xl font-bold mt-1 leading-tight", k.valCls)}>{k.value}</div>
            </button>
          );
        })}
      </div>

      {singleTableCard}

      {/* Trakzee Slide-Over Filter Drawer */}
      <EtSlideOverDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Compliance Filters"
        subtitle={company.name}
        onReset={handleResetFilters}
        onApply={applyDrawer}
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
          <div>
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
              Branch / Office
            </label>
            <SelectDropdown
              value={draftBranch}
              options={branches.map((b) => ({ value: b, label: b === "All" ? "All Branches" : b }))}
              onChange={setDraftBranch}
            />
          </div>
          {entityType === "vehicle" && (
            <div>
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
                Vehicle Type
              </label>
              <SelectDropdown
                value={draftVehicleType}
                options={vehicleTypes.map((t) => ({ value: t, label: t === "All" ? "All Vehicle Types" : t }))}
                onChange={setDraftVehicleType}
              />
            </div>
          )}
          <div>
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
              Overall Status
            </label>
            <SelectDropdown
              value={draftStatus}
              options={["All", "Compliant", "Non-Compliant", "Pending Approval", "Pending Information"].map((s) => ({
                value: s,
                label: s === "All" ? "All Statuses" : s,
              }))}
              onChange={setDraftStatus}
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">
              Attention Needed by Item
            </label>
            <SelectDropdown
              value={draftItem}
              options={[
                { value: "All", label: "All Compliance Items" },
                ...enabledItems.map((i) => ({ value: i.code, label: i.name })),
              ]}
              onChange={setDraftItem}
            />
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-500">Quick Shortcuts</div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate?.("approvals");
                }}
                className="px-2.5 py-1 rounded-md border border-[#DFE3EB] bg-slate-50 text-xs font-medium hover:border-[#0089FF] hover:text-[#0089FF] cursor-pointer"
              >
                Approval Dashboard
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate({ to: "/setting", search: { tab: "et_compliance_bulk" } });
                }}
                className="px-2.5 py-1 rounded-md border border-[#DFE3EB] bg-slate-50 text-xs font-medium hover:border-[#0089FF] hover:text-[#0089FF] cursor-pointer"
              >
                Bulk Data Upload
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  const firstId = roleScopedEntities[0]?.id || "";
                  onOpenEntity(entityType, firstId);
                }}
                className="px-2.5 py-1 rounded-md border border-[#DFE3EB] bg-slate-50 text-xs font-medium hover:border-[#0089FF] hover:text-[#0089FF] cursor-pointer"
              >
                {entityType === "vehicle" ? "Vehicle Audit" : "Driver Audit"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onNavigate?.("ehs");
                }}
                className="px-2.5 py-1 rounded-md border border-[#DFE3EB] bg-slate-50 text-xs font-medium hover:border-[#0089FF] hover:text-[#0089FF] cursor-pointer"
              >
                EHS Audit
              </button>
            </div>
          </div>
        </div>
      </EtSlideOverDrawer>

      <ColumnConfigModal
        open={columnModalOpen}
        onClose={() => setColumnModalOpen(false)}
        settings={columnSettings}
        onSave={setColumnSettings}
        defaultColumns={defaultColumnsForEntity}
        hideDetailTab
        hidePreferenceTab
      />
    </div>
  );
}
