import { useLayoutEffect, useMemo, useState, type RefObject } from "react";
import type { ColumnConfigItem } from "@/components/report/ColumnConfigModal";

export type EtSortPrimitive = string | number | null | undefined;

/** Returns visible columns in the exact order configured in Column Settings (pinned first, then dragged order). */
export function getOrderedVisibleColumns(columns: ColumnConfigItem[]): ColumnConfigItem[] {
  return columns.filter((c) => c.showable && !c.isGroupHeader);
}

/** Returns printable columns in the exact order configured in Column Settings. */
export function getPrintableColumns(columns: ColumnConfigItem[]): ColumnConfigItem[] {
  return columns.filter((c) => c.printable !== false && !c.isGroupHeader);
}

function isEmptySortVal(v: EtSortPrimitive): boolean {
  return v === null || v === undefined || v === "" || v === "—";
}

/** Multi-column sorter honoring ColumnConfigModal sortPriority (1, 2, 3...) and sortDir ("asc" | "desc"). */
export function sortRowsByColumnSettings<T>(
  rows: T[],
  columns: ColumnConfigItem[],
  getValue: (row: T, colId: string) => EtSortPrimitive,
): T[] {
  const activeRules = columns
    .filter((c) => c.sortable && c.sortPriority !== null && c.sortPriority !== undefined)
    .sort((a, b) => (a.sortPriority ?? 999) - (b.sortPriority ?? 999));

  if (activeRules.length === 0) return rows;

  return [...rows].sort((a, b) => {
    for (const rule of activeRules) {
      const av = getValue(a, rule.id);
      const bv = getValue(b, rule.id);
      const aEmpty = isEmptySortVal(av);
      const bEmpty = isEmptySortVal(bv);

      if (aEmpty && bEmpty) continue;
      if (aEmpty) return 1;
      if (bEmpty) return -1;

      const dir = rule.sortDir === "desc" ? -1 : 1;
      let cmp = 0;

      if (typeof av === "number" && typeof bv === "number") {
        cmp = av - bv;
      } else {
        cmp = String(av).localeCompare(String(bv), undefined, {
          numeric: true,
          sensitivity: "base",
        });
      }

      if (cmp !== 0) return cmp * dir;
    }
    return 0;
  });
}

/** Updates ColumnConfigItem list when a user clicks a sortable table header (syncs with ColumnConfigModal). */
export function toggleColumnSort(
  columns: ColumnConfigItem[],
  colId: string,
): ColumnConfigItem[] {
  const target = columns.find((c) => c.id === colId);
  if (!target || !target.sortable) return columns;

  const nextDir: "asc" | "desc" =
    target.sortPriority === 1 && target.sortDir === "asc" ? "desc" : "asc";

  return columns.map((c) => {
    if (c.id === colId) {
      return { ...c, sortPriority: 1, sortDir: nextDir };
    }
    if (c.sortPriority !== null && c.sortPriority !== undefined) {
      return { ...c, sortPriority: null };
    }
    return c;
  });
}

/** Measures rendered widths of pinned `th[data-col-id]` cells so frozen left columns get exact sticky offsets. */
export function useStickyColumnOffsets(
  activeColumns: ColumnConfigItem[],
  tableRef: RefObject<HTMLTableElement | null>,
  measureDeps: unknown[] = [],
): { offsets: Record<string, number>; lastPinnedId: string | null } {
  const [offsets, setOffsets] = useState<Record<string, number>>({});

  const pinnedIds = useMemo(
    () => activeColumns.filter((c) => c.pinned).map((c) => c.id),
    [activeColumns],
  );
  const pinnedKey = pinnedIds.join("|");
  const lastPinnedId = pinnedIds.length > 0 ? pinnedIds[pinnedIds.length - 1] : null;

  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!table || pinnedIds.length === 0) {
      setOffsets((prev) => (Object.keys(prev).length === 0 ? prev : {}));
      return;
    }

    const compute = () => {
      const next: Record<string, number> = {};
      let left = 0;
      for (const id of pinnedIds) {
        next[id] = left;
        const th = table.querySelector<HTMLElement>(`thead th[data-col-id="${id}"]`);
        if (th) {
          left += th.getBoundingClientRect().width;
        }
      }
      setOffsets((prev) => {
        const prevKeys = Object.keys(prev);
        const nextKeys = Object.keys(next);
        if (
          prevKeys.length === nextKeys.length &&
          nextKeys.every((k) => Math.abs((prev[k] ?? -1) - next[k]) < 0.5)
        ) {
          return prev;
        }
        return next;
      });
    };

    compute();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(compute);
    const thead = table.querySelector("thead");
    if (thead) ro.observe(thead);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinnedKey, tableRef, ...measureDeps]);

  return { offsets, lastPinnedId };
}

/** Returns sticky positioning style + classNames for pinned body cells. */
export function getStickyBodyCellStyle(
  col: ColumnConfigItem,
  offsets: Record<string, number>,
  lastPinnedId: string | null,
): { className: string; style?: React.CSSProperties } {
  if (!col.pinned || offsets[col.id] === undefined) {
    return { className: "" };
  }
  return {
    className:
      col.id === lastPinnedId
        ? "sticky z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800 border-r border-[#DFE3EB] dark:border-slate-700 shadow-[2px_0_5px_-2px_rgba(15,23,42,0.08)]"
        : "sticky z-10 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800",
    style: { left: offsets[col.id] },
  };
}

