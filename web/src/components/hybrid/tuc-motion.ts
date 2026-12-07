import { useSyncExternalStore } from "react";

// A visitor can turn Tuc's flying off for good (WCAG 2.2.2: moving content needs a way to stop). Kept in this browser.
const KEY = "tuctour:tuc-motion";
const listeners = new Set<() => void>();

const read = () => {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
};

export function useTucMotion(): [boolean, () => void] {
  const on = useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      window.addEventListener("storage", notify);
      return () => {
        listeners.delete(notify);
        window.removeEventListener("storage", notify);
      };
    },
    read,
    () => true,
  );
  const toggle = () => {
    try {
      localStorage.setItem(KEY, on ? "off" : "on");
    } catch {
      // private mode: the choice lasts until the next reload through the listeners below
    }
    listeners.forEach((l) => l());
  };
  return [on, toggle];
}
