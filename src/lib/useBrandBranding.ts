import { useSyncExternalStore } from "react";

export interface BrandBrandingConfig {
  fullLogoUrl: string | null;
  faviconUrl: string | null;
  fullLogoName?: string;
  faviconName?: string;
}

const STORAGE_KEY = "trakzee-custom-branding";
const DEFAULT_FAVICON_HREF = "/favicon.ico";

const EMPTY_BRANDING: BrandBrandingConfig = {
  fullLogoUrl: null,
  faviconUrl: null,
};

let brandingState: BrandBrandingConfig = EMPTY_BRANDING;

if (typeof window !== "undefined") {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<BrandBrandingConfig>;
      brandingState = {
        fullLogoUrl: typeof parsed.fullLogoUrl === "string" ? parsed.fullLogoUrl : null,
        faviconUrl: typeof parsed.faviconUrl === "string" ? parsed.faviconUrl : null,
        fullLogoName: typeof parsed.fullLogoName === "string" ? parsed.fullLogoName : undefined,
        faviconName: typeof parsed.faviconName === "string" ? parsed.faviconName : undefined,
      };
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
  return EMPTY_BRANDING;
}

export function getStoredBranding(): BrandBrandingConfig {
  return brandingState;
}

export function applyDocumentFavicon(faviconUrl: string | null) {
  if (typeof document === "undefined") return;
  const href = faviconUrl || DEFAULT_FAVICON_HREF;
  const existingLinks = document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]');
  if (existingLinks.length > 0) {
    existingLinks.forEach((link) => {
      link.href = href;
      if (faviconUrl) {
        link.removeAttribute("type");
      } else {
        link.type = "image/x-icon";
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
  brandingState = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}
  applyDocumentFavicon(next.faviconUrl);
  emitChange();
}

export function resetStoredBranding() {
  setStoredBranding(EMPTY_BRANDING);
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
