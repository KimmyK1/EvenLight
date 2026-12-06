import { useEffect, useState } from "react";

export function useBackGuard(active: boolean) {
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    if (!active) return;

    window.history.pushState(null, "", window.location.href);

    const onPopState = () => {
      window.history.pushState(null, "", window.location.href);
      setBlocked(true);
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };

    window.addEventListener("popstate", onPopState);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [active]);

  return { blocked, dismiss: () => setBlocked(false) };
}