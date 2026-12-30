import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Car,
  History,
  Lock,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEtCompliance } from "@/compliance/EtComplianceContext";
import { formatDateTimeDisplay } from "@/lib/etComplianceEngine";
import { EtDetailDrawer, EtSettingShell } from "@/components/compliance/EtComplianceUi";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import {
  ET_COMPANIES,
  type EtCompanyConfig,
  type EtComplianceItemConfig,
  type EtEnforcementMode,
  type EtVerificationResult,
} from "@/data/etComplianceData";

export function EtComplianceConfigView() {
  const {
    companyId,
    setCompanyId,
    company,
    companyConfig,
    configHistory,
    permissions,
    handleSaveConfig,
  } = useEtCompliance();

  const [tab, setTab] = useState<"vehicle" | "driver" | "ehs" | "alerts">("vehicle");
  const [draft, setDraft] = useState<EtCompanyConfig>(() => structuredClone(companyConfig));
  const [historyOpen, setHistoryOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemCode, setNewItemCode] = useState("");
  const [newItemHasExpiry, setNewItemHasExpiry] = useState(true);
  const [newItemVerification, setNewItemVerification] = useState(false);

  const [newEhsModule, setNewEhsModule] = useState("Safety Equipment");
  const [newEhsLabel, setNewEhsLabel] = useState("");
  const [newEhsHint, setNewEhsHint] = useState("");
  const [newEhsMandatory, setNewEhsMandatory] = useState(true);

  useEffect(() => {
    setDraft(structuredClone(companyConfig));
  }, [companyConfig, company.id]);

  const readOnly = !permissions.configureRules;

  const updateItem = (
    listKey: "vehicleItems" | "driverItems",
    idx: number,
    patch: Partial<EtComplianceItemConfig>,
  ) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      next[listKey][idx] = { ...next[listKey][idx], ...patch };
      return next;
    });
  };

  const toggleFailResult = (
    listKey: "vehicleItems" | "driverItems",
    idx: number,
    resVal: EtVerificationResult,
  ) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      const curr = next[listKey][idx].failResults || [];
      next[listKey][idx].failResults = curr.includes(resVal)
        ? curr.filter((x) => x !== resVal)
        : [...curr, resVal];
      return next;
    });
  };

  const updateSettings = (
    settingsKey: "vehicleSettings" | "driverSettings",
    patch: Record<string, unknown>,
  ) => {
    setDraft((prev) => ({
      ...prev,
      [settingsKey]: { ...prev[settingsKey], ...patch },
    }));
  };

  const handleAddCustomItem = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newItemName.trim()) return;
    const code = (newItemCode.trim() || newItemName.trim().slice(0, 5))
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    const listKey = tab === "driver" ? "driverItems" : "vehicleItems";
    if (draft[listKey].some((i) => i.code === code)) {
      toast.error(`Item code "${code}" already exists.`);
      return;
    }
    setDraft((prev) => {
      const next = structuredClone(prev);
      next[listKey].push({
        code,
        name: newItemName.trim(),
        isEnabled: true,
        isMandatory: false,
        approvalRequired: true,
        daysBeforeExpiry: 0,
        failNoExpiry: newItemHasExpiry,
        failNoDocument: true,
        isVerification: newItemVerification,
        failResults: newItemVerification ? ["Failed", "Pending"] : undefined,
        hasExpiry: newItemHasExpiry,
        numberLabel: "Document Number",
        isCustom: true,
      });
      return next;
    });
    toast.info(`Added custom item "${newItemName.trim()}" — click Save to apply.`);
    setNewItemName("");
    setNewItemCode("");
    setCustomModalOpen(false);
  };

  const handleAddEhsItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEhsLabel.trim()) return;
    setDraft((prev) => {
      const next = structuredClone(prev);
      const maxOrder = next.ehs.items.reduce((m, x) => Math.max(m, x.sortOrder || 0), 0);
      next.ehs.items.push({
        id: `ehs-${Date.now()}`,
        module: newEhsModule,
        label: newEhsLabel.trim(),
        hint: newEhsHint.trim(),
        isEnabled: true,
        isMandatory: newEhsMandatory,
        sortOrder: maxOrder + 1,
      });
      return next;
    });
    setNewEhsLabel("");
    setNewEhsHint("");
  };

  const moveEhsItem = (idx: number, dir: number) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      const items = [...next.ehs.items].sort((a, b) => a.sortOrder - b.sortOrder);
      const swapIdx = idx + dir;
      if (swapIdx < 0 || swapIdx >= items.length) return prev;
      const temp = items[idx].sortOrder;
      items[idx].sortOrder = items[swapIdx].sortOrder;
      items[swapIdx].sortOrder = temp;
      next.ehs.items = items.sort((a, b) => a.sortOrder - b.sortOrder);
      return next;
    });
  };

  const handleSave = () => {
    const checklistChanged = JSON.stringify(draft.ehs.items) !== JSON.stringify(companyConfig.ehs.items);
    handleSaveConfig(draft, tab, checklistChanged);
  };

  const handleCancel = () => {
    setDraft(structuredClone(companyConfig));
    toast.info("Unsaved changes discarded.");
  };

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2 select-none">
      <div className="w-56">
        <SelectDropdown
          value={companyId}
          options={ET_COMPANIES.map((c) => ({ value: c.id, label: c.name }))}
          onChange={setCompanyId}
        />
      </div>

      {!readOnly && (tab === "vehicle" || tab === "driver") && (
        <button
          type="button"
          onClick={() => setCustomModalOpen(true)}
          className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold transition cursor-pointer shadow-xs"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          Custom Item
        </button>
      )}

      <button
        type="button"
        onClick={() => setHistoryOpen(true)}
        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#0089FF] text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
      >
        <History className="w-3.5 h-3.5" />
        Config History
      </button>
    </div>
  );

  const footer = (
    <div className="px-5 py-3 bg-[#F8FAFC] dark:bg-slate-800/60 border-t border-[#DFE3EB] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
      <div className="text-xs text-slate-500">
        Saving recalculates compliance statuses for all affected vehicles &amp; drivers immediately.
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={readOnly}
          onClick={handleCancel}
          className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-md border border-[#DFE3EB] bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Cancel
        </button>
        <button
          type="button"
          disabled={readOnly}
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 h-8 px-4 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" />
          Save &amp; Recalculate
        </button>
      </div>
    </div>
  );

  const renderEntityTab = (kind: "vehicle" | "driver") => {
    const listKey = kind === "vehicle" ? "vehicleItems" : "driverItems";
    const settingsKey = kind === "vehicle" ? "vehicleSettings" : "driverSettings";
    const items = draft[listKey];
    const settings = draft[settingsKey];

    return (
      <div className="space-y-4">
        <div className="bg-[#F8FAFC] dark:bg-slate-800/50 rounded-xl border border-[#DFE3EB] dark:border-slate-700 p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 dark:text-slate-200 block">Enforcement Mode</label>
            <div className="inline-flex rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
              {(["Off", "Warn", "Block"] as EtEnforcementMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  disabled={readOnly}
                  onClick={() => updateSettings(settingsKey, { enforcementMode: mode })}
                  className={cn(
                    "px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50",
                    settings.enforcementMode === mode
                      ? mode === "Block"
                        ? "bg-rose-600 text-white"
                        : mode === "Warn"
                          ? "bg-amber-500 text-white"
                          : "bg-[#0089FF] text-white"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100",
                  )}
                >
                  {mode}
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-500">Default is Off at go-live so operations are not halted.</p>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={settings.makerChecker}
                onChange={(e) => updateSettings(settingsKey, { makerChecker: e.target.checked })}
              />
              Maker-Checker enabled
            </label>
            <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={settings.pendingCausesNonCompliance}
                onChange={(e) => updateSettings(settingsKey, { pendingCausesNonCompliance: e.target.checked })}
              />
              Pending Approval causes Non-Compliance
            </label>
            <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={settings.rejectedCausesNonCompliance}
                onChange={(e) => updateSettings(settingsKey, { rejectedCausesNonCompliance: e.target.checked })}
              />
              Rejected causes Non-Compliance
            </label>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                disabled={readOnly}
                checked={settings.autoRejectEnabled}
                onChange={(e) => updateSettings(settingsKey, { autoRejectEnabled: e.target.checked })}
              />
              Auto System Reject after
              <input
                type="number"
                min={1}
                max={720}
                disabled={readOnly || !settings.autoRejectEnabled}
                value={settings.autoRejectHours || 48}
                onChange={(e) => updateSettings(settingsKey, { autoRejectHours: Number(e.target.value) })}
                className="w-16 px-2 py-0.5 border border-[#DFE3EB] rounded bg-white disabled:bg-slate-100"
              />
              hrs
            </label>

            {kind === "driver" && (
              <>
                <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                  <span>Max Driver Age:</span>
                  <input
                    type="number"
                    min={18}
                    max={80}
                    disabled={readOnly}
                    value={draft.driverSettings.maxAge || 60}
                    onChange={(e) => updateSettings("driverSettings", { maxAge: Number(e.target.value) })}
                    className="w-16 px-2 py-0.5 border border-[#DFE3EB] rounded bg-white disabled:bg-slate-100"
                  />
                  yrs
                </div>
                <label className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={readOnly}
                    checked={draft.driverSettings.photoRequired}
                    onChange={(e) => updateSettings("driverSettings", { photoRequired: e.target.checked })}
                  />
                  Non-Compliant if Profile Image missing
                </label>
              </>
            )}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#DFE3EB] dark:border-slate-800 rounded-xl">
          <table className="w-full text-left border-collapse min-w-[920px] text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-[#DFE3EB] dark:border-slate-800">
                <th className="px-3 py-2.5">Compliance Item</th>
                <th className="px-2.5 py-2.5 text-center">Enabled</th>
                <th className="px-2.5 py-2.5 text-center">Mandatory</th>
                <th className="px-2.5 py-2.5 text-center">Approval Req.</th>
                <th className="px-2.5 py-2.5 text-center">Days Buffer</th>
                <th className="px-2.5 py-2.5 text-center">Fail No Expiry</th>
                <th className="px-2.5 py-2.5 text-center">Fail No Doc</th>
                {kind === "driver" && <th className="px-3 py-2.5">Fail Results</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800 bg-white dark:bg-slate-900">
              {items.map((item, idx) => (
                <tr key={item.code} className={cn("hover:bg-slate-50/70 dark:hover:bg-slate-800/40", !item.isEnabled && "opacity-55")}>
                  <td className="px-3 py-2.5 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                    {item.name}
                    {item.isCustom && (
                      <span className="ml-1.5 px-1.5 py-0.5 rounded bg-sky-100 text-[#0089FF] text-[9px] font-bold">
                        CUSTOM
                      </span>
                    )}
                  </td>
                  <td className="px-2.5 py-2.5 text-center">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={item.isEnabled}
                      onChange={(e) => updateItem(listKey, idx, { isEnabled: e.target.checked })}
                    />
                  </td>
                  <td className="px-2.5 py-2.5 text-center">
                    <input
                      type="checkbox"
                      disabled={readOnly || !item.isEnabled}
                      checked={item.isMandatory}
                      onChange={(e) => updateItem(listKey, idx, { isMandatory: e.target.checked })}
                    />
                  </td>
                  <td className="px-2.5 py-2.5 text-center">
                    <input
                      type="checkbox"
                      disabled={readOnly || !item.isEnabled}
                      checked={item.approvalRequired}
                      onChange={(e) => updateItem(listKey, idx, { approvalRequired: e.target.checked })}
                    />
                  </td>
                  <td className="px-2.5 py-2.5 text-center">
                    <input
                      type="number"
                      min={0}
                      max={180}
                      disabled={readOnly || !item.isEnabled || item.hasExpiry === false}
                      value={item.daysBeforeExpiry || 0}
                      onChange={(e) => updateItem(listKey, idx, { daysBeforeExpiry: Number(e.target.value) })}
                      className="w-16 px-2 py-1 border border-[#DFE3EB] rounded text-center disabled:bg-slate-100"
                    />
                  </td>
                  <td className="px-2.5 py-2.5 text-center">
                    <input
                      type="checkbox"
                      disabled={readOnly || !item.isEnabled || item.hasExpiry === false}
                      checked={Boolean(item.failNoExpiry)}
                      onChange={(e) => updateItem(listKey, idx, { failNoExpiry: e.target.checked })}
                    />
                  </td>
                  <td className="px-2.5 py-2.5 text-center">
                    <input
                      type="checkbox"
                      disabled={readOnly || !item.isEnabled}
                      checked={Boolean(item.failNoDocument)}
                      onChange={(e) => updateItem(listKey, idx, { failNoDocument: e.target.checked })}
                    />
                  </td>
                  {kind === "driver" && (
                    <td className="px-3 py-2.5">
                      {item.isVerification ? (
                        <div className="flex flex-wrap gap-2">
                          {(["Success", "Pending", "Failed"] as EtVerificationResult[]).map((rv) => (
                            <label key={rv} className="inline-flex items-center gap-1 text-[11px] cursor-pointer">
                              <input
                                type="checkbox"
                                disabled={readOnly || !item.isEnabled}
                                checked={(item.failResults || []).includes(rv)}
                                onChange={() => toggleFailResult(listKey, idx, rv)}
                              />
                              <span
                                className={
                                  rv === "Failed"
                                    ? "text-rose-700 font-medium"
                                    : rv === "Pending"
                                      ? "text-amber-700 font-medium"
                                      : "text-emerald-700 font-medium"
                                }
                              >
                                {rv}
                              </span>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-300 text-[10px]">N/A</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <EtSettingShell title="Compliance Configuration" toolbar={toolbar} footer={footer}>
      <div className="space-y-4">
        {readOnly && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 text-xs text-amber-900 flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              <strong>View-only mode:</strong> Only the <strong>Admin</strong> role can modify Compliance Configuration rules.
            </span>
          </div>
        )}

        <div className="flex items-center border-b border-[#DFE3EB] dark:border-slate-800 overflow-x-auto">
          {(
            [
              { id: "vehicle", label: "Vehicle", icon: Car },
              { id: "driver", label: "Driver", icon: UserCheck },
              { id: "ehs", label: "EHS Checklist", icon: ShieldCheck },
              { id: "alerts", label: "Alerts", icon: Bell },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold border-b-2 transition cursor-pointer whitespace-nowrap",
                tab === id
                  ? "border-[#0089FF] text-[#0089FF]"
                  : "border-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900",
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        {tab === "vehicle" && renderEntityTab("vehicle")}
        {tab === "driver" && renderEntityTab("driver")}

        {tab === "ehs" && (
          <div className="space-y-4 text-xs">
            <div className="bg-[#F8FAFC] dark:bg-slate-800/50 rounded-xl border border-[#DFE3EB] dark:border-slate-700 p-4 flex flex-wrap items-center gap-6">
              <label className="inline-flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={readOnly}
                  checked={draft.ehs.enabled}
                  onChange={(e) => setDraft((p) => ({ ...p, ehs: { ...p.ehs, enabled: e.target.checked } }))}
                />
                Enable EHS Physical Vehicle Audit
              </label>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200">EHS Validity (days):</span>
                <input
                  type="number"
                  min={1}
                  max={365}
                  disabled={readOnly}
                  value={draft.ehs.validityDays}
                  onChange={(e) => setDraft((p) => ({ ...p, ehs: { ...p.ehs, validityDays: Number(e.target.value) } }))}
                  className="w-20 h-8 px-2.5 border border-[#DFE3EB] rounded-md bg-white disabled:bg-slate-100"
                />
              </div>
            </div>

            <div className="border border-[#DFE3EB] dark:border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-[#DFE3EB] dark:border-slate-800">
                    <th className="px-3 py-2 w-20 text-center">Order</th>
                    <th className="px-3 py-2">Module</th>
                    <th className="px-3 py-2">Checklist Item Label</th>
                    <th className="px-3 py-2">Hint Text</th>
                    <th className="px-3 py-2 text-center">Enabled</th>
                    <th className="px-3 py-2 text-center">Mandatory</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
                  {[...draft.ehs.items]
                    .sort((a, b) => a.sortOrder - b.sortOrder)
                    .map((it, idx) => (
                      <tr key={it.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-2 py-2 text-center">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              disabled={readOnly || idx === 0}
                              onClick={() => moveEhsItem(idx, -1)}
                              className="p-0.5 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <span className="font-mono text-[11px] w-4">{idx + 1}</span>
                            <button
                              type="button"
                              disabled={readOnly || idx === draft.ehs.items.length - 1}
                              onClick={() => moveEhsItem(idx, 1)}
                              className="p-0.5 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-600">{it.module}</td>
                        <td className="px-3 py-2 font-semibold text-slate-800 dark:text-slate-100">{it.label}</td>
                        <td className="px-3 py-2 text-slate-500">{it.hint || "—"}</td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            disabled={readOnly}
                            checked={it.isEnabled}
                            onChange={(e) => {
                              const val = e.target.checked;
                              setDraft((p) => ({
                                ...p,
                                ehs: { ...p.ehs, items: p.ehs.items.map((x) => (x.id === it.id ? { ...x, isEnabled: val } : x)) },
                              }));
                            }}
                          />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            disabled={readOnly}
                            checked={it.isMandatory}
                            onChange={(e) => {
                              const val = e.target.checked;
                              setDraft((p) => ({
                                ...p,
                                ehs: { ...p.ehs, items: p.ehs.items.map((x) => (x.id === it.id ? { ...x, isMandatory: val } : x)) },
                              }));
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {!readOnly && (
              <form
                onSubmit={handleAddEhsItem}
                className="bg-[#F8FAFC] dark:bg-slate-800/50 rounded-xl border border-[#DFE3EB] dark:border-slate-700 p-3 flex flex-wrap items-end gap-2.5"
              >
                <div className="w-44">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Module</label>
                  <SelectDropdown
                    value={newEhsModule}
                    options={["Safety Equipment", "Vehicle Condition", "Cleanliness & Hygiene", "Driver Readiness"]}
                    onChange={setNewEhsModule}
                  />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">New Checklist Item Label</label>
                  <input
                    value={newEhsLabel}
                    onChange={(e) => setNewEhsLabel(e.target.value)}
                    placeholder="e.g. Spare wheel properly inflated"
                    className="w-full h-8 px-2.5 border border-[#DFE3EB] rounded-md bg-white"
                  />
                </div>
                <div className="flex-1 min-w-[180px]">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Hint Text</label>
                  <input
                    value={newEhsHint}
                    onChange={(e) => setNewEhsHint(e.target.value)}
                    placeholder="Check pressure..."
                    className="w-full h-8 px-2.5 border border-[#DFE3EB] rounded-md bg-white"
                  />
                </div>
                <label className="inline-flex items-center gap-1.5 pb-1.5 font-medium cursor-pointer">
                  <input type="checkbox" checked={newEhsMandatory} onChange={(e) => setNewEhsMandatory(e.target.checked)} />
                  Mandatory
                </label>
                <button
                  type="submit"
                  className="h-8 px-3 rounded-md bg-[#0089FF] text-white font-semibold cursor-pointer"
                >
                  + Add Item
                </button>
              </form>
            )}
          </div>
        )}

        {tab === "alerts" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            <div className="bg-[#F8FAFC] dark:bg-slate-800/50 rounded-xl border border-[#DFE3EB] dark:border-slate-700 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 dark:text-slate-100">Email Alert Events</h4>
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">Expiring Soon:</span>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    disabled={readOnly}
                    value={draft.alerts.expiringSoonDays}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        alerts: { ...p.alerts, expiringSoonDays: Number(e.target.value) },
                      }))
                    }
                    className="w-14 px-2 py-0.5 border border-[#DFE3EB] rounded bg-white"
                  />
                  <span className="text-slate-500">days</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(draft.alerts.events).map(([key, evObj]) => (
                  <label key={key} className="flex items-center gap-2 p-2 rounded-md bg-white dark:bg-slate-900 border border-[#DFE3EB] dark:border-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={evObj.enabled}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          alerts: {
                            ...p.alerts,
                            events: { ...p.alerts.events, [key]: { ...evObj, enabled: e.target.checked } },
                          },
                        }))
                      }
                    />
                    <span className="font-medium text-slate-700 dark:text-slate-200">{evObj.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="bg-[#F8FAFC] dark:bg-slate-800/50 rounded-xl border border-[#DFE3EB] dark:border-slate-700 p-4 space-y-2.5">
              <h4 className="font-bold text-slate-800 dark:text-slate-100">Recipients</h4>
              {Object.entries(draft.alerts.recipients).map(([key, rec]) => (
                <div key={key} className="flex flex-wrap items-center gap-2 p-2 rounded-md bg-white dark:bg-slate-900 border border-[#DFE3EB] dark:border-slate-700">
                  <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200 w-44 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={rec.enabled}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          alerts: {
                            ...p.alerts,
                            recipients: { ...p.alerts.recipients, [key]: { ...rec, enabled: e.target.checked } },
                          },
                        }))
                      }
                    />
                    {rec.label}
                  </label>
                  <input
                    type="text"
                    disabled={readOnly || !rec.enabled}
                    value={rec.email}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        alerts: {
                          ...p.alerts,
                          recipients: { ...p.alerts.recipients, [key]: { ...rec, email: e.target.value } },
                        },
                      }))
                    }
                    className="flex-1 min-w-[180px] h-7 px-2.5 border border-[#DFE3EB] rounded-md disabled:bg-slate-100"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <EtDetailDrawer
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        title={`Add Custom ${tab === "driver" ? "Driver" : "Vehicle"} Compliance Item`}
        width="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setNewItemName("");
                setNewItemCode("");
              }}
              className="h-8 px-3.5 rounded-md border border-[#DFE3EB] bg-white text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Reset
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="h-8 px-3.5 rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleAddCustomItem()}
                className="h-8 px-4 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
            </div>
          </>
        }
      >
        <form onSubmit={handleAddCustomItem} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Item Name *</label>
            <input
              required
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="e.g. Speed Governor Certificate"
              className="w-full h-8 px-3 border border-[#DFE3EB] rounded-md"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Short Code</label>
            <input
              value={newItemCode}
              onChange={(e) => setNewItemCode(e.target.value)}
              placeholder="e.g. SGC"
              className="w-full h-8 px-3 border border-[#DFE3EB] rounded-md uppercase"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={newItemHasExpiry} onChange={(e) => setNewItemHasExpiry(e.target.checked)} />
            Tracks Expiry Date
          </label>
          {tab === "driver" && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newItemVerification}
                onChange={(e) => setNewItemVerification(e.target.checked)}
              />
              Is Verification Item (Success / Pending / Failed)
            </label>
          )}
        </form>
      </EtDetailDrawer>

      <EtDetailDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title={`Configuration History — ${company.name}`}
        width="md"
        footer={
          <div className="flex w-full justify-end">
            <button
              type="button"
              onClick={() => setHistoryOpen(false)}
              className="h-8 px-4 rounded-md border border-[#DFE3EB] bg-white text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        }
      >
        <div className="space-y-2.5 text-xs">
          {configHistory
            .filter((h) => h.companyId === company.id)
            .map((h) => (
              <div key={h.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#DFE3EB]">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-[#0089FF] uppercase text-[10px]">{h.entityType}</span>
                  <span className="text-[10px] text-slate-400">{formatDateTimeDisplay(h.updatedAt)}</span>
                </div>
                <div className="text-slate-800">{h.summary}</div>
                <div className="text-[10px] text-slate-500 mt-1">Updated by: {h.updatedBy}</div>
              </div>
            ))}
        </div>
      </EtDetailDrawer>
    </EtSettingShell>
  );
}
