"use client";

import { MotionConfig } from "framer-motion";
import { AccentProvider } from "@/context/AccentContext";
import { IntroProvider } from "@/context/IntroContext";
import { NotificationsProvider } from "@/context/NotificationsContext";
import { WatchlistProvider } from "@/context/WatchlistContext";
import { ServiceWorkerRegister } from "./ServiceWorkerRegister";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AccentProvider>
        <WatchlistProvider>
          <NotificationsProvider>
            <IntroProvider>
              <ServiceWorkerRegister />
              {children}
            </IntroProvider>
          </NotificationsProvider>
        </WatchlistProvider>
      </AccentProvider>
    </MotionConfig>
  );
}
