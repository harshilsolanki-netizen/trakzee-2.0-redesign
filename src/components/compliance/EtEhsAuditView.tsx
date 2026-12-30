import React, { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  History,
  Lock,
  Play,
  Search,
  ShieldCheck,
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
import { formatDateDisplay, formatDateTimeDisplay } from "@/lib/etComplianceEngine";
import { EtDetailDrawer, EtLicensePlate, EtStatusBadge } from "@/components/compliance/EtComplianceUi";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import { ET_COMPANIES, type EtEhsAuditRecord, type EtEhsChecklistItem } from "@/data/etComplianceData";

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

  const [search, setSearch] = useState("");
  const [selectedVehicleId, setSelectedVehicleId] = useState(
    companyVehicles[1]?.id || companyVehicles[0]?.id || "",
  );
  const [activeTab, setActiveTab] = useState<"audit" | "history">("audit");
  const [checking, setChecking] = useState(false);
  const [location, setLocation] = useState("Hinjewadi Phase 2 Gate 3");
  const [driverId, setDriverId] = useState(companyDrivers[0]?.id || "");
  const [odometer, setOdometer] = useState("68240");
  const [responses, setResponses] = useState<Record<string, boolean>>({});
  const [selectedHistoryAudit, setSelectedHistoryAudit] = useState<EtEhsAuditRecord | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPageSize, setHistoryPageSize] = useState(20);

  const filteredVehicles = useMemo(() => {
    if (!search.trim()) return companyVehicles;
    const q = search.toLowerCase();
    return companyVehicles.filter((v) =>
      `${v.registrationNo} ${v.vehicleType} ${v.transporter}`.toLowerCase().includes(q),
    );
  }, [companyVehicles, search]);

  const vehicle = companyVehicles.find((v) => v.id === selectedVehicleId) || companyVehicles[0];
  const vehEval = vehicle ? vehicleEvals[vehicle.id] : null;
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
    const last = vehEval?.ehsSummary?.latestAudit;
    if (!last) return new Set<string>();
    return new Set((last.responses || []).filter((r) => !r.passed).map((r) => r.itemId));
  }, [vehEval]);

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

  const handleBeginChecking = () => {
    if (!permissions.performEhs) {
      toast.error("Your role does not have permission to perform EHS Audits.");
      return;
    }
    setResponses({});
    setChecking(true);
  };

  const answeredCount = enabledItems.filter((it) => responses[it.id] !== undefined).length;
  const failedMandatory = enabledItems.filter((it) => it.isMandatory && responses[it.id] === false);
  const allAnswered = answeredCount === enabledItems.length;
  const computedResult = failedMandatory.length > 0 ? "Failed" : allAnswered ? "Passed" : "Incomplete";

  const handleSubmit = () => {
    if (!vehicle) return;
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
      vehicleId: vehicle.id,
      vehicleRegNo: vehicle.registrationNo,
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
    setChecking(false);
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
    <div className="space-y-3">
      {!permissions.performEhs && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl px-4 py-2 text-xs text-amber-900 dark:text-amber-300 flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Only <strong>EHS Auditor</strong> (or Admin if granted) can submit EHS Audits. History remains viewable.
          </span>
        </div>
      )}

      {/* Trakzee Underline Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE3EB] dark:border-slate-800">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab("audit")}
            className={cn(
              "inline-flex items-center gap-1.5 pb-2.5 pt-1 text-xs font-semibold cursor-pointer border-b-2 transition-colors",
              activeTab === "audit"
                ? "text-[#0089FF] border-[#0089FF]"
                : "text-slate-500 border-transparent hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Perform EHS Audit
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={cn(
              "inline-flex items-center gap-1.5 pb-2.5 pt-1 text-xs font-semibold cursor-pointer border-b-2 transition-colors",
              activeTab === "history"
                ? "text-[#0089FF] border-[#0089FF]"
                : "text-slate-500 border-transparent hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            <History className="w-3.5 h-3.5" />
            Audit History ({companyAudits.length})
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-3 pb-2 text-xs text-slate-500">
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
            <DropdownMenuContent align="end" className="w-64 text-xs p-1 rounded-lg z-50">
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
          <span>
            EHS Validity: <strong className="text-slate-700 dark:text-slate-200">{companyConfig.ehs.validityDays} days</strong>
          </span>
        </div>
      </div>

      {activeTab === "audit" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Panel: Vehicle Selection */}
          <div className="lg:col-span-4 rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
            <div className="px-3.5 py-2.5 bg-[#EAF0F6]/70 dark:bg-slate-800/80 border-b border-[#DFE3EB] dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-100">
              Select Vehicle
            </div>
            <div className="p-3 space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search vehicle reg. no..."
                  className="w-full h-8 pl-8 pr-3 text-xs border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 rounded-md"
                />
              </div>
              <div className="max-h-52 overflow-y-auto divide-y divide-[#EFF2F7] dark:divide-slate-800 border border-[#DFE3EB] dark:border-slate-800 rounded-lg">
                {filteredVehicles.map((v) => {
                  const ev = vehicleEvals[v.id];
                  const active = v.id === vehicle?.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVehicleId(v.id);
                        setChecking(false);
                      }}
                      className={cn(
                        "w-full px-3 py-2 text-left text-xs flex items-center justify-between transition cursor-pointer",
                        active ? "bg-sky-50/80 dark:bg-sky-950/40 border-l-4 border-[#0089FF]" : "hover:bg-slate-50 dark:hover:bg-slate-800/40",
                      )}
                    >
                      <div>
                        <div className="font-semibold text-slate-800 dark:text-slate-100">{v.registrationNo}</div>
                        <div className="text-[10px] text-slate-500">
                          {v.vehicleType} • {v.transporter}
                        </div>
                      </div>
                      <EtStatusBadge status={ev?.ehsSummary?.status || "Not Done"} size="xs" />
                    </button>
                  );
                })}
              </div>

              {vehicle && (
                <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/60 border border-[#DFE3EB] dark:border-slate-700 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <EtLicensePlate>{vehicle.registrationNo}</EtLicensePlate>
                    <EtStatusBadge status={vehEval?.ehsSummary?.status || "Not Done"} size="xs" />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div><span className="text-slate-400">Type:</span> <span className="font-medium">{vehicle.vehicleType}</span></div>
                    <div><span className="text-slate-400">Branch:</span> <span className="font-medium">{vehicle.branch}</span></div>
                    <div><span className="text-slate-400">Transporter:</span> <span className="font-medium">{vehicle.transporter}</span></div>
                    <div><span className="text-slate-400">Overall:</span> <EtStatusBadge status={vehEval?.overallStatus} size="xs" /></div>
                  </div>
                  <div className="pt-2 border-t border-[#DFE3EB] dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
                    {vehEval?.ehsSummary?.latestAudit ? (
                      <>
                        Last Audit: <strong>{formatDateDisplay(vehEval.ehsSummary.latestAudit.auditDate)}</strong> by{" "}
                        {vehEval.ehsSummary.latestAudit.auditorName}
                        <br />
                        Valid Till: <strong>{formatDateDisplay(vehEval.ehsSummary.validTill)}</strong>
                        {lastFailedItemIds.size > 0 && (
                          <div className="mt-1.5 text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1 flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>{lastFailedItemIds.size} item(s) failed in the last audit (highlighted).</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-slate-500">No previous EHS audit recorded for this vehicle.</span>
                    )}
                  </div>

                  {!checking && (
                    <button
                      type="button"
                      onClick={handleBeginChecking}
                      disabled={!permissions.performEhs}
                      className="w-full h-8 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Begin Checking
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Checklist */}
          <div className="lg:col-span-8 rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
            <div className="px-4 py-2.5 bg-[#EAF0F6]/70 dark:bg-slate-800/80 border-b border-[#DFE3EB] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                EHS Inspection Checklist
                {checking && (
                  <span className="ml-2 font-medium text-slate-500">
                    ({answeredCount}/{enabledItems.length})
                  </span>
                )}
              </h3>
              {checking && computedResult !== "Incomplete" && (
                <EtStatusBadge status={computedResult} size="sm" />
              )}
            </div>

            {!checking ? (
              <div className="p-10 text-center space-y-2 text-xs text-slate-500">
                <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto" />
                <div className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
                  Ready to audit {vehicle?.registrationNo}
                </div>
                <p>Click &ldquo;Begin Checking&rdquo; on the left panel to start.</p>
              </div>
            ) : (
              <div className="p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8FAFC] dark:bg-slate-800/60 rounded-xl border border-[#DFE3EB] dark:border-slate-700 p-3 text-xs">
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Audit Location *</label>
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full h-8 px-2.5 border border-[#DFE3EB] dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Driver Present</label>
                    <SelectDropdown
                      value={driverId}
                      options={companyDrivers.map((d) => ({ value: d.id, label: d.name }))}
                      onChange={setDriverId}
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-200 mb-1">Odometer (km) *</label>
                    <input
                      type="number"
                      value={odometer}
                      onChange={(e) => setOdometer(e.target.value)}
                      className="w-full h-8 px-2.5 border border-[#DFE3EB] dark:border-slate-700 rounded-md bg-white dark:bg-slate-800"
                    />
                  </div>
                </div>

                {failedMandatory.length > 0 && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong>Audit will be marked FAILED (non-overridable mandatory safety requirement)</strong>
                      <div className="text-[11px] mt-0.5">
                        Failed mandatory item(s): {failedMandatory.map((i) => i.label).join(", ")}
                      </div>
                    </div>
                  </div>
                )}

                <div className="border border-[#DFE3EB] dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-[#DFE3EB] dark:divide-slate-800">
                  {modules.map(([modName, modItems]) => (
                    <div key={modName}>
                      <div className="px-3.5 py-2 bg-[#EAF0F6]/60 dark:bg-slate-800/70 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200">
                        <span>{modName}</span>
                        <span className="text-[11px] font-normal text-slate-500">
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
                                "p-3 flex flex-wrap items-center justify-between gap-3",
                                prevFailed && "bg-amber-50/70 dark:bg-amber-950/20 border-l-4 border-amber-500",
                              )}
                            >
                              <div className="flex-1 min-w-[220px]">
                                <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 flex flex-wrap items-center gap-1.5">
                                  <span>{it.label}</span>
                                  {it.isMandatory && <span className="text-rose-600 font-bold">*</span>}
                                  {prevFailed && (
                                    <span className="px-1.5 py-0.5 rounded bg-amber-200 text-amber-900 text-[9px] font-bold uppercase">
                                      Failed Last Audit
                                    </span>
                                  )}
                                </div>
                                {it.hint && <div className="text-[11px] text-slate-500 mt-0.5">{it.hint}</div>}
                              </div>

                              <div className="inline-flex rounded-md border border-[#DFE3EB] dark:border-slate-700 overflow-hidden shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setResponses((p) => ({ ...p, [it.id]: true }))}
                                  className={cn(
                                    "inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold transition cursor-pointer",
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
                                    "inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border-l border-[#DFE3EB] dark:border-slate-700 transition cursor-pointer",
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

                <div className="flex items-center justify-between pt-2 border-t border-[#EFF2F7] dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setChecking(false)}
                    className="h-8 px-3.5 rounded-md border border-[#DFE3EB] text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel Audit
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    className={cn(
                      "h-8 px-5 rounded-md text-white text-xs font-semibold cursor-pointer",
                      failedMandatory.length > 0 ? "bg-rose-600 hover:bg-rose-700" : "bg-[#0089FF] hover:bg-[#0070d6]",
                    )}
                  >
                    Submit EHS Audit {computedResult !== "Incomplete" ? `(${computedResult})` : ""}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden flex flex-col">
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

      <EtDetailDrawer
        open={Boolean(selectedHistoryAudit)}
        onClose={() => setSelectedHistoryAudit(null)}
        title={selectedHistoryAudit ? `EHS Audit — ${selectedHistoryAudit.vehicleRegNo}` : ""}
        headerExtra={selectedHistoryAudit && <EtStatusBadge status={selectedHistoryAudit.result} size="xs" />}
        width="lg"
        footer={
          <div className="flex w-full justify-end">
            <button
              type="button"
              onClick={() => setSelectedHistoryAudit(null)}
              className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
          </div>
        }
      >
        {selectedHistoryAudit && (
          <div className="space-y-4 text-xs">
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
        )}
      </EtDetailDrawer>
    </div>
  );
}
