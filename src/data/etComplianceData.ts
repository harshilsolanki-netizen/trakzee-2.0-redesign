// Seed Data & Types for Employee Transportation — Driver & Vehicle Compliance Module

export const DEFAULT_REFERENCE_DATE = "2026-12-28";

export type EtRole = "Admin" | "Approver" | "Transporter" | "EHS Auditor";

export type EtEntityType = "vehicle" | "driver";

export type EtEnforcementMode = "Off" | "Warn" | "Block";

export type EtApprovalStatus =
  | "Pending Approval"
  | "Approved"
  | "Rejected"
  | "System Rejected";

export type EtVerificationResult = "Success" | "Pending" | "Failed";

export type EtValidityStatus =
  | "Valid"
  | "Expiring Soon"
  | "Expired"
  | "Not Uploaded";

export type EtOverallStatus =
  | "Compliant"
  | "Non-Compliant"
  | "Pending Approval"
  | "Pending Information";

export interface EtUser {
  id: string;
  name: string;
  role: EtRole;
  title: string;
  transporter?: string;
}

export interface EtRolePermission {
  configureRules: boolean;
  uploadEdit: boolean;
  approve: boolean;
  deleteApproved: boolean;
  performEhs: boolean;
  viewDashboard: boolean;
  viewReports: boolean;
  ownOnly: boolean;
  ehsOnly: boolean;
}

export interface EtCompany {
  id: string;
  name: string;
  branch: string;
  timezone: string;
}

export interface EtComplianceItemConfig {
  code: string;
  name: string;
  isEnabled: boolean;
  isMandatory: boolean;
  approvalRequired: boolean;
  daysBeforeExpiry: number;
  failNoExpiry: boolean;
  failNoDocument: boolean;
  isVerification: boolean;
  failResults?: EtVerificationResult[];
  hasExpiry?: boolean;
  allowLifetime?: boolean;
  requiresFile?: boolean;
  fileOnly?: boolean;
  numberLabel: string;
  extraField?: string;
  extraFieldType?: "date" | "select";
  extraFieldOptions?: string[];
  isCustom?: boolean;
}

export interface EtVehicleSettings {
  enforcementMode: EtEnforcementMode;
  makerChecker: boolean;
  autoRejectEnabled: boolean;
  autoRejectHours: number;
  pendingCausesNonCompliance: boolean;
  rejectedCausesNonCompliance: boolean;
}

export interface EtDriverSettings extends EtVehicleSettings {
  maxAge: number;
  photoRequired: boolean;
}

export interface EtEhsChecklistItem {
  id: string;
  module: string;
  label: string;
  hint: string;
  isEnabled: boolean;
  isMandatory: boolean;
  sortOrder: number;
}

export interface EtEhsConfig {
  enabled: boolean;
  validityDays: number;
  items: EtEhsChecklistItem[];
}

export interface EtAlertEventSetting {
  enabled: boolean;
  label: string;
}

export interface EtAlertRecipientSetting {
  enabled: boolean;
  label: string;
  email: string;
}

export interface EtAlertsConfig {
  expiringSoonDays: number;
  events: Record<string, EtAlertEventSetting>;
  recipients: Record<string, EtAlertRecipientSetting>;
}

export interface EtCompanyConfig {
  vehicleItems: EtComplianceItemConfig[];
  driverItems: EtComplianceItemConfig[];
  vehicleSettings: EtVehicleSettings;
  driverSettings: EtDriverSettings;
  ehs: EtEhsConfig;
  alerts: EtAlertsConfig;
}

export interface EtDocFile {
  name: string;
  type: string;
  sizeMb: number;
}

export interface EtComplianceRecord {
  id: string;
  itemCode: string;
  version: number;
  documentName?: string;
  documentNumber: string;
  extraValue?: string;
  issueDate: string;
  expiryDate: string;
  isLifetime: boolean;
  verificationResult?: EtVerificationResult;
  files: EtDocFile[];
  approvalStatus: EtApprovalStatus;
  uploadedBy: string;
  uploadedAt: string;
  approvedBy: string;
  actionTime: string;
  remarks: string;
  channel: string;
  rowVersion: number;
  isDeleted?: boolean;
}

export interface EtVehicle {
  id: string;
  companyId: string;
  registrationNo: string;
  vehicleType: string;
  transporter: string;
  branch: string;
  isActive: boolean;
  manufacturingDate: string;
  inductionDate: string;
  ownership: string;
  permitType: string;
  records: EtComplianceRecord[];
}

export interface EtDriver {
  id: string;
  companyId: string;
  name: string;
  phone: string;
  licenseNo: string;
  transporter: string;
  branch: string;
  dob: string;
  inductionDate: string;
  hasProfileImage: boolean;
  isActive: boolean;
  records: EtComplianceRecord[];
}

export interface EtEhsAuditResponse {
  itemId: string;
  label: string;
  module: string;
  isMandatory: boolean;
  passed: boolean;
}

export interface EtEhsAudit {
  id: string;
  companyId: string;
  vehicleId: string;
  vehicleRegNo: string;
  driverId: string;
  driverName: string;
  auditorName: string;
  location: string;
  odometer: number;
  auditDate: string;
  auditTime: string;
  validTill: string;
  result: "Passed" | "Failed";
  responses: EtEhsAuditResponse[];
}

export interface EtAuditLogEntry {
  id: string;
  companyId: string;
  entityType: EtEntityType;
  entityId: string;
  entityLabel: string;
  itemCode: string;
  itemName: string;
  action: string;
  changedBy: string;
  channel: string;
  changedTime: string;
  actionBy: string;
  actionTime: string;
  comments: string;
}

export interface EtConfigHistoryEntry {
  id: string;
  companyId: string;
  entityType: string;
  updatedBy: string;
  updatedAt: string;
  summary: string;
}

export interface EtOverrideLogEntry {
  id: string;
  companyId: string;
  tripId: string;
  driverLabel: string;
  vehicleLabel: string;
  reasons: string;
  overriddenBy: string;
  reason: string;
  timestamp: string;
}

export const USERS_BY_ROLE: Record<EtRole, EtUser> = {
  Admin: { id: "u-admin", name: "Vinit Bhadra", role: "Admin", title: "Transport Admin" },
  Approver: { id: "u-approver", name: "Priya Sharma", role: "Approver", title: "Compliance Approver" },
  Transporter: {
    id: "u-transporter",
    name: "Rajesh Fleet",
    role: "Transporter",
    title: "Fleet Vendor (Swift Travels)",
    transporter: "Swift Travels",
  },
  "EHS Auditor": { id: "u-ehs", name: "Suresh Kumar", role: "EHS Auditor", title: "Safety Officer (EHS)" },
};

export const ROLE_PERMISSIONS: Record<EtRole, EtRolePermission> = {
  Admin: {
    configureRules: true,
    uploadEdit: true,
    approve: true,
    deleteApproved: true,
    performEhs: true,
    viewDashboard: true,
    viewReports: true,
    ownOnly: false,
    ehsOnly: false,
  },
  Approver: {
    configureRules: false,
    uploadEdit: true,
    approve: true,
    deleteApproved: true,
    performEhs: false,
    viewDashboard: true,
    viewReports: true,
    ownOnly: false,
    ehsOnly: false,
  },
  Transporter: {
    configureRules: false,
    uploadEdit: true,
    approve: false,
    deleteApproved: false,
    performEhs: false,
    viewDashboard: true,
    viewReports: true,
    ownOnly: true,
    ehsOnly: false,
  },
  "EHS Auditor": {
    configureRules: false,
    uploadEdit: false,
    approve: false,
    deleteApproved: false,
    performEhs: true,
    viewDashboard: true,
    viewReports: true,
    ownOnly: false,
    ehsOnly: true,
  },
};

export const ET_COMPANIES: EtCompany[] = [
  { id: "comp-1", name: "Apex IT Solutions Pvt. Ltd.", branch: "Pune - Hinjewadi", timezone: "Asia/Kolkata" },
  { id: "comp-2", name: "Nova FinTech Corp", branch: "Mumbai - BKC", timezone: "Asia/Kolkata" },
];

export const createDefaultVehicleItems = (): EtComplianceItemConfig[] => [
  { code: "REG", name: "Registration", isEnabled: true, isMandatory: true, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: true, isVerification: false, hasExpiry: false, numberLabel: "Registration No.", extraField: "Registration Date", extraFieldType: "date" },
  { code: "INS", name: "Insurance", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 5, failNoExpiry: true, failNoDocument: true, isVerification: false, hasExpiry: true, numberLabel: "Policy Number" },
  { code: "TAX", name: "Road Tax", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: false, hasExpiry: true, allowLifetime: true, numberLabel: "Receipt Number" },
  { code: "PUC", name: "Pollution (PUC)", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 3, failNoExpiry: true, failNoDocument: true, isVerification: false, hasExpiry: true, numberLabel: "Certificate No." },
  { code: "PERMIT", name: "Commercial Permit", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 7, failNoExpiry: true, failNoDocument: false, isVerification: false, hasExpiry: true, numberLabel: "Permit No.", extraField: "Permit Type", extraFieldType: "select", extraFieldOptions: ["Contract Carriage", "State Permit", "All India"] },
  { code: "FIT", name: "Fitness Certificate", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 5, failNoExpiry: true, failNoDocument: true, isVerification: false, hasExpiry: true, numberLabel: "FC Number" },
  { code: "SVC", name: "Service Certificate", isEnabled: true, isMandatory: false, approvalRequired: false, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: false, hasExpiry: true, numberLabel: "Service Ref No.", extraField: "Service Date", extraFieldType: "date" },
];

export const createDefaultDriverItems = (): EtComplianceItemConfig[] => [
  { code: "DL", name: "Driving License", isEnabled: true, isMandatory: true, approvalRequired: true, daysBeforeExpiry: 5, failNoExpiry: true, failNoDocument: true, isVerification: false, hasExpiry: true, numberLabel: "License Number" },
  { code: "BADGE", name: "Badge", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: false, hasExpiry: true, requiresFile: false, numberLabel: "Badge Number" },
  { code: "BGV", name: "Background Verification", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: true, failResults: ["Failed", "Pending"], hasExpiry: true, numberLabel: "BGV Ref No." },
  { code: "POL", name: "Police Verification", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: true, failNoDocument: true, isVerification: true, failResults: ["Failed", "Pending"], hasExpiry: true, numberLabel: "PCC Number" },
  { code: "MED", name: "Medical Verification", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: true, failResults: ["Failed"], hasExpiry: true, numberLabel: "Report No." },
  { code: "TRN", name: "Training Verification", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: true, failResults: ["Failed", "Pending"], hasExpiry: true, numberLabel: "Cert No." },
  { code: "EYE", name: "Eye Test", isEnabled: true, isMandatory: false, approvalRequired: false, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: false, hasExpiry: true, numberLabel: "Test Ref." },
  { code: "VAC", name: "Vaccination", isEnabled: false, isMandatory: false, approvalRequired: false, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: false, hasExpiry: true, numberLabel: "Cert ID", extraField: "Vaccination Status", extraFieldType: "select", extraFieldOptions: ["Fully Vaccinated", "Partially Vaccinated", "Booster"] },
  { code: "GOVID", name: "Alternate Govt. ID", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: false, hasExpiry: false, numberLabel: "ID Number", extraField: "ID Type", extraFieldType: "select", extraFieldOptions: ["Aadhaar", "PAN", "Voter ID", "Passport"] },
  { code: "LOU", name: "Letter of Undertaking", isEnabled: false, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: false, hasExpiry: false, fileOnly: true, numberLabel: "Ref No." },
  { code: "ADDR", name: "Current Address Proof", isEnabled: true, isMandatory: false, approvalRequired: true, daysBeforeExpiry: 0, failNoExpiry: false, failNoDocument: false, isVerification: false, hasExpiry: false, fileOnly: true, numberLabel: "Doc No." },
];

export const createDefaultEhsChecklist = (): EtEhsChecklistItem[] => [
  { id: "ehs-1", module: "Safety Equipment", label: "First Aid Kit present and unexpired", hint: "Check antiseptic, bandages, gauze, and expiry date on kit.", isEnabled: true, isMandatory: true, sortOrder: 1 },
  { id: "ehs-2", module: "Safety Equipment", label: "Fire Extinguisher functional & sealed", hint: "Needle must be in green zone; check hydro-test stamp.", isEnabled: true, isMandatory: true, sortOrder: 2 },
  { id: "ehs-3", module: "Safety Equipment", label: "Panic / SOS Button tested", hint: "Press and verify alert reaches Transport Command Center.", isEnabled: true, isMandatory: true, sortOrder: 3 },
  { id: "ehs-4", module: "Safety Equipment", label: "GPS Tracking Device active", hint: "Verify live ping on tracking dashboard.", isEnabled: true, isMandatory: true, sortOrder: 4 },
  { id: "ehs-5", module: "Vehicle Condition", label: "All Seatbelts operational (Front & Rear)", hint: "Pull and retract test for every passenger seat.", isEnabled: true, isMandatory: true, sortOrder: 5 },
  { id: "ehs-6", module: "Vehicle Condition", label: "Tyre tread depth ≥ 2 mm (incl. spare)", hint: "Inspect all 4 tyres and spare wheel for cuts or wear.", isEnabled: true, isMandatory: true, sortOrder: 6 },
  { id: "ehs-7", module: "Vehicle Condition", label: "Headlights, Indicators & Brake lights working", hint: "Test high/low beam, hazard lamps, and reverse light.", isEnabled: true, isMandatory: false, sortOrder: 7 },
  { id: "ehs-8", module: "Cleanliness & Hygiene", label: "Interior cabin clean & odour-free", hint: "No trash, stains, or strong odours inside passenger cabin.", isEnabled: true, isMandatory: false, sortOrder: 8 },
  { id: "ehs-9", module: "Cleanliness & Hygiene", label: "Emergency helpline sticker displayed", hint: "Visible to passengers in rear seat area.", isEnabled: true, isMandatory: false, sortOrder: 9 },
  { id: "ehs-10", module: "Vehicle Condition", label: "Reflective Warning Triangle & Torch", hint: "Stored in boot and torch battery working.", isEnabled: true, isMandatory: false, sortOrder: 10 },
];

export const createDefaultAlertsConfig = (): EtAlertsConfig => ({
  expiringSoonDays: 30,
  events: {
    dailyDigest: { enabled: true, label: "Daily Compliance Digest" },
    expiringSoon: { enabled: true, label: "Document Expiring Soon" },
    expired: { enabled: true, label: "Document Expired" },
    approvalPending: { enabled: true, label: "Approval Pending" },
    rejected: { enabled: true, label: "Record Rejected" },
    ehsExpiring: { enabled: true, label: "EHS Audit Expiring Soon" },
    ehsFailed: { enabled: true, label: "EHS Audit Failed" },
    checklistChanged: { enabled: true, label: "EHS Checklist Changed" },
  },
  recipients: {
    transportOps: { enabled: true, label: "Transport Operations", email: "transport-ops@apex-it.example.com" },
    securityOps: { enabled: true, label: "Security Operations", email: "security-ops@apex-it.example.com" },
    officeWise: { enabled: false, label: "Office-wise Email IDs", email: "hinjewadi-admin@apex-it.example.com" },
    transporter: { enabled: true, label: "Respective Transporter", email: "vendor-alerts@fleet.example.com" },
  },
});

export const INITIAL_CONFIGS: Record<string, EtCompanyConfig> = {
  "comp-1": {
    vehicleItems: createDefaultVehicleItems(),
    driverItems: createDefaultDriverItems(),
    vehicleSettings: {
      enforcementMode: "Off",
      makerChecker: true,
      autoRejectEnabled: false,
      autoRejectHours: 48,
      pendingCausesNonCompliance: false,
      rejectedCausesNonCompliance: true,
    },
    driverSettings: {
      enforcementMode: "Off",
      makerChecker: true,
      autoRejectEnabled: false,
      autoRejectHours: 48,
      pendingCausesNonCompliance: false,
      rejectedCausesNonCompliance: true,
      maxAge: 60,
      photoRequired: true,
    },
    ehs: {
      enabled: true,
      validityDays: 90,
      items: createDefaultEhsChecklist(),
    },
    alerts: createDefaultAlertsConfig(),
  },
  "comp-2": {
    vehicleItems: createDefaultVehicleItems(),
    driverItems: createDefaultDriverItems(),
    vehicleSettings: {
      enforcementMode: "Off",
      makerChecker: true,
      autoRejectEnabled: false,
      autoRejectHours: 72,
      pendingCausesNonCompliance: false,
      rejectedCausesNonCompliance: true,
    },
    driverSettings: {
      enforcementMode: "Off",
      makerChecker: true,
      autoRejectEnabled: false,
      autoRejectHours: 48,
      pendingCausesNonCompliance: false,
      rejectedCausesNonCompliance: true,
      maxAge: 58,
      photoRequired: true,
    },
    ehs: {
      enabled: true,
      validityDays: 60,
      items: createDefaultEhsChecklist(),
    },
    alerts: {
      ...createDefaultAlertsConfig(),
      recipients: {
        transportOps: { enabled: true, label: "Transport Operations", email: "ops@novafintech.example.com" },
        securityOps: { enabled: true, label: "Security Operations", email: "sec@novafintech.example.com" },
        officeWise: { enabled: true, label: "Office-wise Email IDs", email: "bkc-desk@novafintech.example.com" },
        transporter: { enabled: true, label: "Respective Transporter", email: "vendors@novafintech.example.com" },
      },
    },
  },
};

const f = (name: string, type = "application/pdf", sizeMb = 1.2): EtDocFile => ({ name, type, sizeMb });

export const INITIAL_VEHICLES: EtVehicle[] = [
  {
    id: "v-101",
    companyId: "comp-1",
    registrationNo: "MH-12-AB-1234",
    vehicleType: "Sedan (Dzire)",
    transporter: "Swift Travels",
    branch: "Pune - Hinjewadi",
    isActive: true,
    manufacturingDate: "2023-03-14",
    inductionDate: "2023-04-01",
    ownership: "Vendor",
    permitType: "Contract Carriage",
    records: [
      { id: "rec-v101-reg-1", itemCode: "REG", version: 1, documentNumber: "MH-12-AB-1234", issueDate: "2023-03-20", expiryDate: "", isLifetime: true, files: [f("RC_MH12AB1234.pdf", "application/pdf", 1.4)], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-11-10T09:15:00Z", approvedBy: "Priya Sharma", actionTime: "2025-11-10T11:30:00Z", remarks: "Verified with RC copy", channel: "Web", rowVersion: 1 },
      { id: "rec-v101-ins-1", itemCode: "INS", version: 1, documentNumber: "POL-9948210", issueDate: "2026-01-05", expiryDate: "2027-01-12", isLifetime: false, files: [f("Insurance_2026.pdf", "application/pdf", 2.1)], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-01-06T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-01-06T14:20:00Z", remarks: "Comprehensive policy OK", channel: "Web", rowVersion: 1 },
      { id: "rec-v101-ins-2", itemCode: "INS", version: 2, documentNumber: "POL-2027-1182", issueDate: "2026-12-27", expiryDate: "2028-01-12", isLifetime: false, files: [f("Insurance_Renewal_2027.pdf", "application/pdf", 2.4)], approvalStatus: "Pending Approval", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-12-27T16:40:00Z", approvedBy: "", actionTime: "", remarks: "", channel: "Web", rowVersion: 1 },
      { id: "rec-v101-tax-1", itemCode: "TAX", version: 1, documentNumber: "TAX-MH-8812", issueDate: "2023-03-20", expiryDate: "", isLifetime: true, files: [f("RoadTax_Lifetime.pdf", "application/pdf", 0.8)], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2025-10-01T08:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-10-01T12:00:00Z", remarks: "Lifetime tax paid", channel: "Web", rowVersion: 1 },
      { id: "rec-v101-puc-1", itemCode: "PUC", version: 1, documentNumber: "PUC-2026-4412", issueDate: "2026-08-15", expiryDate: "2027-08-14", isLifetime: false, files: [f("PUC_Aug2026.jpg", "image/jpeg", 0.9)], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-08-15T11:20:00Z", approvedBy: "Priya Sharma", actionTime: "2026-08-15T15:10:00Z", remarks: "Valid emission check", channel: "Web", rowVersion: 1 },
      { id: "rec-v101-fit-1", itemCode: "FIT", version: 1, documentNumber: "FC-MH12-7721", issueDate: "2025-04-01", expiryDate: "2027-03-31", isLifetime: false, files: [f("Fitness_Cert.pdf", "application/pdf", 1.6)], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-04-02T09:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-04-02T12:30:00Z", remarks: "Approved", channel: "Web", rowVersion: 1 },
      { id: "rec-v101-permit-1", itemCode: "PERMIT", version: 1, documentNumber: "PRM-CC-502", issueDate: "2023-04-01", expiryDate: "2028-03-31", isLifetime: false, files: [f("Permit_CC.pdf", "application/pdf", 1.1)], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-04-02T09:10:00Z", approvedBy: "Priya Sharma", actionTime: "2025-04-02T12:35:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "v-102",
    companyId: "comp-1",
    registrationNo: "MH-12-CD-5678",
    vehicleType: "SUV (Innova)",
    transporter: "Swift Travels",
    branch: "Pune - Hinjewadi",
    isActive: true,
    manufacturingDate: "2022-07-10",
    inductionDate: "2022-08-01",
    ownership: "Vendor",
    permitType: "All India",
    records: [
      { id: "rec-v102-reg-1", itemCode: "REG", version: 1, documentNumber: "MH-12-CD-5678", issueDate: "2022-07-18", expiryDate: "", isLifetime: true, files: [f("RC_CD5678.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-07-20T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-07-20T15:00:00Z", remarks: "Verified", channel: "Web", rowVersion: 1 },
      { id: "rec-v102-ins-1", itemCode: "INS", version: 1, documentNumber: "POL-550192", issueDate: "2025-12-15", expiryDate: "2026-12-14", isLifetime: false, files: [f("Insurance_Expired.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-12-15T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-12-15T14:00:00Z", remarks: "Approved for 2026", channel: "Web", rowVersion: 1 },
      { id: "rec-v102-puc-1", itemCode: "PUC", version: 1, documentNumber: "PUC-2026-9901", issueDate: "2026-09-01", expiryDate: "2027-08-31", isLifetime: false, files: [f("PUC_CD5678.jpg", "image/jpeg", 0.7)], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-09-02T11:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-09-02T13:00:00Z", remarks: "Valid", channel: "Web", rowVersion: 1 },
      { id: "rec-v102-fit-1", itemCode: "FIT", version: 1, documentNumber: "FC-MH12-9012", issueDate: "2026-01-10", expiryDate: "2027-01-09", isLifetime: false, files: [f("Fitness_CD5678.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-01-11T09:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-01-11T11:45:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
      { id: "rec-v102-svc-1", itemCode: "SVC", version: 1, documentNumber: "JC-3321", issueDate: "2026-10-05", expiryDate: "2027-04-05", isLifetime: false, files: [f("Service_Bill.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-10-06T09:00:00Z", approvedBy: "", actionTime: "", remarks: "Auto-approved (approval off)", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "v-103",
    companyId: "comp-1",
    registrationNo: "MH-14-EF-9012",
    vehicleType: "Sedan (Etios)",
    transporter: "Metro Cabs",
    branch: "Pune - Kharadi",
    isActive: true,
    manufacturingDate: "2024-01-12",
    inductionDate: "2024-02-01",
    ownership: "Vendor",
    permitType: "State Permit",
    records: [
      { id: "rec-v103-reg-1", itemCode: "REG", version: 1, documentNumber: "MH-14-EF-9012", issueDate: "2024-01-20", expiryDate: "", isLifetime: true, files: [f("RC_EF9012.pdf")], approvalStatus: "Pending Approval", uploadedBy: "Vinit Bhadra", uploadedAt: "2026-12-26T09:00:00Z", approvedBy: "", actionTime: "", remarks: "Migrated existing doc", channel: "Web", rowVersion: 1 },
      { id: "rec-v103-ins-1", itemCode: "INS", version: 1, documentNumber: "POL-778231", issueDate: "2026-06-01", expiryDate: "2027-05-31", isLifetime: false, files: [f("Insurance_EF9012.pdf"), f("Insurance_Addendum.pdf")], approvalStatus: "Pending Approval", uploadedBy: "Vinit Bhadra", uploadedAt: "2026-12-26T09:05:00Z", approvedBy: "", actionTime: "", remarks: "Maker-checker test: uploaded by Admin", channel: "Web", rowVersion: 1 },
      { id: "rec-v103-puc-1", itemCode: "PUC", version: 1, documentNumber: "PUC-4421", issueDate: "2026-10-10", expiryDate: "2027-10-09", isLifetime: false, files: [f("PUC_EF9012.png", "image/png", 1.0)], approvalStatus: "Pending Approval", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-12-27T11:30:00Z", approvedBy: "", actionTime: "", remarks: "", channel: "Web", rowVersion: 1 },
      { id: "rec-v103-fit-1", itemCode: "FIT", version: 1, documentNumber: "FC-MH14-512", issueDate: "2026-02-01", expiryDate: "2027-07-31", isLifetime: false, files: [f("FC_EF9012.pdf")], approvalStatus: "Pending Approval", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-12-27T11:35:00Z", approvedBy: "", actionTime: "", remarks: "", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "v-104",
    companyId: "comp-1",
    registrationNo: "MH-12-GH-3456",
    vehicleType: "Traveller (12-Seater)",
    transporter: "Metro Cabs",
    branch: "Pune - Kharadi",
    isActive: true,
    manufacturingDate: "2021-11-05",
    inductionDate: "2022-01-15",
    ownership: "Leased",
    permitType: "Contract Carriage",
    records: [
      { id: "rec-v104-reg-1", itemCode: "REG", version: 1, documentNumber: "MH-12-GH-3456", issueDate: "2021-11-12", expiryDate: "", isLifetime: true, files: [f("RC_GH3456.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2025-05-01T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-05-01T11:00:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
      { id: "rec-v104-ins-1", itemCode: "INS", version: 1, documentNumber: "POL-661204", issueDate: "2026-02-15", expiryDate: "2027-02-14", isLifetime: false, files: [f("Ins_GH3456.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-02-16T08:30:00Z", approvedBy: "Priya Sharma", actionTime: "2026-02-16T10:15:00Z", remarks: "Approved", channel: "Web", rowVersion: 1 },
      { id: "rec-v104-puc-1", itemCode: "PUC", version: 1, documentNumber: "PUC-GH-112", issueDate: "2026-07-01", expiryDate: "2027-06-30", isLifetime: false, files: [f("PUC_GH3456.pdf")], approvalStatus: "Rejected", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-12-20T09:45:00Z", approvedBy: "Priya Sharma", actionTime: "2026-12-21T14:20:00Z", remarks: "Scan is blurry; vehicle number not legible. Please re-upload.", channel: "Web", rowVersion: 1 },
      { id: "rec-v104-fit-1", itemCode: "FIT", version: 1, documentNumber: "FC-GH-981", issueDate: "2026-03-01", expiryDate: "2027-02-28", isLifetime: false, files: [f("FC_GH3456.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-03-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-03-02T16:00:00Z", remarks: "Approved", channel: "Web", rowVersion: 1 },
      { id: "rec-v104-permit-1", itemCode: "PERMIT", version: 1, documentNumber: "PRM-OLD-88", issueDate: "2024-01-01", expiryDate: "2027-12-31", isLifetime: false, files: [f("Permit_GH3456.pdf")], approvalStatus: "System Rejected", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-12-10T10:00:00Z", approvedBy: "System", actionTime: "2026-12-12T10:00:00Z", remarks: "Auto-rejected: not actioned within 48 hours", channel: "System", rowVersion: 1 },
    ],
  },
  {
    id: "v-105",
    companyId: "comp-1",
    registrationNo: "MH-12-JK-7890",
    vehicleType: "Sedan (Aura)",
    transporter: "Swift Travels",
    branch: "Pune - Hinjewadi",
    isActive: true,
    manufacturingDate: "2026-12-01",
    inductionDate: "2026-12-28",
    ownership: "Owned",
    permitType: "Contract Carriage",
    records: [],
  },
  {
    id: "v-106",
    companyId: "comp-1",
    registrationNo: "MH-12-LM-2468",
    vehicleType: "SUV (Ertiga)",
    transporter: "BlueSky Logistics",
    branch: "Pune - Magarpatta",
    isActive: true,
    manufacturingDate: "2023-09-12",
    inductionDate: "2023-10-01",
    ownership: "Vendor",
    permitType: "State Permit",
    seatingCapacity: 6,
    fuelType: "CNG",
    records: [
      { id: "rec-v106-reg-1", itemCode: "REG", version: 1, documentNumber: "MH-12-LM-2468", issueDate: "2023-09-20", expiryDate: "", isLifetime: true, files: [f("RC_LM2468.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-09-21T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-09-21T13:00:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
      { id: "rec-v106-ins-1", itemCode: "INS", version: 1, documentNumber: "POL-332011", issueDate: "2026-04-01", expiryDate: "2027-03-31", isLifetime: false, files: [f("Ins_LM2468.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-04-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-04-02T12:15:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
      { id: "rec-v106-puc-1", itemCode: "PUC", version: 1, documentNumber: "PUC-LM-71", issueDate: "2026-10-01", expiryDate: "2027-09-30", isLifetime: false, files: [f("PUC_LM2468.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-10-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-10-02T15:00:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
      { id: "rec-v106-fit-1", itemCode: "FIT", version: 1, documentNumber: "FC-LM-109", issueDate: "2026-05-01", expiryDate: "2027-04-30", isLifetime: false, files: [f("FC_LM2468.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-05-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-05-02T14:15:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "v-107",
    companyId: "comp-1",
    registrationNo: "MH-12-ZZ-0099",
    vehicleType: "Sedan (Dzire)",
    transporter: "BlueSky Logistics",
    branch: "Pune - Hinjewadi",
    isActive: false,
    manufacturingDate: "2019-04-10",
    inductionDate: "2019-05-01",
    ownership: "Vendor",
    permitType: "State Permit",
    records: [
      { id: "rec-v107-reg-1", itemCode: "REG", version: 1, documentNumber: "MH-12-ZZ-0099", issueDate: "2019-04-15", expiryDate: "", isLifetime: true, files: [f("RC_ZZ0099.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2024-01-10T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2024-01-10T12:00:00Z", remarks: "Decommissioned unit", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "v-201",
    companyId: "comp-2",
    registrationNo: "MH-01-NV-4001",
    vehicleType: "EV Sedan (Tigor)",
    transporter: "EcoRide Fleet",
    branch: "Mumbai - BKC",
    isActive: true,
    manufacturingDate: "2025-02-10",
    inductionDate: "2025-03-01",
    ownership: "Owned",
    permitType: "Contract Carriage",
    records: [
      { id: "rec-v201-reg-1", itemCode: "REG", version: 1, documentNumber: "MH-01-NV-4001", issueDate: "2025-02-15", expiryDate: "", isLifetime: true, files: [f("RC_NV4001.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2025-03-01T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-03-01T12:00:00Z", remarks: "Verified", channel: "Web", rowVersion: 1 },
      { id: "rec-v201-ins-1", itemCode: "INS", version: 1, documentNumber: "POL-NV-2026", issueDate: "2026-03-01", expiryDate: "2027-02-28", isLifetime: false, files: [f("Ins_NV4001.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2026-03-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-03-02T14:00:00Z", remarks: "Approved", channel: "Web", rowVersion: 1 },
      { id: "rec-v201-puc-1", itemCode: "PUC", version: 1, documentNumber: "EV-EXEMPT-01", issueDate: "2026-03-01", expiryDate: "2028-02-28", isLifetime: false, files: [f("EV_Cert.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2026-03-02T10:05:00Z", approvedBy: "Priya Sharma", actionTime: "2026-03-02T14:05:00Z", remarks: "EV zero-emission cert", channel: "Web", rowVersion: 1 },
      { id: "rec-v201-fit-1", itemCode: "FIT", version: 1, documentNumber: "FC-NV-4001", issueDate: "2025-03-01", expiryDate: "2027-03-01", isLifetime: false, files: [f("FC_NV4001.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2025-03-02T10:10:00Z", approvedBy: "Priya Sharma", actionTime: "2025-03-02T14:10:00Z", remarks: "Approved", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "v-202",
    companyId: "comp-2",
    registrationNo: "MH-01-NV-4002",
    vehicleType: "SUV (Innova)",
    transporter: "EcoRide Fleet",
    branch: "Mumbai - BKC",
    isActive: true,
    manufacturingDate: "2023-06-15",
    inductionDate: "2023-07-01",
    ownership: "Vendor",
    permitType: "All India",
    records: [
      { id: "rec-v202-reg-1", itemCode: "REG", version: 1, documentNumber: "MH-01-NV-4002", issueDate: "2023-06-20", expiryDate: "", isLifetime: true, files: [f("RC_NV4002.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2025-07-01T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-07-01T11:00:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
      { id: "rec-v202-ins-1", itemCode: "INS", version: 1, documentNumber: "POL-NV-4002", issueDate: "2025-12-01", expiryDate: "2026-11-30", isLifetime: false, files: [f("Ins_Expired_NV.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2025-12-01T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-12-01T12:00:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
    ],
  },
];

export const INITIAL_DRIVERS: EtDriver[] = [
  {
    id: "d-101",
    companyId: "comp-1",
    name: "Ramesh Verma",
    phone: "+91 98230 11223",
    licenseNo: "MH12 20080044123",
    transporter: "Swift Travels",
    branch: "Pune - Hinjewadi",
    dob: "1986-05-14",
    inductionDate: "2022-04-10",
    hasProfileImage: true,
    isActive: true,
    records: [
      { id: "rec-d101-dl-1", itemCode: "DL", version: 1, documentNumber: "MH12 20080044123", issueDate: "2008-11-06", expiryDate: "2027-11-24", isLifetime: false, files: [f("Document 1.jpeg", "image/jpeg", 0.8), f("Document 2.jpg", "image/jpeg", 1.1)], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-01-12T09:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-01-12T12:30:00Z", remarks: "Original verified", channel: "Web", rowVersion: 1 },
      { id: "rec-d101-pol-1", itemCode: "POL", version: 1, documentNumber: "PCC-PUN-8821", issueDate: "2026-02-01", expiryDate: "2027-01-31", isLifetime: false, verificationResult: "Success", files: [f("PCC_Ramesh.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-02-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-02-02T16:10:00Z", remarks: "Clear report", channel: "Web", rowVersion: 1 },
      { id: "rec-d101-bgv-1", itemCode: "BGV", version: 1, documentNumber: "BGV-9044", issueDate: "2026-02-10", expiryDate: "2027-02-10", isLifetime: false, verificationResult: "Success", files: [f("BGV_Report.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-02-11T09:30:00Z", approvedBy: "Priya Sharma", actionTime: "2026-02-11T15:00:00Z", remarks: "Verified", channel: "Web", rowVersion: 1 },
      { id: "rec-d101-med-1", itemCode: "MED", version: 1, documentNumber: "MED-2026-102", issueDate: "2026-06-01", expiryDate: "2027-05-31", isLifetime: false, verificationResult: "Success", files: [f("Medical_Fit.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-06-02T11:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-06-02T13:20:00Z", remarks: "Fit for duty", channel: "Web", rowVersion: 1 },
      { id: "rec-d101-badge-1", itemCode: "BADGE", version: 1, documentNumber: "BDG-4410", issueDate: "2024-04-01", expiryDate: "2027-04-01", isLifetime: false, files: [f("Driver_Badge.jpg", "image/jpeg", 0.6)], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-04-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-04-02T11:00:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "d-102",
    companyId: "comp-1",
    name: "Mahesh Kulkarni",
    phone: "+91 98230 33445",
    licenseNo: "MH14 20120088912",
    transporter: "Swift Travels",
    branch: "Pune - Hinjewadi",
    dob: "1982-09-20",
    inductionDate: "2021-11-05",
    hasProfileImage: true,
    isActive: true,
    records: [
      { id: "rec-d102-dl-1", itemCode: "DL", version: 1, documentNumber: "MH14 20120088912", issueDate: "2012-01-10", expiryDate: "2027-01-07", isLifetime: false, files: [f("DL_Mahesh_v1.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-01-12T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-01-12T14:00:00Z", remarks: "Valid until 07-01-2027", channel: "Web", rowVersion: 1 },
      { id: "rec-d102-dl-2", itemCode: "DL", version: 2, documentNumber: "MH14 20120088912", issueDate: "2026-12-26", expiryDate: "2031-12-25", isLifetime: false, files: [f("DL_Mahesh_Renewed_v2.pdf")], approvalStatus: "Pending Approval", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-12-27T14:00:00Z", approvedBy: "", actionTime: "", remarks: "", channel: "Web", rowVersion: 1 },
      { id: "rec-d102-pol-1", itemCode: "POL", version: 1, documentNumber: "PCC-PUN-5102", issueDate: "2026-04-01", expiryDate: "2027-03-31", isLifetime: false, verificationResult: "Success", files: [f("PCC_Mahesh.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-04-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-04-02T12:00:00Z", remarks: "Clear", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "d-103",
    companyId: "comp-1",
    name: "Vikram Pawar",
    phone: "+91 98501 77889",
    licenseNo: "MH12 20150033441",
    transporter: "Metro Cabs",
    branch: "Pune - Kharadi",
    dob: "1963-02-10",
    inductionDate: "2023-01-10",
    hasProfileImage: false,
    isActive: true,
    records: [
      { id: "rec-d103-dl-1", itemCode: "DL", version: 1, documentNumber: "MH12 20150033441", issueDate: "2015-05-01", expiryDate: "2026-12-10", isLifetime: false, files: [f("DL_Vikram_Exp.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-05-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-05-02T12:00:00Z", remarks: "Approved", channel: "Web", rowVersion: 1 },
      { id: "rec-d103-pol-1", itemCode: "POL", version: 1, documentNumber: "PCC-PUN-9910", issueDate: "2026-08-01", expiryDate: "2027-07-31", isLifetime: false, verificationResult: "Failed", files: [f("PCC_Vikram_Flagged.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-08-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-08-02T12:00:00Z", remarks: "Adverse remark reported", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "d-104",
    companyId: "comp-1",
    name: "Sanjay Jadhav",
    phone: "+91 97654 22110",
    licenseNo: "MH12 20190011220",
    transporter: "Metro Cabs",
    branch: "Pune - Kharadi",
    dob: "1991-07-18",
    inductionDate: "2026-12-20",
    hasProfileImage: true,
    isActive: true,
    records: [
      { id: "rec-d104-dl-1", itemCode: "DL", version: 1, documentNumber: "MH12 20190011220", issueDate: "2019-08-01", expiryDate: "2030-07-31", isLifetime: false, files: [f("DL_Sanjay.jpg", "image/jpeg", 1.3)], approvalStatus: "Pending Approval", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-12-27T10:15:00Z", approvedBy: "", actionTime: "", remarks: "", channel: "Web", rowVersion: 1 },
      { id: "rec-d104-pol-1", itemCode: "POL", version: 1, documentNumber: "PCC-PUN-7714", issueDate: "2026-12-15", expiryDate: "2027-12-14", isLifetime: false, verificationResult: "Success", files: [f("PCC_Clear_Scan.pdf")], approvalStatus: "Pending Approval", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-12-27T10:20:00Z", approvedBy: "", actionTime: "", remarks: "Clear report uploaded; awaiting approval", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "d-105",
    companyId: "comp-1",
    name: "Deepak Nair",
    phone: "+91 98900 55667",
    licenseNo: "MH12 20210066554",
    transporter: "BlueSky Logistics",
    branch: "Pune - Magarpatta",
    dob: "1994-11-02",
    inductionDate: "2026-12-28",
    hasProfileImage: true,
    isActive: true,
    records: [],
  },
  {
    id: "d-106",
    companyId: "comp-1",
    name: "Ajay Shinde",
    phone: "+91 99220 44332",
    licenseNo: "MH12 20140099112",
    transporter: "BlueSky Logistics",
    branch: "Pune - Magarpatta",
    dob: "1988-03-11",
    inductionDate: "2022-06-01",
    hasProfileImage: true,
    isActive: true,
    records: [
      { id: "rec-d106-dl-1", itemCode: "DL", version: 1, documentNumber: "MH12 20140099112", issueDate: "2014-05-01", expiryDate: "2029-04-30", isLifetime: false, files: [f("DL_Ajay.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2025-05-02T09:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-05-02T12:00:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
      { id: "rec-d106-pol-1", itemCode: "POL", version: 1, documentNumber: "PCC-PUN-3310", issueDate: "2026-05-01", expiryDate: "2027-04-30", isLifetime: false, verificationResult: "Success", files: [f("PCC_Ajay.pdf")], approvalStatus: "Approved", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-05-02T09:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-05-02T12:15:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
      { id: "rec-d106-trn-1", itemCode: "TRN", version: 1, documentNumber: "TRN-882", issueDate: "2026-09-01", expiryDate: "2027-08-31", isLifetime: false, verificationResult: "Success", files: [f("Defensive_Driving.pdf")], approvalStatus: "Rejected", uploadedBy: "Rajesh Fleet", uploadedAt: "2026-12-22T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-12-23T11:30:00Z", remarks: "Certificate missing trainer signature", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "d-107",
    companyId: "comp-1",
    name: "Kiran Deshmukh",
    phone: "+91 98221 90909",
    licenseNo: "MH12 20100022119",
    transporter: "Swift Travels",
    branch: "Pune - Hinjewadi",
    dob: "1980-08-05",
    inductionDate: "2020-02-01",
    hasProfileImage: true,
    isActive: false,
    records: [
      { id: "rec-d107-dl-1", itemCode: "DL", version: 1, documentNumber: "MH12 20100022119", issueDate: "2010-03-01", expiryDate: "2027-02-28", isLifetime: false, files: [f("DL_Kiran.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2024-03-01T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2024-03-01T12:00:00Z", remarks: "On long leave / inactive", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "d-201",
    companyId: "comp-2",
    name: "Amit Patil",
    phone: "+91 98190 44551",
    licenseNo: "MH01 20160077881",
    transporter: "EcoRide Fleet",
    branch: "Mumbai - BKC",
    dob: "1989-04-22",
    inductionDate: "2024-05-01",
    hasProfileImage: true,
    isActive: true,
    records: [
      { id: "rec-d201-dl-1", itemCode: "DL", version: 1, documentNumber: "MH01 20160077881", issueDate: "2016-05-01", expiryDate: "2030-04-30", isLifetime: false, files: [f("DL_Amit.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2025-05-01T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-05-01T12:00:00Z", remarks: "OK", channel: "Web", rowVersion: 1 },
      { id: "rec-d201-pol-1", itemCode: "POL", version: 1, documentNumber: "PCC-MUM-1102", issueDate: "2026-06-01", expiryDate: "2027-05-31", isLifetime: false, verificationResult: "Success", files: [f("PCC_Amit.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2026-06-02T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2026-06-02T12:00:00Z", remarks: "Verified", channel: "Web", rowVersion: 1 },
    ],
  },
  {
    id: "d-202",
    companyId: "comp-2",
    name: "Nitin Sawant",
    phone: "+91 98190 99882",
    licenseNo: "MH01 20180012345",
    transporter: "EcoRide Fleet",
    branch: "Mumbai - BKC",
    dob: "1990-12-01",
    inductionDate: "2025-01-15",
    hasProfileImage: true,
    isActive: true,
    records: [
      { id: "rec-d202-dl-1", itemCode: "DL", version: 1, documentNumber: "MH01 20180012345", issueDate: "2018-01-15", expiryDate: "2026-12-20", isLifetime: false, files: [f("DL_Nitin_Exp.pdf")], approvalStatus: "Approved", uploadedBy: "Vinit Bhadra", uploadedAt: "2025-01-20T10:00:00Z", approvedBy: "Priya Sharma", actionTime: "2025-01-20T12:00:00Z", remarks: "Expired recently", channel: "Web", rowVersion: 1 },
    ],
  },
];

export const INITIAL_EHS_AUDITS: EtEhsAudit[] = [
  {
    id: "ehs-aud-1",
    companyId: "comp-1",
    vehicleId: "v-101",
    vehicleRegNo: "MH-12-AB-1234",
    driverId: "d-101",
    driverName: "Ramesh Verma",
    auditorName: "Suresh Kumar",
    location: "Hinjewadi Phase 2 Gate 3",
    odometer: 42310,
    auditDate: "2026-11-15",
    auditTime: "2026-11-15T10:30:00Z",
    validTill: "2027-02-13",
    result: "Passed",
    responses: createDefaultEhsChecklist().map((i) => ({ itemId: i.id, label: i.label, module: i.module, isMandatory: i.isMandatory, passed: true })),
  },
  {
    id: "ehs-aud-2",
    companyId: "comp-1",
    vehicleId: "v-102",
    vehicleRegNo: "MH-12-CD-5678",
    driverId: "d-102",
    driverName: "Mahesh Kulkarni",
    auditorName: "Suresh Kumar",
    location: "Hinjewadi Phase 1 Parking",
    odometer: 68120,
    auditDate: "2026-12-05",
    auditTime: "2026-12-05T14:15:00Z",
    validTill: "2027-03-05",
    result: "Failed",
    responses: createDefaultEhsChecklist().map((i) => ({
      itemId: i.id,
      label: i.label,
      module: i.module,
      isMandatory: i.isMandatory,
      passed: !(i.id === "ehs-1" || i.id === "ehs-8"),
    })),
  },
  {
    id: "ehs-aud-3",
    companyId: "comp-1",
    vehicleId: "v-106",
    vehicleRegNo: "MH-12-LM-2468",
    driverId: "d-106",
    driverName: "Ajay Shinde",
    auditorName: "Suresh Kumar",
    location: "Magarpatta Cybercity Bay 4",
    odometer: 31800,
    auditDate: "2026-12-10",
    auditTime: "2026-12-10T09:45:00Z",
    validTill: "2027-03-10",
    result: "Passed",
    responses: createDefaultEhsChecklist().map((i) => ({ itemId: i.id, label: i.label, module: i.module, isMandatory: i.isMandatory, passed: true })),
  },
  {
    id: "ehs-aud-4",
    companyId: "comp-1",
    vehicleId: "v-104",
    vehicleRegNo: "MH-12-GH-3456",
    driverId: "d-104",
    driverName: "Sanjay Jadhav",
    auditorName: "Suresh Kumar",
    location: "Kharadi EON Bay 1",
    odometer: 89450,
    auditDate: "2026-09-01",
    auditTime: "2026-09-01T11:00:00Z",
    validTill: "2026-11-30",
    result: "Passed",
    responses: createDefaultEhsChecklist().map((i) => ({ itemId: i.id, label: i.label, module: i.module, isMandatory: i.isMandatory, passed: true })),
  },
  {
    id: "ehs-aud-6",
    companyId: "comp-1",
    vehicleId: "v-103",
    vehicleRegNo: "MH-14-EF-9012",
    driverId: "d-104",
    driverName: "Sanjay Jadhav",
    auditorName: "Suresh Kumar",
    location: "Kharadi EON Gate 1",
    odometer: 22410,
    auditDate: "2026-12-18",
    auditTime: "2026-12-18T10:15:00Z",
    validTill: "2027-03-18",
    result: "Passed",
    responses: createDefaultEhsChecklist().map((i) => ({ itemId: i.id, label: i.label, module: i.module, isMandatory: i.isMandatory, passed: true })),
  },
  {
    id: "ehs-aud-5",
    companyId: "comp-2",
    vehicleId: "v-201",
    vehicleRegNo: "MH-01-NV-4001",
    driverId: "d-201",
    driverName: "Amit Patil",
    auditorName: "Suresh Kumar",
    location: "BKC Tower B Basement",
    odometer: 18420,
    auditDate: "2026-12-01",
    auditTime: "2026-12-01T11:00:00Z",
    validTill: "2027-01-30",
    result: "Passed",
    responses: createDefaultEhsChecklist().map((i) => ({ itemId: i.id, label: i.label, module: i.module, isMandatory: i.isMandatory, passed: true })),
  },
];

export const INITIAL_AUDIT_LOG: EtAuditLogEntry[] = [
  { id: "log-1", companyId: "comp-1", entityType: "vehicle", entityId: "v-101", entityLabel: "MH-12-AB-1234", itemCode: "INS", itemName: "Insurance", action: "Renewal Uploaded (v2)", changedBy: "Rajesh Fleet", channel: "Web", changedTime: "2026-12-27T16:40:00Z", actionBy: "—", actionTime: "", comments: "Pending review; v1 remains active" },
  { id: "log-2", companyId: "comp-1", entityType: "driver", entityId: "d-102", entityLabel: "Mahesh Kulkarni", itemCode: "DL", itemName: "Driving License", action: "Renewal Uploaded (v2)", changedBy: "Rajesh Fleet", channel: "Web", changedTime: "2026-12-27T14:00:00Z", actionBy: "—", actionTime: "", comments: "Renewal pending approval" },
  { id: "log-3", companyId: "comp-1", entityType: "driver", entityId: "d-106", entityLabel: "Ajay Shinde", itemCode: "TRN", itemName: "Training Verification", action: "Rejected", changedBy: "Rajesh Fleet", channel: "Web", changedTime: "2026-12-22T10:00:00Z", actionBy: "Priya Sharma", actionTime: "2026-12-23T11:30:00Z", comments: "Certificate missing trainer signature" },
  { id: "log-4", companyId: "comp-1", entityType: "vehicle", entityId: "v-104", entityLabel: "MH-12-GH-3456", itemCode: "PUC", itemName: "Pollution (PUC)", action: "Rejected", changedBy: "Rajesh Fleet", channel: "Web", changedTime: "2026-12-20T09:45:00Z", actionBy: "Priya Sharma", actionTime: "2026-12-21T14:20:00Z", comments: "Scan is blurry; vehicle number not legible. Please re-upload." },
  { id: "log-5", companyId: "comp-1", entityType: "vehicle", entityId: "v-104", entityLabel: "MH-12-GH-3456", itemCode: "PERMIT", itemName: "Commercial Permit", action: "System Rejected", changedBy: "Rajesh Fleet", channel: "System", changedTime: "2026-12-10T10:00:00Z", actionBy: "System", actionTime: "2026-12-12T10:00:00Z", comments: "Auto-rejected: not actioned within 48 hours" },
];

export const INITIAL_CONFIG_HISTORY: EtConfigHistoryEntry[] = [
  { id: "cfg-1", companyId: "comp-1", entityType: "vehicle", updatedBy: "Vinit Bhadra", updatedAt: "2026-12-26T09:00:00Z", summary: "Initial go-live rules saved. Enforcement Mode = Off, Maker-Checker = On." },
  { id: "cfg-2", companyId: "comp-1", entityType: "driver", updatedBy: "Vinit Bhadra", updatedAt: "2026-12-26T09:10:00Z", summary: "Initial go-live driver rules saved. Max Age = 60, Profile Image Required = On." },
];

export const INITIAL_OVERRIDE_LOG: EtOverrideLogEntry[] = [
  { id: "ovr-1", companyId: "comp-2", tripId: "TR-1988", driverLabel: "Nitin Sawant", vehicleLabel: "MH-01-NV-4001", reasons: "[Driver] Driving License: Expired on 20-12-2026", overriddenBy: "Vinit Bhadra", reason: "Emergency client drop approved by Operations Head; renewal slip verified.", timestamp: "2026-12-24T08:15:00Z" },
];
