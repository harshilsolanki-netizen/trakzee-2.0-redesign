import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { EtCompliancePage } from "@/components/compliance/EtCompliancePage";
import type { EtComplianceView, EtReportSubTab } from "@/compliance/EtComplianceContext";

const VALID_VIEWS: EtComplianceView[] = [
  "dashboard",
  "approvals",
  "assignment",
  "ehs",
];

const VALID_REPORTS: EtReportSubTab[] = [
  "vehicle",
  "driver",
  "expiry",
  "approval",
  "ehs",
  "override",
];

type EtComplianceSearch = {
  view?: EtComplianceView;
  report?: EtReportSubTab;
};

export const Route = createFileRoute("/et-compliance")({
  validateSearch: (search: Record<string, unknown>): EtComplianceSearch => {
    const view =
      typeof search.view === "string" && VALID_VIEWS.includes(search.view as EtComplianceView)
        ? (search.view as EtComplianceView)
        : undefined;
    const report =
      typeof search.report === "string" && VALID_REPORTS.includes(search.report as EtReportSubTab)
        ? (search.report as EtReportSubTab)
        : undefined;
    return { view, report };
  },
  head: () => ({
    meta: [
      { title: "Employee Transport Compliance – Trakzee" },
      {
        name: "description",
        content:
          "Driver & Vehicle Compliance Dashboard, Approval Matrix, Document Versioning, Trip Assignment Enforcement, EHS Audits, Bulk Upload & Compliance Reports.",
      },
    ],
  }),
  component: EtComplianceRouteComponent,
});

function EtComplianceRouteComponent() {
  const navigate = useNavigate();
  const search = Route.useSearch();

  return (
    <EtCompliancePage
      activeView={search.view || "dashboard"}
      reportSubTab={search.report || "vehicle"}
      onChangeView={(view, reportTab) => {
        navigate({
          to: "/et-compliance",
          search: reportTab ? { view, report: reportTab } : { view },
        });
      }}
    />
  );
}
