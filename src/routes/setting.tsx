import { createFileRoute } from "@tanstack/react-router";
import { ObjectSettingPage } from "@/components/setting/ObjectSettingPage";
import { AlertSettingPage } from "@/components/setting/AlertSettingPage";
import { TireSettingPage } from "@/components/setting/TireSettingPage";
import { ShuttlePointPage } from "@/components/setting/ShuttlePointPage";
import { ShuttlePathPage } from "@/components/setting/ShuttlePathPage";
import { ShuttleRoutePage } from "@/components/setting/ShuttleRoutePage";
import { ShuttleConfigurationPage } from "@/components/setting/ShuttleConfigurationPage";
import { TripSchedulePage } from "@/components/setting/TripSchedulePage";
import { CompanySettingPage } from "@/components/setting/CompanySettingPage";
import { EtComplianceConfigView } from "@/components/compliance/EtComplianceConfigView";
import { EtDocumentView } from "@/components/compliance/EtDocumentView";
import { EtBulkUploadView } from "@/components/compliance/EtBulkUploadView";

type SettingSearchParams = {
  category?: string;
  tab?: string;
  action?: string;
};

export const Route = createFileRoute("/setting")({
  validateSearch: (search: Record<string, unknown>): SettingSearchParams => {
    return {
      category:
        typeof search["category"] === "string"
          ? search["category"]
          : undefined,
      tab: typeof search["tab"] === "string" ? search["tab"] : undefined,
      action: typeof search["action"] === "string" ? search["action"] : undefined,
    };
  },
  head: () => ({
    meta: [
      { title: "Fleet Settings & Configuration — Trakzee" },
      {
        name: "description",
        content:
          "Configure fleet objects, drivers, geofences, alerts, reminders, master rules, tires, and enterprise settings.",
      },
      {
        property: "og:title",
        content: "Fleet Settings & Configuration — Trakzee",
      },
      {
        property: "og:description",
        content:
          "Configure fleet objects, drivers, geofences, alerts, reminders, master rules, tires, and enterprise settings.",
      },
    ],
  }),
  component: SettingRouteComponent,
});

function SettingRouteComponent() {
  const search = Route.useSearch();

  if (search.tab === "et_compliance_config") {
    return <EtComplianceConfigView />;
  }
  if (search.tab === "et_compliance_vehicle") {
    return <EtDocumentView entityType="vehicle" />;
  }
  if (search.tab === "et_compliance_driver") {
    return <EtDocumentView entityType="driver" />;
  }
  if (search.tab === "et_compliance_bulk") {
    return <EtBulkUploadView />;
  }

  if (
    search.tab === "shuttle_points" ||
    search.tab === "shuttle_point" ||
    search.tab === "shuttle-point" ||
    search.tab === "shuttle-points"
  ) {
    return <ShuttlePointPage />;
  }
  if (
    search.tab === "shuttle_paths" ||
    search.tab === "shuttle_path" ||
    search.tab === "shuttle-path" ||
    search.tab === "shuttle-paths"
  ) {
    return <ShuttlePathPage />;
  }
  if (
    search.tab === "shuttle_routes" ||
    search.tab === "shuttle_route" ||
    search.tab === "shuttle-route" ||
    search.tab === "shuttle-routes"
  ) {
    return <ShuttleRoutePage />;
  }
  if (
    search.tab === "shuttle_configuration" ||
    search.tab === "shuttle_config" ||
    search.tab === "shuttle" ||
    search.tab === "configuration" ||
    search.tab === "setting_configuration"
  ) {
    return <ShuttleConfigurationPage />;
  }
  if (
    search.tab === "trip_schedule" ||
    search.tab === "trip_planning" ||
    search.tab === "trip" ||
    search.tab === "trip-schedule" ||
    search.tab === "trip-planning"
  ) {
    return <TripSchedulePage />;
  }
  if (search.tab === "alert") {
    return <AlertSettingPage />;
  }
  if (
    search.tab === "company" ||
    search.tab === "companies" ||
    search.tab === "company_setting" ||
    search.tab === "company_and_branches"
  ) {
    return <CompanySettingPage />;
  }
  if (
    search.tab === "tire" ||
    search.tab === "add_tire" ||
    search.tab === "tire_management" ||
    search.tab === "tire_brand_size" ||
    search.category === "tire"
  ) {
    return <TireSettingPage />;
  }
  return <ObjectSettingPage initialAction={search.action} initialTab={search.tab} />;
}
