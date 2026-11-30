import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useNavigate, useLocation, useSearch } from "@tanstack/react-router";
import {
  Settings,
  ChevronRight,
  Search,
  Check,
  X,
  Sliders,
  SlidersHorizontal,
  Layers,
  Sparkles,
  MapPin,
  Briefcase,
  CircleGauge,
  Truck,
  ShieldAlert,
  Wrench,
  CreditCard,
  Package,
  UploadCloud,
  ShieldCheck,
  Server,
  Fuel,
  Code2,
  Headphones,
  type ComponentType,
} from "lucide-react";
import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  SETTING_CATEGORIES,
  ALL_SETTINGS,
  SETTING_CATEGORY_GROUPS,
  type SettingCategoryNode,
  type SettingTreeItem,
} from "@/data/settings";
import { useActiveApp } from "@/lib/useActiveApp";
import {
  ROSTER_SETTING_CATEGORIES,
  ALL_ROSTER_SETTINGS,
  type RosterSettingCategory,
  type RosterSettingItem,
} from "@/data/rosterMenus";
import { cn } from "@/lib/utils";
import { useSideMenuViewMode } from "@/lib/useSideMenuViewMode";
import { SideMenuFullView, type FullViewCategory } from "./SideMenuFullView";
import { LayoutGrid } from "lucide-react";

const CATEGORY_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  general: Sliders,
  master: Layers,
  address_geofence: MapPin,
  job: Briefcase,
  tire: CircleGauge,
  trailer: Truck,
  block: ShieldAlert,
  technician: Wrench,
  billing: CreditCard,
  parts_master: Package,
  bulk_action: UploadCloud,
  compliance: ShieldCheck,
  customized: SlidersHorizontal,
  system: Server,
  fuel: Fuel,
  developers: Code2,
  cs: Headphones,
};

export function SettingsMenu({ collapsed }: { collapsed?: boolean }) {
  const { isRoster } = useActiveApp();
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("general");
  const [activeParentItem, setActiveParentItem] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [menuTop, setMenuTop] = useState<number>(260);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const search = useSearch({ strict: false }) as {
    category?: string;
    tab?: string;
  };

  const isSettingsRoute = location.pathname.startsWith("/setting");
  const currentTab = search?.tab || (isRoster ? "shift" : "vehicle");
  const { sideMenuViewMode, setSideMenuViewMode } = useSideMenuViewMode();

  const fullViewCategories = useMemo<FullViewCategory[]>(() => {
    const descMap: Record<string, string> = {"general":"Company profile, branch structures, users, roles, and organizational hierarchy.","master":"Vehicles, drivers, sensors, SIM cards, trailers, and device calibrations.","customized":"Automated alert rules, geofence zones, points of interest, and route lines.","system":"Security audit logs, system parameters, API keys, and platform integrations.","address_geofence":"Geofence boundary polygons, landmark addresses, and spatial definitions.","job":"Field dispatch jobs, workflow states, task templates, and driver assignments.","tire":"Tire inventory, pressure threshold profiles, and axle configuration standards.","trailer":"Trailer assets, coupling hardware, and chassis registration records.","block":"Vehicle immobilizer controls, engine kill switches, and anti-theft rules.","technician":"Field service technicians, repair team dispatch, and workshop assignments.","billing":"Billing cycles, payment gateways, invoice templates, and license packages.","parts_master":"Spare parts catalogue, inventory stock alerts, and maintenance items.","bulk_action":"Mass vehicle import/export, batch firmware commands, and bulk updates.","compliance":"Statutory fleet certifications, emission norms, and regulatory checks.","fuel":"Fuel sensor calibration charts, tank capacity lookup, and fuel type configs.","developers":"REST APIs, Webhooks, telemetry streaming sockets, and developer keys.","cs":"Customer success channels, ticketing setup, and customer care workflows."};
    return SETTING_CATEGORIES.map((cat) => {
      const Icon = CATEGORY_ICONS[cat.category] || Sliders;
      const desc = descMap[cat.category] || "Configuration profiles, master definitions, and administrative settings.";
      return {
        id: cat.category,
        label: cat.label,
        icon: Icon,
        countLabel: `${cat.items.length} Modules available`,
        description: desc,
        items: cat.items.map((item) => ({
          id: item.id,
          name: item.name,
          category: item.categoryLabel,
        })),
        primaryActionLabel: "Configure Module",
      };
    });
  }, []);

  const currentCategory = search?.category || "general";

  // Automatically switch active category to current category when opened
  useEffect(() => {
    if (open) {
      setSearchQuery("");
      if (isRoster) {
        if (!["general", "master", "contract"].includes(activeCategory)) {
          setActiveCategory("general");
        }
        // Auto-select parent item if current tab matches shuttle or shift
        if (
          ["shuttle", "shuttle_configuration", "shuttle_points", "shuttle_paths", "shuttle_routes"].includes(currentTab)
        ) {
          setActiveCategory("master");
          const masterCat = ROSTER_SETTING_CATEGORIES.find((c) => c.category === "master");
          const shuttleItem = masterCat?.items.find((i) => i.id === "shuttle");
          if (shuttleItem) setActiveParentItem(shuttleItem);
        } else if (["shift", "shift_master", "shift_schedule"].includes(currentTab)) {
          setActiveCategory("master");
          const masterCat = ROSTER_SETTING_CATEGORIES.find((c) => c.category === "master");
          const shiftItem = masterCat?.items.find((i) => i.id === "shift");
          if (shiftItem) setActiveParentItem(shiftItem);
        } else {
          setActiveParentItem(null);
        }
        return;
      }
      if (currentCategory && SETTING_CATEGORIES.some((c) => c.category === currentCategory)) {
        setActiveCategory(currentCategory);
      }
      setActiveParentItem(null);
    } else {
      setActiveParentItem(null);
    }
  }, [open, currentCategory, isRoster, currentTab]);

  // Update position adjacent to trigger and add outside/ESC listeners
  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        const estimatedHeight = menuRef.current?.offsetHeight || 380;
        const maxTop = window.innerHeight - estimatedHeight - 15;
        const top = Math.max(55, Math.min(rect.top, Math.max(55, maxTop)));
        setMenuTop(top);
      }
    };
    updatePosition();
    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  const selectedCategoryNode: SettingCategoryNode = useMemo(() => {
    if (isRoster) {
      const match = ROSTER_SETTING_CATEGORIES.find((c) => c.category === activeCategory);
      return (match || ROSTER_SETTING_CATEGORIES[0]) as unknown as SettingCategoryNode;
    }
    return (
      SETTING_CATEGORIES.find((c) => c.category === activeCategory) ??
      SETTING_CATEGORIES[0]!
    );
  }, [activeCategory, isRoster]);

  // Global search across all setting items & descriptions
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const pool = isRoster ? ALL_ROSTER_SETTINGS : ALL_SETTINGS;
    return pool.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q),
    );
  }, [searchQuery, isRoster]);

  const handleSelectSetting = (item: any) => {
    setOpen(false);
    if ("route" in item && item.route) {
      navigate({ to: item.route as any });
      return;
    }
    if (item.id === "trip_planning") {
      navigate({ to: "/setting", search: { tab: "trip_planning" } as any });
      return;
    }
    if (
      item.id === "shuttle" ||
      item.id === "shuttle_configuration" ||
      item.id === "shuttle_points" ||
      item.id === "shuttle_paths" ||
      item.id === "shuttle_routes"
    ) {
      navigate({ to: "/setting", search: { tab: item.id } as any });
      return;
    }
    if (item.id === "shift" || item.id === "shift_master" || item.id === "shift_schedule") {
      navigate({ to: "/roster-management" as any });
      return;
    }
    if (item.id === "alert") {
      navigate({ to: "/setting", search: { tab: "alert" } as any });
      return;
    }
    navigate({
      to: "/setting",
      search: {
        category: item.category || activeCategory,
        tab: item.id,
      } as Record<string, unknown>,
    });
  };

  const triggerButton = (
    <button
      ref={triggerRef}
      type="button"
      aria-label="Setting"
      onClick={() => {
        if (triggerRef.current) {
          const rect = triggerRef.current.getBoundingClientRect();
          const estimatedHeight = menuRef.current?.offsetHeight || 380;
          const maxTop = window.innerHeight - estimatedHeight - 15;
          const top = Math.max(55, Math.min(rect.top, Math.max(55, maxTop)));
          setMenuTop(top);
        }
        setOpen((prev) => !prev);
      }}
      className={cn(
        "group flex w-full h-10 items-center rounded-xl transition-colors duration-200 cursor-pointer select-none overflow-hidden",
        collapsed ? "justify-center px-0" : "px-2.5 gap-3",
        open || isSettingsRoute
          ? "bg-[#0089FF] text-white shadow-lg shadow-[#0089FF]/35 font-semibold"
          : "text-slate-400 hover:bg-white/10 hover:text-white font-medium"
      )}
    >
      <div className="flex h-5 w-5 shrink-0 items-center justify-center">
        <Settings
          className={cn(
            "h-5 w-5 shrink-0 transition-transform duration-200",
            open || isSettingsRoute ? "text-white" : "text-slate-400 group-hover:text-white group-hover:scale-105"
          )}
        />
      </div>
      <div
        className={cn(
          "overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out",
          collapsed
            ? "w-0 max-w-0 opacity-0 m-0 p-0 pointer-events-none"
            : "max-w-[130px] opacity-100 translate-x-0 ml-3"
        )}
      >
        <span
          className={cn(
            "leading-tight tracking-tight block truncate text-xs",
            open || isSettingsRoute ? "font-semibold text-white" : "font-medium text-slate-300 group-hover:text-white"
          )}
        >
          Setting
        </span>
      </div>
    </button>
  );

  return (
    <div className="w-full relative">
      {collapsed ? (
        <Tooltip>
          <TooltipTrigger asChild>{triggerButton}</TooltipTrigger>
          <TooltipContent
            side="right"
            sideOffset={12}
            className="bg-[#18191b] text-white text-xs px-2.5 py-1 rounded shadow-xl border border-white/10 font-medium"
          >
            Setting
          </TooltipContent>
        </Tooltip>
      ) : (
        triggerButton
      )}

      {open && typeof document !== "undefined" && sideMenuViewMode === "full" && (
        createPortal(
          <SideMenuFullView
            title="Settings & Configuration Explorer"
            subtitle="Explore all system preferences, fleet masters, and administrative modules"
            collapsed={collapsed}
            categories={fullViewCategories}
            activeItemId={currentTab}
            onSelectItem={(item) => {
              const settingItem = ALL_SETTINGS.find((s) => s.id === item.id);
              if (settingItem) handleSelectSetting(settingItem);
            }}
            onConfigureModule={(cat) => {
              const firstItem = cat.items[0];
              if (firstItem) {
                const settingItem = ALL_SETTINGS.find((s) => s.id === firstItem.id);
                if (settingItem) handleSelectSetting(settingItem);
              }
            }}
            onClose={() => setOpen(false)}
            searchPlaceholder="Search 60+ settings, master rules, configs..."
          />,
          document.body
        )
      )}

      {open && typeof document !== "undefined" && sideMenuViewMode === "standard" && (
        createPortal(
          <>
            {/* Backdrop for outside click dismiss with blur effect */}
            <div
              className={cn("fixed inset-0 top-[45px] z-40 bg-black/40 backdrop-blur-sm transition-all animate-in fade-in duration-200", collapsed ? "left-[60px]" : "left-[200px]")}
              onClick={() => setOpen(false)}
            />

            {/* Flyout Panel anchored beside the Settings trigger */}
            <div
              ref={menuRef}
              style={{ top: `${menuTop}px` }}
              className={cn(
                "fixed z-50 flex flex-col w-auto max-h-[calc(100vh-80px)] overflow-hidden rounded-2xl border border-slate-700/60 bg-[#0B1736]/98 p-0 text-slate-100 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10 animate-in fade-in slide-in-from-left-2 duration-150 transition-all",
                !searchQuery.trim() && activeParentItem && activeParentItem.subItems && activeParentItem.subItems.length > 0
                  ? "min-w-[705px] max-w-[740px]"
                  : "min-w-[460px] max-w-[500px]",
                collapsed ? "left-[70px]" : "left-[210px]"
              )}
            >
            {/* Top Search & Filter Header */}
            <div className="border-b border-slate-800/80 bg-slate-900/60 px-3 py-2.5">
              <div className="relative flex items-center rounded-lg border border-slate-700/60 bg-slate-950/60 px-2.5 py-1.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/30 transition-all">
                <Search className="h-3.5 w-3.5 text-slate-400 shrink-0 mr-2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={isRoster ? "Search settings..." : "Search 60+ settings, master rules, configs..."}
                  className="h-full flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none"
                  autoFocus
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-slate-400 hover:text-slate-200 cursor-pointer p-0.5 rounded"
                  >
                    <X className="h-3 w-3" />
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono text-slate-500 bg-slate-800/60 border border-slate-700/50 px-1.5 py-0.5 rounded">
                      {isRoster ? "21 items" : "70+ Settings"}
                    </span>
                    <button
                      type="button"
                      title="Switch to Full View"
                      onClick={() => setSideMenuViewMode("full")}
                      className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800/60 hover:bg-[#0089FF] hover:text-white border border-slate-700/50 text-[10px] font-semibold text-slate-400 transition-colors cursor-pointer"
                    >
                      <LayoutGrid className="h-3 w-3" />
                      <span>Full</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Content Body: Instant Search Mode OR 2/3-Column Cascading Mode */}
            {searchQuery.trim() ? (
              /* Instant Search Results View */
              <div className="max-h-[68vh] min-h-[220px] overflow-y-auto overscroll-contain p-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-800">
                {searchResults.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    <Search className="mx-auto h-6 w-6 opacity-30 mb-2" />
                    No settings found matching &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  searchResults.map((item) => {
                    const isSelected =
                      item.id === currentTab && isSettingsRoute;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelectSetting(item)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs transition-all group cursor-pointer",
                          isSelected
                            ? "bg-blue-600 text-white font-semibold shadow-md"
                            : "text-slate-200 hover:bg-slate-800/80 hover:text-white",
                        )}
                      >
                        <span className="font-medium truncate">{item.name}</span>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className={cn(
                              "text-[10px] font-medium px-2 py-0.5 rounded-full",
                              isSelected
                                ? "bg-white/20 text-white"
                                : "bg-slate-800 text-slate-300 border border-slate-700/60",
                            )}
                          >
                            {item.categoryLabel}
                          </span>
                          {isSelected ? (
                            <Check className="h-3.5 w-3.5 text-white ml-1" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 ml-1" />
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              /* Cascading View: 2 or 3 Columns matching Reference Mockups */
              <div className="flex divide-x divide-slate-800/80 text-xs">
                {/* Column 1: Categories List */}
                <div className="flex w-[215px] flex-col py-2 max-h-[72vh] overflow-y-auto overscroll-contain space-y-3 scrollbar-thin scrollbar-thumb-slate-800">
                  {isRoster ? (
                    <div className="space-y-0.5 px-1.5">
                      {ROSTER_SETTING_CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const isActive = cat.category === selectedCategoryNode.category;

                        return (
                          <button
                            key={cat.category}
                            type="button"
                            onMouseEnter={() => {
                              setActiveCategory(cat.category);
                              if (activeParentItem && (activeParentItem as any).category !== cat.category) {
                                setActiveParentItem(null);
                              }
                            }}
                            onClick={() => {
                              setActiveCategory(cat.category);
                              if (activeParentItem && (activeParentItem as any).category !== cat.category) {
                                setActiveParentItem(null);
                              }
                            }}
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-all duration-100 cursor-pointer group",
                              isActive
                                ? "bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30 shadow-xs"
                                : "text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent",
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Icon
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0 transition-colors",
                                  isActive
                                    ? "text-blue-400"
                                    : "text-slate-400 group-hover:text-slate-200",
                                )}
                              />
                              <span className="truncate">{cat.label}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span
                                className={cn(
                                  "text-[10px] font-mono px-1.5 py-0.2 rounded transition-colors",
                                  isActive
                                    ? "bg-blue-500/30 text-blue-200"
                                    : "bg-slate-800/80 text-slate-400 group-hover:text-slate-300",
                                )}
                              >
                                {cat.count ?? cat.items.length}
                              </span>
                              <ChevronRight
                                className={cn(
                                  "h-3 w-3 shrink-0 transition-transform",
                                  isActive
                                    ? "text-blue-400 translate-x-0.5"
                                    : "text-slate-600 opacity-40",
                                )}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <>
                  {SETTING_CATEGORY_GROUPS.map((group) => (
                    <div key={group.groupLabel} className="space-y-0.5 px-1.5">
                      <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {group.groupLabel}
                      </div>
                      {group.categoryKeys.map((catKey) => {
                        const cat = SETTING_CATEGORIES.find(
                          (c) => c.category === catKey,
                        );
                        if (!cat) return null;
                        const Icon = CATEGORY_ICONS[cat.category] || Sliders;
                        const isActive =
                          cat.category === selectedCategoryNode.category;

                        return (
                          <button
                            key={cat.category}
                            type="button"
                            onMouseEnter={() => {
                              setActiveCategory(cat.category);
                              setActiveParentItem(null);
                            }}
                            onClick={() => {
                              setActiveCategory(cat.category);
                              setActiveParentItem(null);
                            }}
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition-all duration-100 cursor-pointer group",
                              isActive
                                ? "bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30 shadow-xs"
                                : "text-slate-300 hover:bg-slate-800/60 hover:text-white border border-transparent",
                            )}
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <Icon
                                className={cn(
                                  "h-3.5 w-3.5 shrink-0 transition-colors",
                                  isActive
                                    ? "text-blue-400"
                                    : "text-slate-400 group-hover:text-slate-200",
                                )}
                              />
                              <span className="truncate">{cat.label}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span
                                className={cn(
                                  "text-[10px] font-mono px-1.5 py-0.2 rounded transition-colors",
                                  isActive
                                    ? "bg-blue-500/30 text-blue-200"
                                    : "bg-slate-800/80 text-slate-400 group-hover:text-slate-300",
                                )}
                              >
                                {cat.count ?? cat.items.length}
                              </span>
                              <ChevronRight
                                className={cn(
                                  "h-3 w-3 shrink-0 transition-transform",
                                  isActive
                                    ? "text-blue-400 translate-x-0.5"
                                    : "text-slate-600 opacity-40",
                                )}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                    </>
                  )}
                </div>

                {/* Column 2: Items List with Header & Precision Highlighting */}
                <div className="flex w-[245px] flex-col py-2 bg-slate-950/40 max-h-[72vh] overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-800">
                  {/* Category Subtitle Header */}
                  <div className="px-3 pb-2 mb-1 border-b border-slate-800/60 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                      {isRoster ? selectedCategoryNode.label : `${selectedCategoryNode.label} Configuration`}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {(selectedCategoryNode as any).count ?? selectedCategoryNode.items.length} items
                    </span>
                  </div>

                  {/* Items List */}
                  <div className="space-y-0.5 px-1.5">
                    {selectedCategoryNode.items.map((item: any) => {
                      const isSelected =
                        item.id === currentTab && isSettingsRoute;
                      const hasSubItems = Boolean(item.subItems && item.subItems.length > 0);
                      const isParentActive = activeParentItem?.id === item.id;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => {
                            if (hasSubItems) {
                              setActiveParentItem(item);
                            } else {
                              setActiveParentItem(null);
                            }
                          }}
                          onClick={() => {
                            if (hasSubItems) {
                              setActiveParentItem(item);
                            } else {
                              handleSelectSetting(item);
                            }
                          }}
                          className={cn(
                            "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-all duration-100 group cursor-pointer border",
                            isParentActive
                              ? "bg-blue-600/20 text-blue-300 font-semibold border-blue-500/30 shadow-xs"
                              : isSelected
                              ? "bg-[#0089FF] text-white font-semibold shadow-md shadow-[#0089FF]/30 border-transparent"
                              : "text-slate-300 hover:bg-slate-800/70 hover:text-white border-transparent",
                          )}
                        >
                          <span className="font-medium truncate">{item.name}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            {item.badge && (
                              <span
                                className={cn(
                                  "text-[10px] font-mono px-1.5 py-0.2 rounded flex items-center gap-0.5 transition-colors",
                                  isParentActive
                                    ? "bg-blue-500/30 text-blue-200"
                                    : "bg-slate-800/80 text-slate-400"
                                )}
                              >
                                {item.badge}
                                <ChevronRight
                                  className={cn(
                                    "h-3 w-3 transition-colors",
                                    isParentActive ? "text-blue-300" : ""
                                  )}
                                />
                              </span>
                            )}
                            {isSelected ? (
                              <Check className="h-3.5 w-3.5 text-white ml-1" />
                            ) : (
                              !item.badge && (
                                <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 ml-1" />
                              )
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Column 3: Cascading Sub-items (e.g. Shuttle 4 items, Shift 2 items) matching Reference Screenshot */}
                {activeParentItem && activeParentItem.subItems && activeParentItem.subItems.length > 0 && (
                  <div className="flex w-[245px] flex-col py-2 bg-slate-950/60 max-h-[72vh] overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-800 animate-in fade-in slide-in-from-left-1 duration-150">
                    {/* Sub-item Header matching Screenshot Reference */}
                    <div className="px-3 pb-2 mb-1 border-b border-slate-800/60 flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                        {activeParentItem.name}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {activeParentItem.subItems.length} items
                      </span>
                    </div>

                    {/* Sub-items List */}
                    <div className="space-y-0.5 px-1.5">
                      {activeParentItem.subItems.map((sub: any) => {
                        const isSubSelected =
                          (sub.id === currentTab ||
                            (sub.route && location.pathname + (location.searchStr || "") === sub.route)) &&
                          isSettingsRoute;

                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => handleSelectSetting(sub)}
                            className={cn(
                              "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-all duration-100 group cursor-pointer border border-transparent",
                              isSubSelected
                                ? "bg-[#0089FF] text-white font-semibold shadow-md shadow-[#0089FF]/30"
                                : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                            )}
                          >
                            <span className="font-medium truncate">{sub.name}</span>
                            <div className="flex items-center gap-1 shrink-0">
                              {isSubSelected ? (
                                <Check className="h-3.5 w-3.5 text-white ml-1" />
                              ) : (
                                <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 ml-1" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Footer Quick Status Bar */}
            <div className="flex items-center justify-between border-t border-slate-800/80 bg-slate-950/80 px-3 py-1.5 text-[10px] text-slate-400">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-blue-400" />
                <span>
                  {isRoster ? "3 Categories · 21 Items" : "17 Categories · 70+ Settings"}
                </span>
              </div>
              <span className="text-slate-400 font-mono">Click to open</span>
            </div>
          </div>
        </>,
        document.body
      ))}
    </div>
  );
}
