// Core Compliance Calculation Engine implementing FRS-ET-COMPLIANCE-001 Section 5.9

import type {
  EtApprovalStatus,
  EtComplianceItemConfig,
  EtComplianceRecord,
  EtDriver,
  EtDriverSettings,
  EtEhsAudit,
  EtEhsConfig,
  EtEnforcementMode,
  EtEntityType,
  EtOverallStatus,
  EtValidityStatus,
  EtVehicle,
  EtVehicleSettings,
} from "@/data/etComplianceData";

export interface EtItemEvaluation {
  itemCode: string;
  itemName: string;
  isMandatory: boolean;
  status: "Compliant" | "Non-Compliant" | "Pending Approval" | "Not Uploaded";
  validityStatus: EtValidityStatus;
  approvalStatus: EtApprovalStatus | null;
  effectiveRecord: EtComplianceRecord | null;
  latestRecord: EtComplianceRecord | null;
  activeApproved: EtComplianceRecord | null;
  hasPendingRenewal: boolean;
  hasRejectedRenewal: boolean;
  daysLeft: number | null;
  reasons: string[];
  isPendingApprovalOnly: boolean;
  allVersions: EtComplianceRecord[];
}

export interface EtEhsSummary {
  status: "Disabled" | "Not Done" | "Passed" | "Failed" | "Expired";
  latestAudit: EtEhsAudit | null;
  validTill: string | null;
  daysLeft: number | null;
}

export interface EtEntityEvaluation {
  entityId: string;
  overallStatus: EtOverallStatus;
  reasons: string[];
  itemEvaluations: Record<string, EtItemEvaluation>;
  ehsSummary: EtEhsSummary;
  hasAnyExpiringSoon: boolean;
  hasPendingItems: boolean;
  pendingItemsCount: number;
  dashboardSection: "active" | "pendingInfo" | "inactive";
  anySubmission: boolean;
}

export interface EtTripCheckResult {
  outcome: "Allow" | "Warn" | "Block";
  driverMode: EtEnforcementMode;
  vehicleMode: EtEnforcementMode;
  blockReasons: string[];
  warnReasons: string[];
  driverIssue: boolean;
  vehicleIssue: boolean;
  informationalNotes: string[];
}

export function parseISODate(dateStr?: string | null): Date | null {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function formatDateDisplay(dateStr?: string | null): string {
  if (!dateStr) return "—";
  const dt = parseISODate(dateStr);
  if (!dt) return dateStr;
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const yyyy = dt.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function formatDateTimeDisplay(isoStr?: string | null): string {
  if (!isoStr) return "—";
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return isoStr;
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const yyyy = dt.getFullYear();
  const hh = String(dt.getHours()).padStart(2, "0");
  const min = String(dt.getMinutes()).padStart(2, "0");
  return `${dd}-${mm}-${yyyy} ${hh}:${min}`;
}

export function daysUntil(expiryDateStr?: string | null, referenceDateStr?: string | null): number | null {
  const exp = parseISODate(expiryDateStr);
  const ref = parseISODate(referenceDateStr);
  if (!exp || !ref) return null;
  const diffMs = exp.getTime() - ref.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function calculateAge(dobStr?: string | null, referenceDateStr?: string | null): number | null {
  const dob = parseISODate(dobStr);
  const ref = parseISODate(referenceDateStr);
  if (!dob || !ref) return null;
  let age = ref.getFullYear() - dob.getFullYear();
  const m = ref.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && ref.getDate() < dob.getDate())) age--;
  return age;
}

export function getValidityStatus(
  record: EtComplianceRecord | null | undefined,
  itemConfig: EtComplianceItemConfig | undefined,
  referenceDateStr: string,
  expiringSoonAlertDays = 30,
): EtValidityStatus {
  if (!record) return "Not Uploaded";
  const hasFile = record.files && record.files.length > 0;
  if (!hasFile && !record.expiryDate && !record.isLifetime && !record.documentNumber && !record.verificationResult) {
    return "Not Uploaded";
  }
  if (record.isLifetime) return "Valid";
  if (!record.expiryDate) {
    return hasFile || record.verificationResult || record.documentNumber ? "Valid" : "Not Uploaded";
  }
  const left = daysUntil(record.expiryDate, referenceDateStr);
  if (left === null) return "Valid";
  if (left < 0) return "Expired";
  const threshold = Math.max(expiringSoonAlertDays || 30, itemConfig?.daysBeforeExpiry || 0);
  if (left <= threshold) return "Expiring Soon";
  return "Valid";
}

export function getItemRecordVersions(records: EtComplianceRecord[], itemCode: string) {
  const matching = (records || [])
    .filter((r) => r.itemCode === itemCode && !r.isDeleted)
    .sort((a, b) => (b.version || 1) - (a.version || 1));
  const latestRecord = matching[0] || null;
  const activeApproved = matching.find((r) => r.approvalStatus === "Approved") || null;
  return { matching, latestRecord, activeApproved };
}

export function evaluateItemStatus({
  itemConfig,
  records,
  settings,
  referenceDateStr,
  expiringSoonAlertDays = 30,
}: {
  itemConfig: EtComplianceItemConfig;
  records: EtComplianceRecord[];
  settings: EtVehicleSettings | EtDriverSettings;
  referenceDateStr: string;
  expiringSoonAlertDays?: number;
}): EtItemEvaluation {
  const { matching, latestRecord, activeApproved } = getItemRecordVersions(records, itemConfig.code);
  const effectiveRecord = activeApproved || latestRecord;
  const hasAnySubmission = matching.length > 0;
  const hasPendingRenewal = Boolean(
    activeApproved && latestRecord && latestRecord.id !== activeApproved.id && latestRecord.approvalStatus === "Pending Approval",
  );
  const hasRejectedRenewal = Boolean(
    activeApproved &&
      latestRecord &&
      latestRecord.id !== activeApproved.id &&
      (latestRecord.approvalStatus === "Rejected" || latestRecord.approvalStatus === "System Rejected"),
  );

  const reasons: string[] = [];
  let isPendingApprovalOnly = false;

  if (!hasAnySubmission || !effectiveRecord || !latestRecord) {
    if (itemConfig.isMandatory && itemConfig.failNoDocument) {
      reasons.push(`${itemConfig.name}: Mandatory document not uploaded`);
    } else if (itemConfig.failNoDocument) {
      reasons.push(`${itemConfig.name}: Document not uploaded`);
    }
    return {
      itemCode: itemConfig.code,
      itemName: itemConfig.name,
      isMandatory: itemConfig.isMandatory,
      status: reasons.length > 0 ? "Non-Compliant" : "Not Uploaded",
      validityStatus: "Not Uploaded",
      approvalStatus: null,
      effectiveRecord: null,
      latestRecord: null,
      activeApproved: null,
      hasPendingRenewal: false,
      hasRejectedRenewal: false,
      daysLeft: null,
      reasons,
      isPendingApprovalOnly: false,
      allVersions: matching,
    };
  }

  const validityStatus = getValidityStatus(effectiveRecord, itemConfig, referenceDateStr, expiringSoonAlertDays);
  const daysLeft = effectiveRecord.isLifetime ? null : daysUntil(effectiveRecord.expiryDate, referenceDateStr);

  const hasFiles = effectiveRecord.files && effectiveRecord.files.length > 0;
  if (itemConfig.failNoDocument && itemConfig.requiresFile !== false && !hasFiles) {
    reasons.push(`${itemConfig.name}: Document file is missing`);
  }

  if (itemConfig.failNoExpiry && itemConfig.hasExpiry !== false && !effectiveRecord.isLifetime && !effectiveRecord.expiryDate) {
    reasons.push(`${itemConfig.name}: Expiry date is missing`);
  }

  if (!effectiveRecord.isLifetime && effectiveRecord.expiryDate && daysLeft !== null) {
    const bufferDays = Number(itemConfig.daysBeforeExpiry || 0);
    if (daysLeft < 0) {
      reasons.push(`${itemConfig.name}: Expired on ${formatDateDisplay(effectiveRecord.expiryDate)}`);
    } else if (daysLeft < bufferDays) {
      reasons.push(
        `${itemConfig.name}: Within ${bufferDays}-day non-compliance buffer (${daysLeft} day${daysLeft === 1 ? "" : "s"} left, expires ${formatDateDisplay(effectiveRecord.expiryDate)})`,
      );
    }
  }

  if (itemConfig.isVerification) {
    const res = effectiveRecord.verificationResult || "Pending";
    const failResults = itemConfig.failResults || ["Failed", "Pending"];
    if (failResults.includes(res)) {
      reasons.push(`${itemConfig.name}: Verification result is "${res}"`);
    }
  }

  if (!activeApproved) {
    const appStatus = latestRecord.approvalStatus;
    if (appStatus === "Pending Approval") {
      if (settings.pendingCausesNonCompliance) {
        reasons.push(`${itemConfig.name}: Pending Approval (no active approved version)`);
      } else {
        isPendingApprovalOnly = true;
      }
    } else if (appStatus === "Rejected" || appStatus === "System Rejected") {
      if (settings.rejectedCausesNonCompliance) {
        reasons.push(
          `${itemConfig.name}: ${appStatus}${latestRecord.remarks ? ` — "${latestRecord.remarks}"` : ""}`,
        );
      }
    }
  }

  let itemStatus: EtItemEvaluation["status"] = "Compliant";
  if (reasons.length > 0) {
    itemStatus = "Non-Compliant";
  } else if (isPendingApprovalOnly) {
    itemStatus = "Pending Approval";
  } else if (activeApproved && hasPendingRenewal) {
    itemStatus = "Compliant";
  }

  return {
    itemCode: itemConfig.code,
    itemName: itemConfig.name,
    isMandatory: itemConfig.isMandatory,
    status: itemStatus,
    validityStatus,
    approvalStatus: latestRecord.approvalStatus,
    effectiveRecord,
    latestRecord,
    activeApproved,
    hasPendingRenewal,
    hasRejectedRenewal,
    daysLeft,
    reasons,
    isPendingApprovalOnly,
    allVersions: matching,
  };
}

export function evaluateEntityCompliance({
  entity,
  entityType,
  configItems,
  settings,
  ehsConfig,
  ehsAudits,
  referenceDateStr,
  expiringSoonAlertDays = 30,
}: {
  entity: EtVehicle | EtDriver;
  entityType: EtEntityType;
  configItems: EtComplianceItemConfig[];
  settings: EtVehicleSettings | EtDriverSettings;
  ehsConfig: EtEhsConfig | null;
  ehsAudits: EtEhsAudit[];
  referenceDateStr: string;
  expiringSoonAlertDays?: number;
}): EtEntityEvaluation {
  const enabledItems = (configItems || []).filter((i) => i.isEnabled);
  const itemEvaluations: Record<string, EtItemEvaluation> = {};
  const reasons: string[] = [];
  let anySubmission = false;
  let hasAnyExpiringSoon = false;
  let hasMandatoryPendingApproval = false;
  let hasMandatoryRuleBreach = false;
  let hasPendingItemsCount = 0;

  for (const item of enabledItems) {
    const ev = evaluateItemStatus({
      itemConfig: item,
      records: entity.records || [],
      settings,
      referenceDateStr,
      expiringSoonAlertDays,
    });
    itemEvaluations[item.code] = ev;
    if (ev.latestRecord) {
      anySubmission = true;
      if (ev.latestRecord.approvalStatus === "Pending Approval") hasPendingItemsCount++;
    }
    if (ev.validityStatus === "Expiring Soon") {
      hasAnyExpiringSoon = true;
    }

    if (item.isMandatory) {
      if (ev.reasons.length > 0) {
        hasMandatoryRuleBreach = true;
        reasons.push(...ev.reasons);
      }
      if (ev.isPendingApprovalOnly) {
        hasMandatoryPendingApproval = true;
      }
    }
  }

  if (entityType === "driver") {
    const driver = entity as EtDriver;
    const dSettings = settings as EtDriverSettings;
    if (dSettings.maxAge && driver.dob) {
      const age = calculateAge(driver.dob, referenceDateStr);
      if (age !== null && age > Number(dSettings.maxAge)) {
        hasMandatoryRuleBreach = true;
        reasons.push(`Driver age (${age} yrs) exceeds maximum allowed age (${dSettings.maxAge} yrs)`);
      }
    }
    if (dSettings.photoRequired && !driver.hasProfileImage) {
      hasMandatoryRuleBreach = true;
      reasons.push("Driver profile image is missing");
    }
  }

  let ehsSummary: EtEhsSummary = { status: "Disabled", latestAudit: null, validTill: null, daysLeft: null };
  if (entityType === "vehicle" && ehsConfig?.enabled) {
    const vehicleAudits = (ehsAudits || [])
      .filter((a) => a.vehicleId === entity.id)
      .sort((a, b) => new Date(b.auditTime).getTime() - new Date(a.auditTime).getTime());
    const latestAudit = vehicleAudits[0] || null;
    if (!latestAudit) {
      ehsSummary = { status: "Not Done", latestAudit: null, validTill: null, daysLeft: null };
      if (anySubmission) {
        hasMandatoryRuleBreach = true;
        reasons.push("EHS Audit: Not completed for this vehicle");
      }
    } else {
      const left = daysUntil(latestAudit.validTill, referenceDateStr);
      if (latestAudit.result === "Failed") {
        ehsSummary = { status: "Failed", latestAudit, validTill: latestAudit.validTill, daysLeft: left };
        hasMandatoryRuleBreach = true;
        const failedLabels = (latestAudit.responses || [])
          .filter((r) => !r.passed)
          .map((r) => r.label)
          .slice(0, 3)
          .join(", ");
        reasons.push(`EHS Audit Failed (${formatDateDisplay(latestAudit.auditDate)})${failedLabels ? `: ${failedLabels}` : ""}`);
      } else if (left !== null && left < 0) {
        ehsSummary = { status: "Expired", latestAudit, validTill: latestAudit.validTill, daysLeft: left };
        hasMandatoryRuleBreach = true;
        reasons.push(`EHS Audit Expired on ${formatDateDisplay(latestAudit.validTill)}`);
      } else {
        ehsSummary = { status: "Passed", latestAudit, validTill: latestAudit.validTill, daysLeft: left };
        if (left !== null && left <= expiringSoonAlertDays) {
          hasAnyExpiringSoon = true;
        }
      }
    }
  }

  let overallStatus: EtOverallStatus = "Compliant";
  if (!anySubmission) {
    overallStatus = "Pending Information";
  } else if (!hasMandatoryRuleBreach && hasMandatoryPendingApproval) {
    overallStatus = "Pending Approval";
  } else if (hasMandatoryRuleBreach) {
    overallStatus = "Non-Compliant";
  } else if (
    hasPendingItemsCount > 0 &&
    !Object.values(itemEvaluations).some((e) => e.isMandatory && e.activeApproved)
  ) {
    const anyMandatory = enabledItems.some((i) => i.isMandatory);
    if (anyMandatory && hasMandatoryPendingApproval) overallStatus = "Pending Approval";
  }

  const pendingApprovalList = Object.values(itemEvaluations).filter((e) => e.isPendingApprovalOnly);
  if (overallStatus === "Pending Approval" && reasons.length === 0) {
    pendingApprovalList.forEach((p) => {
      reasons.push(`${p.itemName}: Awaiting approval`);
    });
  }
  if (overallStatus === "Pending Information" && reasons.length === 0) {
    reasons.push("No compliance documents or details submitted yet");
  }

  let dashboardSection: EtEntityEvaluation["dashboardSection"] = "active";
  if (!entity.isActive) {
    dashboardSection = "inactive";
  } else if (overallStatus === "Pending Information") {
    dashboardSection = "pendingInfo";
  }

  return {
    entityId: entity.id,
    overallStatus,
    reasons,
    itemEvaluations,
    ehsSummary,
    hasAnyExpiringSoon,
    hasPendingItems: hasPendingItemsCount > 0,
    pendingItemsCount: hasPendingItemsCount,
    dashboardSection,
    anySubmission,
  };
}

export function evaluateTripAssignmentCheck({
  driverEval,
  vehicleEval,
  driverSettings,
  vehicleSettings,
}: {
  driverEval: EtEntityEvaluation | undefined;
  vehicleEval: EtEntityEvaluation | undefined;
  driverSettings: EtDriverSettings | undefined;
  vehicleSettings: EtVehicleSettings | undefined;
}): EtTripCheckResult {
  const driverMode: EtEnforcementMode = driverSettings?.enforcementMode || "Off";
  const vehicleMode: EtEnforcementMode = vehicleSettings?.enforcementMode || "Off";

  const blockedStatuses: EtOverallStatus[] = ["Non-Compliant", "Pending Information", "Pending Approval"];
  const driverIssue = Boolean(driverEval && blockedStatuses.includes(driverEval.overallStatus));
  const vehicleIssue = Boolean(vehicleEval && blockedStatuses.includes(vehicleEval.overallStatus));

  const blockReasons: string[] = [];
  const warnReasons: string[] = [];

  if (driverIssue && driverEval) {
    const msgs = (driverEval.reasons || []).map((r) => `[Driver] ${r}`);
    if (driverMode === "Block") blockReasons.push(...msgs);
    else if (driverMode === "Warn") warnReasons.push(...msgs);
  }
  if (vehicleIssue && vehicleEval) {
    const msgs = (vehicleEval.reasons || []).map((r) => `[Vehicle] ${r}`);
    if (vehicleMode === "Block") blockReasons.push(...msgs);
    else if (vehicleMode === "Warn") warnReasons.push(...msgs);
  }

  let outcome: EtTripCheckResult["outcome"] = "Allow";
  if (blockReasons.length > 0) outcome = "Block";
  else if (warnReasons.length > 0) outcome = "Warn";

  return {
    outcome,
    driverMode,
    vehicleMode,
    blockReasons,
    warnReasons,
    driverIssue,
    vehicleIssue,
    informationalNotes: [
      ...(driverIssue && driverEval && driverMode === "Off"
        ? driverEval.reasons.map((r) => `[Driver - Enforcement Off] ${r}`)
        : []),
      ...(vehicleIssue && vehicleEval && vehicleMode === "Off"
        ? vehicleEval.reasons.map((r) => `[Vehicle - Enforcement Off] ${r}`)
        : []),
    ],
  };
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]) {
  const escape = (val: string | number | boolean | null | undefined) => {
    const str = val === null || val === undefined ? "" : String(val);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
