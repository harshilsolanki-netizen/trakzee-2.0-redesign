import React, { useState } from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  ArrowRight,
  Car,
  CheckCircle2,
  Download,
  RotateCcw,
  Upload,
  UserCheck,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useEtCompliance, type BulkImportRow } from "@/compliance/EtComplianceContext";
import { exportToCsv } from "@/lib/etComplianceEngine";
import { EtSettingShell } from "@/components/compliance/EtComplianceUi";
import type { EtEntityType, EtVerificationResult } from "@/data/etComplianceData";

interface PreviewRow {
  rowNum: number;
  key: string;
  itemCode: string;
  documentNumber: string;
  issueDate: string;
  expiryDate: string;
  verificationResult?: EtVerificationResult;
  entityId: string | null;
  entityLabel: string;
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export function EtBulkUploadView() {
  const {
    companyVehicles,
    companyDrivers,
    companyConfig,
    permissions,
    handleConfirmBulkImport,
  } = useEtCompliance();

  const [entityType, setEntityType] = useState<EtEntityType>("vehicle");
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [fileName, setFileName] = useState("");
  const [previewRows, setPreviewRows] = useState<PreviewRow[]>([]);
  const [importSummary, setImportSummary] = useState<{
    imported: number;
    skipped: number;
    fileName: string;
  } | null>(null);

  const handleDownloadTemplate = () => {
    if (entityType === "vehicle") {
      exportToCsv(
        "vehicle_compliance_template.csv",
        ["Registration No.", "Item Code", "Document Number", "Issue Date (YYYY-MM-DD)", "Expiry Date (YYYY-MM-DD)"],
        [
          ["MH-12-AB-1234", "PUC", "PUC-2027-550", "2026-12-28", "2027-12-27"],
          ["MH-12-CD-5678", "INS", "POL-RENEW-991", "2026-12-28", "2027-12-27"],
        ],
      );
    } else {
      exportToCsv(
        "driver_compliance_template.csv",
        ["License No.", "Item Code", "Document Number", "Issue Date (YYYY-MM-DD)", "Expiry Date (YYYY-MM-DD)", "Verification Result"],
        [
          ["MH12 20080044123", "EYE", "EYE-9912", "2026-12-20", "2027-12-19", ""],
          ["MH12 20190011220", "POL", "PCC-8821", "2026-12-22", "2027-12-21", "Success"],
        ],
      );
    }
    toast.success(`Downloaded ${entityType} compliance template CSV.`);
  };

  const validateRows = (
    rows: {
      key: string;
      itemCode: string;
      documentNumber: string;
      issueDate: string;
      expiryDate: string;
      verificationResult?: EtVerificationResult;
    }[],
  ): PreviewRow[] => {
    const enabledCodes = new Set(
      (entityType === "vehicle" ? companyConfig.vehicleItems : companyConfig.driverItems)
        .filter((i) => i.isEnabled)
        .map((i) => i.code),
    );
    return rows.map((row, idx) => {
      const errors: string[] = [];
      const warnings: string[] = [];
      const match =
        entityType === "vehicle"
          ? companyVehicles.find((v) => v.registrationNo.toLowerCase() === (row.key || "").toLowerCase())
          : companyDrivers.find((d) => d.licenseNo.toLowerCase() === (row.key || "").toLowerCase());

      if (!match) {
        errors.push(`${entityType === "vehicle" ? "Registration No." : "License No."} "${row.key}" not found in company`);
      }
      if (!enabledCodes.has(row.itemCode)) {
        errors.push(`Item code "${row.itemCode}" is disabled or invalid`);
      }
      if (!row.expiryDate && row.itemCode !== "REG" && row.itemCode !== "GOVID" && row.itemCode !== "ADDR") {
        warnings.push("Blank expiry date — existing value retained");
      }
      if (!row.documentNumber) warnings.push("Blank doc number — existing value retained");
      warnings.push("No file attached in bulk data — attach files in Document view if required");

      return {
        rowNum: idx + 1,
        ...row,
        entityId: match?.id || null,
        entityLabel: match
          ? entityType === "vehicle"
            ? (match as (typeof companyVehicles)[number]).registrationNo
            : (match as (typeof companyDrivers)[number]).name
          : row.key,
        valid: errors.length === 0,
        errors,
        warnings,
      };
    });
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length <= 1) {
        toast.error("The uploaded file has no data rows. Please download the template CSV first.");
        return;
      }
      const parsed = lines.slice(1).map((line) => {
        const cols = line.split(",").map((c) => c.replace(/^"|"$/g, "").trim());
        return {
          key: cols[0] || "",
          itemCode: (cols[1] || "").toUpperCase(),
          documentNumber: cols[2] || "",
          issueDate: cols[3] || "",
          expiryDate: cols[4] || "",
          verificationResult: (cols[5] as EtVerificationResult) || undefined,
        };
      });
      setFileName(file.name);
      setPreviewRows(validateRows(parsed));
      setStep(3);
    };
    reader.readAsText(file);
  };

  const validRows = previewRows.filter((r) => r.valid && r.entityId);
  const errorRows = previewRows.filter((r) => !r.valid);

  const handleConfirm = () => {
    if (!permissions.uploadEdit) {
      toast.error("Your role cannot upload compliance data.");
      return;
    }
    if (validRows.length === 0) {
      toast.error("No valid rows available to import.");
      return;
    }
    const payload: BulkImportRow[] = validRows.map((r) => ({
      entityId: r.entityId!,
      entityLabel: r.entityLabel,
      itemCode: r.itemCode,
      documentNumber: r.documentNumber,
      issueDate: r.issueDate,
      expiryDate: r.expiryDate,
      verificationResult: r.verificationResult,
    }));
    handleConfirmBulkImport(entityType, payload);
    setImportSummary({ imported: validRows.length, skipped: errorRows.length, fileName });
    setStep(4);
  };

  const reset = () => {
    setStep(1);
    setFileName("");
    setPreviewRows([]);
    setImportSummary(null);
  };

  return (
    <EtSettingShell title="Bulk Compliance Upload">
      <div className="space-y-4">
        {/* Trakzee Underline Tabs */}
        <div className="flex items-center gap-6 border-b border-[#DFE3EB] dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setEntityType("vehicle");
              reset();
            }}
            className={cn(
              "inline-flex items-center gap-1.5 pb-2.5 pt-1 text-xs font-semibold cursor-pointer border-b-2 transition-colors",
              entityType === "vehicle"
                ? "text-[#0089FF] border-[#0089FF]"
                : "text-slate-500 border-transparent hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            <Car className="w-3.5 h-3.5" /> Vehicle Template
          </button>
          <button
            type="button"
            onClick={() => {
              setEntityType("driver");
              reset();
            }}
            className={cn(
              "inline-flex items-center gap-1.5 pb-2.5 pt-1 text-xs font-semibold cursor-pointer border-b-2 transition-colors",
              entityType === "driver"
                ? "text-[#0089FF] border-[#0089FF]"
                : "text-slate-500 border-transparent hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            <UserCheck className="w-3.5 h-3.5" /> Driver Template
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { n: 1, label: "Download Template" },
            { n: 2, label: "Upload Spreadsheet" },
            { n: 3, label: "Preview & Errors" },
            { n: 4, label: "Confirm Complete" },
          ].map((s) => (
            <div
              key={s.n}
              className={cn(
                "rounded-xl border p-2.5 flex items-center gap-2.5 text-xs font-semibold",
                step === s.n
                  ? "bg-[#0089FF] text-white border-[#0089FF] shadow-2xs"
                  : step > s.n
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60"
                    : "bg-[#F8FAFC] dark:bg-slate-800/60 text-slate-400 border-[#DFE3EB] dark:border-slate-700",
              )}
            >
              <span
                className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0",
                  step === s.n
                    ? "bg-white text-[#0089FF]"
                    : step > s.n
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 dark:bg-slate-700 text-slate-500",
                )}
              >
                {step > s.n ? "✓" : s.n}
              </span>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-[#DFE3EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs p-6">
          {step === 1 && (
            <div className="max-w-lg mx-auto text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-sky-950/40 text-[#0089FF] flex items-center justify-center mx-auto">
                <Download className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                Step 1: Download {entityType === "vehicle" ? "Vehicle" : "Driver"} Compliance Template
              </h3>
              <p className="text-xs text-slate-500">
                Records match by <strong>{entityType === "vehicle" ? "Registration Number" : "License Number"}</strong>.
                Blank cells preserve existing metadata. Imported entries require approval before activation.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1.5 h-8 px-4 rounded-md border border-[#0089FF] text-[#0089FF] bg-sky-50 hover:bg-sky-100 text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Template (.csv)
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 h-8 px-4 rounded-md bg-[#0089FF] text-white hover:bg-[#0070d6] text-xs font-semibold cursor-pointer"
                >
                  Next: Upload File
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="max-w-lg mx-auto text-center space-y-4">
              <label className="block border-2 border-dashed border-[#DFE3EB] dark:border-slate-700 rounded-xl p-8 bg-[#F8FAFC] dark:bg-slate-800/40 hover:border-[#0089FF] hover:bg-sky-50/40 transition cursor-pointer">
                <Upload className="w-8 h-8 text-[#0089FF] mx-auto mb-2" />
                <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Select XLSX / CSV file to upload
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  Metadata rows only (document files are attached individually in Document view).
                </div>
                <input type="file" accept=".csv,.xlsx,.xls" onChange={handleFileInput} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="h-8 px-4 rounded-md border border-[#DFE3EB] text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Back to Template Download
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">File: {fileName}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                    {validRows.length} Valid
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                    {errorRows.length} Error(s)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Start Over
                </button>
              </div>

              <div className="overflow-x-auto border border-[#DFE3EB] dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#F8FAFC] dark:bg-slate-800/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 border-b border-[#DFE3EB] dark:border-slate-800">
                      <th className="px-3 py-2">Row</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">{entityType === "vehicle" ? "Registration No." : "License No."}</th>
                      <th className="px-3 py-2">Item Code</th>
                      <th className="px-3 py-2">Doc Number</th>
                      <th className="px-3 py-2">Expiry Date</th>
                      <th className="px-3 py-2">Validation Messages</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF2F7] dark:divide-slate-800">
                    {previewRows.map((r) => (
                      <tr key={r.rowNum} className={r.valid ? "" : "bg-rose-50/40 dark:bg-rose-950/20"}>
                        <td className="px-3 py-2 font-mono text-slate-500">{r.rowNum}</td>
                        <td className="px-3 py-2">
                          {r.valid ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-700 font-semibold">
                              <XCircle className="w-3.5 h-3.5" /> Error
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-semibold">{r.key}</td>
                        <td className="px-3 py-2">{r.itemCode}</td>
                        <td className="px-3 py-2 text-slate-600">{r.documentNumber || <em className="text-slate-400">blank (keep)</em>}</td>
                        <td className="px-3 py-2 text-slate-600">{r.expiryDate || <em className="text-slate-400">blank (keep)</em>}</td>
                        <td className="px-3 py-2 text-[11px]">
                          {r.errors.map((e, i) => (
                            <div key={i} className="text-rose-700 font-medium">• {e}</div>
                          ))}
                          {r.valid &&
                            r.warnings.map((w, i) => (
                              <div key={i} className="text-amber-700">• {w}</div>
                            ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="h-8 px-3.5 rounded-md border border-[#DFE3EB] text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={validRows.length === 0 || !permissions.uploadEdit}
                  className="h-8 px-4 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-40"
                >
                  Confirm Import ({validRows.length} Valid Rows → Pending Approval)
                </button>
              </div>
            </div>
          )}

          {step === 4 && importSummary && (
            <div className="max-w-md mx-auto text-center space-y-3 py-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Bulk Import Complete</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                <strong>{importSummary.imported}</strong> row(s) imported into <strong>Pending Approval</strong> (Channel: Bulk Upload).{" "}
                {importSummary.skipped > 0 && <span>{importSummary.skipped} invalid row(s) were skipped.</span>}
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-900 flex items-start gap-2 text-left">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Items requiring uploaded files stay incomplete until files are attached on the Document tab. Review the imported values on Approval Matrix.
                </span>
              </div>
              <button
                type="button"
                onClick={reset}
                className="mt-2 h-8 px-4 rounded-md bg-[#0089FF] text-white text-xs font-semibold cursor-pointer"
              >
                Upload Another File
              </button>
            </div>
          )}
        </div>
      </div>
    </EtSettingShell>
  );
}
