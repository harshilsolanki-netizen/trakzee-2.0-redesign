import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  History,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useEtCompliance, type EtComplianceView } from "@/compliance/EtComplianceContext";
import {
  evaluateTripAssignmentCheck,
  exportToCsv,
  formatDateTimeDisplay,
  type EtTripCheckResult,
} from "@/lib/etComplianceEngine";
import {
  EtDetailDrawer,
  EtFieldSearchBar,
  EtLicensePlate,
  EtStatusBadge,
} from "@/components/compliance/EtComplianceUi";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import { ET_COMPANIES } from "@/data/etComplianceData";

interface AssignedTripRow {
  tripId: string;
  route: string;
  driverName: string;
  driverId: string;
  vehicleRegNo: string;
  vehicleId: string;
  status: string;
  startedAt: string;
}

export function EtTripAssignmentView(_props: {
  onNavigate?: (view: EtComplianceView) => void;
}) {
  const {
    companyVehicles,
    companyDrivers,
    vehicleEvals,
    driverEvals,
    companyConfig,
    overrideLog,
    company,
    companyId,
    setCompanyId,
    handleLogOverride,
  } = useEtCompliance();

  const [searchField, setSearchField] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [assignDrawerOpen, setAssignDrawerOpen] = useState(false);
  const [overridesDrawerOpen, setOverridesDrawerOpen] = useState(false);

  const [tripId, setTripId] = useState("TR-2041");
  const [routeLabel, setRouteLabel] = useState("Hinjewadi Phase 2 — Morning Shift (08:30 AM)");
  const [selectedDriverId, setSelectedDriverId] = useState(
    companyDrivers[2]?.id || companyDrivers[0]?.id || "",
  );
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    companyVehicles[1]?.id || companyVehicles[0]?.id || "",
  );
  const [checkResult, setCheckResult] = useState<{
    actionType: string;
    data: EtTripCheckResult;
  } | null>(null);
  const [overrideReason, setOverrideReason] = useState("");

  const [assignedTrips, setAssignedTrips] = useState<AssignedTripRow[]>([
    {
      tripId: "TR-2035",
      route: "Kharadi EON — Shift A",
      driverName: "Ramesh Verma",
      driverId: companyDrivers[0]?.id || "",
      vehicleRegNo: "MH-12-AB-1234",
      vehicleId: companyVehicles[0]?.id || "",
      status: "Running",
      startedAt: "2026-12-28T07:15:00Z",
    },
  ]);

  const activeVehicles = companyVehicles.filter((v) => v.isActive);
  const activeDrivers = companyDrivers.filter((d) => d.isActive);

  const statusSymbol = (st?: string) =>
    st === "Compliant" ? "✓" : st === "Non-Compliant" ? "✕" : st ? "⚠" : "";

  const driver = activeDrivers.find((d) => d.id === selectedDriverId) || activeDrivers[0];
  const vehicle = activeVehicles.find((v) => v.id === selectedVehicleId) || activeVehicles[0];
  const driverEval = driver ? driverEvals[driver.id] : undefined;
  const vehicleEval = vehicle ? vehicleEvals[vehicle.id] : undefined;

  const liveCheck = evaluateTripAssignmentCheck({
    driverEval,
    vehicleEval,
    driverSettings: companyConfig.driverSettings,
    vehicleSettings: companyConfig.vehicleSettings,
  });

  const companyOverrides = useMemo(
    () => overrideLog.filter((o) => o.companyId === company.id),
    [overrideLog, company.id],
  );

  const filteredTrips = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return assignedTrips;
    return assignedTrips.filter((t) => {
      if (searchField === "tripId") return t.tripId.toLowerCase().includes(q);
      if (searchField === "route") return t.route.toLowerCase().includes(q);
      if (searchField === "driver") return t.driverName.toLowerCase().includes(q);
      if (searchField === "vehicle") return t.vehicleRegNo.toLowerCase().includes(q);
      return `${t.tripId} ${t.route} ${t.driverName} ${t.vehicleRegNo} ${t.status}`
        .toLowerCase()
        .includes(q);
    });
  }, [assignedTrips, search, searchField]);

  const pagedTrips = useMemo(() => {
    const safePage = Math.min(page, Math.max(1, Math.ceil(filteredTrips.length / pageSize)));
    const start = (safePage - 1) * pageSize;
    return filteredTrips.slice(start, start + pageSize);
  }, [filteredTrips, page, pageSize]);

  const openAssignDrawer = (prefill?: AssignedTripRow) => {
    setCheckResult(null);
    setOverrideReason("");
    if (prefill) {
      setTripId(prefill.tripId);
      setRouteLabel(prefill.route);
      if (prefill.driverId) setSelectedDriverId(prefill.driverId);
      if (prefill.vehicleId) setSelectedVehicleId(prefill.vehicleId);
    }
    setAssignDrawerOpen(true);
  };

  const handleRunCheck = (actionType: string) => {
    setOverrideReason("");
    if (liveCheck.outcome === "Allow") {
      setAssignedTrips((prev) => [
        {
          tripId,
          route: routeLabel,
          driverName: driver?.name || "",
          driverId: driver?.id || "",
          vehicleRegNo: vehicle?.registrationNo || "",
          vehicleId: vehicle?.id || "",
          status: actionType === "Start Duty" ? "Running" : "Tripsheet Generated",
          startedAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      toast.success(
        `${actionType} succeeded for ${tripId} (${driver?.name} / ${vehicle?.registrationNo}).`,
      );
      setCheckResult(null);
      setAssignDrawerOpen(false);
    } else {
      setCheckResult({ actionType, data: liveCheck });
    }
  };

  const handleConfirmOverride = () => {
    if (!checkResult) return;
    if (!overrideReason.trim()) {
      toast.error("Please enter an override reason to continue.");
      return;
    }
    handleLogOverride({
      tripId,
      driverLabel: driver?.name || "",
      vehicleLabel: vehicle?.registrationNo || "",
      reasons: checkResult.data.warnReasons.join("; "),
      reason: overrideReason.trim(),
    });
    setAssignedTrips((prev) => [
      {
        tripId,
        route: routeLabel,
        driverName: driver?.name || "",
        driverId: driver?.id || "",
        vehicleRegNo: vehicle?.registrationNo || "",
        vehicleId: vehicle?.id || "",
        status: `${checkResult.actionType} (Overridden)`,
        startedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setCheckResult(null);
    setOverrideReason("");
    setAssignDrawerOpen(false);
  };

  const handleExportTrips = () => {
    exportToCsv(
      `trip_assignment_check_${companyId}.csv`,
      ["Trip ID", "Route", "Driver", "Driver Status", "Vehicle", "Vehicle Status", "Started At", "Status"],
      filteredTrips.map((t) => [
        t.tripId,
        t.route,
        t.driverName,
        driverEvals[t.driverId]?.overallStatus || "—",
        t.vehicleRegNo,
        vehicleEvals[t.vehicleId]?.overallStatus || "—",
        formatDateTimeDisplay(t.startedAt),
        t.status,
      ]),
    );
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 h-full space-y-3">
      {/* Trakzee Report Quick Filter & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs shrink-0">
        <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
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
                  onClick={() => setCompanyId(c.id)}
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

          <div className="flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-[#0089FF]" />
            <span className="text-slate-500">Driver Enforcement:</span>
            <EtStatusBadge status={companyConfig.driverSettings.enforcementMode} size="xs" />
          </div>

          <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">|</span>

          <div className="hidden sm:flex items-center gap-1.5">
            <Car className="w-3.5 h-3.5 text-[#0089FF]" />
            <span className="text-slate-500">Vehicle Enforcement:</span>
            <EtStatusBadge status={companyConfig.vehicleSettings.enforcementMode} size="xs" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <EtFieldSearchBar
            fields={[
              { id: "tripId", label: "Trip ID" },
              { id: "route", label: "Route" },
              { id: "driver", label: "Driver" },
              { id: "vehicle", label: "Vehicle" },
            ]}
            selectedField={searchField}
            onSelectField={setSearchField}
            query={search}
            onQueryChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
          />

          <button
            type="button"
            onClick={() => setOverridesDrawerOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0089FF] hover:text-[#0089FF] cursor-pointer shadow-2xs"
          >
            <History className="h-3.5 w-3.5 text-amber-500" />
            <span>Overrides ({companyOverrides.length})</span>
          </button>

          <button
            type="button"
            onClick={() => openAssignDrawer()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white cursor-pointer shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Assign / Check Trip</span>
          </button>
        </div>
      </div>

      {/* Full-Height Report Table Card */}
      <div className="flex-1 min-h-0 flex flex-col rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
        <div className="flex-1 min-h-0 overflow-auto">
          {filteredTrips.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-slate-400">
              No trips matching current search.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 z-10">
                <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap">
                  <th className="px-4 py-2.5">Trip ID</th>
                  <th className="px-3 py-2.5">Route / Shift</th>
                  <th className="px-3 py-2.5">Driver</th>
                  <th className="px-3 py-2.5">Driver Compliance</th>
                  <th className="px-3 py-2.5">Vehicle</th>
                  <th className="px-3 py-2.5">Vehicle Compliance</th>
                  <th className="px-3 py-2.5">Started At</th>
                  <th className="px-3 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
                {pagedTrips.map((t, i) => {
                  const dStatus = driverEvals[t.driverId]?.overallStatus;
                  const vStatus = vehicleEvals[t.vehicleId]?.overallStatus;
                  return (
                    <tr key={`${t.tripId}-${i}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                        {t.tripId}
                      </td>
                      <td className="px-3 py-2.5 text-slate-600 dark:text-slate-300">{t.route}</td>
                      <td className="px-3 py-2.5 text-slate-700 dark:text-slate-200 font-medium whitespace-nowrap">
                        {t.driverName}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {dStatus ? <EtStatusBadge status={dStatus} size="xs" /> : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <EtLicensePlate>{t.vehicleRegNo}</EtLicensePlate>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {vStatus ? <EtStatusBadge status={vStatus} size="xs" /> : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-3 py-2.5 text-slate-500 whitespace-nowrap">
                        {formatDateTimeDisplay(t.startedAt)}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-bold border",
                            t.status === "Running"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : t.status.includes("Overridden")
                                ? "bg-amber-50 text-amber-800 border-amber-300"
                                : "bg-sky-50 text-[#0089FF] border-sky-200",
                          )}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openAssignDrawer(t)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-sky-50 dark:bg-sky-950/40 text-[#0089FF] hover:bg-[#0089FF] hover:text-white border border-sky-200 dark:border-sky-800/60 text-[11px] font-semibold transition cursor-pointer"
                        >
                          <Play className="w-3 h-3" />
                          Check Duty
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
          page={Math.min(page, Math.max(1, Math.ceil(filteredTrips.length / pageSize)))}
          pageSize={pageSize}
          totalRows={filteredTrips.length}
          pageSizeOptions={[10, 20, 50, 100]}
          onPageChange={setPage}
          onPageSizeChange={(sz) => {
            setPageSize(sz);
            setPage(1);
          }}
          onReset={() => {
            setSearch("");
            setPage(1);
          }}
          onExport={() => handleExportTrips()}
          downloadLabel="Download"
          className="border-t border-[#EFF2F7] dark:border-slate-800"
        />
      </div>

      {/* Right-Side Panel: Assign & Generate Tripsheet / Check at Start Duty */}
      <EtDetailDrawer
        open={assignDrawerOpen}
        onClose={() => {
          setAssignDrawerOpen(false);
          setCheckResult(null);
        }}
        title={
          checkResult
            ? `${checkResult.actionType} — ${checkResult.data.outcome === "Block" ? "Blocked" : "Warning"}`
            : "Route / Trip Assignment & Duty Check"
        }
        headerExtra={
          <EtStatusBadge
            status={checkResult ? checkResult.data.outcome : liveCheck.outcome}
            size="xs"
          />
        }
        width="lg"
        footer={
          checkResult ? (
            checkResult.data.outcome === "Block" ? (
              <div className="flex w-full justify-between items-center">
                <button
                  type="button"
                  onClick={() => setCheckResult(null)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFE3EB] bg-white px-4 text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAssignDrawerOpen(false);
                    setCheckResult(null);
                  }}
                  className="h-9 px-5 rounded-md bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setCheckResult(null)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFE3EB] bg-white px-4 text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirmOverride}
                  className="h-9 px-5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Continue &amp; Log Override
                </button>
              </>
            )
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setTripId("TR-2041");
                  setRouteLabel("Hinjewadi Phase 2 — Morning Shift (08:30 AM)");
                  toast.info("Form reset.");
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFE3EB] bg-white px-4 text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAssignDrawerOpen(false)}
                  className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleRunCheck("Start Duty")}
                  className="h-9 px-4 rounded-md border border-[#0089FF] text-[#0089FF] hover:bg-sky-50 text-xs font-semibold cursor-pointer"
                >
                  Check at Start Duty
                </button>
                <button
                  type="button"
                  onClick={() => handleRunCheck("Assign & Generate Tripsheet")}
                  className="h-9 px-5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer"
                >
                  Assign &amp; Generate Tripsheet
                </button>
              </div>
            </>
          )
        }
      >
        {checkResult ? (
          checkResult.data.outcome === "Block" ? (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-300 text-rose-800 flex items-start gap-2">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <div>
                  <strong>Assignment rejected in Block mode.</strong>
                  <div className="text-[11px] mt-0.5">
                    Non-Compliant, Pending Information, and Pending Approval resources cannot be assigned until resolved.
                  </div>
                </div>
              </div>
              <ul className="space-y-1.5 bg-slate-50 border border-[#DFE3EB] rounded-lg p-3 list-disc list-inside text-slate-800">
                {checkResult.data.blockReasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                <span>
                  One or more compliance warnings were found. Enter an override reason to proceed and log to the Override Report.
                </span>
              </div>
              <ul className="space-y-1 bg-slate-50 border border-[#DFE3EB] rounded-lg p-3 list-disc list-inside text-slate-800">
                {checkResult.data.warnReasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
              <div>
                <label className="block font-medium text-[#2F3542] mb-1">Override Reason *</label>
                <textarea
                  rows={3}
                  value={overrideReason}
                  onChange={(e) => setOverrideReason(e.target.value)}
                  placeholder="e.g. Approved by Operations Head for urgent drop..."
                  className="w-full px-3 py-2 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-amber-600"
                />
              </div>
            </div>
          )
        ) : (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block font-medium text-[#2F3542] mb-1">Trip ID</label>
                <input
                  value={tripId}
                  onChange={(e) => setTripId(e.target.value)}
                  className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#2F3542] mb-1">Route / Shift</label>
                <input
                  value={routeLabel}
                  onChange={(e) => setRouteLabel(e.target.value)}
                  className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block font-medium text-[#2F3542]">Select Driver</label>
                <SelectDropdown
                  value={driver?.id || ""}
                  options={activeDrivers.map((d) => ({
                    value: d.id,
                    label: `${statusSymbol(driverEvals[d.id]?.overallStatus)} ${d.name} (${driverEvals[d.id]?.overallStatus || "Unknown"})`,
                  }))}
                  onChange={setSelectedDriverId}
                />
                {driverEval && driver && (
                  <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DFE3EB] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800">{driver.name}</span>
                      <EtStatusBadge status={driverEval.overallStatus} size="xs" />
                    </div>
                    {driverEval.reasons.length > 0 ? (
                      <ul className="text-[11px] text-rose-700 space-y-0.5 list-disc list-inside">
                        {driverEval.reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-[11px] text-emerald-700">All mandatory driver checks compliant.</div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block font-medium text-[#2F3542]">Select Vehicle</label>
                <SelectDropdown
                  value={vehicle?.id || ""}
                  options={activeVehicles.map((v) => ({
                    value: v.id,
                    label: `${statusSymbol(vehicleEvals[v.id]?.overallStatus)} ${v.registrationNo} • ${v.vehicleType} (${vehicleEvals[v.id]?.overallStatus || "Unknown"})`,
                  }))}
                  onChange={setSelectedVehicleId}
                />
                {vehicleEval && vehicle && (
                  <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DFE3EB] space-y-1.5">
                    <div className="flex items-center justify-between">
                      <EtLicensePlate>{vehicle.registrationNo}</EtLicensePlate>
                      <EtStatusBadge status={vehicleEval.overallStatus} size="xs" />
                    </div>
                    {vehicleEval.reasons.length > 0 ? (
                      <ul className="text-[11px] text-rose-700 space-y-0.5 list-disc list-inside">
                        {vehicleEval.reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-[11px] text-emerald-700">
                        All mandatory vehicle &amp; EHS checks compliant.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DFE3EB] flex items-center justify-between">
              <span className="font-medium text-slate-600">Predicted Outcome:</span>
              {liveCheck.outcome === "Allow" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Allowed
                </span>
              )}
              {liveCheck.outcome === "Warn" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 font-semibold">
                  <AlertTriangle className="w-3.5 h-3.5" /> Warn (Override Req.)
                </span>
              )}
              {liveCheck.outcome === "Block" && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                  <Ban className="w-3.5 h-3.5" /> Blocked
                </span>
              )}
            </div>
          </div>
        )}
      </EtDetailDrawer>

      {/* Right-Side Panel: Warn Overrides Report List */}
      <EtDetailDrawer
        open={overridesDrawerOpen}
        onClose={() => setOverridesDrawerOpen(false)}
        title={`Warn Overrides (${companyOverrides.length})`}
        width="lg"
        footer={
          <div className="flex w-full justify-end">
            <button
              type="button"
              onClick={() => setOverridesDrawerOpen(false)}
              className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
          </div>
        }
      >
        <div className="border border-[#DFE3EB] rounded-lg overflow-x-auto text-xs">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#EAF0F6] text-[11px] font-semibold uppercase text-[#2F3542] border-b border-[#DFE3EB] whitespace-nowrap">
              <tr>
                <th className="px-3 py-2.5">Trip ID</th>
                <th className="px-3 py-2.5">Driver / Vehicle</th>
                <th className="px-3 py-2.5">Warnings</th>
                <th className="px-3 py-2.5">Override Reason</th>
                <th className="px-3 py-2.5">Overridden By</th>
                <th className="px-3 py-2.5">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7]">
              {companyOverrides.map((o) => (
                <tr key={o.id}>
                  <td className="px-3 py-2.5 font-bold whitespace-nowrap">{o.tripId}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <div className="font-medium">{o.driverLabel}</div>
                    <div className="text-[11px] text-slate-500">{o.vehicleLabel}</div>
                  </td>
                  <td className="px-3 py-2.5 text-rose-700">{o.reasons}</td>
                  <td className="px-3 py-2.5 italic text-slate-700">"{o.reason}"</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{o.overriddenBy}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-slate-500">
                    {formatDateTimeDisplay(o.timestamp)}
                  </td>
                </tr>
              ))}
              {companyOverrides.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-8 text-center text-slate-400">
                    No overrides logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </EtDetailDrawer>
    </div>
  );
}
