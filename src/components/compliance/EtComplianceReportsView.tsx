import React, { useMemo, useState } from "react";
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
    { id: "type", label: "Type", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "overall", label: "Overall Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 98 },
    { id: "ehs", label: "EHS", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 99 },
  ],
  driver: [
    { id: "driver", label: "Driver", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "license", label: "License No.", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "transporter", label: "Transporter", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "overall", label: "Overall Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 99 },
  ],
  expiry: [
    { id: "entity", label: "Entity", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "item", label: "Item", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "expiryDate", label: "Expiry Date", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "daysLeft", label: "Days Left", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  ],
  approval: [
    { id: "entity", label: "Entity", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "item", label: "Item", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "changed", label: "Changed By / Time", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "decision", label: "Decision By / Time", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 3 },
    { id: "comments", label: "Comments", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  ],
  ehs: [
    { id: "vehicle", label: "Vehicle", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "auditDate", label: "Audit Date", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "auditor", label: "Auditor", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "result", label: "Result", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 3 },
    { id: "failedItems", label: "Failed Items", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  ],
  override: [
    { id: "trip", label: "Trip", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
    { id: "driverVehicle", label: "Driver / Vehicle", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 1 },
    { id: "reasons", label: "Reasons", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 2 },
    { id: "overriddenBy", label: "Overridden By", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 3 },
    { id: "time", label: "Time", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 4 },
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
        sortable: false,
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
        sortable: false,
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

  const visibleColIds = useMemo(() => {
    const s = new Set<string>();
    columnSettings.columns.filter((c) => c.showable).forEach((c) => s.add(c.id));
    return s;
  }, [columnSettings]);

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

  const totalRows =
    active === "vehicle"
      ? vehicles.length
      : active === "driver"
        ? drivers.length
        : active === "expiry"
          ? expiryRows.length
          : active === "approval"
            ? companyAudits.length
            : active === "ehs"
              ? companyEhs.length
              : companyOverrides.length;

  const sliceStart = (page - 1) * pageSize;
  const sliceEnd = sliceStart + pageSize;

  const handleExport = (_format?: ExportFormat, _scope?: ExportScope) => {
    if (active === "vehicle") {
      exportToCsv(
        "report_vehicle_compliance.csv",
        [
          "Registration No.",
          "Transporter",
          "Type",
          ...enabledVehicleItems.map((it) => `${it.name} (Status / Expiry)`),
          "Overall Status",
          "EHS",
        ],
        vehicles.map((v) => {
          const ev = vehicleEvals[v.id];
          return [
            v.registrationNo,
            v.transporter,
            v.vehicleType,
            ...enabledVehicleItems.map((it) => {
              const ie = ev?.itemEvaluations?.[it.code];
              const exp = ie?.effectiveRecord?.isLifetime
                ? "Lifetime"
                : ie?.effectiveRecord?.expiryDate
                  ? formatDateDisplay(ie.effectiveRecord.expiryDate)
                  : "—";
              return `${ie?.status || "Not Uploaded"} (${exp})`;
            }),
            ev?.overallStatus,
            ev?.ehsSummary?.status,
          ];
        }),
      );
    } else if (active === "driver") {
      exportToCsv(
        "report_driver_compliance.csv",
        [
          "Driver",
          "License No.",
          "Transporter",
          ...enabledDriverItems.map((it) => `${it.name} (Status / Expiry)`),
          "Overall Status",
        ],
        drivers.map((d) => {
          const ev = driverEvals[d.id];
          return [
            d.name,
            d.licenseNo,
            d.transporter,
            ...enabledDriverItems.map((it) => {
              const ie = ev?.itemEvaluations?.[it.code];
              const exp = ie?.effectiveRecord?.expiryDate
                ? formatDateDisplay(ie.effectiveRecord.expiryDate)
                : "—";
              return `${ie?.status || "Not Uploaded"} (${exp})`;
            }),
            ev?.overallStatus,
          ];
        }),
      );
    } else if (active === "expiry") {
      exportToCsv(
        "report_expiring_documents.csv",
        ["Entity", "Item", "Expiry Date", "Days Left"],
        expiryRows.map((r) => [r.entity, r.item, formatDateDisplay(r.expiryDate), r.daysLeft]),
      );
    } else if (active === "approval") {
      exportToCsv(
        "report_approval_audit.csv",
        ["Entity", "Item", "Changed By / Time", "Decision By / Time", "Comments"],
        companyAudits.map((l) => [
          l.entityLabel,
          l.itemName,
          `${l.changedBy} (${formatDateTimeDisplay(l.changedTime)})`,
          l.actionBy && l.actionBy !== "—" ? `${l.actionBy} (${formatDateTimeDisplay(l.actionTime)})` : "—",
          l.comments,
        ]),
      );
    } else if (active === "ehs") {
      exportToCsv(
        "report_ehs_audit.csv",
        ["Vehicle", "Audit Date", "Auditor", "Result", "Failed Items"],
        companyEhs.map((a) => [
          a.vehicleRegNo,
          formatDateDisplay(a.auditDate),
          a.auditorName,
          a.result,
          (a.responses || [])
            .filter((r) => !r.passed)
            .map((r) => r.label)
            .join(", "),
        ]),
      );
    } else if (active === "override") {
      exportToCsv(
        "report_assignment_overrides.csv",
        ["Trip", "Driver / Vehicle", "Reasons", "Overridden By", "Time"],
        companyOverrides.map((o) => [
          o.tripId,
          `${o.driverLabel} / ${o.vehicleLabel}`,
          `${o.reasons} — Override: ${o.reason}`,
          o.overriddenBy,
          formatDateTimeDisplay(o.timestamp),
        ]),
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
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-[#DFE3EB] dark:border-slate-800 sticky top-0 z-10 whitespace-nowrap">
              <tr>
                {visibleColIds.has("reg") && <th className="px-4 py-2.5">Registration No.</th>}
                {visibleColIds.has("transporter") && <th className="px-3 py-2.5">Transporter</th>}
                {visibleColIds.has("type") && <th className="px-3 py-2.5">Type</th>}
                {enabledVehicleItems.map((it) =>
                  visibleColIds.has(`item_${it.code}`) ? (
                    <th key={it.code} className="px-3 py-2.5">{it.name}</th>
                  ) : null,
                )}
                {visibleColIds.has("overall") && <th className="px-3 py-2.5">Overall Status</th>}
                {visibleColIds.has("ehs") && <th className="px-4 py-2.5">EHS</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {vehicles.slice(sliceStart, sliceEnd).map((v) => {
                const ev = vehicleEvals[v.id];
                return (
                  <tr key={v.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    {visibleColIds.has("reg") && <td className="px-4 py-2.5 whitespace-nowrap"><EtLicensePlate>{v.registrationNo}</EtLicensePlate></td>}
                    {visibleColIds.has("transporter") && <td className="px-3 py-2.5 whitespace-nowrap">{v.transporter}</td>}
                    {visibleColIds.has("type") && <td className="px-3 py-2.5 whitespace-nowrap">{v.vehicleType}</td>}
                    {enabledVehicleItems.map((it) => {
                      if (!visibleColIds.has(`item_${it.code}`)) return null;
                      const ie = ev?.itemEvaluations?.[it.code];
                      const exp = ie?.effectiveRecord?.isLifetime
                        ? "Lifetime"
                        : ie?.effectiveRecord?.expiryDate
                          ? formatDateDisplay(ie.effectiveRecord.expiryDate)
                          : "—";
                      return (
                        <td key={it.code} className="px-3 py-2.5 whitespace-nowrap">
                          <div className="space-y-0.5">
                            <EtStatusBadge status={ie?.status || "Not Uploaded"} size="xs" />
                            <div className="text-[10px] text-slate-400">{exp}</div>
                          </div>
                        </td>
                      );
                    })}
                    {visibleColIds.has("overall") && <td className="px-3 py-2.5 whitespace-nowrap"><EtStatusBadge status={ev?.overallStatus} size="xs" /></td>}
                    {visibleColIds.has("ehs") && <td className="px-4 py-2.5 whitespace-nowrap"><EtStatusBadge status={ev?.ehsSummary?.status} size="xs" /></td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {active === "driver" && (
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-[#DFE3EB] dark:border-slate-800 sticky top-0 z-10 whitespace-nowrap">
              <tr>
                {visibleColIds.has("driver") && <th className="px-4 py-2.5">Driver</th>}
                {visibleColIds.has("license") && <th className="px-3 py-2.5">License No.</th>}
                {visibleColIds.has("transporter") && <th className="px-3 py-2.5">Transporter</th>}
                {enabledDriverItems.map((it) =>
                  visibleColIds.has(`item_${it.code}`) ? (
                    <th key={it.code} className="px-3 py-2.5">{it.name}</th>
                  ) : null,
                )}
                {visibleColIds.has("overall") && <th className="px-4 py-2.5">Overall Status</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {drivers.slice(sliceStart, sliceEnd).map((d) => {
                const ev = driverEvals[d.id];
                return (
                  <tr key={d.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    {visibleColIds.has("driver") && <td className="px-4 py-2.5 font-semibold whitespace-nowrap">{d.name}</td>}
                    {visibleColIds.has("license") && <td className="px-3 py-2.5 whitespace-nowrap">{d.licenseNo}</td>}
                    {visibleColIds.has("transporter") && <td className="px-3 py-2.5 whitespace-nowrap">{d.transporter}</td>}
                    {enabledDriverItems.map((it) => {
                      if (!visibleColIds.has(`item_${it.code}`)) return null;
                      const ie = ev?.itemEvaluations?.[it.code];
                      const exp = ie?.effectiveRecord?.expiryDate
                        ? formatDateDisplay(ie.effectiveRecord.expiryDate)
                        : "—";
                      return (
                        <td key={it.code} className="px-3 py-2.5 whitespace-nowrap">
                          <div className="space-y-0.5">
                            <EtStatusBadge status={ie?.status || "Not Uploaded"} size="xs" />
                            <div className="text-[10px] text-slate-400">{exp}</div>
                          </div>
                        </td>
                      );
                    })}
                    {visibleColIds.has("overall") && <td className="px-4 py-2.5 whitespace-nowrap"><EtStatusBadge status={ev?.overallStatus} size="xs" /></td>}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {active === "expiry" && (
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-[#DFE3EB] dark:border-slate-800 sticky top-0 z-10">
              <tr>
                {visibleColIds.has("entity") && <th className="px-4 py-2.5">Entity</th>}
                {visibleColIds.has("item") && <th className="px-3 py-2.5">Item</th>}
                {visibleColIds.has("expiryDate") && <th className="px-3 py-2.5">Expiry Date</th>}
                {visibleColIds.has("daysLeft") && <th className="px-4 py-2.5">Days Left</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {expiryRows.slice(sliceStart, sliceEnd).map((r, i) => (
                <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {visibleColIds.has("entity") && <td className="px-4 py-2.5 font-semibold">{r.entity}</td>}
                  {visibleColIds.has("item") && <td className="px-3 py-2.5">{r.item}</td>}
                  {visibleColIds.has("expiryDate") && <td className="px-3 py-2.5">{formatDateDisplay(r.expiryDate)}</td>}
                  {visibleColIds.has("daysLeft") && (
                    <td className={cn("px-4 py-2.5 font-semibold", r.daysLeft < 0 ? "text-rose-600" : r.daysLeft <= 30 ? "text-amber-700" : "text-emerald-700")}>
                      {r.daysLeft < 0 ? `${r.daysLeft}d (overdue)` : `${r.daysLeft}d`}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {active === "approval" && (
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap sticky top-0 z-10">
              <tr>
                {visibleColIds.has("entity") && <th className="px-4 py-2.5">Entity</th>}
                {visibleColIds.has("item") && <th className="px-3 py-2.5">Item</th>}
                {visibleColIds.has("changed") && <th className="px-3 py-2.5">Changed By / Time</th>}
                {visibleColIds.has("decision") && <th className="px-3 py-2.5">Decision By / Time</th>}
                {visibleColIds.has("comments") && <th className="px-4 py-2.5">Comments</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {companyAudits.slice(sliceStart, sliceEnd).map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {visibleColIds.has("entity") && (
                    <td className="px-4 py-2.5 font-semibold whitespace-nowrap">
                      {l.entityType === "vehicle" ? <EtLicensePlate>{l.entityLabel}</EtLicensePlate> : l.entityLabel}
                    </td>
                  )}
                  {visibleColIds.has("item") && (
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className="font-medium text-slate-800 dark:text-slate-100">{l.itemName}</span>
                      <span className="ml-1.5 text-[10px] text-slate-400">({l.action})</span>
                    </td>
                  )}
                  {visibleColIds.has("changed") && (
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      <div>{l.changedBy}</div>
                      <div className="text-[10px] text-slate-400">{formatDateTimeDisplay(l.changedTime)}</div>
                    </td>
                  )}
                  {visibleColIds.has("decision") && (
                    <td className="px-3 py-2.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {l.actionBy && l.actionBy !== "—" ? (
                        <>
                          <div>{l.actionBy}</div>
                          <div className="text-[10px] text-slate-400">{formatDateTimeDisplay(l.actionTime)}</div>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                  )}
                  {visibleColIds.has("comments") && <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{l.comments || "—"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {active === "ehs" && (
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-[#DFE3EB] dark:border-slate-800 sticky top-0 z-10">
              <tr>
                {visibleColIds.has("vehicle") && <th className="px-4 py-2.5">Vehicle</th>}
                {visibleColIds.has("auditDate") && <th className="px-3 py-2.5">Audit Date</th>}
                {visibleColIds.has("auditor") && <th className="px-3 py-2.5">Auditor</th>}
                {visibleColIds.has("result") && <th className="px-3 py-2.5">Result</th>}
                {visibleColIds.has("failedItems") && <th className="px-4 py-2.5">Failed Items</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {companyEhs.slice(sliceStart, sliceEnd).map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {visibleColIds.has("vehicle") && <td className="px-4 py-2.5"><EtLicensePlate>{a.vehicleRegNo}</EtLicensePlate></td>}
                  {visibleColIds.has("auditDate") && <td className="px-3 py-2.5">{formatDateDisplay(a.auditDate)}</td>}
                  {visibleColIds.has("auditor") && <td className="px-3 py-2.5">{a.auditorName}</td>}
                  {visibleColIds.has("result") && <td className="px-3 py-2.5"><EtStatusBadge status={a.result} size="xs" /></td>}
                  {visibleColIds.has("failedItems") && (
                    <td className="px-4 py-2.5 text-rose-700 dark:text-rose-300">
                      {(a.responses || [])
                        .filter((r) => !r.passed)
                        .map((r) => r.label)
                        .join(", ") || "—"}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {active === "override" && (
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap sticky top-0 z-10">
              <tr>
                {visibleColIds.has("trip") && <th className="px-4 py-2.5">Trip</th>}
                {visibleColIds.has("driverVehicle") && <th className="px-3 py-2.5">Driver / Vehicle</th>}
                {visibleColIds.has("reasons") && <th className="px-3 py-2.5">Reasons</th>}
                {visibleColIds.has("overriddenBy") && <th className="px-3 py-2.5">Overridden By</th>}
                {visibleColIds.has("time") && <th className="px-4 py-2.5">Time</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
              {companyOverrides.slice(sliceStart, sliceEnd).map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  {visibleColIds.has("trip") && <td className="px-4 py-2.5 font-bold whitespace-nowrap">{o.tripId}</td>}
                  {visibleColIds.has("driverVehicle") && (
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <div className="font-medium">{o.driverLabel}</div>
                      <div className="mt-0.5"><EtLicensePlate>{o.vehicleLabel}</EtLicensePlate></div>
                    </td>
                  )}
                  {visibleColIds.has("reasons") && (
                    <td className="px-3 py-2.5 max-w-[300px]">
                      <div className="text-rose-700 dark:text-rose-300">{o.reasons}</div>
                      <div className="text-slate-600 dark:text-slate-300 italic mt-0.5">Override: "{o.reason}"</div>
                    </td>
                  )}
                  {visibleColIds.has("overriddenBy") && <td className="px-3 py-2.5 whitespace-nowrap">{o.overriddenBy}</td>}
                  {visibleColIds.has("time") && <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">{formatDateTimeDisplay(o.timestamp)}</td>}
                </tr>
              ))}
              {companyOverrides.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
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
