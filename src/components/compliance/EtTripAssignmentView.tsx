import React, { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  AlertTriangle,
  Ban,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  PlayCircle,
  Route,
  Settings,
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
import { evaluateTripAssignmentCheck, exportToCsv, formatDateTimeDisplay } from "@/lib/etComplianceEngine";
import { EtDetailDrawer, EtLicensePlate, EtStatusBadge } from "@/components/compliance/EtComplianceUi";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import { ET_COMPANIES } from "@/data/etComplianceData";
import type { EtTripCheckResult } from "@/lib/etComplianceEngine";

interface AssignedTripRow {
  tripId: string;
  route: string;
  driverName: string;
  vehicleRegNo: string;
  status: string;
  startedAt: string;
}

export function EtTripAssignmentView({
  onNavigate,
}: {
  onNavigate?: (view: EtComplianceView) => void;
}) {
  const routerNavigate = useNavigate();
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
      vehicleRegNo: "MH-12-AB-1234",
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

  const handleRunCheck = (actionType: string) => {
    setOverrideReason("");
    setCheckResult({ actionType, data: liveCheck });
    if (liveCheck.outcome === "Allow") {
      setAssignedTrips((prev) => [
        {
          tripId,
          route: routeLabel,
          driverName: driver?.name || "",
          vehicleRegNo: vehicle?.registrationNo || "",
          status: actionType === "Start Duty" ? "Running" : "Tripsheet Generated",
          startedAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      toast.success(`${actionType} succeeded for ${tripId} (${driver?.name} / ${vehicle?.registrationNo}).`);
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
        vehicleRegNo: vehicle?.registrationNo || "",
        status: `${checkResult.actionType} (Overridden)`,
        startedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setCheckResult(null);
    setOverrideReason("");
  };

  return (
    <div className="space-y-3">
      {/* Trakzee Quick Filter & Enforcement Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2 border-b border-[#EFF2F7] dark:border-slate-800 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-300">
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
            <span className="text-slate-500">Driver:</span>
            <EtStatusBadge status={companyConfig.driverSettings.enforcementMode} size="xs" />
          </div>

          <span className="text-slate-300 dark:text-slate-700">|</span>

          <div className="flex items-center gap-1.5">
            <Car className="w-3.5 h-3.5 text-[#0089FF]" />
            <span className="text-slate-500">Vehicle:</span>
            <EtStatusBadge status={companyConfig.vehicleSettings.enforcementMode} size="xs" />
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (onNavigate) onNavigate("config");
            routerNavigate({ to: "/setting", search: { tab: "et_compliance_config" } });
          }}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold hover:border-[#0089FF] hover:text-[#0089FF] cursor-pointer shadow-2xs"
        >
          <Settings className="w-3.5 h-3.5 text-[#0089FF]" />
          Configure Enforcement
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Main Assignment Card */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
            <div className="px-4 py-2.5 bg-[#EAF0F6]/70 dark:bg-slate-800/80 border-b border-[#DFE3EB] dark:border-slate-800 flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-100">
              <Route className="w-4 h-4 text-[#0089FF]" />
              Route / Trip Assignment &amp; Duty Start Compliance Check
            </div>

            <div className="p-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Trip ID</label>
                  <input
                    value={tripId}
                    onChange={(e) => setTripId(e.target.value)}
                    className="w-full h-8 px-3 border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Route / Shift</label>
                  <input
                    value={routeLabel}
                    onChange={(e) => setRouteLabel(e.target.value)}
                    className="w-full h-8 px-3 border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-200">
                    Select Driver
                  </label>
                  <SelectDropdown
                    value={driver?.id || ""}
                    options={activeDrivers.map((d) => ({
                      value: d.id,
                      label: `${statusSymbol(driverEvals[d.id]?.overallStatus)} ${d.name} (${driverEvals[d.id]?.overallStatus || "Unknown"})`,
                    }))}
                    onChange={setSelectedDriverId}
                  />
                  {driverEval && driver && (
                    <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#DFE3EB] dark:border-slate-700 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">{driver.name}</span>
                        <EtStatusBadge status={driverEval.overallStatus} size="xs" />
                      </div>
                      {driverEval.reasons.length > 0 ? (
                        <ul className="text-[11px] text-rose-700 dark:text-rose-300 space-y-0.5 list-disc list-inside">
                          {driverEval.reasons.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                          All mandatory driver checks compliant.
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-200">
                    Select Vehicle
                  </label>
                  <SelectDropdown
                    value={vehicle?.id || ""}
                    options={activeVehicles.map((v) => ({
                      value: v.id,
                      label: `${statusSymbol(vehicleEvals[v.id]?.overallStatus)} ${v.registrationNo} • ${v.vehicleType} (${vehicleEvals[v.id]?.overallStatus || "Unknown"})`,
                    }))}
                    onChange={setSelectedVehicleId}
                  />
                  {vehicleEval && vehicle && (
                    <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#DFE3EB] dark:border-slate-700 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <EtLicensePlate>{vehicle.registrationNo}</EtLicensePlate>
                        <EtStatusBadge status={vehicleEval.overallStatus} size="xs" />
                      </div>
                      {vehicleEval.reasons.length > 0 ? (
                        <ul className="text-[11px] text-rose-700 dark:text-rose-300 space-y-0.5 list-disc list-inside">
                          {vehicleEval.reasons.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                          All mandatory vehicle &amp; EHS checks compliant.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#EFF2F7] dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Predicted Outcome:</span>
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
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRunCheck("Assign & Generate Tripsheet")}
                    className="h-8 px-4 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white font-semibold cursor-pointer"
                  >
                    Assign &amp; Generate Tripsheet
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRunCheck("Start Duty")}
                    className="h-8 px-3.5 rounded-md border border-[#0089FF] text-[#0089FF] hover:bg-sky-50 font-semibold cursor-pointer"
                  >
                    Check at Start Duty
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden text-xs">
            <div className="px-4 py-2.5 bg-[#EAF0F6]/70 dark:bg-slate-800/80 border-b border-[#DFE3EB] dark:border-slate-800 flex items-center gap-2">
              <PlayCircle className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-800 dark:text-slate-100">
                Running Trips
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap">
                  <tr>
                    <th className="px-3 py-2">Trip ID</th>
                    <th className="px-3 py-2">Route</th>
                    <th className="px-3 py-2">Driver</th>
                    <th className="px-3 py-2">Vehicle</th>
                    <th className="px-3 py-2">Started At</th>
                    <th className="px-3 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
                  {assignedTrips.map((t, i) => (
                    <tr key={`${t.tripId}-${i}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-3 py-2 font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                        {t.tripId}
                      </td>
                      <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{t.route}</td>
                      <td className="px-3 py-2 text-slate-700 dark:text-slate-200 whitespace-nowrap">{t.driverName}</td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <EtLicensePlate>{t.vehicleRegNo}</EtLicensePlate>
                      </td>
                      <td className="px-3 py-2 text-slate-500 whitespace-nowrap">{formatDateTimeDisplay(t.startedAt)}</td>
                      <td className="px-3 py-2 whitespace-nowrap">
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePaginationBar
              page={1}
              pageSize={10}
              totalRows={assignedTrips.length}
              onPageChange={() => {}}
              onExport={() =>
                exportToCsv(
                  `running_trips_${companyId}.csv`,
                  ["Trip ID", "Route", "Driver", "Vehicle", "Started At", "Status"],
                  assignedTrips.map((t) => [
                    t.tripId,
                    t.route,
                    t.driverName,
                    t.vehicleRegNo,
                    formatDateTimeDisplay(t.startedAt),
                    t.status,
                  ]),
                )
              }
              showReset={false}
              downloadLabel="Download"
              className="border-t border-[#EFF2F7] dark:border-slate-800"
            />
          </div>
        </div>

        {/* Right Panel: Recent Assignment Overrides */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs text-xs space-y-2">
            <h4 className="font-bold text-slate-800 dark:text-slate-100">
              Recent Warn Overrides ({overrideLog.filter((o) => o.companyId === company.id).length})
            </h4>
            {overrideLog
              .filter((o) => o.companyId === company.id)
              .slice(0, 3)
              .map((o) => (
                <div key={o.id} className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-0.5 text-[11px]">
                  <div className="font-semibold text-amber-950 dark:text-amber-200">
                    {o.tripId} — {o.driverLabel} / {o.vehicleLabel}
                  </div>
                  <div className="text-amber-800 dark:text-amber-300 italic">"{o.reason}"</div>
                  <div className="text-[10px] text-amber-700 dark:text-amber-400">
                    By {o.overriddenBy} • {formatDateTimeDisplay(o.timestamp)}
                  </div>
                </div>
              ))}
            {overrideLog.filter((o) => o.companyId === company.id).length === 0 && (
              <div className="text-slate-400 text-[11px]">No overrides logged yet.</div>
            )}
          </div>
        </div>
      </div>

      <EtDetailDrawer
        open={Boolean(checkResult && checkResult.data.outcome === "Block")}
        onClose={() => setCheckResult(null)}
        title={checkResult ? `${checkResult.actionType} — Blocked` : ""}
        width="md"
        headerExtra={<EtStatusBadge status="Block" size="xs" />}
        footer={
          <div className="flex w-full justify-end">
            <button
              type="button"
              onClick={() => setCheckResult(null)}
              className="h-8 px-4 rounded-md bg-rose-600 text-white text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        }
      >
        {checkResult && (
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
        )}
      </EtDetailDrawer>

      <EtDetailDrawer
        open={Boolean(checkResult && checkResult.data.outcome === "Warn")}
        onClose={() => setCheckResult(null)}
        title={checkResult ? `${checkResult.actionType} — Warning` : ""}
        width="md"
        headerExtra={<EtStatusBadge status="Warn" size="xs" />}
        footer={
          <>
            <button
              type="button"
              onClick={() => setOverrideReason("")}
              className="h-8 px-3.5 rounded-md border border-[#DFE3EB] bg-white text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Reset
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCheckResult(null)}
                className="h-8 px-3.5 rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmOverride}
                className="h-8 px-4 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer"
              >
                Continue &amp; Log Override
              </button>
            </div>
          </>
        }
      >
        {checkResult && (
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
              <label className="block font-semibold text-slate-700 mb-1">Override Reason *</label>
              <textarea
                rows={3}
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="e.g. Approved by Operations Head for urgent drop..."
                className="w-full px-3 py-2 border border-[#DFE3EB] rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>
        )}
      </EtDetailDrawer>
    </div>
  );
}
