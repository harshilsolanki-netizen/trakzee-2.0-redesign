import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowLeft,
  Bell,
  Camera,
  Download,
  Eye,
  FileText,
  FolderArchive,
  History,
  MoreVertical,
  Plus,
  RotateCcw,
  RotateCw,
  Settings,
  Trash2,
  Upload,
  UserPlus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SelectDropdown } from "@/components/ui/select-dropdown";
import { cn } from "@/lib/utils";
import { useEtCompliance, type SaveRecordPayload } from "@/compliance/EtComplianceContext";
import {
  calculateAge,
  formatDateDisplay,
  formatDateTimeDisplay,
} from "@/lib/etComplianceEngine";
import {
  getOrderedVisibleColumns,
  getStickyBodyCellStyle,
  sortRowsByColumnSettings,
  toggleColumnSort,
  useStickyColumnOffsets,
} from "@/lib/etColumnUtils";
import {
  EtColumnHeader,
  EtDetailDrawer,
  EtDocPreview,
  EtFieldSearchBar,
  EtLicensePlate,
  EtModal,
  EtOverallStatusCell,
  EtSettingShell,
  EtStatusBadge,
  EtToolbarIconButton,
} from "@/components/compliance/EtComplianceUi";
import {
  ColumnConfigModal,
  type ColumnConfigItem,
  type ReportColumnSettings,
} from "@/components/report/ColumnConfigModal";
import type {
  EtComplianceItemConfig,
  EtComplianceRecord,
  EtDocFile,
  EtDriver,
  EtEntityType,
  EtVehicle,
  EtVerificationResult,
} from "@/data/etComplianceData";

const VEHICLE_DOC_TABLE_COLUMNS: ColumnConfigItem[] = [
  { id: "docType", label: "Document Type", showable: true, printable: true, sortable: true, sortPriority: 1, sortDir: "asc", pinned: true, originalIndex: 0 },
  { id: "docName", label: "Document Name", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 1 },
  { id: "docNo", label: "Doc. Number", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 2 },
  { id: "files", label: "Uploaded File(s)", showable: true, printable: true, sortable: false, sortPriority: null, sortDir: "asc", originalIndex: 3 },
  { id: "issueDate", label: "Issue Date", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 4 },
  { id: "expiryDate", label: "Expiry Date", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 5 },
  { id: "approval", label: "Approval Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  { id: "validity", label: "Validity Status", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 7 },
  { id: "remarks", label: "Remarks", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 8 },
];

const DRIVER_DOC_TABLE_COLUMNS: ColumnConfigItem[] = [
  ...VEHICLE_DOC_TABLE_COLUMNS.slice(0, 6),
  { id: "verification", label: "Verification Result", showable: true, printable: true, sortable: true, sortPriority: null, sortDir: "asc", originalIndex: 6 },
  ...VEHICLE_DOC_TABLE_COLUMNS.slice(6).map((c, idx) => ({ ...c, originalIndex: 7 + idx })),
];

interface RecordModalState {
  mode: "add" | "renew" | "reupload";
  itemCode: string;
  existingRecord: EtComplianceRecord | null;
}

type DrawerTab = "documents" | "details" | "history";

export function EtDocumentView({
  entityType,
  inDrawer = false,
  onCloseDrawer,
}: {
  entityType: EtEntityType;
  inDrawer?: boolean;
  onCloseDrawer?: () => void;
}) {
  const {
    companyVehicles,
    companyDrivers,
    selectedVehicleId,
    setSelectedVehicleId,
    selectedDriverId,
    setSelectedDriverId,
    vehicleEvals,
    driverEvals,
    companyConfig,
    currentUser,
    permissions,
    referenceDate,
    auditLog,
    handleSaveRecord,
    handleDeleteRecord,
    handleUpdateEntityDetails,
    handleCreateDriver,
  } = useEtCompliance();

  const entities = entityType === "vehicle" ? companyVehicles : companyDrivers;
  const selectedId = entityType === "vehicle" ? selectedVehicleId : selectedDriverId;
  const onSelectId = entityType === "vehicle" ? setSelectedVehicleId : setSelectedDriverId;
  const evaluations = entityType === "vehicle" ? vehicleEvals : driverEvals;

  const [searchField, setSearchField] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const defaultDocColumns =
    entityType === "driver" ? DRIVER_DOC_TABLE_COLUMNS : VEHICLE_DOC_TABLE_COLUMNS;
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [columnSettings, setColumnSettings] = useState<ReportColumnSettings>(() => ({
    columns: defaultDocColumns,
    frozenColumnsCount: 1,
  }));

  useEffect(() => {
    setColumnSettings({ columns: defaultDocColumns, frozenColumnsCount: 1 });
  }, [entityType, defaultDocColumns]);

  const tableRef = useRef<HTMLTableElement>(null);

  const [drawerTab, setDrawerTab] = useState<DrawerTab>("documents");
  const [historyFilterCode, setHistoryFilterCode] = useState<string>("ALL");

  const [recordModal, setRecordModal] = useState<RecordModalState | null>(null);
  const [historyModal, setHistoryModal] = useState<string | null>(null);
  const [reminderModal, setReminderModal] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{
    record: EtComplianceRecord;
    itemName: string;
  } | null>(null);
  const [previewModal, setPreviewModal] = useState<EtComplianceRecord | null>(null);
  const [createDriverOpen, setCreateDriverOpen] = useState(false);

  const [deleteReason, setDeleteReason] = useState("");
  const [reminderDays, setReminderDays] = useState("30");
  const [reminderEmail, setReminderEmail] = useState("transport-ops@apex-it.example.com");

  const scopedEntities = useMemo(() => {
    if (permissions.ownOnly && currentUser?.transporter) {
      return entities.filter((e) => e.transporter === currentUser.transporter);
    }
    return entities;
  }, [entities, permissions, currentUser]);

  const entity = scopedEntities.find((e) => e.id === selectedId) || scopedEntities[0];

  const [detailsDraft, setDetailsDraft] = useState<{
    manufacturingDate: string;
    inductionDate: string;
    ownership: string;
    permitType: string;
    dob: string;
    hasProfileImage: boolean;
  }>({
    manufacturingDate: "",
    inductionDate: "",
    ownership: "Vendor",
    permitType: "Contract Carriage",
    dob: "",
    hasProfileImage: false,
  });

  const entityMfg = (entity as EtVehicle | undefined)?.manufacturingDate || "";
  const entityInduction = entity?.inductionDate || "";
  const entityOwnership = (entity as EtVehicle | undefined)?.ownership || "Vendor";
  const entityPermit = (entity as EtVehicle | undefined)?.permitType || "Contract Carriage";
  const entityDob = (entity as EtDriver | undefined)?.dob || "";
  const entityPhoto = Boolean((entity as EtDriver | undefined)?.hasProfileImage);
  const entityKey = entity ? `${entityType}:${entity.id}` : "";

  useEffect(() => {
    setDetailsDraft({
      manufacturingDate: entityMfg,
      inductionDate: entityInduction,
      ownership: entityOwnership,
      permitType: entityPermit,
      dob: entityDob,
      hasProfileImage: entityPhoto,
    });
  }, [entityMfg, entityInduction, entityOwnership, entityPermit, entityDob, entityPhoto]);

  useEffect(() => {
    setDrawerTab("documents");
    setHistoryFilterCode("ALL");
    setRecordModal(null);
    setReminderModal(null);
    setDeleteModal(null);
    setPreviewModal(null);
    setCreateDriverOpen(false);
  }, [entityKey]);

  const activeColumns = useMemo(
    () => getOrderedVisibleColumns(columnSettings.columns),
    [columnSettings.columns],
  );

  const evaluation = entity ? evaluations[entity.id] : null;
  const itemConfigs = (
    entityType === "vehicle" ? companyConfig.vehicleItems : companyConfig.driverItems
  ).filter((i) => i.isEnabled);

  const gridRows = useMemo(() => {
    if (!entity || !evaluation) return [];
    const q = searchQuery.trim().toLowerCase();
    const rows: {
      itemConfig: EtComplianceItemConfig;
      evalItem: typeof evaluation.itemEvaluations[string];
    }[] = [];
    for (const ic of itemConfigs) {
      const ev = evaluation.itemEvaluations[ic.code];
      if (ev?.latestRecord || ic.isMandatory) {
        if (q) {
          const rec = ev?.latestRecord;
          const docStr = rec?.documentNumber || "";
          const remarkStr = rec?.remarks || "";
          if (searchField === "docType" && !ic.name.toLowerCase().includes(q)) continue;
          if (searchField === "docNo" && !docStr.toLowerCase().includes(q)) continue;
          if (
            searchField === "ALL" &&
            !`${ic.name} ${ic.code} ${docStr} ${remarkStr}`.toLowerCase().includes(q)
          ) {
            continue;
          }
        }
        rows.push({ itemConfig: ic, evalItem: ev });
      }
    }
    return sortRowsByColumnSettings(rows, columnSettings.columns, ({ itemConfig: ic, evalItem: ev }, colId) => {
      const rec = ev?.latestRecord;
      switch (colId) {
        case "docType":
          return ic.name;
        case "docName":
          return rec?.documentName || ic.name;
        case "docNo":
          return rec?.documentNumber || "";
        case "issueDate":
          return rec?.issueDate || "";
        case "expiryDate":
          return rec?.isLifetime ? "9999-12-31" : rec?.expiryDate || "";
        case "verification":
          return rec?.verificationResult || "";
        case "approval":
          return rec?.approvalStatus || "";
        case "validity":
          return ev?.validityStatus || "Not Uploaded";
        case "remarks":
          return rec?.remarks || "";
        default:
          return "";
      }
    });
  }, [entity, evaluation, itemConfigs, searchQuery, searchField, columnSettings.columns]);

  const { offsets: stickyOffsets, lastPinnedId } = useStickyColumnOffsets(
    activeColumns,
    tableRef,
    [gridRows.length, entityType],
  );

  const emptyBody = (
    <div className="p-10 text-center text-sm text-slate-500">
      No {entityType} records available for your access scope.
    </div>
  );

  if (!entity || !evaluation) {
    if (inDrawer) {
      return (
        <EtDetailDrawer
          open
          onClose={onCloseDrawer || (() => {})}
          title={entityType === "vehicle" ? "Vehicle Documents" : "Driver Documents"}
          width="xl"
        >
          {emptyBody}
        </EtDetailDrawer>
      );
    }
    return (
      <EtSettingShell
        title={entityType === "vehicle" ? "Vehicle Document Compliance" : "Driver Document Compliance"}
      >
        {emptyBody}
      </EtSettingShell>
    );
  }

  const veh = entity as EtVehicle;
  const drv = entity as EtDriver;
  const age = entityType === "driver" && drv.dob ? calculateAge(drv.dob, referenceDate) : null;
  const overMaxAge =
    entityType === "driver" &&
    companyConfig.driverSettings.maxAge &&
    age !== null &&
    age > Number(companyConfig.driverSettings.maxAge);

  const openAddModal = (defaultCode?: string) => {
    const code = defaultCode || itemConfigs[0]?.code || "";
    setRecordModal({ mode: "add", itemCode: code, existingRecord: null });
  };

  const openRenewModal = (itemCode: string, latestRecord: EtComplianceRecord) => {
    setRecordModal({ mode: "renew", itemCode, existingRecord: latestRecord });
  };

  const openReuploadModal = (itemCode: string, latestRecord: EtComplianceRecord) => {
    setRecordModal({ mode: "reupload", itemCode, existingRecord: latestRecord });
  };

  const handleConfirmDelete = () => {
    if (!deleteModal) return;
    const isApproved = deleteModal.record.approvalStatus === "Approved";
    if (isApproved && !deleteReason.trim()) {
      toast.error("Reason is mandatory when deleting an Approved record.");
      return;
    }
    handleDeleteRecord(entityType, entity.id, deleteModal.record.id, deleteReason.trim() || "Draft deleted");
    setDeleteModal(null);
    setDeleteReason("");
  };

  const handleDownloadAllZip = () => {
    const totalFiles = (entity.records || [])
      .filter((r) => !r.isDeleted)
      .reduce((sum, r) => sum + (r.files?.length || 0), 0);
    if (totalFiles === 0) {
      toast.error("No uploaded files available to download.");
      return;
    }
    toast.success(
      `Prepared ZIP archive with ${totalFiles} document file(s) for ${
        entityType === "vehicle" ? veh.registrationNo : drv.name
      }.`,
    );
  };

  const toolbar = (
    <div className="flex flex-wrap items-center gap-2 select-none">
      <div className="w-64">
        <SelectDropdown
          value={entity.id}
          options={scopedEntities.map((e) => {
            const ev = evaluations[e.id];
            const vItem = e as EtVehicle;
            const dItem = e as EtDriver;
            return {
              value: e.id,
              label:
                entityType === "vehicle"
                  ? `${vItem.registrationNo} (${ev?.overallStatus || ""})`
                  : `${dItem.name} (${ev?.overallStatus || ""})`,
            };
          })}
          onChange={onSelectId}
        />
      </div>

      <EtFieldSearchBar
        fields={[
          { id: "docType", label: "Document Type" },
          { id: "docNo", label: "Doc. Number" },
        ]}
        selectedField={searchField}
        onSelectField={setSearchField}
        query={searchQuery}
        onQueryChange={setSearchQuery}
      />

      {permissions.uploadEdit && (
        <button
          type="button"
          onClick={() => openAddModal()}
          className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white shadow-xs transition-all cursor-pointer active:scale-98"
        >
          <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>Document</span>
        </button>
      )}

      {entityType === "driver" && permissions.uploadEdit && (
        <button
          type="button"
          onClick={() => setCreateDriverOpen(true)}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-[#0089FF] px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <UserPlus className="h-3.5 w-3.5 text-[#0089FF]" />
          <span>Add Driver</span>
        </button>
      )}

      <EtToolbarIconButton label="Column Settings" onClick={() => setColumnModalOpen(true)}>
        <Settings className="h-[18px] w-[18px] stroke-[2.2]" />
      </EtToolbarIconButton>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            title="More Options"
          >
            <MoreVertical className="h-[18px] w-[18px] stroke-[2.2]" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 select-none z-[65]">
          <DropdownMenuItem onClick={handleDownloadAllZip} className="flex items-center gap-2 cursor-pointer text-xs py-2 font-medium">
            <FolderArchive className="h-4 w-4 text-[#0089FF]" />
            <span>Download Documents (ZIP)</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setHistoryModal("ALL")} className="flex items-center gap-2 cursor-pointer text-xs py-2 font-medium">
            <History className="h-4 w-4 text-slate-500" />
            <span>Full Audit History</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );

  const subHeader = (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
      <div className="flex items-center gap-2.5">
        {entityType === "vehicle" ? (
          <EtLicensePlate>{veh.registrationNo}</EtLicensePlate>
        ) : (
          <span className="font-bold text-slate-800 dark:text-white">{drv.name}</span>
        )}
        <span className="text-slate-400">•</span>
        <span className="text-slate-600 dark:text-slate-300 font-medium">{entity.transporter}</span>
        <span className="text-slate-400">•</span>
        <span className="text-slate-500">{entity.branch}</span>
        {!entity.isActive && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold uppercase">
            Inactive
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[11px] text-slate-500">Overall Compliance:</span>
        <EtOverallStatusCell
          status={evaluation.overallStatus}
          reasons={evaluation.reasons}
          entityLabel={entityType === "vehicle" ? veh.registrationNo : drv.name}
          entitySubtitle={entity.transporter}
        />
      </div>
    </div>
  );

  const mainContent = (
    <div className="space-y-4">
      {/* Compliance Details (FRS FR-012 + FR-004) */}
          <div className="bg-[#F8FAFC] dark:bg-slate-800/50 rounded-xl border border-[#DFE3EB] dark:border-slate-800 p-3.5">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                Compliance Details
              </span>
            </div>

            {entityType === "vehicle" ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Manufacturing Date</label>
                  <input
                    type="date"
                    value={veh.manufacturingDate || ""}
                    disabled={!permissions.uploadEdit}
                    onChange={(e) =>
                      handleUpdateEntityDetails("vehicle", veh.id, { manufacturingDate: e.target.value })
                    }
                    className="w-full h-8 px-2.5 border border-[#DFE3EB] dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Induction Date</label>
                  <input
                    type="date"
                    value={veh.inductionDate || ""}
                    disabled={!permissions.uploadEdit}
                    onChange={(e) =>
                      handleUpdateEntityDetails("vehicle", veh.id, { inductionDate: e.target.value })
                    }
                    className="w-full h-8 px-2.5 border border-[#DFE3EB] dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Ownership</label>
                  <SelectDropdown
                    value={veh.ownership || "Vendor"}
                    disabled={!permissions.uploadEdit}
                    options={["Owned", "Vendor", "Leased"]}
                    onChange={(val) =>
                      handleUpdateEntityDetails("vehicle", veh.id, { ownership: val })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Permit Type</label>
                  <SelectDropdown
                    value={veh.permitType || "Contract Carriage"}
                    disabled={!permissions.uploadEdit}
                    options={["Contract Carriage", "State Permit", "All India"]}
                    onChange={(val) =>
                      handleUpdateEntityDetails("vehicle", veh.id, { permitType: val })
                    }
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-end">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Induction Date</label>
                  <input
                    type="date"
                    value={drv.inductionDate || ""}
                    disabled={!permissions.uploadEdit}
                    onChange={(e) =>
                      handleUpdateEntityDetails("driver", drv.id, { inductionDate: e.target.value })
                    }
                    className="w-full h-8 px-2.5 border border-[#DFE3EB] dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Date of Birth (Max Age: {companyConfig.driverSettings.maxAge || "—"} yrs)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={drv.dob || ""}
                      disabled={!permissions.uploadEdit}
                      onChange={(e) =>
                        handleUpdateEntityDetails("driver", drv.id, { dob: e.target.value })
                      }
                      className="flex-1 h-8 px-2.5 border border-[#DFE3EB] dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 disabled:opacity-60"
                    />
                    {age !== null && (
                      <span
                        className={cn(
                          "px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap",
                          overMaxAge ? "bg-rose-100 text-rose-700" : "bg-emerald-50 text-emerald-700",
                        )}
                      >
                        {age} yrs
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Profile Image {companyConfig.driverSettings.photoRequired && <span className="text-rose-600">*</span>}
                  </label>
                  <button
                    type="button"
                    disabled={!permissions.uploadEdit}
                    onClick={() =>
                      handleUpdateEntityDetails("driver", drv.id, { hasProfileImage: !drv.hasProfileImage })
                    }
                    className={cn(
                      "w-full h-8 inline-flex items-center justify-center gap-1.5 px-2.5 rounded-md border text-xs font-medium transition cursor-pointer disabled:opacity-60",
                      drv.hasProfileImage
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                        : "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100",
                    )}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    {drv.hasProfileImage ? "Profile Image Uploaded" : "Profile Image Missing"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Document Grid (FRS FR-010) */}
          <div className="overflow-x-auto border border-[#DFE3EB] dark:border-slate-800 rounded-xl">
            <table ref={tableRef} className="w-full text-left border-collapse min-w-[1140px]">
              <thead>
                <tr className="bg-[#EAF0F6]/70 dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-600 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap">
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
                      className={colIdx === 0 ? "px-3" : "px-2.5"}
                    />
                  ))}
                  <th className="px-2 py-2.5 text-center">Download</th>
                  <th className="px-2 py-2.5 text-center">Add Reminder</th>
                  <th className="px-2 py-2.5 text-center">History</th>
                  <th className="px-2 py-2.5 text-center">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800 text-xs">
                {gridRows.length === 0 ? (
                  <tr>
                    <td colSpan={activeColumns.length + 4} className="p-8 text-center text-slate-500">
                      No compliance documents matching filters. Click <strong>+ Document</strong> above to upload.
                    </td>
                  </tr>
                ) : (
                  gridRows.map(({ itemConfig: ic, evalItem: ev }) => {
                    const rec = ev?.latestRecord;
                    const hasFiles = Boolean(rec?.files && rec.files.length > 0);
                    const isRejected = Boolean(
                      rec && (rec.approvalStatus === "Rejected" || rec.approvalStatus === "System Rejected"),
                    );

                    return (
                      <tr
                        key={ic.code}
                        className={cn(
                          "group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition",
                          !rec && ic.isMandatory && "bg-rose-50/30 dark:bg-rose-950/10",
                        )}
                      >
                        {activeColumns.map((col, colIdx) => {
                          const sticky = getStickyBodyCellStyle(col, stickyOffsets, lastPinnedId);
                          const pad = colIdx === 0 ? "px-3" : "px-2.5";
                          switch (col.id) {
                            case "docType":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap", sticky.className)}>
                                  {ic.name}
                                  {ic.isMandatory && <span className="text-rose-600 ml-0.5 font-bold">*</span>}
                                </td>
                              );
                            case "docName":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-700 dark:text-slate-200 whitespace-nowrap", sticky.className)}>
                                  {rec?.documentName || ic.name}
                                  {rec?.extraValue && (
                                    <div className="text-[10px] text-slate-400">
                                      {ic.extraField}: {rec.extraValue}
                                    </div>
                                  )}
                                </td>
                              );
                            case "docNo":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 text-slate-700 dark:text-slate-200", sticky.className)}>
                                  {rec?.documentNumber || <span className="text-slate-400">—</span>}
                                </td>
                              );
                            case "files":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 max-w-[210px]", sticky.className)}>
                                  {hasFiles && rec ? (
                                    <button
                                      type="button"
                                      onClick={() => setPreviewModal(rec)}
                                      className="flex items-center gap-1.5 text-left group w-full cursor-pointer"
                                    >
                                      <span className="p-1 rounded bg-[#0089FF]/10 text-[#0089FF] group-hover:bg-[#0089FF] group-hover:text-white transition shrink-0">
                                        <Eye className="w-3.5 h-3.5" />
                                      </span>
                                      <span className="truncate text-[11px] text-slate-700 dark:text-slate-200 underline decoration-dotted">
                                        {rec.files.map((f) => f.name).join(", ")}
                                      </span>
                                    </button>
                                  ) : ic.requiresFile === false ? (
                                    <span className="text-[11px] text-slate-400">Not required</span>
                                  ) : (
                                    <button
                                      type="button"
                                      disabled={!permissions.uploadEdit}
                                      onClick={() => openAddModal(ic.code)}
                                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded border border-dashed border-slate-300 dark:border-slate-600 text-[11px] text-slate-500 hover:border-[#0089FF] hover:text-[#0089FF] cursor-pointer disabled:opacity-50"
                                    >
                                      <Upload className="w-3 h-3" />
                                      {rec ? "Attach file" : "Upload file"}
                                    </button>
                                  )}
                                </td>
                              );
                            case "issueDate":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap text-slate-600 dark:text-slate-300", sticky.className)}>
                                  {rec?.issueDate ? formatDateDisplay(rec.issueDate) : "—"}
                                </td>
                              );
                            case "expiryDate":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap text-slate-700 dark:text-slate-200 font-medium", sticky.className)}>
                                  {rec?.isLifetime ? (
                                    <span className="text-emerald-700 text-[11px] font-semibold">Lifetime</span>
                                  ) : rec?.expiryDate ? (
                                    formatDateDisplay(rec.expiryDate)
                                  ) : (
                                    "—"
                                  )}
                                </td>
                              );
                            case "verification":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5", sticky.className)}>
                                  {ic.isVerification ? (
                                    rec?.verificationResult ? (
                                      <EtStatusBadge status={rec.verificationResult} size="xs" />
                                    ) : (
                                      <span className="text-slate-400">—</span>
                                    )
                                  ) : (
                                    <span className="text-slate-300 text-[10px]">N/A</span>
                                  )}
                                </td>
                              );
                            case "approval":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                                  {rec ? <EtStatusBadge status={rec.approvalStatus} size="xs" /> : <span className="text-slate-400">—</span>}
                                </td>
                              );
                            case "validity":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 whitespace-nowrap", sticky.className)}>
                                  <EtStatusBadge status={ev?.validityStatus || "Not Uploaded"} size="xs" />
                                </td>
                              );
                            case "remarks":
                              return (
                                <td key={col.id} style={sticky.style} className={cn(pad, "py-2.5 max-w-[200px]", sticky.className)}>
                                  <div className="space-y-1">
                                    {rec?.remarks && (
                                      <div className={cn("text-[11px] leading-snug", isRejected ? "text-rose-700 font-medium" : "text-slate-500")}>
                                        {rec.remarks}
                                      </div>
                                    )}
                                    {permissions.uploadEdit && (
                                      <div className="flex flex-wrap gap-1">
                                        {!rec && (
                                          <button
                                            type="button"
                                            onClick={() => openAddModal(ic.code)}
                                            className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#0089FF] text-white hover:bg-[#0070d6] cursor-pointer"
                                          >
                                            Upload
                                          </button>
                                        )}
                                        {isRejected && rec && (
                                          <button
                                            type="button"
                                            onClick={() => openReuploadModal(ic.code, rec)}
                                            className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
                                          >
                                            <Upload className="w-2.5 h-2.5" /> Re-upload
                                          </button>
                                        )}
                                        {rec && rec.approvalStatus === "Approved" && (
                                          <button
                                            type="button"
                                            onClick={() => openRenewModal(ic.code, rec)}
                                            className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-[#0089FF] border border-sky-200 hover:bg-sky-100 cursor-pointer"
                                          >
                                            <RotateCw className="w-2.5 h-2.5" /> Renew
                                          </button>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </td>
                              );
                            default:
                              return null;
                          }
                        })}
                        <td className="px-2 py-2.5 text-center">
                          {hasFiles && rec ? (
                            <button
                              type="button"
                              onClick={() => toast.success(`Downloaded ${rec.files.length} file(s) for ${ic.name}.`)}
                              className="text-[#0089FF] hover:text-sky-800 cursor-pointer"
                            >
                              <Download className="w-4 h-4 mx-auto" />
                            </button>
                          ) : (
                            <span className="text-slate-400">--</span>
                          )}
                        </td>
                        <td className="px-2 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => setReminderModal(ic.name)}
                            className="text-slate-500 hover:text-[#0089FF] cursor-pointer"
                          >
                            <Bell className="w-4 h-4 mx-auto" />
                          </button>
                        </td>
                        <td className="px-2 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => setHistoryModal(ic.code)}
                            className="text-slate-500 hover:text-[#0089FF] cursor-pointer"
                          >
                            <History className="w-4 h-4 mx-auto" />
                          </button>
                        </td>
                        <td className="px-2 py-2.5 text-center">
                          {rec ? (
                            <button
                              type="button"
                              disabled={!permissions.uploadEdit && !permissions.deleteApproved}
                              onClick={() => {
                                if (rec.approvalStatus === "Approved" && !permissions.deleteApproved) {
                                  toast.error("Deleting an Approved record requires the Approve right.");
                                  return;
                                }
                                setDeleteReason("");
                                setDeleteModal({ record: rec, itemName: ic.name });
                              }}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer disabled:opacity-30"
                            >
                              <Trash2 className="w-4 h-4 mx-auto" />
                            </button>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

      {recordModal && (
        <RecordFormModal
          modal={recordModal}
          entityType={entityType}
          itemConfigs={itemConfigs}
          onClose={() => setRecordModal(null)}
          onSubmit={(payload) => {
            handleSaveRecord(entityType, entity.id, payload);
            setRecordModal(null);
          }}
        />
      )}

      {createDriverOpen && (
        <CreateDriverModal
          onClose={() => setCreateDriverOpen(false)}
          onCreate={(driverData) => {
            handleCreateDriver(driverData);
            setCreateDriverOpen(false);
          }}
        />
      )}

      <EtModal
        open={Boolean(historyModal)}
        onClose={() => setHistoryModal(null)}
        title={
          historyModal === "ALL"
            ? `Full Compliance History — ${entityType === "vehicle" ? veh.registrationNo : drv.name}`
            : `History — ${itemConfigs.find((i) => i.code === historyModal)?.name || historyModal}`
        }
        size="lg"
        footer={
          <button
            type="button"
            onClick={() => setHistoryModal(null)}
            className="h-8 px-3.5 rounded-md border border-[#DFE3EB] bg-white text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        }
      >
        <div className="space-y-4">
          {historyModal !== "ALL" && (
            <div>
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Version Timeline</h4>
              <div className="space-y-2">
                {(entity.records || [])
                  .filter((r) => r.itemCode === historyModal)
                  .sort((a, b) => (b.version || 1) - (a.version || 1))
                  .map((r) => (
                    <div
                      key={r.id}
                      className={cn(
                        "p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2",
                        r.isDeleted ? "bg-slate-100 border-slate-300 opacity-70" : "bg-[#F8FAFC] border-[#DFE3EB]",
                      )}
                    >
                      <div>
                        <div className="font-semibold text-slate-800">
                          Version {r.version} {r.isDeleted && <span className="text-rose-600">(Deleted)</span>}
                          <span className="ml-2 font-normal text-slate-500">Doc #: {r.documentNumber || "—"}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Issue: {formatDateDisplay(r.issueDate)} • Expiry:{" "}
                          {r.isLifetime ? "Lifetime" : formatDateDisplay(r.expiryDate)} • Uploaded by {r.uploadedBy} (
                          {formatDateTimeDisplay(r.uploadedAt)})
                        </div>
                        {r.remarks && <div className="text-[11px] text-slate-600 mt-1 italic">"{r.remarks}"</div>}
                      </div>
                      <EtStatusBadge status={r.approvalStatus} size="xs" />
                    </div>
                  ))}
              </div>
            </div>
          )}

          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Audit Log Entries</h4>
            <div className="border border-[#DFE3EB] rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAFC] text-[11px] text-slate-600 whitespace-nowrap border-b border-[#DFE3EB]">
                  <tr>
                    <th className="px-3 py-2">Item</th>
                    <th className="px-3 py-2">Action</th>
                    <th className="px-3 py-2">Changed By</th>
                    <th className="px-3 py-2">Changed Time</th>
                    <th className="px-3 py-2">Decision By</th>
                    <th className="px-3 py-2">Comments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7]">
                  {auditLog
                    .filter((l) => l.entityId === entity.id && (historyModal === "ALL" || l.itemCode === historyModal))
                    .map((l) => (
                      <tr key={l.id}>
                        <td className="px-3 py-2 font-medium whitespace-nowrap">{l.itemName}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{l.action}</td>
                        <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{l.changedBy}</td>
                        <td className="px-3 py-2 text-slate-500 whitespace-nowrap">{formatDateTimeDisplay(l.changedTime)}</td>
                        <td className="px-3 py-2 text-slate-500 whitespace-nowrap">{l.actionBy || "—"}</td>
                        <td className="px-3 py-2 text-slate-600">{l.comments || "—"}</td>
                      </tr>
                    ))}
                  {auditLog.filter(
                    (l) => l.entityId === entity.id && (historyModal === "ALL" || l.itemCode === historyModal),
                  ).length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-3 py-4 text-center text-slate-400">
                        No audit entries yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </EtModal>

      <EtModal
        open={Boolean(previewModal)}
        onClose={() => setPreviewModal(null)}
        title={`Document Preview — ${itemConfigs.find((i) => i.code === previewModal?.itemCode)?.name || ""}`}
        subtitle={`Doc #: ${previewModal?.documentNumber || "—"} • v${previewModal?.version || 1}`}
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setPreviewModal(null)}
            className="h-8 px-3.5 rounded-md border border-[#DFE3EB] bg-white text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        }
      >
        <div className="space-y-3">
          {(previewModal?.files || []).map((file, idx) => (
            <EtDocPreview key={idx} file={file} />
          ))}
        </div>
      </EtModal>

      <EtModal
        open={Boolean(deleteModal)}
        onClose={() => setDeleteModal(null)}
        title="Delete Compliance Record"
        subtitle={
          deleteModal?.record?.approvalStatus === "Approved"
            ? "Deleting an Approved record requires a mandatory reason. History is retained."
            : "Confirm removal of this record."
        }
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteModal(null)}
              className="h-8 px-3.5 rounded-md border border-[#DFE3EB] bg-white text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="h-8 px-3.5 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer"
            >
              Confirm Delete
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              You are deleting <strong>{deleteModal?.itemName} (v{deleteModal?.record?.version})</strong> with status{" "}
              <strong>{deleteModal?.record?.approvalStatus}</strong>.
            </span>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Deletion Reason {deleteModal?.record?.approvalStatus === "Approved" && <span className="text-rose-600">*</span>}
            </label>
            <textarea
              rows={3}
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder="Enter reason for audit log..."
              className="w-full px-3 py-2 border border-[#DFE3EB] rounded-lg focus:outline-none focus:border-[#0089FF]"
            />
          </div>
        </div>
      </EtModal>

      <EtModal
        open={Boolean(reminderModal)}
        onClose={() => setReminderModal(null)}
        title={`Add Reminder — ${reminderModal}`}
        subtitle="Expiry notification reminder rule"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReminderModal(null)}
              className="h-8 px-3.5 rounded-md border border-[#DFE3EB] bg-white text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                toast.success(`Reminder set for ${reminderModal}: ${reminderDays} days before expiry → ${reminderEmail}.`);
                setReminderModal(null);
              }}
              className="h-8 px-3.5 rounded-md bg-[#0089FF] text-white text-xs font-semibold cursor-pointer"
            >
              Save Reminder
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Remind Before Expiry (days)</label>
            <input
              type="number"
              min={1}
              max={180}
              value={reminderDays}
              onChange={(e) => setReminderDays(e.target.value)}
              className="w-full h-8 px-3 border border-[#DFE3EB] rounded-md"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Notify Email(s)</label>
            <input
              type="text"
              value={reminderEmail}
              onChange={(e) => setReminderEmail(e.target.value)}
              className="w-full h-8 px-3 border border-[#DFE3EB] rounded-md"
            />
          </div>
        </div>
      </EtModal>

      {typeof document !== "undefined" &&
        createPortal(
          <ColumnConfigModal
            open={columnModalOpen}
            onClose={() => setColumnModalOpen(false)}
            settings={columnSettings}
            onSave={setColumnSettings}
            defaultColumns={defaultDocColumns}
            hideDetailTab
            hidePreferenceTab
          />,
          document.body,
        )}
    </div>
  );

  if (inDrawer) {
    const closeDrawer = onCloseDrawer || (() => {});
    const uploadedCount = gridRows.filter(({ evalItem }) => Boolean(evalItem?.latestRecord)).length;
    const isDetailsDirty =
      entityType === "vehicle"
        ? detailsDraft.manufacturingDate !== (veh.manufacturingDate || "") ||
          detailsDraft.inductionDate !== (veh.inductionDate || "") ||
          detailsDraft.ownership !== (veh.ownership || "Vendor") ||
          detailsDraft.permitType !== (veh.permitType || "Contract Carriage")
        : detailsDraft.inductionDate !== (drv.inductionDate || "") ||
          detailsDraft.dob !== (drv.dob || "") ||
          detailsDraft.hasProfileImage !== Boolean(drv.hasProfileImage);

    const resetDraft = () => {
      setDetailsDraft({
        manufacturingDate: veh.manufacturingDate || "",
        inductionDate: entity.inductionDate || "",
        ownership: veh.ownership || "Vendor",
        permitType: veh.permitType || "Contract Carriage",
        dob: drv.dob || "",
        hasProfileImage: Boolean(drv.hasProfileImage),
      });
    };

    const saveDetailsDraft = () => {
      if (entityType === "vehicle") {
        handleUpdateEntityDetails("vehicle", veh.id, {
          manufacturingDate: detailsDraft.manufacturingDate,
          inductionDate: detailsDraft.inductionDate,
          ownership: detailsDraft.ownership,
          permitType: detailsDraft.permitType,
        });
      } else {
        handleUpdateEntityDetails("driver", drv.id, {
          inductionDate: detailsDraft.inductionDate,
          dob: detailsDraft.dob,
          hasProfileImage: detailsDraft.hasProfileImage,
        });
      }
      toast.success("Compliance details saved.");
    };

    const draftAge =
      entityType === "driver" && detailsDraft.dob
        ? calculateAge(detailsDraft.dob, referenceDate)
        : null;
    const draftOverMaxAge =
      entityType === "driver" &&
      companyConfig.driverSettings.maxAge &&
      draftAge !== null &&
      draftAge > Number(companyConfig.driverSettings.maxAge);

    const hasSubView = Boolean(
      recordModal || createDriverOpen || previewModal || deleteModal || reminderModal,
    );

    const clearSubViews = () => {
      setRecordModal(null);
      setCreateDriverOpen(false);
      setPreviewModal(null);
      setDeleteModal(null);
      setReminderModal(null);
    };

    let drawerFooter: React.ReactNode = null;
    if (recordModal) {
      drawerFooter = (
        <div className="flex w-full items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setRecordModal(null)}
            className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="et-drawer-record-form"
            className="h-9 px-5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer"
          >
            Save
          </button>
        </div>
      );
    } else if (createDriverOpen) {
      drawerFooter = (
        <div className="flex w-full items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setCreateDriverOpen(false)}
            className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="et-drawer-driver-form"
            className="h-9 px-5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer"
          >
            Create Driver
          </button>
        </div>
      );
    } else if (previewModal) {
      drawerFooter = (
        <div className="flex w-full items-center justify-end">
          <button
            type="button"
            onClick={() => setPreviewModal(null)}
            className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
          >
            Back
          </button>
        </div>
      );
    } else if (deleteModal) {
      drawerFooter = (
        <div className="flex w-full items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteModal(null)}
            className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="h-9 px-5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
          >
            Confirm Delete
          </button>
        </div>
      );
    } else if (reminderModal) {
      drawerFooter = (
        <div className="flex w-full items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setReminderModal(null)}
            className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              toast.success(
                `Reminder set for ${reminderModal}: ${reminderDays} days before expiry → ${reminderEmail}.`,
              );
              setReminderModal(null);
            }}
            className="h-9 px-5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer"
          >
            Save Reminder
          </button>
        </div>
      );
    } else if (drawerTab === "history") {
      drawerFooter = (
        <div className="flex w-full items-center justify-end">
          <button
            type="button"
            onClick={closeDrawer}
            className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
        </div>
      );
    } else {
      drawerFooter = (
        <>
          <button
            type="button"
            onClick={() => {
              resetDraft();
              toast.info("Form reset.");
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#DFE3EB] bg-white px-4 text-xs font-medium text-[#2F3542] hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeDrawer}
              className="h-9 px-4 rounded-md border border-[#DFE3EB] bg-white text-[#2F3542] text-xs font-medium hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (isDetailsDirty) {
                  saveDetailsDraft();
                }
                closeDrawer();
              }}
              className="h-9 px-5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] text-white text-xs font-semibold cursor-pointer"
            >
              Save
            </button>
          </div>
        </>
      );
    }

    const activeRecordConfig = recordModal
      ? itemConfigs.find((i) => i.code === recordModal.itemCode) || itemConfigs[0]
      : null;

    return (
      <EtDetailDrawer
        open
        onClose={closeDrawer}
        title={entityType === "vehicle" ? veh.registrationNo : drv.name}
        headerExtra={<EtStatusBadge status={evaluation.overallStatus} size="xs" />}
        width="xl"
        tabs={
          hasSubView
            ? undefined
            : [
                { id: "documents", label: "Document" },
                { id: "details", label: "Compliance Details" },
                { id: "history", label: "History" },
              ]
        }
        activeTab={drawerTab}
        onTabChange={(id) => setDrawerTab(id as DrawerTab)}
        footer={drawerFooter}
      >
        {hasSubView ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <button
                type="button"
                onClick={clearSubViews}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0089FF] hover:underline cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Documents</span>
              </button>
              <span className="text-xs font-semibold text-slate-700">
                {recordModal
                  ? recordModal.mode === "add"
                    ? "Add Document"
                    : recordModal.mode === "renew"
                      ? `Renew ${activeRecordConfig?.name || ""}`
                      : `Re-upload ${activeRecordConfig?.name || ""}`
                  : createDriverOpen
                    ? "Add New Driver"
                    : previewModal
                      ? `Preview — ${itemConfigs.find((i) => i.code === previewModal.itemCode)?.name || ""}`
                      : deleteModal
                        ? `Delete — ${deleteModal.itemName}`
                        : reminderModal
                          ? `Add Reminder — ${reminderModal}`
                          : ""}
              </span>
            </div>

            {recordModal && (
              <div className="space-y-3">
                <div className="rounded-md bg-[#F8FAFC] border border-[#DFE3EB] px-3.5 py-2 text-[11px] text-slate-600">
                  {recordModal.mode === "renew"
                    ? "Existing Approved version remains active while this renewal awaits approval."
                    : activeRecordConfig?.approvalRequired
                      ? "Approval is required for this item — submission queues in Pending Approval."
                      : "Approval is not required — submission is auto-Approved."}
                </div>
                <RecordFormBody
                  formId="et-drawer-record-form"
                  modal={recordModal}
                  itemConfigs={itemConfigs}
                  onSubmit={(payload) => {
                    handleSaveRecord(entityType, entity.id, payload);
                    setRecordModal(null);
                  }}
                />
              </div>
            )}

            {createDriverOpen && (
              <CreateDriverFormBody
                formId="et-drawer-driver-form"
                onCreate={(driverData) => {
                  handleCreateDriver(driverData);
                  setCreateDriverOpen(false);
                }}
              />
            )}

            {previewModal && (
              <div className="space-y-3">
                <div className="text-xs text-slate-500">
                  Doc #: <span className="font-semibold text-slate-800">{previewModal.documentNumber || "—"}</span> • Version {previewModal.version || 1}
                </div>
                {(previewModal.files || []).map((file, idx) => (
                  <EtDocPreview key={idx} file={file} />
                ))}
              </div>
            )}

            {deleteModal && (
              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    You are deleting <strong>{deleteModal.itemName} (v{deleteModal.record.version})</strong> with status{" "}
                    <strong>{deleteModal.record.approvalStatus}</strong>.
                  </span>
                </div>
                <div>
                  <label className="block font-medium text-[#2F3542] mb-1">
                    Deletion Reason {deleteModal.record.approvalStatus === "Approved" && <span className="text-rose-600">*</span>}
                  </label>
                  <textarea
                    rows={3}
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    placeholder="Enter reason for audit log..."
                    className="w-full px-3 py-2 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
                  />
                </div>
              </div>
            )}

            {reminderModal && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-medium text-[#2F3542] mb-1">Remind Before Expiry (days)</label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={reminderDays}
                    onChange={(e) => setReminderDays(e.target.value)}
                    className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2F3542] mb-1">Notify Email(s)</label>
                  <input
                    type="text"
                    value={reminderEmail}
                    onChange={(e) => setReminderEmail(e.target.value)}
                    className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
                  />
                </div>
              </div>
            )}
          </div>
        ) : drawerTab === "documents" ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="text-[13px] font-semibold text-[#1E293B] dark:text-white">
                  {entity.transporter} • {entity.branch}
                </span>
                <span className="rounded-full bg-[#EBF5FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0089FF]">
                  {uploadedCount} of {gridRows.length} Uploaded
                </span>
              </div>

              <div className="flex items-center gap-2">
                {entityType === "driver" && permissions.uploadEdit && (
                  <button
                    type="button"
                    onClick={() => setCreateDriverOpen(true)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFE3EB] bg-white hover:border-[#0089FF] px-3 text-xs font-medium text-[#2F3542] cursor-pointer"
                  >
                    <UserPlus className="h-3.5 w-3.5 text-[#0089FF]" />
                    <span>Add Driver</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleDownloadAllZip}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DFE3EB] bg-white hover:border-[#0089FF] px-3 text-xs font-medium text-[#2F3542] cursor-pointer"
                >
                  <FolderArchive className="h-3.5 w-3.5 text-[#0089FF]" />
                  <span>ZIP</span>
                </button>
                {permissions.uploadEdit && (
                  <button
                    type="button"
                    onClick={() => openAddModal()}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#0089FF] hover:bg-[#0070d6] px-3.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                    <span>Add Document</span>
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto border border-[#DFE3EB] dark:border-slate-800 rounded-md">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EAF0F6] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-[#2F3542] dark:text-slate-300 border-b border-[#DFE3EB] dark:border-slate-800 whitespace-nowrap">
                    <th className="px-3 py-2.5">Document Type</th>
                    <th className="px-2.5 py-2.5">Doc. Number</th>
                    <th className="px-2.5 py-2.5">File</th>
                    <th className="px-2.5 py-2.5">Expiry Date</th>
                    {entityType === "driver" && <th className="px-2.5 py-2.5">Verification</th>}
                    <th className="px-2.5 py-2.5">Approval</th>
                    <th className="px-2.5 py-2.5">Validity</th>
                    <th className="px-3 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800 text-xs">
                  {gridRows.map(({ itemConfig: ic, evalItem: ev }) => {
                    const rec = ev?.latestRecord;
                    const hasFiles = Boolean(rec?.files && rec.files.length > 0);
                    const isRejected = Boolean(
                      rec && (rec.approvalStatus === "Rejected" || rec.approvalStatus === "System Rejected"),
                    );

                    return (
                      <tr key={ic.code} className="hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40">
                        <td className="px-3 py-2.5 font-medium text-[#2F3542] dark:text-slate-100 whitespace-nowrap">
                          {ic.name}
                          {ic.isMandatory && <span className="text-rose-600 ml-0.5">*</span>}
                        </td>
                        <td className="px-2.5 py-2.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {rec?.documentNumber || "—"}
                        </td>
                        <td className="px-2.5 py-2.5 max-w-[160px]">
                          {hasFiles && rec ? (
                            <button
                              type="button"
                              onClick={() => setPreviewModal(rec)}
                              className="inline-flex items-center gap-1 text-[#0089FF] hover:underline truncate max-w-full cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate text-[11px]">{rec.files[0].name}</span>
                            </button>
                          ) : (
                            <span className="text-slate-400 text-[11px]">
                              {ic.requiresFile === false ? "Not required" : "—"}
                            </span>
                          )}
                        </td>
                        <td className="px-2.5 py-2.5 whitespace-nowrap text-slate-700 dark:text-slate-200">
                          {rec?.isLifetime ? (
                            <span className="text-emerald-700 font-medium">Lifetime</span>
                          ) : rec?.expiryDate ? (
                            formatDateDisplay(rec.expiryDate)
                          ) : (
                            "—"
                          )}
                        </td>
                        {entityType === "driver" && (
                          <td className="px-2.5 py-2.5 whitespace-nowrap">
                            {ic.isVerification ? (
                              rec?.verificationResult ? (
                                <EtStatusBadge status={rec.verificationResult} size="xs" />
                              ) : (
                                "—"
                              )
                            ) : (
                              <span className="text-slate-300 text-[10px]">N/A</span>
                            )}
                          </td>
                        )}
                        <td className="px-2.5 py-2.5 whitespace-nowrap">
                          {rec ? <EtStatusBadge status={rec.approvalStatus} size="xs" /> : <span className="text-slate-400">—</span>}
                        </td>
                        <td className="px-2.5 py-2.5 whitespace-nowrap">
                          <EtStatusBadge status={ev?.validityStatus || "Not Uploaded"} size="xs" />
                        </td>
                        <td className="px-3 py-2.5 whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {permissions.uploadEdit && !rec && (
                              <button
                                type="button"
                                onClick={() => openAddModal(ic.code)}
                                className="h-6 px-2.5 rounded border border-[#DFE3EB] bg-white text-[11px] font-medium text-[#0089FF] hover:border-[#0089FF] cursor-pointer"
                              >
                                Upload
                              </button>
                            )}
                            {permissions.uploadEdit && isRejected && rec && (
                              <button
                                type="button"
                                onClick={() => openReuploadModal(ic.code, rec)}
                                className="h-6 px-2.5 rounded border border-rose-200 bg-rose-50 text-[11px] font-medium text-rose-700 hover:bg-rose-100 cursor-pointer"
                              >
                                Re-upload
                              </button>
                            )}
                            {permissions.uploadEdit && rec && rec.approvalStatus === "Approved" && (
                              <button
                                type="button"
                                onClick={() => openRenewModal(ic.code, rec)}
                                className="h-6 px-2.5 rounded border border-[#DFE3EB] bg-white text-[11px] font-medium text-[#0089FF] hover:border-[#0089FF] cursor-pointer"
                              >
                                Renew
                              </button>
                            )}
                            <button
                              type="button"
                              title="Add Reminder"
                              onClick={() => setReminderModal(ic.name)}
                              className="p-1 text-slate-400 hover:text-[#0089FF] cursor-pointer"
                            >
                              <Bell className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title="History"
                              onClick={() => {
                                setHistoryFilterCode(ic.code);
                                setDrawerTab("history");
                              }}
                              className="p-1 text-slate-400 hover:text-[#0089FF] cursor-pointer"
                            >
                              <History className="w-3.5 h-3.5" />
                            </button>
                            {rec && (
                              <button
                                type="button"
                                title="Delete"
                                disabled={!permissions.uploadEdit && !permissions.deleteApproved}
                                onClick={() => {
                                  if (rec.approvalStatus === "Approved" && !permissions.deleteApproved) {
                                    toast.error("Deleting an Approved record requires the Approve right.");
                                    return;
                                  }
                                  setDeleteReason("");
                                  setDeleteModal({ record: rec, itemName: ic.name });
                                }}
                                className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer disabled:opacity-30"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : drawerTab === "details" ? (
          <div className="divide-y divide-[#F1F5F9] text-xs">
            <div className="flex items-center gap-4 py-3.5">
              <div className="w-40 shrink-0 text-[13px] font-medium text-[#2F3542]">
                {entityType === "vehicle" ? "Vehicle No." : "Driver Name"}
              </div>
              <div className="flex-1 font-semibold text-slate-800">
                {entityType === "vehicle" ? veh.registrationNo : drv.name}
              </div>
            </div>
            <div className="flex items-center gap-4 py-3.5">
              <div className="w-40 shrink-0 text-[13px] font-medium text-[#2F3542]">Transporter / Branch</div>
              <div className="flex-1 text-slate-600">
                {entity.transporter} • {entity.branch}
              </div>
            </div>

            {entityType === "vehicle" ? (
              <>
                <div className="flex items-center gap-4 py-3.5">
                  <label className="w-40 shrink-0 text-[13px] font-medium text-[#2F3542]">Manufacturing Date</label>
                  <div className="w-64">
                    <input
                      type="date"
                      value={detailsDraft.manufacturingDate}
                      disabled={!permissions.uploadEdit}
                      onChange={(e) => setDetailsDraft((p) => ({ ...p, manufacturingDate: e.target.value }))}
                      className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md bg-white disabled:opacity-60"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-4 py-3.5">
                  <label className="w-40 shrink-0 text-[13px] font-medium text-[#2F3542]">Induction Date</label>
                  <div className="w-64">
                    <input
                      type="date"
                      value={detailsDraft.inductionDate}
                      disabled={!permissions.uploadEdit}
                      onChange={(e) => setDetailsDraft((p) => ({ ...p, inductionDate: e.target.value }))}
                      className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md bg-white disabled:opacity-60"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-4 py-3.5">
                  <label className="w-40 shrink-0 text-[13px] font-medium text-[#2F3542]">Ownership</label>
                  <div className="w-64">
                    <SelectDropdown
                      value={detailsDraft.ownership}
                      disabled={!permissions.uploadEdit}
                      options={["Owned", "Vendor", "Leased"]}
                      onChange={(val) => setDetailsDraft((p) => ({ ...p, ownership: val }))}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-4 py-3.5">
                  <label className="w-40 shrink-0 text-[13px] font-medium text-[#2F3542]">Permit Type</label>
                  <div className="w-64">
                    <SelectDropdown
                      value={detailsDraft.permitType}
                      disabled={!permissions.uploadEdit}
                      options={["Contract Carriage", "State Permit", "All India"]}
                      onChange={(val) => setDetailsDraft((p) => ({ ...p, permitType: val }))}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-4 py-3.5">
                  <label className="w-40 shrink-0 text-[13px] font-medium text-[#2F3542]">Induction Date</label>
                  <div className="w-64">
                    <input
                      type="date"
                      value={detailsDraft.inductionDate}
                      disabled={!permissions.uploadEdit}
                      onChange={(e) => setDetailsDraft((p) => ({ ...p, inductionDate: e.target.value }))}
                      className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md bg-white disabled:opacity-60"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-4 py-3.5">
                  <label className="w-40 shrink-0 text-[13px] font-medium text-[#2F3542]">
                    Date of Birth
                    <div className="text-[11px] font-normal text-slate-400">
                      Max Age: {companyConfig.driverSettings.maxAge || "—"} yrs
                    </div>
                  </label>
                  <div className="flex items-center gap-2.5 w-64">
                    <input
                      type="date"
                      value={detailsDraft.dob}
                      disabled={!permissions.uploadEdit}
                      onChange={(e) => setDetailsDraft((p) => ({ ...p, dob: e.target.value }))}
                      className="flex-1 h-9 px-3 border border-[#DFE3EB] rounded-md bg-white disabled:opacity-60"
                    />
                    {draftAge !== null && (
                      <span
                        className={cn(
                          "px-2 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap",
                          draftOverMaxAge ? "bg-rose-100 text-rose-700" : "bg-emerald-50 text-emerald-700",
                        )}
                      >
                        {draftAge} yrs
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 py-3.5">
                  <label className="w-40 shrink-0 text-[13px] font-medium text-[#2F3542]">Profile Image</label>
                  <div className="w-64">
                    <button
                      type="button"
                      disabled={!permissions.uploadEdit}
                      onClick={() => setDetailsDraft((p) => ({ ...p, hasProfileImage: !p.hasProfileImage }))}
                      className={cn(
                        "w-full h-9 inline-flex items-center justify-center gap-1.5 px-3 rounded-md border text-xs font-medium transition cursor-pointer disabled:opacity-60",
                        detailsDraft.hasProfileImage
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                          : "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100",
                      )}
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {detailsDraft.hasProfileImage ? "Profile Image Uploaded" : "Profile Image Missing"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#2F3542]">
                {historyFilterCode === "ALL"
                  ? "Audit History (All Documents)"
                  : `Audit History — ${itemConfigs.find((i) => i.code === historyFilterCode)?.name || historyFilterCode}`}
              </span>
              {historyFilterCode !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setHistoryFilterCode("ALL")}
                  className="text-xs font-semibold text-[#0089FF] hover:underline cursor-pointer"
                >
                  Show All Items
                </button>
              )}
            </div>
            <div className="border border-[#DFE3EB] rounded-md overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EAF0F6] text-[11px] font-semibold uppercase text-[#2F3542] whitespace-nowrap border-b border-[#DFE3EB]">
                  <tr>
                    <th className="px-3 py-2.5">Item</th>
                    <th className="px-3 py-2.5">Action</th>
                    <th className="px-3 py-2.5">Changed By</th>
                    <th className="px-3 py-2.5">Changed Time</th>
                    <th className="px-3 py-2.5">Comments</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF2F7]">
                  {auditLog
                    .filter((l) => l.entityId === entity.id && (historyFilterCode === "ALL" || l.itemCode === historyFilterCode))
                    .map((l) => (
                      <tr key={l.id}>
                        <td className="px-3 py-2 font-medium whitespace-nowrap">{l.itemName}</td>
                        <td className="px-3 py-2 whitespace-nowrap">{l.action}</td>
                        <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{l.changedBy}</td>
                        <td className="px-3 py-2 text-slate-500 whitespace-nowrap">{formatDateTimeDisplay(l.changedTime)}</td>
                        <td className="px-3 py-2 text-slate-600">{l.comments || "—"}</td>
                      </tr>
                    ))}
                  {auditLog.filter((l) => l.entityId === entity.id && (historyFilterCode === "ALL" || l.itemCode === historyFilterCode)).length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-6 text-center text-slate-400">
                        No audit entries yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </EtDetailDrawer>
    );
  }

  return (
    <EtSettingShell
      title={entityType === "vehicle" ? "Vehicle Document Compliance" : "Driver Document Compliance"}
      toolbar={toolbar}
      subHeader={subHeader}
    >
      {mainContent}
    </EtSettingShell>
  );
}

function RecordFormBody({
  formId,
  modal,
  itemConfigs,
  onSubmit,
}: {
  formId: string;
  modal: RecordModalState;
  itemConfigs: EtComplianceItemConfig[];
  onSubmit: (payload: SaveRecordPayload) => void;
}) {
  const [itemCode, setItemCode] = useState(modal.itemCode);
  const itemConfig = itemConfigs.find((i) => i.code === itemCode) || itemConfigs[0];
  const ex = modal.existingRecord;

  const [documentName, setDocumentName] = useState(ex?.documentName || itemConfig?.name || "");
  const [documentNumber, setDocumentNumber] = useState(
    modal.mode === "reupload" || modal.mode === "renew" ? ex?.documentNumber || "" : "",
  );
  const [extraValue, setExtraValue] = useState(
    ex?.extraValue || itemConfig?.extraFieldOptions?.[0] || "",
  );
  const [issueDate, setIssueDate] = useState(modal.mode === "reupload" ? ex?.issueDate || "" : "2026-12-28");
  const [expiryDate, setExpiryDate] = useState(modal.mode === "reupload" ? ex?.expiryDate || "" : "");
  const [isLifetime, setIsLifetime] = useState(modal.mode === "reupload" ? Boolean(ex?.isLifetime) : false);
  const [verificationResult, setVerificationResult] = useState<EtVerificationResult>(
    ex?.verificationResult || "Pending",
  );
  const [files, setFiles] = useState<EtDocFile[]>([]);
  const [remarks, setRemarks] = useState("");

  const handleItemChange = (nextCode: string) => {
    setItemCode(nextCode);
    const nextCfg = itemConfigs.find((i) => i.code === nextCode);
    if (nextCfg) {
      setDocumentName(nextCfg.name);
      setExtraValue(nextCfg.extraFieldOptions?.[0] || "");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    const valid: EtDocFile[] = [];
    for (const file of selected) {
      const extOk = /\.(pdf|jpg|jpeg|png)$/i.test(file.name);
      const sizeMb = file.size / (1024 * 1024);
      if (!extOk) {
        toast.error(`Rejected ${file.name}: Only PDF, JPG, JPEG, PNG allowed.`);
        continue;
      }
      if (sizeMb > 5) {
        toast.error(`Rejected ${file.name}: Max 5 MB per file.`);
        continue;
      }
      valid.push({ name: file.name, type: file.type || "application/pdf", sizeMb: Number(sizeMb.toFixed(2)) || 0.4 });
    }
    setFiles((prev) => [...prev, ...valid]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const needsFile = itemConfig?.requiresFile !== false && !itemConfig?.isVerification;
    if (needsFile && files.length === 0) {
      toast.error("Please upload at least one file (PDF, JPG, JPEG, PNG, max 5 MB).");
      return;
    }
    onSubmit({
      mode: modal.mode === "add" ? "new" : modal.mode,
      itemCode,
      documentName: documentName.trim() || itemConfig?.name || "",
      documentNumber: itemConfig?.fileOnly ? "" : documentNumber,
      extraValue: itemConfig?.extraField ? extraValue : undefined,
      issueDate: itemConfig?.fileOnly ? "" : issueDate,
      expiryDate: itemConfig?.hasExpiry === false || isLifetime ? "" : expiryDate,
      isLifetime: itemConfig?.allowLifetime ? isLifetime : false,
      verificationResult: itemConfig?.isVerification ? verificationResult : undefined,
      files,
      remarks,
    });
  };

  return (
    <form id={formId} onSubmit={handleSubmit} className="space-y-4 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block font-medium text-[#2F3542] mb-1">Document Type *</label>
          <SelectDropdown
            value={itemCode}
            disabled={modal.mode !== "add"}
            options={itemConfigs.map((ic) => ({
              value: ic.code,
              label: `${ic.name} ${ic.isMandatory ? "(Mandatory)" : "(Optional)"}`,
            }))}
            onChange={handleItemChange}
          />
        </div>
        <div>
          <label className="block font-medium text-[#2F3542] mb-1">Document Name</label>
          <input
            type="text"
            value={documentName}
            onChange={(e) => setDocumentName(e.target.value)}
            placeholder={itemConfig?.name || "Document Name"}
            className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
          />
        </div>
      </div>

      {!itemConfig?.fileOnly && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-medium text-[#2F3542] mb-1">{itemConfig?.numberLabel || "Document Number"}</label>
            <input
              type="text"
              value={documentNumber}
              onChange={(e) => setDocumentNumber(e.target.value)}
              placeholder="Enter number..."
              className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
            />
          </div>

          {itemConfig?.isVerification && (
            <div>
              <label className="block font-medium text-[#2F3542] mb-1">Verification Result</label>
              <SelectDropdown
                value={verificationResult}
                options={["Success", "Pending", "Failed"]}
                onChange={(v) => setVerificationResult(v as EtVerificationResult)}
              />
            </div>
          )}

          {itemConfig?.extraField && (
            <div>
              <label className="block font-medium text-[#2F3542] mb-1">{itemConfig.extraField}</label>
              {itemConfig.extraFieldType === "select" && itemConfig.extraFieldOptions ? (
                <SelectDropdown
                  value={extraValue}
                  options={itemConfig.extraFieldOptions}
                  onChange={setExtraValue}
                />
              ) : (
                <input
                  type={itemConfig.extraFieldType === "date" ? "date" : "text"}
                  value={extraValue}
                  onChange={(e) => setExtraValue(e.target.value)}
                  className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
                />
              )}
            </div>
          )}
        </div>
      )}

      {!itemConfig?.fileOnly && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block font-medium text-[#2F3542] mb-1">Issue Date</label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
            />
          </div>
          {itemConfig?.hasExpiry !== false && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-medium text-[#2F3542]">Expiry Date</label>
                {itemConfig?.allowLifetime && (
                  <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
                    <input type="checkbox" checked={isLifetime} onChange={(e) => setIsLifetime(e.target.checked)} />
                    Lifetime
                  </label>
                )}
              </div>
              <input
                type="date"
                value={expiryDate}
                disabled={isLifetime}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md disabled:bg-slate-100 focus:outline-none focus:border-[#0089FF]"
              />
            </div>
          )}
        </div>
      )}

      {itemConfig?.requiresFile !== false && (
        <div>
          <label className="block font-medium text-[#2F3542] mb-1">
            Upload Document(s) (PDF, JPG, JPEG, PNG • max 5 MB)
          </label>
          <label className="flex flex-col items-center justify-center border border-dashed border-[#CBD5E1] rounded-lg p-5 bg-[#F8FAFC] hover:bg-sky-50/50 hover:border-[#0089FF] transition cursor-pointer">
            <Upload className="w-5 h-5 text-slate-400 mb-1" />
            <span className="text-[11px] text-slate-600">Click to select one or more files</span>
            <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="hidden" />
          </label>
          {files.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {files.map((f, idx) => (
                <span key={idx} className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-sky-50 border border-sky-200 text-[11px] text-[#0089FF]">
                  <FileText className="w-3 h-3" />
                  {f.name} ({f.sizeMb} MB)
                  <button
                    type="button"
                    onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))}
                    className="ml-1 text-rose-600 font-bold cursor-pointer"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div>
        <label className="block font-medium text-[#2F3542] mb-1">Remarks (Optional)</label>
        <input
          type="text"
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Any note for approver..."
          className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
        />
      </div>
    </form>
  );
}

function RecordFormModal({
  modal,
  itemConfigs,
  onClose,
  onSubmit,
}: {
  modal: RecordModalState;
  entityType: EtEntityType;
  itemConfigs: EtComplianceItemConfig[];
  onClose: () => void;
  onSubmit: (payload: SaveRecordPayload) => void;
}) {
  const itemConfig = itemConfigs.find((i) => i.code === modal.itemCode) || itemConfigs[0];
  const titleMap: Record<RecordModalState["mode"], string> = {
    add: "Add Compliance Document",
    renew: `Renew ${itemConfig?.name} (Creates v${(modal.existingRecord?.version || 1) + 1})`,
    reupload: `Re-upload Rejected ${itemConfig?.name}`,
  };

  return (
    <EtModal
      open
      onClose={onClose}
      title={titleMap[modal.mode]}
      subtitle={
        modal.mode === "renew"
          ? "Existing Approved version remains active while this renewal awaits approval."
          : itemConfig?.approvalRequired
            ? "Approval is required for this item — record will queue in Pending Approval."
            : "Approval is NOT required — record will be auto-Approved."
      }
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-3.5 rounded-md border border-[#DFE3EB] bg-white text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="et-modal-record-form"
            className="h-8 px-4 rounded-md bg-[#0089FF] text-white text-xs font-semibold hover:bg-[#0070d6] cursor-pointer"
          >
            Save Record
          </button>
        </>
      }
    >
      <RecordFormBody
        formId="et-modal-record-form"
        modal={modal}
        itemConfigs={itemConfigs}
        onSubmit={onSubmit}
      />
    </EtModal>
  );
}

interface DriverCreatePayload {
  name: string;
  phone: string;
  licenseNo: string;
  transporter: string;
  branch: string;
  dob: string;
  inductionDate: string;
  hasProfileImage: boolean;
  attachDl: boolean;
  dlExpiry: string;
}

function CreateDriverFormBody({
  formId,
  onCreate,
}: {
  formId: string;
  onCreate: (data: DriverCreatePayload) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [licenseNo, setLicenseNo] = useState("");
  const [transporter, setTransporter] = useState("Swift Travels");
  const [branch, setBranch] = useState("Pune - Hinjewadi");
  const [dob, setDob] = useState("1990-06-15");
  const [dlExpiry, setDlExpiry] = useState("2030-06-14");
  const [attachDl, setAttachDl] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !licenseNo.trim()) {
      toast.error("Driver Name and Driving License No. are required.");
      return;
    }
    onCreate({
      name: name.trim(),
      phone: phone.trim() || "+91 98000 00000",
      licenseNo: licenseNo.trim(),
      transporter,
      branch,
      dob,
      inductionDate: "2026-12-28",
      hasProfileImage: true,
      attachDl,
      dlExpiry,
    });
  };

  return (
    <form id={formId} onSubmit={handleSubmit} className="space-y-4 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block font-medium text-[#2F3542] mb-1">Driver Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Rohan Patil"
            className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
          />
        </div>
        <div>
          <label className="block font-medium text-[#2F3542] mb-1">Phone</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98..."
            className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
          />
        </div>
        <div>
          <label className="block font-medium text-[#2F3542] mb-1">Driving License No. *</label>
          <input
            required
            value={licenseNo}
            onChange={(e) => setLicenseNo(e.target.value)}
            placeholder="MH12 202200..."
            className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
          />
        </div>
        <div>
          <label className="block font-medium text-[#2F3542] mb-1">Date of Birth</label>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full h-9 px-3 border border-[#DFE3EB] rounded-md focus:outline-none focus:border-[#0089FF]"
          />
        </div>
        <div>
          <label className="block font-medium text-[#2F3542] mb-1">Transporter</label>
          <SelectDropdown
            value={transporter}
            options={["Swift Travels", "Metro Cabs", "BlueSky Logistics"]}
            onChange={setTransporter}
          />
        </div>
        <div>
          <label className="block font-medium text-[#2F3542] mb-1">Branch</label>
          <SelectDropdown
            value={branch}
            options={["Pune - Hinjewadi", "Pune - Kharadi", "Pune - Magarpatta"]}
            onChange={setBranch}
          />
        </div>
      </div>
      <div className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#DFE3EB] space-y-2.5">
        <label className="inline-flex items-center gap-2 font-medium text-[#2F3542] cursor-pointer">
          <input type="checkbox" checked={attachDl} onChange={(e) => setAttachDl(e.target.checked)} />
          Upload Driving License document now (queues in Pending Approval)
        </label>
        {attachDl && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">DL Expiry Date</label>
              <input
                type="date"
                value={dlExpiry}
                onChange={(e) => setDlExpiry(e.target.value)}
                className="w-full h-9 px-2.5 border border-[#DFE3EB] rounded-md bg-white"
              />
            </div>
            <div className="flex items-end">
              <div className="h-9 px-2.5 rounded-md bg-sky-50 border border-sky-200 text-[#0089FF] text-[11px] w-full flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> DL_Scan_Upload.pdf
              </div>
            </div>
          </div>
        )}
      </div>
    </form>
  );
}

function CreateDriverModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: DriverCreatePayload) => void;
}) {
  return (
    <EtModal
      open
      onClose={onClose}
      title="Create New Driver (With Documents)"
      subtitle="Upload Driving License directly during onboarding."
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-3.5 rounded-md border border-[#DFE3EB] bg-white text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="et-modal-driver-form"
            className="h-8 px-4 rounded-md bg-[#0089FF] text-white text-xs font-semibold cursor-pointer"
          >
            Create Driver
          </button>
        </>
      }
    >
      <CreateDriverFormBody formId="et-modal-driver-form" onCreate={onCreate} />
    </EtModal>
  );
}
