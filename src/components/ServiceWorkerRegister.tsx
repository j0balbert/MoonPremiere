"use client";

import { useEffect } from "react";

export function ServiceWorkerRegister() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      window.location.hostname === "localhost"
    ) {
      return;
    }
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Ignore registration errors in restricted browsers/private mode
    });
  }, []);

  return null;
}
