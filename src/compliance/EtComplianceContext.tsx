import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  DEFAULT_REFERENCE_DATE,
  ET_COMPANIES,
  INITIAL_AUDIT_LOG,
  INITIAL_CONFIGS,
  INITIAL_CONFIG_HISTORY,
  INITIAL_DRIVERS,
  INITIAL_EHS_AUDITS,
  INITIAL_OVERRIDE_LOG,
  INITIAL_VEHICLES,
  ROLE_PERMISSIONS,
  USERS_BY_ROLE,
  type EtAuditLogEntry,
  type EtCompany,
  type EtCompanyConfig,
  type EtConfigHistoryEntry,
  type EtDocFile,
  type EtDriver,
  type EtEhsAudit,
  type EtEhsAuditResponse,
  type EtEntityType,
  type EtOverrideLogEntry,
  type EtRole,
  type EtRolePermission,
  type EtUser,
  type EtVehicle,
  type EtVerificationResult,
} from "@/data/etComplianceData";
import {
  evaluateEntityCompliance,
  parseISODate,
  type EtEntityEvaluation,
} from "@/lib/etComplianceEngine";

export type EtComplianceView =
  | "dashboard"
  | "approvals"
  | "vehicle-doc"
  | "driver-doc"
  | "assignment"
  | "ehs"
  | "bulk"
  | "reports"
  | "config";

export type EtReportSubTab = "vehicle" | "driver" | "expiry" | "approval" | "ehs" | "override";

export interface SaveRecordPayload {
  itemCode: string;
  documentName?: string;
  documentNumber: string;
  extraValue?: string;
  issueDate: string;
  expiryDate: string;
  isLifetime: boolean;
  verificationResult?: EtVerificationResult;
  files: EtDocFile[];
  remarks?: string;
  mode: "new" | "renew" | "reupload";
}

export interface CreateDriverPayload {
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

export interface BulkImportRow {
  entityId: string;
  entityLabel: string;
  itemCode: string;
  documentNumber: string;
  issueDate: string;
  expiryDate: string;
  verificationResult?: EtVerificationResult;
}

export interface SubmitEhsAuditPayload {
  vehicleId: string;
  vehicleRegNo: string;
  driverId: string;
  driverName: string;
  location: string;
  odometer: number;
  result: "Passed" | "Failed";
  responses: EtEhsAuditResponse[];
}

export interface EtComplianceContextValue {
  companyId: string;
  setCompanyId: (id: string) => void;
  company: EtCompany;
  role: EtRole;
  setRole: (role: EtRole) => void;
  currentUser: EtUser;
  permissions: EtRolePermission;
  referenceDate: string;
  setReferenceDate: (dateStr: string) => void;
  entityType: EtEntityType;
  setEntityType: (t: EtEntityType) => void;
  selectedVehicleId: string;
  setSelectedVehicleId: (id: string) => void;
  selectedDriverId: string;
  setSelectedDriverId: (id: string) => void;
  configs: Record<string, EtCompanyConfig>;
  companyConfig: EtCompanyConfig;
  companyVehicles: EtVehicle[];
  companyDrivers: EtDriver[];
  vehicleEvals: Record<string, EtEntityEvaluation>;
  driverEvals: Record<string, EtEntityEvaluation>;
  pendingApprovalBadge: number;
  ehsAudits: EtEhsAudit[];
  auditLog: EtAuditLogEntry[];
  configHistory: EtConfigHistoryEntry[];
  overrideLog: EtOverrideLogEntry[];
  handleSaveRecord: (eType: EtEntityType, entityId: string, payload: SaveRecordPayload) => void;
  handleDeleteRecord: (eType: EtEntityType, entityId: string, recordId: string, reason: string) => void;
  handleUpdateEntityDetails: (eType: EtEntityType, entityId: string, patch: Partial<EtVehicle> | Partial<EtDriver>) => void;
  handleCreateDriver: (data: CreateDriverPayload) => string;
  handleDecision: (args: { entityType: EtEntityType; entityId: string; recordId: string; action: "Approve" | "Reject"; remarks?: string }) => void;
  handleSaveConfig: (newCfg: EtCompanyConfig, changedTab: string, checklistChanged?: boolean) => void;
  handleSubmitEhsAudit: (auditData: SubmitEhsAuditPayload) => void;
  handleConfirmBulkImport: (eType: EtEntityType, validRows: BulkImportRow[]) => void;
  handleLogOverride: (args: { tripId: string; driverLabel: string; vehicleLabel: string; reasons: string; reason: string }) => void;
}

const EtComplianceContext = createContext<EtComplianceContextValue | null>(null);

export function EtComplianceProvider({ children }: { children: React.ReactNode }) {
  const [companyId, setCompanyIdState] = useState<string>(ET_COMPANIES[0].id);
  const [role, setRole] = useState<EtRole>("Admin");
  const [referenceDate, setReferenceDate] = useState<string>(DEFAULT_REFERENCE_DATE);
  const [entityType, setEntityType] = useState<EtEntityType>("vehicle");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("v-101");
  const [selectedDriverId, setSelectedDriverId] = useState<string>("d-101");

  const [configs, setConfigs] = useState<Record<string, EtCompanyConfig>>(INITIAL_CONFIGS);
  const [vehicles, setVehicles] = useState<EtVehicle[]>(INITIAL_VEHICLES);
  const [drivers, setDrivers] = useState<EtDriver[]>(INITIAL_DRIVERS);
  const [ehsAudits, setEhsAudits] = useState<EtEhsAudit[]>(INITIAL_EHS_AUDITS);
  const [auditLog, setAuditLog] = useState<EtAuditLogEntry[]>(INITIAL_AUDIT_LOG);
  const [configHistory, setConfigHistory] = useState<EtConfigHistoryEntry[]>(INITIAL_CONFIG_HISTORY);
  const [overrideLog, setOverrideLog] = useState<EtOverrideLogEntry[]>(INITIAL_OVERRIDE_LOG);

  const company = ET_COMPANIES.find((c) => c.id === companyId) || ET_COMPANIES[0];
  const currentUser = USERS_BY_ROLE[role];
  const permissions = ROLE_PERMISSIONS[role];
  const companyConfig = configs[companyId];

  const companyVehicles = useMemo(
    () => vehicles.filter((v) => v.companyId === companyId),
    [vehicles, companyId],
  );
  const companyDrivers = useMemo(
    () => drivers.filter((d) => d.companyId === companyId),
    [drivers, companyId],
  );

  const setCompanyId = useCallback(
    (id: string) => {
      setCompanyIdState(id);
      const nextVehicles = vehicles.filter((v) => v.companyId === id);
      const nextDrivers = drivers.filter((d) => d.companyId === id);
      if (nextVehicles[0]) setSelectedVehicleId(nextVehicles[0].id);
      if (nextDrivers[0]) setSelectedDriverId(nextDrivers[0].id);
    },
    [vehicles, drivers],
  );

  const vehicleEvals = useMemo(() => {
    const map: Record<string, EtEntityEvaluation> = {};
    companyVehicles.forEach((v) => {
      map[v.id] = evaluateEntityCompliance({
        entity: v,
        entityType: "vehicle",
        configItems: companyConfig.vehicleItems,
        settings: companyConfig.vehicleSettings,
        ehsConfig: companyConfig.ehs,
        ehsAudits,
        referenceDateStr: referenceDate,
        expiringSoonAlertDays: companyConfig.alerts?.expiringSoonDays || 30,
      });
    });
    return map;
  }, [companyVehicles, companyConfig, ehsAudits, referenceDate]);

  const driverEvals = useMemo(() => {
    const map: Record<string, EtEntityEvaluation> = {};
    companyDrivers.forEach((d) => {
      map[d.id] = evaluateEntityCompliance({
        entity: d,
        entityType: "driver",
        configItems: companyConfig.driverItems,
        settings: companyConfig.driverSettings,
        ehsConfig: null,
        ehsAudits: [],
        referenceDateStr: referenceDate,
        expiringSoonAlertDays: companyConfig.alerts?.expiringSoonDays || 30,
      });
    });
    return map;
  }, [companyDrivers, companyConfig, referenceDate]);

  const pendingApprovalBadge = useMemo(() => {
    const vPend = Object.values(vehicleEvals).reduce((s, e) => s + (e.pendingItemsCount || 0), 0);
    const dPend = Object.values(driverEvals).reduce((s, e) => s + (e.pendingItemsCount || 0), 0);
    return vPend + dPend;
  }, [vehicleEvals, driverEvals]);

  const handleSaveRecord = useCallback(
    (eType: EtEntityType, entityId: string, payload: SaveRecordPayload) => {
      const items = eType === "vehicle" ? companyConfig.vehicleItems : companyConfig.driverItems;
      const itemConfig = items.find((i) => i.code === payload.itemCode);
      const approvalStatus = itemConfig?.approvalRequired ? "Pending Approval" : "Approved";
      const now = new Date().toISOString();

      if (eType === "vehicle") {
        setVehicles((prev) =>
          prev.map((ent) => {
            if (ent.id !== entityId) return ent;
            const existingVersions = (ent.records || []).filter((r) => r.itemCode === payload.itemCode);
            const nextVersion = existingVersions.reduce((m, r) => Math.max(m, r.version || 1), 0) + 1;
            const newRec = {
              id: `rec-${Date.now()}`,
              itemCode: payload.itemCode,
              version: nextVersion,
              documentName: payload.documentName || itemConfig?.name || payload.itemCode,
              documentNumber: payload.documentNumber,
              extraValue: payload.extraValue,
              issueDate: payload.issueDate,
              expiryDate: payload.expiryDate,
              isLifetime: payload.isLifetime,
              verificationResult: payload.verificationResult,
              files: payload.files,
              approvalStatus,
              uploadedBy: currentUser.name,
              uploadedAt: now,
              approvedBy: approvalStatus === "Approved" ? "Auto-Approved" : "",
              actionTime: approvalStatus === "Approved" ? now : "",
              remarks:
                payload.remarks || (approvalStatus === "Approved" ? "Auto-approved (approval not required)" : ""),
              channel: "Web",
              rowVersion: 1,
            } as const;
            return { ...ent, records: [...(ent.records || []), { ...newRec }] };
          }),
        );
      } else {
        setDrivers((prev) =>
          prev.map((ent) => {
            if (ent.id !== entityId) return ent;
            const existingVersions = (ent.records || []).filter((r) => r.itemCode === payload.itemCode);
            const nextVersion = existingVersions.reduce((m, r) => Math.max(m, r.version || 1), 0) + 1;
            const newRec = {
              id: `rec-${Date.now()}`,
              itemCode: payload.itemCode,
              version: nextVersion,
              documentName: payload.documentName || itemConfig?.name || payload.itemCode,
              documentNumber: payload.documentNumber,
              extraValue: payload.extraValue,
              issueDate: payload.issueDate,
              expiryDate: payload.expiryDate,
              isLifetime: payload.isLifetime,
              verificationResult: payload.verificationResult,
              files: payload.files,
              approvalStatus,
              uploadedBy: currentUser.name,
              uploadedAt: now,
              approvedBy: approvalStatus === "Approved" ? "Auto-Approved" : "",
              actionTime: approvalStatus === "Approved" ? now : "",
              remarks:
                payload.remarks || (approvalStatus === "Approved" ? "Auto-approved (approval not required)" : ""),
              channel: "Web",
              rowVersion: 1,
            } as const;
            return { ...ent, records: [...(ent.records || []), { ...newRec }] };
          }),
        );
      }

      const targetEnt = (eType === "vehicle" ? vehicles : drivers).find((e) => e.id === entityId);
      const entityLabel =
        eType === "vehicle" ? (targetEnt as EtVehicle | undefined)?.registrationNo || "" : (targetEnt as EtDriver | undefined)?.name || "";

      setAuditLog((p) => [
        {
          id: `log-${Date.now()}`,
          companyId,
          entityType: eType,
          entityId,
          entityLabel,
          itemCode: payload.itemCode,
          itemName: itemConfig?.name || payload.itemCode,
          action:
            payload.mode === "renew"
              ? "Renewal Uploaded"
              : payload.mode === "reupload"
                ? "Re-uploaded"
                : "Uploaded",
          changedBy: currentUser.name,
          channel: "Web",
          changedTime: now,
          actionBy: approvalStatus === "Approved" ? "Auto-Approved" : "—",
          actionTime: approvalStatus === "Approved" ? now : "",
          comments:
            payload.remarks ||
            (payload.mode === "renew" ? "Previous Approved version remains active (FR-015)." : ""),
        },
        ...p,
      ]);

      toast.success(`${itemConfig?.name} saved as "${approvalStatus}". Status recalculated.`);
    },
    [companyConfig, companyId, currentUser.name, drivers, vehicles],
  );

  const handleDeleteRecord = useCallback(
    (eType: EtEntityType, entityId: string, recordId: string, reason: string) => {
      const now = new Date().toISOString();
      const targetList = eType === "vehicle" ? vehicles : drivers;
      const targetEnt = targetList.find((e) => e.id === entityId);
      const targetRec = targetEnt?.records.find((r) => r.id === recordId);

      if (eType === "vehicle") {
        setVehicles((prev) =>
          prev.map((ent) =>
            ent.id !== entityId
              ? ent
              : {
                  ...ent,
                  records: ent.records.map((r) =>
                    r.id !== recordId ? r : { ...r, isDeleted: true, remarks: `Deleted: ${reason}` },
                  ),
                },
          ),
        );
      } else {
        setDrivers((prev) =>
          prev.map((ent) =>
            ent.id !== entityId
              ? ent
              : {
                  ...ent,
                  records: ent.records.map((r) =>
                    r.id !== recordId ? r : { ...r, isDeleted: true, remarks: `Deleted: ${reason}` },
                  ),
                },
          ),
        );
      }

      if (targetEnt && targetRec) {
        const items = eType === "vehicle" ? companyConfig.vehicleItems : companyConfig.driverItems;
        const itemName = items.find((i) => i.code === targetRec.itemCode)?.name || targetRec.itemCode;
        const entityLabel =
          eType === "vehicle" ? (targetEnt as EtVehicle).registrationNo : (targetEnt as EtDriver).name;
        setAuditLog((p) => [
          {
            id: `log-${Date.now()}`,
            companyId,
            entityType: eType,
            entityId,
            entityLabel,
            itemCode: targetRec.itemCode,
            itemName,
            action: `Deleted (v${targetRec.version})`,
            changedBy: currentUser.name,
            channel: "Web",
            changedTime: now,
            actionBy: currentUser.name,
            actionTime: now,
            comments: reason,
          },
          ...p,
        ]);
      }
      toast.success("Record deleted; version history retained in Audit Log.");
    },
    [companyConfig, companyId, currentUser.name, drivers, vehicles],
  );

  const handleUpdateEntityDetails = useCallback(
    (eType: EtEntityType, entityId: string, patch: Partial<EtVehicle> | Partial<EtDriver>) => {
      if (eType === "vehicle") {
        setVehicles((prev) => prev.map((e) => (e.id === entityId ? { ...e, ...(patch as Partial<EtVehicle>) } : e)));
      } else {
        setDrivers((prev) => prev.map((e) => (e.id === entityId ? { ...e, ...(patch as Partial<EtDriver>) } : e)));
      }
      toast.info("Compliance details updated & recalculated.");
    },
    [],
  );

  const handleCreateDriver = useCallback(
    (data: CreateDriverPayload): string => {
      const id = `d-${Date.now()}`;
      const now = new Date().toISOString();
      const newDriver: EtDriver = {
        id,
        companyId,
        name: data.name,
        phone: data.phone,
        licenseNo: data.licenseNo,
        transporter: data.transporter,
        branch: data.branch,
        dob: data.dob,
        inductionDate: data.inductionDate,
        hasProfileImage: data.hasProfileImage,
        isActive: true,
        records: data.attachDl
          ? [
              {
                id: `rec-${Date.now()}`,
                itemCode: "DL",
                version: 1,
                documentNumber: data.licenseNo,
                issueDate: referenceDate,
                expiryDate: data.dlExpiry,
                isLifetime: false,
                files: [{ name: "DL_Scan_Upload.pdf", type: "application/pdf", sizeMb: 1.1 }],
                approvalStatus: "Pending Approval",
                uploadedBy: currentUser.name,
                uploadedAt: now,
                approvedBy: "",
                actionTime: "",
                remarks: "Uploaded during driver creation",
                channel: "Web",
                rowVersion: 1,
              },
            ]
          : [],
      };
      setDrivers((p) => [newDriver, ...p]);
      setSelectedDriverId(id);
      toast.success(`Created driver "${data.name}"${data.attachDl ? " with DL queued for approval" : ""}.`);
      return id;
    },
    [companyId, currentUser.name, referenceDate],
  );

  const handleDecision = useCallback(
    ({
      entityType: eType,
      entityId,
      recordId,
      action,
      remarks,
    }: {
      entityType: EtEntityType;
      entityId: string;
      recordId: string;
      action: "Approve" | "Reject";
      remarks?: string;
    }) => {
      const now = new Date().toISOString();
      const newStatus = action === "Approve" ? "Approved" : "Rejected";
      const list = eType === "vehicle" ? vehicles : drivers;
      const targetEnt = list.find((e) => e.id === entityId);
      const targetRec = targetEnt?.records.find((r) => r.id === recordId);

      if (eType === "vehicle") {
        setVehicles((prev) =>
          prev.map((ent) =>
            ent.id !== entityId
              ? ent
              : {
                  ...ent,
                  records: ent.records.map((r) =>
                    r.id !== recordId
                      ? r
                      : {
                          ...r,
                          approvalStatus: newStatus,
                          approvedBy: currentUser.name,
                          actionTime: now,
                          remarks: remarks || r.remarks,
                          rowVersion: (r.rowVersion || 1) + 1,
                        },
                  ),
                },
          ),
        );
      } else {
        setDrivers((prev) =>
          prev.map((ent) =>
            ent.id !== entityId
              ? ent
              : {
                  ...ent,
                  records: ent.records.map((r) =>
                    r.id !== recordId
                      ? r
                      : {
                          ...r,
                          approvalStatus: newStatus,
                          approvedBy: currentUser.name,
                          actionTime: now,
                          remarks: remarks || r.remarks,
                          rowVersion: (r.rowVersion || 1) + 1,
                        },
                  ),
                },
          ),
        );
      }

      if (targetEnt && targetRec) {
        const items = eType === "vehicle" ? companyConfig.vehicleItems : companyConfig.driverItems;
        const itemName = items.find((i) => i.code === targetRec.itemCode)?.name || targetRec.itemCode;
        const entityLabel =
          eType === "vehicle" ? (targetEnt as EtVehicle).registrationNo : (targetEnt as EtDriver).name;
        setAuditLog((p) => [
          {
            id: `log-${Date.now()}`,
            companyId,
            entityType: eType,
            entityId,
            entityLabel,
            itemCode: targetRec.itemCode,
            itemName,
            action: newStatus,
            changedBy: targetRec.uploadedBy,
            channel: targetRec.channel || "Web",
            changedTime: targetRec.uploadedAt,
            actionBy: currentUser.name,
            actionTime: now,
            comments: remarks || (action === "Approve" ? "Approved" : ""),
          },
          ...p,
        ]);
      }
      if (newStatus === "Approved") {
        toast.success("Record Approved. Entity compliance status recalculated.");
      } else {
        toast.info("Record Rejected. Entity compliance status recalculated.");
      }
    },
    [companyConfig, companyId, currentUser.name, drivers, vehicles],
  );

  const handleSaveConfig = useCallback(
    (newCfg: EtCompanyConfig, changedTab: string, _checklistChanged?: boolean) => {
      setConfigs((p) => ({ ...p, [companyId]: newCfg }));
      const summaryMap: Record<string, string> = {
        vehicle: `Saved Vehicle rules. Enforcement = ${newCfg.vehicleSettings.enforcementMode}, Maker-Checker = ${newCfg.vehicleSettings.makerChecker ? "On" : "Off"}.`,
        driver: `Saved Driver rules. Enforcement = ${newCfg.driverSettings.enforcementMode}, Max Age = ${newCfg.driverSettings.maxAge}, Photo Req. = ${newCfg.driverSettings.photoRequired ? "On" : "Off"}.`,
        ehs: `Saved EHS Checklist (${newCfg.ehs.enabled ? "Enabled" : "Disabled"}, Validity ${newCfg.ehs.validityDays}d).`,
        alerts: `Saved Email Alert rules (Expiring Soon = ${newCfg.alerts.expiringSoonDays}d).`,
      };
      setConfigHistory((p) => [
        {
          id: `cfg-${Date.now()}`,
          companyId,
          entityType: changedTab,
          updatedBy: currentUser.name,
          updatedAt: new Date().toISOString(),
          summary: summaryMap[changedTab] || "Configuration updated.",
        },
        ...p,
      ]);
      toast.success("Configuration saved & all compliance statuses recalculated.");
    },
    [companyId, currentUser.name],
  );

  const handleSubmitEhsAudit = useCallback(
    (auditData: SubmitEhsAuditPayload) => {
      const base = parseISODate(referenceDate) || new Date();
      const validDt = new Date(base.getTime());
      validDt.setDate(validDt.getDate() + Number(companyConfig.ehs?.validityDays || 90));
      const validTill = validDt.toISOString().slice(0, 10);
      const entry: EtEhsAudit = {
        id: `ehs-aud-${Date.now()}`,
        companyId,
        auditorName: currentUser.name,
        auditDate: referenceDate,
        auditTime: new Date().toISOString(),
        validTill,
        ...auditData,
      };
      setEhsAudits((p) => [entry, ...p]);
      if (auditData.result === "Failed") {
        toast.error(`EHS Audit submitted for ${auditData.vehicleRegNo}: Failed.`);
      } else {
        toast.success(`EHS Audit submitted for ${auditData.vehicleRegNo}: Passed.`);
      }
    },
    [companyConfig.ehs?.validityDays, companyId, currentUser.name, referenceDate],
  );

  const handleConfirmBulkImport = useCallback(
    (eType: EtEntityType, validRows: BulkImportRow[]) => {
      const now = new Date().toISOString();
      const items = eType === "vehicle" ? companyConfig.vehicleItems : companyConfig.driverItems;

      const buildAdded = (existingRecords: EtComplianceRecord[], entityId: string) => {
        const rowsForEnt = validRows.filter((r) => r.entityId === entityId);
        if (rowsForEnt.length === 0) return null;
        return rowsForEnt.map((row, idx) => {
          const existing = existingRecords.filter((r) => r.itemCode === row.itemCode);
          const nextV = existing.reduce((m, r) => Math.max(m, r.version || 1), 0) + 1;
          const latestPrev = [...existing].sort((a, b) => (b.version || 1) - (a.version || 1))[0];
          return {
            id: `rec-bulk-${Date.now()}-${idx}`,
            itemCode: row.itemCode,
            version: nextV,
            documentNumber: row.documentNumber || latestPrev?.documentNumber || "",
            issueDate: row.issueDate || latestPrev?.issueDate || "",
            expiryDate: row.expiryDate || latestPrev?.expiryDate || "",
            isLifetime: false,
            verificationResult: row.verificationResult || latestPrev?.verificationResult,
            files: [],
            approvalStatus: "Pending Approval" as const,
            uploadedBy: currentUser.name,
            uploadedAt: now,
            approvedBy: "",
            actionTime: "",
            remarks: "Imported via Bulk Data Upload (file pending)",
            channel: "Bulk Upload",
            rowVersion: 1,
          };
        });
      };

      if (eType === "vehicle") {
        setVehicles((prev) =>
          prev.map((ent) => {
            const added = buildAdded(ent.records || [], ent.id);
            return added ? { ...ent, records: [...(ent.records || []), ...added] } : ent;
          }),
        );
      } else {
        setDrivers((prev) =>
          prev.map((ent) => {
            const added = buildAdded(ent.records || [], ent.id);
            return added ? { ...ent, records: [...(ent.records || []), ...added] } : ent;
          }),
        );
      }

      setAuditLog((p) => [
        ...validRows.map((row, i) => ({
          id: `log-bulk-${Date.now()}-${i}`,
          companyId,
          entityType: eType,
          entityId: row.entityId,
          entityLabel: row.entityLabel,
          itemCode: row.itemCode,
          itemName: items.find((it) => it.code === row.itemCode)?.name || row.itemCode,
          action: "Bulk Imported (Pending)",
          changedBy: currentUser.name,
          channel: "Bulk Upload",
          changedTime: now,
          actionBy: "—",
          actionTime: "",
          comments: "No file attached — stays incomplete until uploaded",
        })),
        ...p,
      ]);
      toast.success(`Imported ${validRows.length} record(s) to Pending Approval.`);
    },
    [companyConfig, companyId, currentUser.name],
  );

  const handleLogOverride = useCallback(
    ({
      tripId,
      driverLabel,
      vehicleLabel,
      reasons,
      reason,
    }: {
      tripId: string;
      driverLabel: string;
      vehicleLabel: string;
      reasons: string;
      reason: string;
    }) => {
      setOverrideLog((p) => [
        {
          id: `ovr-${Date.now()}`,
          companyId,
          tripId,
          driverLabel,
          vehicleLabel,
          reasons,
          overriddenBy: currentUser.name,
          reason,
          timestamp: new Date().toISOString(),
        },
        ...p,
      ]);
      toast.info(`Override logged for ${tripId} (visible in Override Report).`);
    },
    [companyId, currentUser.name],
  );

  const value = useMemo<EtComplianceContextValue>(
    () => ({
      companyId,
      setCompanyId,
      company,
      role,
      setRole,
      currentUser,
      permissions,
      referenceDate,
      setReferenceDate,
      entityType,
      setEntityType,
      selectedVehicleId,
      setSelectedVehicleId,
      selectedDriverId,
      setSelectedDriverId,
      configs,
      companyConfig,
      companyVehicles,
      companyDrivers,
      vehicleEvals,
      driverEvals,
      pendingApprovalBadge,
      ehsAudits,
      auditLog,
      configHistory,
      overrideLog,
      handleSaveRecord,
      handleDeleteRecord,
      handleUpdateEntityDetails,
      handleCreateDriver,
      handleDecision,
      handleSaveConfig,
      handleSubmitEhsAudit,
      handleConfirmBulkImport,
      handleLogOverride,
    }),
    [
      auditLog,
      company,
      companyConfig,
      companyDrivers,
      companyId,
      companyVehicles,
      configHistory,
      configs,
      currentUser,
      driverEvals,
      ehsAudits,
      entityType,
      handleConfirmBulkImport,
      handleCreateDriver,
      handleDecision,
      handleDeleteRecord,
      handleLogOverride,
      handleSaveConfig,
      handleSaveRecord,
      handleSubmitEhsAudit,
      handleUpdateEntityDetails,
      overrideLog,
      pendingApprovalBadge,
      permissions,
      referenceDate,
      role,
      selectedDriverId,
      selectedVehicleId,
      setCompanyId,
      vehicleEvals,
    ],
  );

  return <EtComplianceContext.Provider value={value}>{children}</EtComplianceContext.Provider>;
}

export function useEtCompliance() {
  const ctx = useContext(EtComplianceContext);
  if (!ctx) {
    throw new Error("useEtCompliance must be used within EtComplianceProvider");
  }
  return ctx;
}
