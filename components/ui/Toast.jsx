"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { GENTLE_SPRING, TACTILE_HOVER_SUBTLE } from "@/lib/motion";
import { MotionButton } from "@/components/ui/MotionPrimitives";

const ToastContext = createContext({
  showToast: () => {},
});

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const shouldReduceMotion = useReducedMotion();
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = "success", duration = 3500) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-16 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-20 sm:w-full sm:max-w-sm z-[100] flex flex-col gap-2 pointer-events-none"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 12, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0, transition: { duration: 0.01 } }
                  : { opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.16 } }
              }
              transition={
                shouldReduceMotion ? { duration: 0.01 } : GENTLE_SPRING
              }
              className="pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-[#111114] border border-zinc-200 dark:border-zinc-800 rounded-md shadow-lg text-zinc-900 dark:text-zinc-100 text-xs font-mono"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {toast.type === "success" && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                )}
                {toast.type === "error" && (
                  <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 flex-shrink-0" />
                )}
                {toast.type === "info" && (
                  <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                )}
                <span className="break-words">{toast.message}</span>
              </div>
              <MotionButton
                type="button"
                hover={TACTILE_HOVER_SUBTLE}
                onClick={() => removeToast(toast.id)}
                className="p-1 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 rounded transition-colors flex-shrink-0"
                aria-label="Close notification"
              >
                <X className="w-3.5 h-3.5" />
              </MotionButton>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
