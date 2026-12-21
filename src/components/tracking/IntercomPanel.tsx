import { useState, useEffect } from "react";
import { Mic, MicOff, Volume2, VolumeX, Radio, X, ArrowUpToLine, Power } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export interface IntercomDevice {
  id: string;
  name: string;
  location?: string;
}

export function isIntercomDeviceMatch(
  activeDevice: IntercomDevice | null | undefined,
  device: { id?: string; name?: string }
): boolean {
  if (!activeDevice) return false;
  if (device.id && activeDevice.id === device.id) return true;
  if (device.name && activeDevice.name === device.name) return true;
  return false;
}

export function isDeviceIntercomOn(
  activeDevices: IntercomDevice[] | undefined,
  device: { id?: string; name?: string }
): boolean {
  if (!activeDevices || activeDevices.length === 0) return false;
  return activeDevices.some((active) => isIntercomDeviceMatch(active, device));
}

export function filterAndSortVideoDevices<
  T extends { id: string; name: string; status: string; channels?: { name: string }[] }
>(
  devices: T[],
  options: {
    query: string;
    activeVideoStatus: string;
    activeIntercomDevices: IntercomDevice[];
    pinIntercomOnFirst: boolean;
  }
): T[] {
  const q = options.query.trim().toLowerCase();
  const matched = devices.filter((d) => {
    const matchesQuery =
      q === "" ||
      d.name.toLowerCase().includes(q) ||
      (d.channels ? d.channels.some((c) => c.name.toLowerCase().includes(q)) : false);
    const matchesStatus =
      options.activeVideoStatus === "intercom_on"
        ? isDeviceIntercomOn(options.activeIntercomDevices, d)
        : !options.activeVideoStatus ||
          options.activeVideoStatus === "all" ||
          d.status === options.activeVideoStatus;
    return matchesQuery && matchesStatus;
  });

  if (!options.pinIntercomOnFirst) return matched;
  return [...matched].sort(
    (a, b) =>
      (isDeviceIntercomOn(options.activeIntercomDevices, b) ? 1 : 0) -
      (isDeviceIntercomOn(options.activeIntercomDevices, a) ? 1 : 0)
  );
}

export function IntercomOnBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-700/70 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 leading-none shrink-0",
        className
      )}
      title="Intercom is currently ON for this vehicle"
    >
      <span className="relative flex h-1.5 w-1.5 shrink-0">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
      </span>
      <span>Intercom ON</span>
    </span>
  );
}

/** Rollup count badge shown on collapsed/expanded Company and Branch headers for 5,000+ fleet scanability */
export function IntercomBranchCountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/70 border border-[#0089FF]/30 text-[10px] font-bold text-[#0089FF] dark:text-sky-300 tabular-nums leading-none shrink-0"
      title={`${count.toLocaleString()} vehicle(s) with Intercom ON in this group`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
      <span>{count.toLocaleString()} ON</span>
    </span>
  );
}

/** Always-visible zero-hover Intercom status & quick toggle control for Video Telematics vehicle rows */
export function IntercomRowControl({
  deviceName,
  isOn,
  isFocused,
  compact = false,
  onToggle,
  onFocusAudio,
}: {
  deviceName: string;
  isOn: boolean;
  isFocused?: boolean;
  compact?: boolean;
  onToggle: (e: React.MouseEvent) => void;
  onFocusAudio?: (e: React.MouseEvent) => void;
}) {
  if (isOn) {
    return (
      <div className="flex items-center gap-1 shrink-0">
        {onFocusAudio && (
          <button
            type="button"
            onClick={onFocusAudio}
            className={cn(
              "inline-flex items-center justify-center rounded-md border transition-all cursor-pointer",
              compact ? "h-5 w-5" : "h-6 w-6",
              isFocused
                ? "bg-[#0089FF] border-[#0089FF] text-white shadow-xs"
                : "bg-sky-50 dark:bg-sky-950/60 border-[#0089FF]/30 text-[#0089FF] dark:text-sky-300 hover:bg-[#0089FF] hover:text-white"
            )}
            title={`Open live 2-way audio console for ${deviceName}`}
          >
            <Mic className={cn(compact ? "h-2.5 w-2.5" : "h-3 w-3", "stroke-[2.2]")} />
          </button>
        )}
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            "inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-300 text-[10px] font-bold transition-all cursor-pointer shrink-0",
            compact ? "px-1.5 py-0.5 h-5" : "px-2 py-0.5 h-6"
          )}
          title={`Intercom ON for ${deviceName} — Click to turn OFF`}
        >
          <span className="relative flex h-1.5 w-1.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
          </span>
          <span>{compact ? "ON" : "Intercom ON"}</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 hover:border-[#0089FF]/50 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-[#0089FF] text-[10px] font-semibold transition-all cursor-pointer shrink-0",
        compact ? "px-1.5 py-0.5 h-5" : "px-2 py-0.5 h-6"
      )}
      title={`Intercom OFF for ${deviceName} — Click to turn ON`}
    >
      <Radio className="h-3 w-3 stroke-[2]" />
      <span>OFF</span>
    </button>
  );
}

/** High-scale fleet management strip for quickly filtering, pinning, and bulk-managing active Intercom vehicles */
export function IntercomFleetTriageBar({
  activeCount,
  totalCount,
  isOnlyOnFilter,
  pinOnFirst,
  onToggleOnlyOn,
  onTogglePinFirst,
  onTurnOffAll,
}: {
  activeCount: number;
  totalCount: number;
  isOnlyOnFilter: boolean;
  pinOnFirst: boolean;
  onToggleOnlyOn: () => void;
  onTogglePinFirst: () => void;
  onTurnOffAll: () => void;
}) {
  return (
    <div className="mx-2 mt-1.5 mb-1 px-2.5 py-1.5 rounded-xl border border-[#0089FF]/25 bg-sky-50/85 dark:bg-sky-950/35 flex flex-wrap items-center justify-between gap-1.5 shadow-2xs shrink-0">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#0089FF] text-white shrink-0 shadow-2xs">
          <Radio className="h-3 w-3 animate-pulse stroke-[2.2]" />
        </span>
        <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 tabular-nums truncate">
          {activeCount.toLocaleString()} / {totalCount.toLocaleString()} Intercom ON
        </span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onTogglePinFirst}
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold transition-all cursor-pointer",
            pinOnFirst
              ? "bg-white dark:bg-slate-900 border-[#0089FF]/50 text-[#0089FF] shadow-2xs"
              : "bg-transparent border-slate-300/80 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-[#0089FF]/40"
          )}
          title="Pin vehicles with Intercom ON to the top of each branch"
        >
          <ArrowUpToLine className="h-3 w-3 stroke-[2.2]" />
          <span>ON First</span>
        </button>

        <button
          type="button"
          onClick={onToggleOnlyOn}
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold transition-all cursor-pointer",
            isOnlyOnFilter
              ? "bg-[#0089FF] border-[#0089FF] text-white shadow-2xs"
              : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-[#0089FF]/50 hover:text-[#0089FF]"
          )}
          title="Show only vehicles with Intercom ON"
        >
          <span>Only ON</span>
        </button>

        <button
          type="button"
          onClick={onTurnOffAll}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[10px] font-bold transition-colors cursor-pointer"
          title={`Turn off all ${activeCount.toLocaleString()} active intercoms`}
        >
          <Power className="h-3 w-3 stroke-[2.2]" />
          <span>Turn Off All</span>
        </button>
      </div>
    </div>
  );
}

interface IntercomPanelProps {
  device: IntercomDevice;
  onClose: () => void;
  onMinimize?: () => void;
  className?: string;
}

export function IntercomPanel({ device, onClose, onMinimize, className }: IntercomPanelProps) {
  const [seconds, setSeconds] = useState(0);
  const [isMutedMic, setIsMutedMic] = useState(false);
  const [isMutedAudio, setIsMutedAudio] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleToggleMic = () => {
    setIsMutedMic((prev) => {
      const next = !prev;
      toast.info(next ? "Microphone muted" : "Microphone active");
      return next;
    });
  };

  const handleToggleAudio = () => {
    setIsMutedAudio((prev) => {
      const next = !prev;
      toast.info(next ? "Speaker audio muted" : "Speaker audio active");
      return next;
    });
  };

  const handleDisconnect = () => {
    toast.error(`Intercom disconnected from ${device.name}`);
    onClose();
  };

  return (
    <div
      className={cn(
        "absolute top-2.5 right-2.5 z-20 flex flex-col w-[398px] max-h-[calc(100vh-20px)] h-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-[#DFE3EB] dark:border-slate-800 shadow-2xl overflow-hidden animate-in slide-in-from-right-4 duration-200 pointer-events-auto select-none",
        className
      )}
    >
      {/* 1. Panel Top Header (Matches Trakzee 2.0 Theme Headers) */}
      <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-[#DFE3EB] dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-[#0089FF] stroke-[2.2] animate-pulse shrink-0" />
          <span className="font-bold text-sm text-slate-800 dark:text-slate-100 tracking-tight">
            Intercom
          </span>
          <IntercomOnBadge />
        </div>

        <button
          type="button"
          onClick={onMinimize || handleDisconnect}
          className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
          title={onMinimize ? "Minimize Console (Keeps Intercom ON)" : "Close Intercom"}
        >
          <X className="h-4 w-4 stroke-[2.5]" />
        </button>
      </div>

      {/* 2. Panel Content Body */}
      <div className="p-4 sm:p-5 bg-slate-50/80 dark:bg-slate-950/80 flex flex-col items-center gap-4 overflow-y-auto">
        {/* Vehicle Name Header (Bold, Left-Aligned, NO Subtext) */}
        <div className="w-full text-left">
          <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white tracking-tight">
            {device.name}
          </h3>
        </div>

        {/* Modern Trending 2026 Glassmorphic Voice Equalizer Visualizer */}
        <div className="relative w-full rounded-2xl bg-gradient-to-b from-sky-500/10 via-slate-100/50 to-transparent dark:from-sky-500/15 dark:via-slate-900/40 p-5 flex flex-col items-center justify-center border border-sky-200/50 dark:border-sky-900/40 shadow-inner my-1 overflow-hidden">
          {/* Ambient Glow Aura */}
          <div
            className={cn(
              "absolute h-32 w-32 rounded-full bg-[#0089FF]/20 blur-2xl transition-all duration-500 pointer-events-none",
              !isMutedMic && "animate-pulse"
            )}
          />

          {/* Glassmorphic Central Microphone Button */}
          <button
            type="button"
            onClick={handleToggleMic}
            className={cn(
              "relative z-10 flex h-20 w-20 items-center justify-center rounded-full shadow-2xl transition-all duration-300 cursor-pointer active:scale-95",
              isMutedMic
                ? "bg-slate-800 text-amber-400 border-2 border-amber-400/60 shadow-amber-500/20"
                : "bg-gradient-to-br from-[#0089FF] via-sky-500 to-indigo-600 text-white shadow-sky-500/40 hover:scale-105"
            )}
            title={isMutedMic ? "Unmute Microphone" : "Mute Microphone"}
          >
            {isMutedMic ? (
              <MicOff className="h-8 w-8 stroke-[2.2]" />
            ) : (
              <Mic className="h-8 w-8 stroke-[2.2] animate-pulse" />
            )}
          </button>

          {/* Dynamic Frequency Waveform Equalizer Spectrum */}
          <div className="flex items-center gap-1.5 h-10 justify-center mt-5 z-10 w-full">
            {[35, 65, 40, 85, 60, 95, 70, 50, 90, 55, 80, 45, 30].map((baseHeight, i) => (
              <span
                key={i}
                className={cn(
                  "w-1 rounded-full transition-all duration-300",
                  isMutedMic
                    ? "h-1.5 bg-slate-300 dark:bg-slate-700"
                    : "bg-gradient-to-t from-[#0089FF] via-sky-400 to-emerald-400 animate-pulse"
                )}
                style={{
                  height: isMutedMic
                    ? "6px"
                    : `${Math.max(10, Math.min(38, baseHeight * (((i % 3 === 0 ? (seconds % 3 + 1) : (seconds % 2 + 1.2)) / 2))))}px`,
                  animationDelay: `${i * 70}ms`,
                  animationDuration: `${600 + (i % 5) * 150}ms`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Connection Status & Live Call Timer */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{isMutedMic ? "Microphone Muted" : "Live 2-Way Audio Connected"}</span>
          </div>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Duration: <span className="font-bold text-slate-800 dark:text-slate-200">{formatTime(seconds)}</span>
          </div>
        </div>

        {/* Mic & Audio Control Pills */}
        <div className="flex items-center gap-3 w-full justify-center">
          <button
            type="button"
            onClick={handleToggleMic}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer shadow-xs",
              isMutedMic
                ? "border-amber-400 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400"
                : "border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
            )}
          >
            {isMutedMic ? (
              <MicOff className="h-4 w-4 text-amber-500" />
            ) : (
              <Mic className="h-4 w-4 text-[#0089FF]" />
            )}
            <span>{isMutedMic ? "Unmute Mic" : "Mute Mic"}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleAudio}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer shadow-xs",
              isMutedAudio
                ? "border-rose-400 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400"
                : "border-[#DFE3EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
            )}
          >
            {isMutedAudio ? (
              <VolumeX className="h-4 w-4 text-rose-500" />
            ) : (
              <Volume2 className="h-4 w-4 text-emerald-500" />
            )}
            <span>{isMutedAudio ? "Unmute Audio" : "Mute Audio"}</span>
          </button>
        </div>

        {/* Primary Disconnect Call Button */}
        <button
          type="button"
          onClick={handleDisconnect}
          className="w-full py-3 px-4 rounded-xl bg-[#1E3A8A] hover:bg-rose-600 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 mt-2"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
}
