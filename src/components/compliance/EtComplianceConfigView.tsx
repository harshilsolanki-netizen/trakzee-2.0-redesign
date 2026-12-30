import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Car,
  Check,
  ChevronDown,
  History,
  Lock,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useEtCompliance } from "@/compliance/EtComplianceContext";
import { exportToCsv, formatDateTimeDisplay } from "@/lib/etComplianceEngine";
import {
  EtDetailDrawer,
  EtFieldSearchBar,
  EtSettingShell,
  EtStatusBadge,
} from "@/components/compliance/EtComplianceUi";
import { TablePaginationBar } from "@/components/common/TablePaginationBar";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import {
  ET_COMPANIES,
  type EtCompanyConfig,
  type EtComplianceItemConfig,
  type EtEnforcementMode,
  type EtVerificationResult,
} from "@/data/etComplianceData";

type ConfigTab = "vehicle" | "driver" | "ehs" | "alerts";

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

  const [tab, setTab] = useState<ConfigTab>("vehicle");
  const [draft, setDraft] = useState<EtCompanyConfig>(() => structuredClone(companyConfig));
  const [searchField, setSearchField] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [policyDrawerOpen, setPolicyDrawerOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [addEhsOpen, setAddEhsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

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
    setPage(1);
  }, [companyConfig, company.id]);

  const readOnly = !permissions.configureRules;
  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(companyConfig),
    [draft, companyConfig],
  );

  const updateItem = (
    listKey: "vehicleItems" | "driverItems",
    code: string,
    patch: Partial<EtComplianceItemConfig>,
  ) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      const idx = next[listKey].findIndex((i) => i.code === code);
      if (idx >= 0) {
        next[listKey][idx] = { ...next[listKey][idx], ...patch };
      }
      return next;
    });
  };

  const toggleFailResult = (
    listKey: "vehicleItems" | "driverItems",
    code: string,
    resVal: EtVerificationResult,
  ) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      const idx = next[listKey].findIndex((i) => i.code === code);
      if (idx >= 0) {
        const curr = next[listKey][idx].failResults || [];
        next[listKey][idx].failResults = curr.includes(resVal)
          ? curr.filter((x) => x !== resVal)
          : [...curr, resVal];
      }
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

  const handleSave = (nextConfig = draft) => {
    const checklistChanged =
      JSON.stringify(nextConfig.ehs.items) !== JSON.stringify(companyConfig.ehs.items);
    handleSaveConfig(nextConfig, tab, checklistChanged);
  };

  const handleCancel = () => {
    setDraft(structuredClone(companyConfig));
    setSearch("");
    setPage(1);
    toast.info("Configuration reset.");
  };

  const handleAddCustomItem = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newItemName.trim()) {
      toast.error("Item Name is required.");
      return;
    }
    const code = (newItemCode.trim() || newItemName.trim().slice(0, 5))
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    const listKey = tab === "driver" ? "driverItems" : "vehicleItems";
    if (draft[listKey].some((i) => i.code === code)) {
      toast.error(`Item code "${code}" already exists.`);
      return;
    }
    const next = structuredClone(draft);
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
    setDraft(next);
    handleSave(next);
    setNewItemName("");
    setNewItemCode("");
    setCustomModalOpen(false);
  };

  const handleAddEhsItem = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!newEhsLabel.trim()) {
      toast.error("Checklist Item Label is required.");
      return;
    }
    const next = structuredClone(draft);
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
    setDraft(next);
    handleSave(next);
    setNewEhsLabel("");
    setNewEhsHint("");
    setAddEhsOpen(false);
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

  const q = search.trim().toLowerCase();

  const entityItems = useMemo(() => {
    const list = tab === "driver" ? draft.driverItems : draft.vehicleItems;
    if (!q) return list;
    return list.filter((i) => {
      if (searchField === "code") return i.code.toLowerCase().includes(q);
      return `${i.name} ${i.code}`.toLowerCase().includes(q);
    });
  }, [tab, draft.driverItems, draft.vehicleItems, q, searchField]);

  const sortedEhsItems = useMemo(() => {
    const sorted = [...draft.ehs.items].sort((a, b) => a.sortOrder - b.sortOrder);
    if (!q) return sorted;
    return sorted.filter((i) =>
      `${i.module} ${i.label} ${i.hint || ""}`.toLowerCase().includes(q),
    );
  }, [draft.ehs.items, q]);

  const alertRows = useMemo(() => {
    const rows: {
      kind: "Event" | "Recipient";
      key: string;
      label: string;
      detail: string;
      enabled: boolean;
    }[] = [
      ...Object.entries(draft.alerts.events).map(([key, evObj]) => ({
        kind: "Event" as const,
        key,
        label: evObj.label,
        detail: key === "expiringSoon" ? `Trigger ${draft.alerts.expiringSoonDays} days before expiry` : "Email trigger active",
        enabled: evObj.enabled,
      })),
      ...Object.entries(draft.alerts.recipients).map(([key, rec]) => ({
        kind: "Recipient" as const,
        key,
        label: rec.label,
        detail: rec.email,
        enabled: rec.enabled,
      })),
    ];
    if (!q) return rows;
    return rows.filter((r) => `${r.kind} ${r.label} ${r.detail}`.toLowerCase().includes(q));
  }, [draft.alerts, q]);

  const totalRows =
    tab === "vehicle" || tab === "driver"
      ? entityItems.length
      : tab === "ehs"
        ? sortedEhsItems.length
        : alertRows.length;

  const safePage = Math.min(page, Math.max(1, Math.ceil(totalRows / pageSize)));
  const sliceStart = (safePage - 1) * pageSize;
  const sliceEnd = sliceStart + pageSize;

  const handleExportConfig = () => {
    if (tab === "vehicle" || tab === "driver") {
      exportToCsv(
        `compliance_rules_${tab}_${companyId}.csv`,
        ["Code", "Compliance Item", "Enabled", "Mandatory", "Approval Req.", "Days Buffer", "Fail No Expiry", "Fail No Doc"],
        entityItems.map((i) => [
          i.code,
          i.name,
          i.isEnabled ? "Yes" : "No",
          i.isMandatory ? "Yes" : "No",
          i.approvalRequired ? "Yes" : "No",
          String(i.daysBeforeExpiry || 0),
          i.failNoExpiry ? "Yes" : "No",
          i.failNoDocument ? "Yes" : "No",
        ]),
      );
    } else if (tab === "ehs") {
      exportToCsv(
        `ehs_checklist_${companyId}.csv`,
        ["Order", "Module", "Label", "Hint", "Enabled", "Mandatory"],
        sortedEhsItems.map((i, idx) => [
          String(idx + 1),
          i.module,
          i.label,
          i.hint || "",
          i.isEnabled ? "Yes" : "No",
          i.isMandatory ? "Yes" : "No",
        ]),
      );
    } else {
      exportToCsv(
        `compliance_alerts_${companyId}.csv`,
        ["Category", "Name", "Target / Rule", "Enabled"],
        alertRows.map((r) => [r.kind, r.label, r.detail, r.enabled ? "Yes" : "No"]),
      );
    }
  };

  const currentEnforcement =
    tab === "driver"
      ? draft.driverSettings.enforcementMode
      : draft.vehicleSettings.enforcementMode;

  return (
    <EtSettingShell
      title="Compliance Configuration"
      toolbar={
        isDirty && !readOnly ? (
          <button
            type="button"
            onClick={() => handleSave()}
            className="inline-flex items-center gap-1.5 h-8 px-4 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            Save &amp; Recalculate
          </button>
        ) : undefined
      }
    >
      <div className="flex flex-col flex-1 min-h-0 h-full space-y-3">
        {readOnly && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 text-xs text-amber-900 flex items-center gap-2 shrink-0">
            <Lock className="w-4 h-4 shrink-0" />
            <span>
              <strong>View-only mode:</strong> Only the <strong>Admin</strong> role can modify Compliance Configuration rules.
            </span>
          </div>
        )}

        {/* Underline Tabs matching Trakzee Settings & Compliance */}
        <div className="flex items-center border-b border-[#DFE3EB] dark:border-slate-800 overflow-x-auto shrink-0">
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
              onClick={() => {
                setTab(id);
                setSearch("");
                setPage(1);
              }}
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

        {/* Trakzee Report Quick-Filter & Side-Panel Action Strip */}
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

            {(tab === "vehicle" || tab === "driver") && (
              <button
                type="button"
                onClick={() => setPolicyDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#0089FF] cursor-pointer"
              >
                <span className="text-slate-500">Enforcement Mode:</span>
                <EtStatusBadge status={currentEnforcement} size="xs" />
              </button>
            )}

            {tab === "ehs" && (
              <button
                type="button"
                onClick={() => setPolicyDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#0089FF] cursor-pointer"
              >
                <span className="text-slate-500">EHS Audit:</span>
                <strong className="text-slate-900 dark:text-white">
                  {draft.ehs.enabled ? `Enabled (${draft.ehs.validityDays}d validity)` : "Disabled"}
                </strong>
              </button>
            )}

            {tab === "alerts" && (
              <button
                type="button"
                onClick={() => setPolicyDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#0089FF] cursor-pointer"
              >
                <span className="text-slate-500">Expiring Soon Threshold:</span>
                <strong className="text-slate-900 dark:text-white">
                  {draft.alerts.expiringSoonDays} days
                </strong>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            <EtFieldSearchBar
              fields={
                tab === "vehicle" || tab === "driver"
                  ? [
                      { id: "name", label: "Item Name" },
                      { id: "code", label: "Code" },
                    ]
                  : []
              }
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
              onClick={() => setPolicyDrawerOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#0089FF] hover:text-[#0089FF] cursor-pointer shadow-2xs"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#0089FF]" />
              <span>
                {tab === "vehicle" || tab === "driver"
                  ? "Configure Enforcement"
                  : tab === "ehs"
                    ? "EHS Settings"
                    : "Alert Settings"}
              </span>
            </button>

            {!readOnly && (tab === "vehicle" || tab === "driver") && (
              <button
                type="button"
                onClick={() => setCustomModalOpen(true)}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Custom Item</span>
              </button>
            )}

            {!readOnly && tab === "ehs" && (
              <button
                type="button"
                onClick={() => setAddEhsOpen(true)}
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Checklist Item</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#0089FF] hover:text-[#0089FF] text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer shadow-2xs"
            >
              <History className="w-3.5 h-3.5" />
              <span>History</span>
            </button>
          </div>
        </div>

        {/* Full-Height Report Table Card */}
        <div className="flex-1 min-h-0 flex flex-col rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
          <div className="flex-1 min-h-0 overflow-auto">
            {(tab === "vehicle" || tab === "driver") && (
              <table className="w-full text-left border-collapse min-w-[920px] text-xs">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap">
                    <th className="px-4 py-2.5">Compliance Item</th>
                    <th className="px-2.5 py-2.5 text-center">Enabled</th>
                    <th className="px-2.5 py-2.5 text-center">Mandatory</th>
                    <th className="px-2.5 py-2.5 text-center">Approval Req.</th>
                    <th className="px-2.5 py-2.5 text-center">Days Buffer</th>
                    <th className="px-2.5 py-2.5 text-center">Fail No Expiry</th>
                    <th className="px-2.5 py-2.5 text-center">Fail No Doc</th>
                    {tab === "driver" && <th className="px-3 py-2.5">Fail Results</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {entityItems.slice(sliceStart, sliceEnd).map((item) => {
                    const listKey = tab === "driver" ? "driverItems" : "vehicleItems";
                    return (
                      <tr
                        key={item.code}
                        className={cn(
                          "hover:bg-slate-50/70 dark:hover:bg-slate-800/40",
                          !item.isEnabled && "opacity-55",
                        )}
                      >
                        <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                          {item.name}
                          <span className="ml-1.5 text-[10px] font-normal text-slate-400">({item.code})</span>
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
                            onChange={(e) => updateItem(listKey, item.code, { isEnabled: e.target.checked })}
                          />
                        </td>
                        <td className="px-2.5 py-2.5 text-center">
                          <input
                            type="checkbox"
                            disabled={readOnly || !item.isEnabled}
                            checked={item.isMandatory}
                            onChange={(e) => updateItem(listKey, item.code, { isMandatory: e.target.checked })}
                          />
                        </td>
                        <td className="px-2.5 py-2.5 text-center">
                          <input
                            type="checkbox"
                            disabled={readOnly || !item.isEnabled}
                            checked={item.approvalRequired}
                            onChange={(e) => updateItem(listKey, item.code, { approvalRequired: e.target.checked })}
                          />
                        </td>
                        <td className="px-2.5 py-2.5 text-center">
                          <input
                            type="number"
                            min={0}
                            max={180}
                            disabled={readOnly || !item.isEnabled || item.hasExpiry === false}
                            value={item.daysBeforeExpiry || 0}
                            onChange={(e) =>
                              updateItem(listKey, item.code, { daysBeforeExpiry: Number(e.target.value) })
                            }
                            className="w-16 px-2 py-1 border border-[#DFE3EB] rounded text-center disabled:bg-slate-100"
                          />
                        </td>
                        <td className="px-2.5 py-2.5 text-center">
                          <input
                            type="checkbox"
                            disabled={readOnly || !item.isEnabled || item.hasExpiry === false}
                            checked={Boolean(item.failNoExpiry)}
                            onChange={(e) => updateItem(listKey, item.code, { failNoExpiry: e.target.checked })}
                          />
                        </td>
                        <td className="px-2.5 py-2.5 text-center">
                          <input
                            type="checkbox"
                            disabled={readOnly || !item.isEnabled}
                            checked={Boolean(item.failNoDocument)}
                            onChange={(e) => updateItem(listKey, item.code, { failNoDocument: e.target.checked })}
                          />
                        </td>
                        {tab === "driver" && (
                          <td className="px-3 py-2.5">
                            {item.isVerification ? (
                              <div className="flex flex-wrap gap-2">
                                {(["Success", "Pending", "Failed"] as EtVerificationResult[]).map((rv) => (
                                  <label key={rv} className="inline-flex items-center gap-1 text-[11px] cursor-pointer">
                                    <input
                                      type="checkbox"
                                      disabled={readOnly || !item.isEnabled}
                                      checked={(item.failResults || []).includes(rv)}
                                      onChange={() => toggleFailResult(listKey, item.code, rv)}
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
                    );
                  })}
                </tbody>
              </table>
            )}

            {tab === "ehs" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800">
                    <th className="px-3 py-2.5 w-24 text-center">Order</th>
                    <th className="px-3 py-2.5">Module</th>
                    <th className="px-3 py-2.5">Checklist Item Label</th>
                    <th className="px-3 py-2.5">Hint Text</th>
                    <th className="px-3 py-2.5 text-center">Enabled</th>
                    <th className="px-3 py-2.5 text-center">Mandatory</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
                  {sortedEhsItems.slice(sliceStart, sliceEnd).map((it, idx) => (
                    <tr key={it.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-2 py-2.5 text-center">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={readOnly || sliceStart + idx === 0}
                            onClick={() => moveEhsItem(sliceStart + idx, -1)}
                            className="p-0.5 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <span className="font-mono text-[11px] w-4">{sliceStart + idx + 1}</span>
                          <button
                            type="button"
                            disabled={readOnly || sliceStart + idx === sortedEhsItems.length - 1}
                            onClick={() => moveEhsItem(sliceStart + idx, 1)}
                            className="p-0.5 rounded hover:bg-slate-200 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-medium text-slate-600">{it.module}</td>
                      <td className="px-3 py-2.5 font-semibold text-slate-800 dark:text-slate-100">{it.label}</td>
                      <td className="px-3 py-2.5 text-slate-500">{it.hint || "—"}</td>
                      <td className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          disabled={readOnly}
                          checked={it.isEnabled}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setDraft((p) => ({
                              ...p,
                              ehs: {
                                ...p.ehs,
                                items: p.ehs.items.map((x) => (x.id === it.id ? { ...x, isEnabled: val } : x)),
                              },
                            }));
                          }}
                        />
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          disabled={readOnly}
                          checked={it.isMandatory}
                          onChange={(e) => {
                            const val = e.target.checked;
                            setDraft((p) => ({
                              ...p,
                              ehs: {
                                ...p.ehs,
                                items: p.ehs.items.map((x) => (x.id === it.id ? { ...x, isMandatory: val } : x)),
                              },
                            }));
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === "alerts" && (
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 z-10">
                  <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800">
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-3 py-2.5">Alert Event / Recipient</th>
                    <th className="px-3 py-2.5">Rule / Email</th>
                    <th className="px-4 py-2.5 text-center">Enabled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
                  {alertRows.slice(sliceStart, sliceEnd).map((row) => (
                    <tr key={`${row.kind}-${row.key}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-semibold border",
                            row.kind === "Event"
                              ? "bg-sky-50 text-[#0089FF] border-sky-200"
                              : "bg-slate-100 text-slate-700 border-slate-200",
                          )}
                        >
                          {row.kind}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-slate-800 dark:text-slate-100">{row.label}</td>
                      <td className="px-3 py-2.5">
                        {row.kind === "Recipient" ? (
                          <input
                            type="text"
                            disabled={readOnly || !row.enabled}
                            value={row.detail}
                            onChange={(e) => {
                              const val = e.target.value;
                              setDraft((p) => ({
                                ...p,
                                alerts: {
                                  ...p.alerts,
                                  recipients: {
                                    ...p.alerts.recipients,
                                    [row.key]: { ...p.alerts.recipients[row.key], email: val },
                                  },
                                },
                              }));
                            }}
                            className="w-full max-w-sm h-7 px-2.5 border border-[#DFE3EB] rounded-md disabled:bg-slate-100"
                          />
                        ) : (
                          <span className="text-slate-600">{row.detail}</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-center">
                        <input
                          type="checkbox"
                          disabled={readOnly}
                          checked={row.enabled}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setDraft((p) => {
                              if (row.kind === "Event") {
                                return {
                                  ...p,
                                  alerts: {
                                    ...p.alerts,
                                    events: {
                                      ...p.alerts.events,
                                      [row.key]: { ...p.alerts.events[row.key], enabled: checked },
                                    },
                                  },
                                };
                              }
                              return {
                                ...p,
                                alerts: {
                                  ...p.alerts,
                                  recipients: {
                                    ...p.alerts.recipients,
                                    [row.key]: { ...p.alerts.recipients[row.key], enabled: checked },
                                  },
                                },
                              };
                            });
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <TablePaginationBar
            page={safePage}
            pageSize={pageSize}
            totalRows={totalRows}
            pageSizeOptions={[10, 20, 50, 100]}
            onPageChange={setPage}
            onPageSizeChange={(sz) => {
              setPageSize(sz);
              setPage(1);
            }}
            onReset={handleCancel}
            onExport={() => handleExportConfig()}
            downloadLabel="Download"
            className="border-t border-[#EFF2F7] dark:border-slate-800"
          />
        </div>
      </div>

      {/* Right-Side Panel: Enforcement & Policy Settings */}
      <EtDetailDrawer
        open={policyDrawerOpen}
        onClose={() => setPolicyDrawerOpen(false)}
        title={
          tab === "vehicle"
            ? "Vehicle Enforcement & Policy"
            : tab === "driver"
              ? "Driver Enforcement & Policy"
              : tab === "ehs"
                ? "EHS Audit Settings"
                : "Alert Settings"
        }
        width="md"
        footer={
          <>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => {
                setDraft(structuredClone(companyConfig));
                toast.info("Settings reset.");
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFE3EB] bg-white px-4 text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPolicyDrawerOpen(false)}
                className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={readOnly}
                onClick={() => {
                  handleSave();
                  setPolicyDrawerOpen(false);
                }}
                className="h-9 px-5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Save &amp; Recalculate
              </button>
            </div>
          </>
        }
      >
        {(tab === "vehicle" || tab === "driver") && (() => {
          const settingsKey = tab === "driver" ? "driverSettings" : "vehicleSettings";
          const settings = draft[settingsKey];
          return (
            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-[#2F3542] block">Enforcement Mode</label>
                <div className="inline-flex rounded-md border border-[#DFE3EB] bg-white overflow-hidden">
                  {(["Off", "Warn", "Block"] as EtEnforcementMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      disabled={readOnly}
                      onClick={() => updateSettings(settingsKey, { enforcementMode: mode })}
                      className={cn(
                        "px-4 py-1.5 text-xs font-semibold transition cursor-pointer disabled:opacity-50",
                        settings.enforcementMode === mode
                          ? mode === "Block"
                            ? "bg-rose-600 text-white"
                            : mode === "Warn"
                              ? "bg-amber-500 text-white"
                              : "bg-[#0089FF] text-white"
                          : "text-slate-600 hover:bg-slate-100",
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500">Default is Off at go-live so operations are not halted.</p>
              </div>

              <div className="divide-y divide-[#F1F5F9] border border-[#DFE3EB] rounded-lg px-3.5">
                <label className="flex items-center justify-between py-3 font-medium text-[#2F3542] cursor-pointer">
                  <span>Maker-Checker enabled</span>
                  <input
                    type="checkbox"
                    disabled={readOnly}
                    checked={settings.makerChecker}
                    onChange={(e) => updateSettings(settingsKey, { makerChecker: e.target.checked })}
                  />
                </label>
                <label className="flex items-center justify-between py-3 font-medium text-[#2F3542] cursor-pointer">
                  <span>Pending Approval causes Non-Compliance</span>
                  <input
                    type="checkbox"
                    disabled={readOnly}
                    checked={settings.pendingCausesNonCompliance}
                    onChange={(e) =>
                      updateSettings(settingsKey, { pendingCausesNonCompliance: e.target.checked })
                    }
                  />
                </label>
                <label className="flex items-center justify-between py-3 font-medium text-[#2F3542] cursor-pointer">
                  <span>Rejected causes Non-Compliance</span>
                  <input
                    type="checkbox"
                    disabled={readOnly}
                    checked={settings.rejectedCausesNonCompliance}
                    onChange={(e) =>
                      updateSettings(settingsKey, { rejectedCausesNonCompliance: e.target.checked })
                    }
                  />
                </label>
                <div className="flex items-center justify-between py-3 gap-2">
                  <label className="flex items-center gap-2 font-medium text-[#2F3542] cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={readOnly}
                      checked={settings.autoRejectEnabled}
                      onChange={(e) => updateSettings(settingsKey, { autoRejectEnabled: e.target.checked })}
                    />
                    <span>Auto System Reject after (hrs)</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={720}
                    disabled={readOnly || !settings.autoRejectEnabled}
                    value={settings.autoRejectHours || 48}
                    onChange={(e) => updateSettings(settingsKey, { autoRejectHours: Number(e.target.value) })}
                    className="w-20 h-8 px-2 border border-[#DFE3EB] rounded bg-white disabled:bg-slate-100"
                  />
                </div>
                {tab === "driver" && (
                  <>
                    <div className="flex items-center justify-between py-3 gap-2">
                      <span className="font-medium text-[#2F3542]">Max Driver Age (yrs)</span>
                      <input
                        type="number"
                        min={18}
                        max={80}
                        disabled={readOnly}
                        value={draft.driverSettings.maxAge || 60}
                        onChange={(e) => updateSettings("driverSettings", { maxAge: Number(e.target.value) })}
                        className="w-20 h-8 px-2 border border-[#DFE3EB] rounded bg-white disabled:bg-slate-100"
                      />
                    </div>
                    <label className="flex items-center justify-between py-3 font-medium text-[#2F3542] cursor-pointer">
                      <span>Non-Compliant if Profile Image missing</span>
                      <input
                        type="checkbox"
                        disabled={readOnly}
                        checked={draft.driverSettings.photoRequired}
                        onChange={(e) => updateSettings("driverSettings", { photoRequired: e.target.checked })}
                      />
                    </label>
                  </>
                )}
              </div>
            </div>
          );
        })()}

        {tab === "ehs" && (
          <div className="space-y-4 text-xs divide-y divide-[#F1F5F9]">
            <label className="flex items-center justify-between py-3 font-medium text-[#2F3542] cursor-pointer">
              <span>Enable EHS Physical Vehicle Audit</span>
              <input
                type="checkbox"
                disabled={readOnly}
                checked={draft.ehs.enabled}
                onChange={(e) => setDraft((p) => ({ ...p, ehs: { ...p.ehs, enabled: e.target.checked } }))}
              />
            </label>
            <div className="flex items-center justify-between py-3 gap-3">
              <span className="font-medium text-[#2F3542]">EHS Validity (days)</span>
              <input
                type="number"
                min={1}
                max={365}
                disabled={readOnly}
                value={draft.ehs.validityDays}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, ehs: { ...p.ehs, validityDays: Number(e.target.value) } }))
                }
                className="w-24 h-9 px-3 border border-[#DFE3EB] rounded-md bg-white disabled:bg-slate-100"
              />
            </div>
          </div>
        )}

        {tab === "alerts" && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between py-2">
              <span className="font-medium text-[#2F3542]">Expiring Soon Threshold (days)</span>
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
                className="w-24 h-9 px-3 border border-[#DFE3EB] rounded-md bg-white"
              />
            </div>
          </div>
        )}
      </EtDetailDrawer>

      {/* Right-Side Panel: Add Custom Compliance Item */}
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
              className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium cursor-pointer"
            >
              Reset
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCustomModalOpen(false)}
                className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="et-custom-item-form"
                className="h-9 px-5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
            </div>
          </>
        }
      >
        <form id="et-custom-item-form" onSubmit={handleAddCustomItem} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium text-[#2F3542] mb-1">Item Name *</label>
            <input
              required
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="e.g. Speed Governor Certificate"
              className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#2F3542] mb-1">Short Code</label>
            <input
              value={newItemCode}
              onChange={(e) => setNewItemCode(e.target.value)}
              placeholder="e.g. SGC"
              className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md uppercase"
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

      {/* Right-Side Panel: Add EHS Checklist Item */}
      <EtDetailDrawer
        open={addEhsOpen}
        onClose={() => setAddEhsOpen(false)}
        title="Add EHS Checklist Item"
        width="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setNewEhsLabel("");
                setNewEhsHint("");
              }}
              className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium cursor-pointer"
            >
              Reset
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAddEhsOpen(false)}
                className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="et-ehs-item-form"
                className="h-9 px-5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer"
              >
                Save
              </button>
            </div>
          </>
        }
      >
        <form id="et-ehs-item-form" onSubmit={handleAddEhsItem} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium text-[#2F3542] mb-1">Module</label>
            <SelectDropdown
              value={newEhsModule}
              options={["Safety Equipment", "Vehicle Condition", "Cleanliness & Hygiene", "Driver Readiness"]}
              onChange={setNewEhsModule}
            />
          </div>
          <div>
            <label className="block font-medium text-[#2F3542] mb-1">Checklist Item Label *</label>
            <input
              required
              value={newEhsLabel}
              onChange={(e) => setNewEhsLabel(e.target.value)}
              placeholder="e.g. Spare wheel properly inflated"
              className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#2F3542] mb-1">Hint Text</label>
            <input
              value={newEhsHint}
              onChange={(e) => setNewEhsHint(e.target.value)}
              placeholder="Check pressure..."
              className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={newEhsMandatory}
              onChange={(e) => setNewEhsMandatory(e.target.checked)}
            />
            Mandatory Item
          </label>
        </form>
      </EtDetailDrawer>

      {/* Right-Side Panel: Configuration History */}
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
              className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium cursor-pointer"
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
              <div key={h.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-[#DFE3EB]">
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
