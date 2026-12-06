import { useSyncExternalStore } from "react";
import { useStudy } from "./store";

export function useHydrated() {
  return useSyncExternalStore(
    (onChange) => useStudy.persist.onFinishHydration(onChange),
    () => useStudy.persist.hasHydrated(),
    () => false
  );
}