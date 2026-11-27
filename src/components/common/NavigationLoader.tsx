"use client";

import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

export const NAV_START_EVENT = "hom:nav-start";

export function startPageNavigation() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(NAV_START_EVENT));
}

function NavigationLoaderInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const hideTimer = useRef<number | null>(null);
  const tickTimer = useRef<number | null>(null);
  const routeKey = `${pathname}?${searchParams.toString()}`;

  const clearTimers = () => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    if (tickTimer.current) window.clearInterval(tickTimer.current);
    hideTimer.current = null;
    tickTimer.current = null;
  };

  const start = () => {
    clearTimers();
    setVisible(true);
    setProgress(12);
    tickTimer.current = window.setInterval(() => {
      setProgress((current) => {
        if (current >= 88) return current;
        return current + Math.max(1, (90 - current) * 0.08);
      });
    }, 180);
  };

  const finish = () => {
    clearTimers();
    setProgress(100);
    hideTimer.current = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 220);
  };

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (anchor.target && anchor.target !== "_self") return;

      try {
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return;
        const nextKey = `${url.pathname}?${url.searchParams.toString()}`;
        const currentKey = `${window.location.pathname}?${window.location.search.replace(/^\?/, "")}`;
        if (nextKey === currentKey) return;
        start();
      } catch {
        // ignore invalid URLs
      }
    };

    const onManualStart = () => start();

    document.addEventListener("click", onClick, true);
    window.addEventListener(NAV_START_EVENT, onManualStart);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(NAV_START_EVENT, onManualStart);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey]);

  if (!visible) return null;

  return (
    <>
      <Box
        aria-hidden
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          zIndex: 2000,
          bgcolor: "rgba(15,23,42,0.08)",
          pointerEvents: "none",
        }}
      >
        <Box
          sx={{
            height: "100%",
            width: `${progress}%`,
            bgcolor: "#0B1220",
            transition: "width 180ms ease",
            boxShadow: "0 0 12px rgba(11,18,32,0.35)",
          }}
        />
      </Box>

      <Box
        role="status"
        aria-live="polite"
        aria-label="Loading page"
        sx={{
          position: "fixed",
          inset: 0,
          zIndex: 1999,
          display: "grid",
          placeItems: "center",
          bgcolor: "rgba(246,241,232,0.45)",
          backdropFilter: "blur(2px)",
          pointerEvents: "none",
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            bgcolor: "rgba(255,255,255,0.92)",
            display: "grid",
            placeItems: "center",
            boxShadow: "0 12px 30px rgba(15,23,42,0.12)",
          }}
        >
          <CircularProgress size={28} thickness={4} sx={{ color: "#0B1220" }} />
        </Box>
      </Box>
    </>
  );
}

export function NavigationLoader() {
  return (
    <Suspense fallback={null}>
      <NavigationLoaderInner />
    </Suspense>
  );
}
