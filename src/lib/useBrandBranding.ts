import { useSyncExternalStore } from "react";

export interface BrandBrandingConfig {
  fullLogoUrl: string | null;
  faviconUrl: string | null;
  fullLogoName?: string;
  faviconName?: string;
}

const STORAGE_KEY = "trakzee-custom-branding";
const DEFAULT_FULL_LOGO_URL = "/images/trakzee-default-logo.png";
const DEFAULT_FAVICON_URL = "/images/trakzee-default-favicon.png";

export const DEFAULT_BRANDING: BrandBrandingConfig = {
  fullLogoUrl: DEFAULT_FULL_LOGO_URL,
  faviconUrl: DEFAULT_FAVICON_URL,
  fullLogoName: "trakzee-default-logo.png",
  faviconName: "trakzee-default-favicon.png",
};

let brandingState: BrandBrandingConfig = DEFAULT_BRANDING;

if (typeof window !== "undefined") {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<BrandBrandingConfig>;
      const hasCustomFull = typeof parsed.fullLogoUrl === "string" && parsed.fullLogoUrl.length > 0;
      const hasCustomFavicon = typeof parsed.faviconUrl === "string" && parsed.faviconUrl.length > 0;
      if (hasCustomFull || hasCustomFavicon) {
        brandingState = {
          fullLogoUrl: hasCustomFull ? parsed.fullLogoUrl! : null,
          faviconUrl: hasCustomFavicon ? parsed.faviconUrl! : null,
          fullLogoName: typeof parsed.fullLogoName === "string" ? parsed.fullLogoName : undefined,
          faviconName: typeof parsed.faviconName === "string" ? parsed.faviconName : undefined,
        };
      }
    }
  } catch {}
}

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): BrandBrandingConfig {
  return brandingState;
}

function getServerSnapshot(): BrandBrandingConfig {
  return DEFAULT_BRANDING;
}

export function getStoredBranding(): BrandBrandingConfig {
  return brandingState;
}

export function applyDocumentFavicon(faviconUrl: string | null) {
  if (typeof document === "undefined") return;
  const href = faviconUrl || DEFAULT_FAVICON_URL;
  const existingLinks = document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]');
  if (existingLinks.length > 0) {
    existingLinks.forEach((link) => {
      link.href = href;
      if (href.endsWith(".ico")) {
        link.type = "image/x-icon";
      } else {
        link.removeAttribute("type");
      }
    });
  } else {
    const link = document.createElement("link");
    link.rel = "icon";
    link.href = href;
    document.head.appendChild(link);
  }
}

export function setStoredBranding(next: BrandBrandingConfig) {
  const isDefault =
    next.fullLogoUrl === DEFAULT_BRANDING.fullLogoUrl &&
    next.faviconUrl === DEFAULT_BRANDING.faviconUrl;
  brandingState = isDefault ? DEFAULT_BRANDING : next;
  try {
    if (isDefault) {
      localStorage.removeItem(STORAGE_KEY);
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {}
  applyDocumentFavicon(brandingState.faviconUrl);
  emitChange();
}

export function resetStoredBranding() {
  setStoredBranding(DEFAULT_BRANDING);
}

export function useBrandBranding() {
  const branding = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return {
    branding,
    setBranding: setStoredBranding,
    resetBranding: resetStoredBranding,
  };
}

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function readBrandImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const isValidType =
      file.type.startsWith("image/") || /\.(ico|svg|png|jpe?g|webp)$/i.test(file.name);
    if (!isValidType) {
      reject(new Error("Please upload a valid image file (PNG, SVG, JPG, WEBP, or ICO)."));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error("Image file size must be 2 MB or smaller."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Unable to read image file."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read uploaded image."));
    reader.readAsDataURL(file);
  });
}
