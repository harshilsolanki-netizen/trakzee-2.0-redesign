import React, { useMemo, useRef, useState } from "react";
import { ChevronDown, Settings, SlidersHorizontal, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEtCompliance, type EtReportSubTab } from "@/compliance/EtComplianceContext";
import {
  daysUntil,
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
  EtFieldSearchBar,
  EtLicensePlate,
  EtSlideOverDrawer,
  EtStatusBadge,
  EtToolbarIconButton,
} from "@/components/compliance/EtComplianceUi";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import {
  ColumnConfigModal,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";
import { ET_COMPANIES } from "@/data/etComplianceData";
import type { ExportFormat, ExportScope } from "@/components/report/ReportConfigPanel";

export type EtComplianceReportId =
  | "et-vehicle-compliance"
  | "et-driver-compliance"
  | "et-expiry-report"
  | "et-approval-audit"
  | "et-ehs-audit"
  | "et-override-report";

const REPORT_ID_MAP: Record<EtComplianceReportId, EtReportSubTab> = {
  "et-vehicle-compliance": "vehicle",
  "et-driver-compliance": "driver",
  "et-expiry-report": "expiry",
  "et-approval-audit": "approval",
  "et-ehs-audit": "ehs",
  "et-override-report": "override",
};

const REPORT_TITLES: Record<EtReportSubTab, string> = {
  vehicle: "Vehicle Compliance",
  driver: "Driver Compliance",
  expiry: "Expiry Report",
  approval: "Approval Audit",
  ehs: "EHS Audit",
  override: "Override Report",
};

const BASE_REPORT_COLUMNS_MAP: Record<EtReportSubTab, ColumnConfigItem[]> = {
  vehicle: [
    { id: "reg", label: "Registration No.", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "transporter", label: "Transporter", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "type", label: "Type", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "overall", label: "Overall Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 98 },
    { id: "ehs", label: "EHS", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 99 },
  ],
  driver: [
    { id: "driver", label: "Driver", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "license", label: "License No.", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "transporter", label: "Transporter", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "overall", label: "Overall Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 99 },
  ],
  expiry: [
    { id: "entity", label: "Entity", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "item", label: "Item", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "expiryDate", label: "Expiry Date", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "daysLeft", label: "Days Left", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  ],
  approval: [
    { id: "entity", label: "Entity", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "item", label: "Item", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "changed", label: "Changed By / Time", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "decision", label: "Decision By / Time", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
    { id: "comments", label: "Comments", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  ],
  ehs: [
    { id: "vehicle", label: "Vehicle", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "auditDate", label: "Audit Date", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "auditor", label: "Auditor", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "result", label: "Result", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
    { id: "failedItems", label: "Failed Items", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  ],
  override: [
    { id: "trip", label: "Trip", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "driverVehicle", label: "Driver / Vehicle", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "reasons", label: "Reasons", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "overriddenBy", label: "Overridden By", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 3 },
    { id: "time", label: "Time", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  ],
};

export function EtComplianceReportsView({
  reportId,
  initialTab,
  hideTitle = false,
}: {
  reportId?: EtComplianceReportId;
  initialTab?: EtReportSubTab;
  hideTitle?: boolean;
}) {
  const active: EtReportSubTab = reportId ? REPORT_ID_MAP[reportId] : initialTab || "vehicle";

  const {
    companyId,
    setCompanyId,
    company,
    companyConfig,
    companyVehicles,
    companyDrivers,
    vehicleEvals,
    driverEvals,
    ehsAudits,
    auditLog,
    overrideLog,
    referenceDate,
    currentUser,
    permissions,
  } = useEtCompliance();

  const enabledVehicleItems = useMemo(
    () => (companyConfig.vehicleItems || []).filter((i) => i.isEnabled),
    [companyConfig.vehicleItems],
  );
  const enabledDriverItems = useMemo(
    () => (companyConfig.driverItems || []).filter((i) => i.isEnabled),
    [companyConfig.driverItems],
  );

  const reportColumns = useMemo<ColumnConfigItem[]>(() => {
    if (active === "vehicle") {
      const base = BASE_REPORT_COLUMNS_MAP.vehicle;
      const itemCols: ColumnConfigItem[] = enabledVehicleItems.map((it, i) => ({
        id: `item_${it.code}`,
        label: it.name,
        showable: true,
        printable: true,
        sortable: true,
        sortPriority: null,
        sortDir: "asc",
        originalIndex: 3 + i,
      }));
      return [...base.slice(0, 3), ...itemCols, ...base.slice(3)];
    }
    if (active === "driver") {
      const base = BASE_REPORT_COLUMNS_MAP.driver;
      const itemCols: ColumnConfigItem[] = enabledDriverItems.map((it, i) => ({
        id: `item_${it.code}`,
        label: it.name,
        showable: true,
        printable: true,
        sortable: true,
        sortPriority: null,
        sortDir: "asc",
        originalIndex: 3 + i,
      }));
      return [...base.slice(0, 3), ...itemCols, ...base.slice(3)];
    }
    return BASE_REPORT_COLUMNS_MAP[active];
  }, [active, enabledVehicleItems, enabledDriverItems]);

  const [isFavorite, setIsFavorite] = useState(false);
  const [searchField, setSearchField] = useState("ALL");
  const [search, setSearch] = useState("");
  const [transporterFilter, setTransporterFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draftCompanyId, setDraftCompanyId] = useState(companyId);
  const [draftTransporter, setDraftTransporter] = useState(transporterFilter);

  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>(() => ({
    columns: reportColumns,
    frozenColumnsCount: 1,
  }));

  React.useEffect(() => {
    setColumnSettings({ columns: reportColumns, frozenColumnsCount: 1 });
    setSearch("");
    setSearchField("ALL");
    setPage(1);
  }, [active, reportColumns]);

  const tableRef = useRef<HTMLTableElement>(null);

  const activeColumns = useMemo(
    () => getOrderedVisibleColumns(columnSettings.columns),
    [columnSettings.columns],
  );

  const transporters = useMemo(() => {
    const all = [
      ...companyVehicles.map((v) => v.transporter),
      ...companyDrivers.map((d) => d.transporter),
    ];
    return ["All", ...new Set(all.filter(Boolean))];
  }, [companyVehicles, companyDrivers]);

  const vehicles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companyVehicles
      .filter((v) => !permissions.ownOnly || v.transporter === currentUser.transporter)
      .filter((v) => transporterFilter === "All" || v.transporter === transporterFilter)
      .filter(
        (v) =>
          !q ||
          `${v.registrationNo} ${v.transporter} ${v.vehicleType}`.toLowerCase().includes(q),
      );
  }, [companyVehicles, permissions.ownOnly, currentUser.transporter, transporterFilter, search]);

  const drivers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return companyDrivers
      .filter((d) => !permissions.ownOnly || d.transporter === currentUser.transporter)
      .filter((d) => transporterFilter === "All" || d.transporter === transporterFilter)
      .filter((d) => !q || `${d.name} ${d.licenseNo} ${d.transporter}`.toLowerCase().includes(q));
  }, [companyDrivers, permissions.ownOnly, currentUser.transporter, transporterFilter, search]);

  const companyEhs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ehsAudits.filter(
      (a) =>
        a.companyId === company.id &&
        (!q || `${a.vehicleRegNo} ${a.auditorName} ${a.result}`.toLowerCase().includes(q)),
    );
  }, [ehsAudits, company.id, search]);

  const companyAudits = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLog.filter(
      (a) =>
        a.companyId === company.id &&
        (!q || `${a.entityLabel} ${a.itemName} ${a.action} ${a.changedBy}`.toLowerCase().includes(q)),
    );
  }, [auditLog, company.id, search]);

  const companyOverrides = useMemo(() => {
    const q = search.trim().toLowerCase();
    return overrideLog.filter(
      (o) =>
        o.companyId === company.id &&
        (!q || `${o.tripId} ${o.driverLabel} ${o.vehicleLabel} ${o.reason}`.toLowerCase().includes(q)),
    );
  }, [overrideLog, company.id, search]);

  const expiringThreshold = companyConfig.alerts?.expiringSoonDays || 30;
  const expiryRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows: {
      entity: string;
      item: string;
      expiryDate: string;
      daysLeft: number;
    }[] = [];
    vehicles.forEach((v) => {
      const ev = vehicleEvals[v.id];
      Object.values(ev?.itemEvaluations || {}).forEach((ie) => {
        if (ie.effectiveRecord?.expiryDate) {
          const dl = daysUntil(ie.effectiveRecord.expiryDate, referenceDate);
          if (dl !== null && dl <= expiringThreshold) {
            rows.push({
              entity: v.registrationNo,
              item: ie.itemName,
              expiryDate: ie.effectiveRecord.expiryDate,
              daysLeft: dl,
            });
          }
        }
      });
    });
    drivers.forEach((d) => {
      const ev = driverEvals[d.id];
      Object.values(ev?.itemEvaluations || {}).forEach((ie) => {
        if (ie.effectiveRecord?.expiryDate) {
          const dl = daysUntil(ie.effectiveRecord.expiryDate, referenceDate);
          if (dl !== null && dl <= expiringThreshold) {
            rows.push({
              entity: d.name,
              item: ie.itemName,
              expiryDate: ie.effectiveRecord.expiryDate,
              daysLeft: dl,
            });
          }
        }
      });
    });
    return rows
      .filter((r) => !q || `${r.entity} ${r.item}`.toLowerCase().includes(q))
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [vehicles, drivers, vehicleEvals, driverEvals, referenceDate, expiringThreshold, search]);

  const sortedVehicles = useMemo(
    () =>
      sortRowsByColumnSettings(vehicles, columnSettings.columns, (v, colId) => {
        const ev = vehicleEvals[v.id];
        if (colId.startsWith("item_")) {
          const code = colId.slice(5);
          return ev?.itemEvaluations?.[code]?.status || "Not Uploaded";
        }
        switch (colId) {
          case "reg":
            return v.registrationNo;
          case "transporter":
            return v.transporter;
          case "type":
            return v.vehicleType;
          case "overall":
            return ev?.overallStatus || "";
          case "ehs":
            return ev?.ehsSummary?.status || "";
          default:
            return "";
        }
      }),
    [vehicles, columnSettings.columns, vehicleEvals],
  );

  const sortedDrivers = useMemo(
    () =>
      sortRowsByColumnSettings(drivers, columnSettings.columns, (d, colId) => {
        const ev = driverEvals[d.id];
        if (colId.startsWith("item_")) {
          const code = colId.slice(5);
          return ev?.itemEvaluations?.[code]?.status || "Not Uploaded";
        }
        switch (colId) {
          case "driver":
            return d.name;
          case "license":
            return d.licenseNo;
          case "transporter":
            return d.transporter;
          case "overall":
            return ev?.overallStatus || "";
          default:
            return "";
        }
      }),
    [drivers, columnSettings.columns, driverEvals],
  );

  const sortedEhs = useMemo(
    () =>
      sortRowsByColumnSettings(companyEhs, columnSettings.columns, (a, colId) => {
        switch (colId) {
          case "vehicle":
            return a.vehicleRegNo;
          case "auditDate":
            return a.auditDate;
          case "auditor":
            return a.auditorName;
          case "result":
            return a.result;
          case "failedItems":
            return (a.responses || []).filter((r) => !r.passed).length;
          default:
            return "";
        }
      }),
    [companyEhs, columnSettings.columns],
  );

  const sortedAudits = useMemo(
    () =>
      sortRowsByColumnSettings(companyAudits, columnSettings.columns, (l, colId) => {
        switch (colId) {
          case "entity":
            return l.entityLabel;
          case "item":
            return l.itemName;
          case "changed":
            return l.changedTime;
          case "decision":
            return l.actionTime || "";
          case "comments":
            return l.comments || "";
          default:
            return "";
        }
      }),
    [companyAudits, columnSettings.columns],
  );

  const sortedOverrides = useMemo(
    () =>
      sortRowsByColumnSettings(companyOverrides, columnSettings.columns, (o, colId) => {
        switch (colId) {
          case "trip":
            return o.tripId;
          case "driverVehicle":
            return `${o.driverLabel} ${o.vehicleLabel}`;
          case "reasons":
            return o.reasons;
          case "overriddenBy":
            return o.overriddenBy;
          case "time":
            return o.timestamp;
          default:
            return "";
        }
      }),
    [companyOverrides, columnSettings.columns],
  );

  const sortedExpiryRows = useMemo(
    () =>
      sortRowsByColumnSettings(expiryRows, columnSettings.columns, (r, colId) => {
        switch (colId) {
          case "entity":
            return r.entity;
          case "item":
            return r.item;
          case "expiryDate":
            return r.expiryDate;
          case "daysLeft":
            return r.daysLeft;
          default:
            return "";
        }
      }),
    [expiryRows, columnSettings.columns],
  );

  const totalRows =
    active === "vehicle"
      ? sortedVehicles.length
      : active === "driver"
        ? sortedDrivers.length
        : active === "expiry"
          ? sortedExpiryRows.length
          : active === "approval"
            ? sortedAudits.length
            : active === "ehs"
              ? sortedEhs.length
              : sortedOverrides.length;

  const { offsets: stickyOffsets, lastPinnedId } = useStickyColumnOffsets(
    activeColumns,
    tableRef,
    [active, totalRows, page, pageSize],
  );

  const sliceStart = (page - 1) * pageSize;
  const sliceEnd = sliceStart + pageSize;

  const handleSortToggle = (colId: string) => {
    setColumnSettings((p) => ({
      ...p,
      columns: toggleColumnSort(p.columns, colId),
    }));
  };

  const handleExport = (_format?: ExportFormat, _scope?: ExportScope) => {
    const printableCols = getPrintableColumns(columnSettings.columns);
    if (printableCols.length === 0) return;
    const headers = printableCols.map((c) => c.label);

    if (active === "vehicle") {
      exportToCsv(
        "report_vehicle_compliance.csv",
        headers,
        sortedVehicles.map((v) => {
          const ev = vehicleEvals[v.id];
          return printableCols.map((col) => {
            if (col.id.startsWith("item_")) {
              const code = col.id.slice(5);
              const ie = ev?.itemEvaluations?.[code];
              const exp = ie?.effectiveRecord?.isLifetime
                ? "Lifetime"
                : ie?.effectiveRecord?.expiryDate
                  ? formatDateDisplay(ie.effectiveRecord.expiryDate)
                  : "—";
              return `${ie?.status || "Not Uploaded"} (${exp})`;
            }
            if (col.id === "reg") return v.registrationNo;
            if (col.id === "transporter") return v.transporter;
            if (col.id === "type") return v.vehicleType;
            if (col.id === "overall") return ev?.overallStatus || "—";
            if (col.id === "ehs") return ev?.ehsSummary?.status || "—";
            return "—";
          });
        }),
      );
    } else if (active === "driver") {
      exportToCsv(
        "report_driver_compliance.csv",
        headers,
        sortedDrivers.map((d) => {
          const ev = driverEvals[d.id];
          return printableCols.map((col) => {
            if (col.id.startsWith("item_")) {
              const code = col.id.slice(5);
              const ie = ev?.itemEvaluations?.[code];
              const exp = ie?.effectiveRecord?.expiryDate
                ? formatDateDisplay(ie.effectiveRecord.expiryDate)
                : "—";
              return `${ie?.status || "Not Uploaded"} (${exp})`;
            }
            if (col.id === "driver") return d.name;
            if (col.id === "license") return d.licenseNo;
            if (col.id === "transporter") return d.transporter;
            if (col.id === "overall") return ev?.overallStatus || "—";
            return "—";
          });
        }),
      );
    } else if (active === "expiry") {
      exportToCsv(
        "report_expiring_documents.csv",
        headers,
        sortedExpiryRows.map((r) =>
          printableCols.map((col) => {
            if (col.id === "entity") return r.entity;
            if (col.id === "item") return r.item;
            if (col.id === "expiryDate") return formatDateDisplay(r.expiryDate);
            if (col.id === "daysLeft") return String(r.daysLeft);
            return "—";
          }),
        ),
      );
    } else if (active === "approval") {
      exportToCsv(
        "report_approval_audit.csv",
        headers,
        sortedAudits.map((l) =>
          printableCols.map((col) => {
            if (col.id === "entity") return l.entityLabel;
            if (col.id === "item") return l.itemName;
            if (col.id === "changed") return `${l.changedBy} (${formatDateTimeDisplay(l.changedTime)})`;
            if (col.id === "decision") {
              return l.actionBy && l.actionBy !== "—"
                ? `${l.actionBy} (${formatDateTimeDisplay(l.actionTime)})`
                : "—";
            }
            if (col.id === "comments") return l.comments || "—";
            return "—";
          }),
        ),
      );
    } else if (active === "ehs") {
      exportToCsv(
        "report_ehs_audit.csv",
        headers,
        sortedEhs.map((a) =>
          printableCols.map((col) => {
            if (col.id === "vehicle") return a.vehicleRegNo;
            if (col.id === "auditDate") return formatDateDisplay(a.auditDate);
            if (col.id === "auditor") return a.auditorName;
            if (col.id === "result") return a.result;
            if (col.id === "failedItems") {
              return (a.responses || [])
                .filter((r) => !r.passed)
                .map((r) => r.label)
                .join(", ") || "—";
            }
            return "—";
          }),
        ),
      );
    } else if (active === "override") {
      exportToCsv(
        "report_assignment_overrides.csv",
        headers,
        sortedOverrides.map((o) =>
          printableCols.map((col) => {
            if (col.id === "trip") return o.tripId;
            if (col.id === "driverVehicle") return `${o.driverLabel} / ${o.vehicleLabel}`;
            if (col.id === "reasons") return `${o.reasons} — Override: ${o.reason}`;
            if (col.id === "overriddenBy") return o.overriddenBy;
            if (col.id === "time") return formatDateTimeDisplay(o.timestamp);
            return "—";
          }),
        ),
      );
    }
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col overflow-hidden bg-white dark:bg-slate-900">
      {/* Single Screen Title Row when not inside ReportTabStrip */}
      {!hideTitle && (
        <div className="flex items-center justify-between px-5 pt-[15px] pb-1.5 select-none shrink-0 bg-white dark:bg-slate-900">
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
            <h1 className="text-[20px] font-semibold text-slate-900 dark:text-white tracking-tight leading-tight">
              {REPORT_TITLES[active]}
            </h1>
          </div>
        </div>
      )}

      {/* Trakzee Report Toolbar Row (matches ReportPage.tsx) */}
      <div
        className={cn(
          "relative z-10 flex min-h-[44px] items-center justify-between gap-4 bg-white dark:bg-slate-900 px-5 shrink-0 select-none",
          hideTitle ? "pt-3.5 pb-3" : "pt-0.5 pb-2.5",
        )}
      >
        {/* Left: Quick Filters summary strip */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => {
              setDraftCompanyId(companyId);
              setDraftTransporter(transporterFilter);
              setDrawerOpen(true);
            }}
            className="inline-flex items-center gap-1 hover:text-[#0089FF] cursor-pointer"
          >
            <span className="text-slate-500">Company:</span>
            <strong className="text-slate-900 dark:text-white">{company.name}</strong>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => {
              setDraftCompanyId(companyId);
              setDraftTransporter(transporterFilter);
              setDrawerOpen(true);
            }}
            className="inline-flex items-center gap-1 hover:text-[#0089FF] cursor-pointer"
          >
            <span className="text-slate-500">Transporter:</span>
            <strong className="text-slate-900 dark:text-white">{transporterFilter}</strong>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => {
              setDraftCompanyId(companyId);
              setDraftTransporter(transporterFilter);
              setDrawerOpen(true);
            }}
            className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0089FF] cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
            <span>Filter</span>
          </button>
        </div>

        {/* Right: Field Search + Column Settings */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <EtFieldSearchBar
            fields={reportColumns.map((c) => ({ id: c.id, label: c.label }))}
            selectedField={searchField}
            onSelectField={setSearchField}
            query={search}
            onQueryChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
          />
          <EtToolbarIconButton label="Column Settings" onClick={() => setColumnModalOpen(true)}>
            <Settings className="h-[18px] w-[18px] stroke-[2.2]" />
          </EtToolbarIconButton>
        </div>
      </div>

      {/* Horizontal divider matching ReportPage.tsx */}
      <div className="mx-5 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0" />

      {/* Table Body */}
      <div className="flex-1 min-h-0 overflow-auto px-5 pt-2.5 text-xs">
        {active === "vehicle" && (
          <table ref={tableRef} className="w-full text-left border-collapse">
            <thead className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 sticky top-0 z-10 whitespace-nowrap">
              <tr>
                {activeColumns.map((col, colIdx) => (
                  <EtColumnHeader
                    key={col.id}
                    col={col}
                    onToggleSort={handleSortToggle}
                    stickyLeft={stickyOffsets[col.id]}
                    isLastPinned={col.id === lastPinnedId}
                    className={colIdx === 0 ? "px-4" : "px-3"}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {sortedVehicles.slice(sliceStart, sliceEnd).map((v) => {
                const ev = vehicleEvals[v.id];
                return (
                  <tr key={v.id} className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    {activeColumns.map((col, colIdx) => {
                      const sticky = getStickyBodyCellStyle(col, stickyOffsets, lastPinnedId);
                      const pad = colIdx === 0 ? "px-4" : "px-3";
                      if (col.id.startsWith("item_")) {
                        const code = col.id.slice(5);
                        const ie = ev?.itemEvaluations?.[code];
                        const exp = ie?.effectiveRecord?.isLifetime
                          ? "Lifetime"
                          : ie?.effectiveRecord?.expiryDate
                            ? formatDateDisplay(ie.effectiveRecord.expiryDate)
                            : "—";
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            <div className="space-y-0.5">
                              <EtStatusBadge status={ie?.status || "Not Uploaded"} size="xs" />
                              <div className="text-[10px] text-slate-400">{exp}</div>
                            </div>
                          </td>
                        );
                      }
                      if (col.id === "reg") {
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            <EtLicensePlate>{v.registrationNo}</EtLicensePlate>
                          </td>
                        );
                      }
                      if (col.id === "transporter") {
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            {v.transporter}
                          </td>
                        );
                      }
                      if (col.id === "type") {
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            {v.vehicleType}
                          </td>
                        );
                      }
                      if (col.id === "overall") {
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            <EtStatusBadge status={ev?.overallStatus} size="xs" />
                          </td>
                        );
                      }
                      if (col.id === "ehs") {
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            <EtStatusBadge status={ev?.ehsSummary?.status} size="xs" />
                          </td>
                        );
                      }
                      return null;
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {active === "driver" && (
          <table ref={tableRef} className="w-full text-left border-collapse">
            <thead className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 sticky top-0 z-10 whitespace-nowrap">
              <tr>
                {activeColumns.map((col, colIdx) => (
                  <EtColumnHeader
                    key={col.id}
                    col={col}
                    onToggleSort={handleSortToggle}
                    stickyLeft={stickyOffsets[col.id]}
                    isLastPinned={col.id === lastPinnedId}
                    className={colIdx === 0 ? "px-4" : "px-3"}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {sortedDrivers.slice(sliceStart, sliceEnd).map((d) => {
                const ev = driverEvals[d.id];
                return (
                  <tr key={d.id} className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    {activeColumns.map((col, colIdx) => {
                      const sticky = getStickyBodyCellStyle(col, stickyOffsets, lastPinnedId);
                      const pad = colIdx === 0 ? "px-4" : "px-3";
                      if (col.id.startsWith("item_")) {
                        const code = col.id.slice(5);
                        const ie = ev?.itemEvaluations?.[code];
                        const exp = ie?.effectiveRecord?.expiryDate
                          ? formatDateDisplay(ie.effectiveRecord.expiryDate)
                          : "—";
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            <div className="space-y-0.5">
                              <EtStatusBadge status={ie?.status || "Not Uploaded"} size="xs" />
                              <div className="text-[10px] text-slate-400">{exp}</div>
                            </div>
                          </td>
                        );
                      }
                      if (col.id === "driver") {
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 font-semibold whitespace-nowrap", sticky.className)}>
                            {d.name}
                          </td>
                        );
                      }
                      if (col.id === "license") {
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            {d.licenseNo}
                          </td>
                        );
                      }
                      if (col.id === "transporter") {
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            {d.transporter}
                          </td>
                        );
                      }
                      if (col.id === "overall") {
                        return (
                          <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                            <EtStatusBadge status={ev?.overallStatus} size="xs" />
                          </td>
                        );
                      }
                      return null;
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {active === "expiry" && (
          <table ref={tableRef} className="w-full text-left border-collapse">
            <thead className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 sticky top-0 z-10">
              <tr>
                {activeColumns.map((col, colIdx) => (
                  <EtColumnHeader
                    key={col.id}
                    col={col}
                    onToggleSort={handleSortToggle}
                    stickyLeft={stickyOffsets[col.id]}
                    isLastPinned={col.id === lastPinnedId}
                    className={colIdx === 0 ? "px-4" : "px-3"}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {sortedExpiryRows.slice(sliceStart, sliceEnd).map((r, i) => (
                <tr key={i} className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {activeColumns.map((col, colIdx) => {
                    const sticky = getStickyBodyCellStyle(col, stickyOffsets, lastPinnedId);
                    const pad = colIdx === 0 ? "px-4" : "px-3";
                    if (col.id === "entity") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 font-semibold whitespace-nowrap", sticky.className)}>{r.entity}</td>;
                    }
                    if (col.id === "item") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>{r.item}</td>;
                    }
                    if (col.id === "expiryDate") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>{formatDateDisplay(r.expiryDate)}</td>;
                    }
                    if (col.id === "daysLeft") {
                      return (
                        <td
                          key={col.id}
                          style={sticky.style}
                          className={cn(
                            pad,
                            "py-2.5 font-semibold whitespace-nowrap",
                            r.daysLeft < 0 ? "text-rose-600" : r.daysLeft <= 30 ? "text-amber-700" : "text-emerald-700",
                            sticky.className,
                          )}
                        >
                          {r.daysLeft < 0 ? `${r.daysLeft}d (overdue)` : `${r.daysLeft}d`}
                        </td>
                      );
                    }
                    return null;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {active === "approval" && (
          <table ref={tableRef} className="w-full text-left border-collapse">
            <thead className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap sticky top-0 z-10">
              <tr>
                {activeColumns.map((col, colIdx) => (
                  <EtColumnHeader
                    key={col.id}
                    col={col}
                    onToggleSort={handleSortToggle}
                    stickyLeft={stickyOffsets[col.id]}
                    isLastPinned={col.id === lastPinnedId}
                    className={colIdx === 0 ? "px-4" : "px-3"}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {sortedAudits.slice(sliceStart, sliceEnd).map((l) => (
                <tr key={l.id} className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {activeColumns.map((col, colIdx) => {
                    const sticky = getStickyBodyCellStyle(col, stickyOffsets, lastPinnedId);
                    const pad = colIdx === 0 ? "px-4" : "px-3";
                    if (col.id === "entity") {
                      return (
                        <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 font-semibold whitespace-nowrap", sticky.className)}>
                          {l.entityType === "vehicle" ? <EtLicensePlate>{l.entityLabel}</EtLicensePlate> : l.entityLabel}
                        </td>
                      );
                    }
                    if (col.id === "item") {
                      return (
                        <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                          <span className="font-medium text-slate-800 dark:text-slate-100">{l.itemName}</span>
                          <span className="ml-1.5 text-[10px] text-slate-400">({l.action})</span>
                        </td>
                      );
                    }
                    if (col.id === "changed") {
                      return (
                        <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap text-slate-600 dark:text-slate-300", sticky.className)}>
                          <div>{l.changedBy}</div>
                          <div className="text-[10px] text-slate-400">{formatDateTimeDisplay(l.changedTime)}</div>
                        </td>
                      );
                    }
                    if (col.id === "decision") {
                      return (
                        <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap text-slate-600 dark:text-slate-300", sticky.className)}>
                          {l.actionBy && l.actionBy !== "—" ? (
                            <>
                              <div>{l.actionBy}</div>
                              <div className="text-[10px] text-slate-400">{formatDateTimeDisplay(l.actionTime)}</div>
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                      );
                    }
                    if (col.id === "comments") {
                      return (
                        <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-600 dark:text-slate-300", sticky.className)}>
                          {l.comments || "—"}
                        </td>
                      );
                    }
                    return null;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {active === "ehs" && (
          <table ref={tableRef} className="w-full text-left border-collapse">
            <thead className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 sticky top-0 z-10">
              <tr>
                {activeColumns.map((col, colIdx) => (
                  <EtColumnHeader
                    key={col.id}
                    col={col}
                    onToggleSort={handleSortToggle}
                    stickyLeft={stickyOffsets[col.id]}
                    isLastPinned={col.id === lastPinnedId}
                    className={colIdx === 0 ? "px-4" : "px-3"}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {sortedEhs.slice(sliceStart, sliceEnd).map((a) => (
                <tr key={a.id} className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {activeColumns.map((col, colIdx) => {
                    const sticky = getStickyBodyCellStyle(col, stickyOffsets, lastPinnedId);
                    const pad = colIdx === 0 ? "px-4" : "px-3";
                    if (col.id === "vehicle") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}><EtLicensePlate>{a.vehicleRegNo}</EtLicensePlate></td>;
                    }
                    if (col.id === "auditDate") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>{formatDateDisplay(a.auditDate)}</td>;
                    }
                    if (col.id === "auditor") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>{a.auditorName}</td>;
                    }
                    if (col.id === "result") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}><EtStatusBadge status={a.result} size="xs" /></td>;
                    }
                    if (col.id === "failedItems") {
                      return (
                        <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-rose-700 dark:text-rose-300", sticky.className)}>
                          {(a.responses || [])
                            .filter((r) => !r.passed)
                            .map((r) => r.label)
                            .join(", ") || "—"}
                        </td>
                      );
                    }
                    return null;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {active === "override" && (
          <table ref={tableRef} className="w-full text-left border-collapse">
            <thead className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap sticky top-0 z-10">
              <tr>
                {activeColumns.map((col, colIdx) => (
                  <EtColumnHeader
                    key={col.id}
                    col={col}
                    onToggleSort={handleSortToggle}
                    stickyLeft={stickyOffsets[col.id]}
                    isLastPinned={col.id === lastPinnedId}
                    className={colIdx === 0 ? "px-4" : "px-3"}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {sortedOverrides.slice(sliceStart, sliceEnd).map((o) => (
                <tr key={o.id} className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {activeColumns.map((col, colIdx) => {
                    const sticky = getStickyBodyCellStyle(col, stickyOffsets, lastPinnedId);
                    const pad = colIdx === 0 ? "px-4" : "px-3";
                    if (col.id === "trip") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 font-bold whitespace-nowrap", sticky.className)}>{o.tripId}</td>;
                    }
                    if (col.id === "driverVehicle") {
                      return (
                        <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                          <div className="font-medium">{o.driverLabel}</div>
                          <div className="mt-0.5"><EtLicensePlate>{o.vehicleLabel}</EtLicensePlate></div>
                        </td>
                      );
                    }
                    if (col.id === "reasons") {
                      return (
                        <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 max-w-[300px]", sticky.className)}>
                          <div className="text-rose-700 dark:text-rose-300">{o.reasons}</div>
                          <div className="text-slate-600 dark:text-slate-300 italic mt-0.5">Override: "{o.reason}"</div>
                        </td>
                      );
                    }
                    if (col.id === "overriddenBy") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>{o.overriddenBy}</td>;
                    }
                    if (col.id === "time") {
                      return <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-500 whitespace-nowrap", sticky.className)}>{formatDateTimeDisplay(o.timestamp)}</td>;
                    }
                    return null;
                  })}
                </tr>
              ))}
              {sortedOverrides.length === 0 && (
                <tr>
                  <td colSpan={Math.max(1, activeColumns.length)} className="p-8 text-center text-slate-400">
                    No Warn-mode overrides logged yet for {company.name}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Trakzee Pagination & Download Bar */}
      <TablePaginationBar
        page={page}
        pageSize={pageSize}
        totalRows={totalRows}
        pageSizeOptions={[20, 50, 100]}
        onPageChange={setPage}
        onPageSizeChange={(sz) => {
          setPageSize(sz);
          setPage(1);
        }}
        onReset={() => {
          setSearch("");
          setTransporterFilter("All");
          setPage(1);
        }}
        onExport={handleExport}
        downloadLabel="Download"
      />

      {/* Slide-Over Report Filter Drawer */}
      <EtSlideOverDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Report Filters"
        subtitle={REPORT_TITLES[active]}
        onReset={() => {
          setDraftCompanyId(ET_COMPANIES[0].id);
          setDraftTransporter("All");
        }}
        onApply={() => {
          setCompanyId(draftCompanyId);
          setTransporterFilter(draftTransporter);
          setDrawerOpen(false);
          setPage(1);
        }}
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
        </div>
      </EtSlideOverDrawer>

      <ColumnConfigModal
        open={columnModalOpen}
        onClose={() => setColumnModalOpen(false)}
        settings={columnSettings}
        onSave={setColumnSettings}
        defaultColumns={reportColumns}
        hideDetailTab
        hidePreferenceTab
      />
    </div>
  );
}
