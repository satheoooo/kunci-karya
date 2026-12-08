import { useSyncExternalStore } from "react";
import { workerAvatar, workerName } from "./mock";

/** Preferensi pekerja yang dipakai lintas halaman (Lazy: hanya yang sudah dipakai). */
export interface Settings {
  name: string;
  avatar: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  watermarkEnabled: boolean;
  /** 0–100 (%). Dipakai nyata oleh watermark preview portal klien. */
  watermarkOpacity: number;
}

const DEFAULTS: Settings = {
  name: workerName,
  avatar: workerAvatar,
  bankName: "BCA",
  accountNumber: "0812 3456 789",
  accountName: workerName,
  watermarkEnabled: true,
  watermarkOpacity: 32,
};

const KEY = "kk_settings_v1";

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    // korup / private mode → default
  }
  return DEFAULTS;
}

let settings: Settings = load();
const listeners = new Set<() => void>();

export function subscribeSettings(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getSettingsSnapshot(): Settings {
  return settings;
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribeSettings, getSettingsSnapshot);
}

export function saveSettings(patch: Partial<Settings>) {
  settings = { ...settings, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // kuota penuh → tetap jalan in-memory
  }
  listeners.forEach((l) => l());
}
