import { useCallback, useEffect, useRef, useState } from "react";

export type FloatingOverlayKey = "announcements" | "ai-priority";

export interface FloatingPosition {
  x: number;
  y: number;
}

const VISIBILITY_STORAGE_KEYS: Record<FloatingOverlayKey, string> = {
  announcements: "trakzee-floating-announcements-visible",
  "ai-priority": "trakzee-floating-ai-priority-visible",
};

const POSITION_STORAGE_KEYS: Record<FloatingOverlayKey, string> = {
  announcements: "trakzee-floating-announcements-pos",
  "ai-priority": "trakzee-floating-ai-priority-pos",
};

const VISIBILITY_EVENT = "trakzee-floating-overlays-visibility-changed";
const POSITION_EVENT = "trakzee-floating-overlays-position-changed";

export function getStoredOverlayVisibility(key: FloatingOverlayKey): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = localStorage.getItem(VISIBILITY_STORAGE_KEYS[key]);
    if (raw === "false") return false;
    if (raw === "true") return true;
  } catch {}
  return true;
}

export function setStoredOverlayVisibility(
  key: FloatingOverlayKey,
  visible: boolean,
) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(VISIBILITY_STORAGE_KEYS[key], String(visible));
    window.dispatchEvent(
      new CustomEvent(VISIBILITY_EVENT, { detail: { key, visible } }),
    );
  } catch {}
}

export function getStoredOverlayPosition(
  key: FloatingOverlayKey,
): FloatingPosition {
  if (typeof window === "undefined") return { x: 0, y: 0 };
  try {
    const raw = localStorage.getItem(POSITION_STORAGE_KEYS[key]);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FloatingPosition>;
      if (typeof parsed.x === "number" && typeof parsed.y === "number") {
        return { x: parsed.x, y: parsed.y };
      }
    }
  } catch {}
  return { x: 0, y: 0 };
}

export function setStoredOverlayPosition(
  key: FloatingOverlayKey,
  pos: FloatingPosition,
) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(POSITION_STORAGE_KEYS[key], JSON.stringify(pos));
    window.dispatchEvent(
      new CustomEvent(POSITION_EVENT, { detail: { key, pos } }),
    );
  } catch {}
}

export function resetAllOverlayPositions() {
  setStoredOverlayPosition("announcements", { x: 0, y: 0 });
  setStoredOverlayPosition("ai-priority", { x: 0, y: 0 });
}

export function useFloatingOverlayVisibility(key: FloatingOverlayKey) {
  const [visible, setVisibleState] = useState<boolean>(true);

  useEffect(() => {
    setVisibleState(getStoredOverlayVisibility(key));

    const handleEvent = (e: Event) => {
      const custom = e as CustomEvent<{
        key: FloatingOverlayKey;
        visible: boolean;
      }>;
      if (!custom.detail || custom.detail.key === key) {
        setVisibleState(getStoredOverlayVisibility(key));
      }
    };

    window.addEventListener(VISIBILITY_EVENT, handleEvent);
    window.addEventListener("storage", handleEvent);
    return () => {
      window.removeEventListener(VISIBILITY_EVENT, handleEvent);
      window.removeEventListener("storage", handleEvent);
    };
  }, [key]);

  const setVisible = useCallback(
    (next: boolean) => {
      setVisibleState(next);
      setStoredOverlayVisibility(key, next);
    },
    [key],
  );

  return [visible, setVisible] as const;
}

export function useFloatingDrag(
  key: FloatingOverlayKey,
  layoutDependency?: unknown,
) {
  const [position, setPositionState] = useState<FloatingPosition>({
    x: 0,
    y: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef(position);
  positionRef.current = position;
  const didDragRef = useRef(false);

  const clampToViewport = useCallback(() => {
    const el = elementRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const safeLeft = 8;
    const safeRight = window.innerWidth - 8;
    const safeTop = 52;
    const safeBottom = window.innerHeight - 8;

    let adjustX = 0;
    let adjustY = 0;

    if (rect.left < safeLeft) {
      adjustX = safeLeft - rect.left;
    } else if (rect.right > safeRight) {
      adjustX = safeRight - rect.right;
    }

    if (rect.top < safeTop) {
      adjustY = safeTop - rect.top;
    } else if (rect.bottom > safeBottom) {
      adjustY = safeBottom - rect.bottom;
    }

    if (adjustX !== 0 || adjustY !== 0) {
      const next = {
        x: Math.round(positionRef.current.x + adjustX),
        y: Math.round(positionRef.current.y + adjustY),
      };
      setPositionState(next);
      setStoredOverlayPosition(key, next);
    }
  }, [key]);

  // Hydrate saved position & listen to external resets / updates
  useEffect(() => {
    setPositionState(getStoredOverlayPosition(key));

    const handlePosEvent = (e: Event) => {
      const custom = e as CustomEvent<{
        key: FloatingOverlayKey;
        pos: FloatingPosition;
      }>;
      if (!custom.detail || custom.detail.key === key) {
        setPositionState(getStoredOverlayPosition(key));
      }
    };
    window.addEventListener(POSITION_EVENT, handlePosEvent);
    window.addEventListener("resize", clampToViewport);
    return () => {
      window.removeEventListener(POSITION_EVENT, handlePosEvent);
      window.removeEventListener("resize", clampToViewport);
    };
  }, [key, clampToViewport]);

  // Re-clamp when expanded/collapsed state changes
  useEffect(() => {
    const id = requestAnimationFrame(clampToViewport);
    return () => cancelAnimationFrame(id);
  }, [layoutDependency, clampToViewport]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-no-drag]")) return;

      const el = elementRef.current;
      if (!el || typeof window === "undefined") return;

      const startRect = el.getBoundingClientRect();
      const startPointerX = e.clientX;
      const startPointerY = e.clientY;
      const startOffsetX = positionRef.current.x;
      const startOffsetY = positionRef.current.y;

      const minAddX = 8 - startRect.left;
      const maxAddX = window.innerWidth - 8 - startRect.right;
      const minAddY = 52 - startRect.top;
      const maxAddY = window.innerHeight - 8 - startRect.bottom;

      didDragRef.current = false;

      const onPointerMove = (moveEvt: PointerEvent) => {
        const rawDx = moveEvt.clientX - startPointerX;
        const rawDy = moveEvt.clientY - startPointerY;
        if (!didDragRef.current && Math.hypot(rawDx, rawDy) > 5) {
          didDragRef.current = true;
          setIsDragging(true);
        }
        if (didDragRef.current) {
          const clampedDx = Math.max(minAddX, Math.min(maxAddX, rawDx));
          const clampedDy = Math.max(minAddY, Math.min(maxAddY, rawDy));
          const next = {
            x: Math.round(startOffsetX + clampedDx),
            y: Math.round(startOffsetY + clampedDy),
          };
          setPositionState(next);
        }
      };

      const onPointerUp = () => {
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        window.removeEventListener("pointercancel", onPointerUp);
        if (didDragRef.current) {
          setIsDragging(false);
          setStoredOverlayPosition(key, positionRef.current);
          // Clear didDrag flag after click cycle
          setTimeout(() => {
            didDragRef.current = false;
          }, 0);
        }
      };

      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      window.addEventListener("pointercancel", onPointerUp);
    },
    [key],
  );

  const resetPosition = useCallback(() => {
    setPositionState({ x: 0, y: 0 });
    setStoredOverlayPosition(key, { x: 0, y: 0 });
  }, [key]);

  return {
    elementRef,
    position,
    isDragging,
    didDragRef,
    handlePointerDown,
    resetPosition,
  };
}
