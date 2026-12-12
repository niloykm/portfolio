"use client";

import { useEffect, useState } from "react";

/**
 * Shared live Asia/Dhaka (GMT+6) clock hook.
 * Avoids SSR hydration mismatches by populating on client mount.
 */
export function useDhakaTime() {
  const [mounted, setMounted] = useState(false);
  const [timeString, setTimeString] = useState("");

  useEffect(() => {
    setMounted(true);

    const updateTime = () => {
      try {
        const options = {
          timeZone: "Asia/Dhaka",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        };
        setTimeString(new Intl.DateTimeFormat("en-US", options).format(new Date()));
      } catch {
        setTimeString(new Date().toLocaleTimeString());
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return { mounted, timeString };
}
