import { useRef } from "react";
import { Image as ImageIcon, RotateCcw, Upload, X, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  DEFAULT_BRANDING,
  readBrandImageFile,
  type BrandBrandingConfig,
} from "@/lib/useBrandBranding";

interface BrandLogoUploaderProps {
  value: BrandBrandingConfig;
  onChange: (next: BrandBrandingConfig) => void;
  compact?: boolean;
}

export function BrandLogoUploader({
  value,
  onChange,
  compact = false,
}: BrandLogoUploaderProps) {
  const fullLogoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (
    file: File | undefined,
    kind: "fullLogo" | "favicon"
  ) => {
    if (!file) return;
    try {
      const dataUrl = await readBrandImageFile(file);
      if (kind === "fullLogo") {
        onChange({
          ...value,
          fullLogoUrl: dataUrl,
          fullLogoName: file.name,
        });
        toast.success(`Full logo "${file.name}" ready`);
      } else {
        onChange({
          ...value,
          faviconUrl: dataUrl,
          faviconName: file.name,
        });
        toast.success(`Favicon "${file.name}" ready`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load image");
    }
  };

  const hasCustomOverrides =
    value.fullLogoUrl !== DEFAULT_BRANDING.fullLogoUrl ||
    value.faviconUrl !== DEFAULT_BRANDING.faviconUrl;

  return (
    <div className="space-y-3.5">
      {!compact && (
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-xs text-foreground">
              Brand Full Logo & Favicon
            </h3>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Upload your full wide logo for the expanded sidebar and a compact square favicon for the collapsed rail and browser tab.
            </p>
          </div>
          {hasCustomOverrides && (
            <button
              type="button"
              onClick={() => {
                onChange({ ...DEFAULT_BRANDING });
                toast.info("Restored default Trakzee branding");
              }}
              className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[11px] font-medium text-foreground hover:bg-muted cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Default</span>
            </button>
          )}
        </div>
      )}

      {/* Upload Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* 1. Full Logo (Expanded Sidebar) */}
        <div className="rounded-xl border border-border/80 bg-card p-3 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-foreground">
                Full Logo
              </div>
              <div className="text-[10.5px] text-muted-foreground">
                Visible when sidebar is expanded
              </div>
            </div>
            {value.fullLogoUrl && (
              <button
                type="button"
                onClick={() =>
                  onChange({ ...value, fullLogoUrl: null, fullLogoName: undefined })
                }
                className="p-1 rounded-md text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                title="Remove full logo"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Dark Sidebar Preview Slot */}
          <div
            onClick={() => fullLogoInputRef.current?.click()}
            className="h-16 rounded-lg bg-[#070D1E] border border-slate-700/80 hover:border-[#0089FF] flex items-center justify-center px-3 cursor-pointer transition-colors group overflow-hidden"
          >
            {value.fullLogoUrl ? (
              <img
                src={value.fullLogoUrl}
                alt="Uploaded Full Logo"
                className="max-h-10 max-w-full object-contain"
              />
            ) : (
              <div className="flex items-center gap-2 text-slate-400 group-hover:text-sky-300 transition-colors">
                <ImageIcon className="h-4 w-4 shrink-0" />
                <span className="text-[11px] font-medium">
                  Click to upload wide logo
                </span>
              </div>
            )}
          </div>

          <input
            ref={fullLogoInputRef}
            type="file"
            accept="image/png,image/svg+xml,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              handleFileSelect(e.target.files?.[0], "fullLogo");
              e.target.value = "";
            }}
          />

          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[10px] text-muted-foreground truncate"
              title={value.fullLogoName || "PNG, SVG, JPG, WEBP (max 2MB)"}
            >
              {value.fullLogoName || "PNG, SVG, JPG (recommended 160×36)"}
            </span>
            <button
              type="button"
              onClick={() => fullLogoInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-[#0089FF]/40 bg-sky-50/70 dark:bg-sky-950/40 px-2.5 py-1 text-[10.5px] font-semibold text-[#0089FF] hover:bg-[#0089FF] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Upload className="h-3 w-3" />
              <span>{value.fullLogoUrl ? "Change" : "Upload"}</span>
            </button>
          </div>
        </div>

        {/* 2. Favicon Icon (Collapsed Sidebar & Browser Tab) */}
        <div className="rounded-xl border border-border/80 bg-card p-3 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-foreground">
                Favicon Icon
              </div>
              <div className="text-[10.5px] text-muted-foreground">
                Visible when sidebar is collapsed
              </div>
            </div>
            {value.faviconUrl && (
              <button
                type="button"
                onClick={() =>
                  onChange({ ...value, faviconUrl: null, faviconName: undefined })
                }
                className="p-1 rounded-md text-muted-foreground hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                title="Remove favicon"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Dark Sidebar Icon Preview Slot */}
          <div
            onClick={() => faviconInputRef.current?.click()}
            className="h-16 rounded-lg bg-[#070D1E] border border-slate-700/80 hover:border-[#0089FF] flex items-center justify-center px-3 cursor-pointer transition-colors group overflow-hidden"
          >
            {value.faviconUrl ? (
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center p-1">
                  <img
                    src={value.faviconUrl}
                    alt="Uploaded Favicon"
                    className="h-8 w-8 object-contain rounded"
                  />
                </div>
                <span className="text-[10.5px] text-slate-300 font-medium">
                  Collapsed &amp; Tab Icon
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-slate-400 group-hover:text-sky-300 transition-colors">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span className="text-[11px] font-medium">
                  Click to upload square icon
                </span>
              </div>
            )}
          </div>

          <input
            ref={faviconInputRef}
            type="file"
            accept="image/png,image/svg+xml,image/jpeg,image/webp,image/x-icon,.ico"
            className="hidden"
            onChange={(e) => {
              handleFileSelect(e.target.files?.[0], "favicon");
              e.target.value = "";
            }}
          />

          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[10px] text-muted-foreground truncate"
              title={value.faviconName || "PNG, SVG, ICO (max 2MB)"}
            >
              {value.faviconName || "PNG, SVG, ICO (recommended 64×64)"}
            </span>
            <button
              type="button"
              onClick={() => faviconInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-[#0089FF]/40 bg-sky-50/70 dark:bg-sky-950/40 px-2.5 py-1 text-[10.5px] font-semibold text-[#0089FF] hover:bg-[#0089FF] hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Upload className="h-3 w-3" />
              <span>{value.faviconUrl ? "Change" : "Upload"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Expanded vs Collapsed Sidebar Behaviour Preview */}
      {!compact && (
        <div className="rounded-xl border border-border/80 bg-muted/20 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-foreground">
              Sidebar State Preview
            </span>
            <span className="text-[10px] text-muted-foreground">
              Auto-switches when toggling [&lt;] / [&gt;]
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Expanded Mockup */}
            <div className="rounded-lg border border-border/70 bg-[#070D1E] p-2.5 flex items-center gap-2.5">
              <div className="flex-1 min-w-0">
                <div className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Expanded Sidebar (Full Logo)
                </div>
                <div className="h-11 px-2.5 rounded-md bg-white/5 border border-white/10 flex items-center">
                  {value.fullLogoUrl ? (
                    <img
                      src={value.fullLogoUrl}
                      alt="Expanded Preview"
                      className="h-[26px] max-w-[160px] object-contain object-left"
                    />
                  ) : value.faviconUrl ? (
                    <div className="flex items-center gap-2.5">
                      <img
                        src={value.faviconUrl}
                        alt="Expanded Fallback Icon"
                        className="h-[26px] w-[26px] object-contain rounded"
                      />
                      <span className="text-xs font-bold text-white">Trakzee</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="h-[26px] w-[26px] rounded-full bg-white flex items-center justify-center text-[7px] font-black italic text-slate-900 font-serif">
                        uffizio
                      </span>
                      <span className="text-xs font-bold text-white">Trakzee</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Collapsed Mockup */}
            <div className="rounded-lg border border-border/70 bg-[#070D1E] p-2.5 flex items-center justify-between gap-2.5">
              <div>
                <div className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Collapsed Sidebar (Favicon)
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-11 h-11 rounded-md bg-white/5 border border-white/10 flex items-center justify-center">
                    {value.faviconUrl ? (
                      <img
                        src={value.faviconUrl}
                        alt="Collapsed Preview"
                        className="h-[26px] w-[26px] object-contain rounded"
                      />
                    ) : (
                      <span className="h-[26px] w-[26px] rounded-full bg-white flex items-center justify-center text-[7px] font-black italic text-slate-900 font-serif">
                        uffizio
                      </span>
                    )}
                  </div>
                  <span className="text-[10.5px] text-slate-300">
                    Icon-only rail (60px)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
