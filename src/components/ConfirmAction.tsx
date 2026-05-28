"use client";

import { useRef, useTransition, useCallback, useEffect, memo } from "react";
import { createPortal } from "react-dom";
import { BiLoader } from "react-icons/bi";
import { useConfirmStore, type ConfirmVariant } from "@/zustand/confirm-action.store";

// variant palette
const variants: Record<ConfirmVariant, { accent: string; iconBg: string; iconColor: string }> = {
   danger: {
      accent: "#ef4444",
      iconBg: "rgba(239,68,68,.1)",
      iconColor: "#ef4444",
   },
   warning: {
      accent: "#f59e0b",
      iconBg: "rgba(245,158,11,.1)",
      iconColor: "#f59e0b",
   },
   info: {
      accent: "#3b82f6",
      iconBg: "rgba(59,130,246,.1)",
      iconColor: "#3b82f6",
   },
};

// variant icons
const DangerIcon = memo(function DangerIcon() {
   return (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
         <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 4h.01M4.93 19h14.14c1.34 0 2.18-1.46 1.5-2.63L13.5 4.01a1.73 1.73 0 00-3 0L3.43 16.37C2.75 17.54 3.59 19 4.93 19z" />
      </svg>
   );
});

const WarningIcon = memo(function WarningIcon() {
   return (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
         <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
      </svg>
   );
});

const InfoIcon = memo(function InfoIcon() {
   return (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
         <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
      </svg>
   );
});

const iconMap: Record<ConfirmVariant, React.FC> = {
   danger: DangerIcon,
   warning: WarningIcon,
   info: InfoIcon,
};

const CloseIcon = memo(function CloseIcon() {
   return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
         <path strokeLinecap="round" d="M18 6L6 18M6 6l12 12" />
      </svg>
   );
});

// main component
export default function ConfirmAction() {

   const displayConfirmAction = useConfirmStore((s) => s.displayConfirmAction);
   const setDisplayConfirmAction = useConfirmStore((s) => s.setDisplayConfirmAction);
   const confirmActionData = useConfirmStore((s) => s.confirmActionData);

   const [isPending, startTransition] = useTransition();
   const overlayRef = useRef<HTMLDivElement>(null);
   const confirmBtnRef = useRef<HTMLButtonElement>(null);
   const previousFocusRef = useRef<HTMLElement | null>(null);

   const variant = confirmActionData.variant || "danger";
   const palette = variants[variant];
   const Icon = iconMap[variant];

   /* close handler */
   const close = useCallback(() => setDisplayConfirmAction(false), [setDisplayConfirmAction]);

   /* overlay click (close only on backdrop click) */
   const onOverlayClick = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
         if (e.target === overlayRef.current) close();
      },
      [close],
   );

   /* confirm handler */
   const onConfirm = useCallback(() => {
      startTransition(async () => {
         await confirmActionData.onConfirm?.();
         close();
      });
   }, [confirmActionData.onConfirm, close]);

   /* keyboard: Escape to close */
   useEffect(() => {
      if (!displayConfirmAction) return;

      const onKeyDown = (e: KeyboardEvent) => {
         if (e.key === "Escape") {
            e.preventDefault();
            close();
         }
      };

      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
   }, [displayConfirmAction, close]);

   /* body scroll-lock + focus management */
   useEffect(() => {
      if (!displayConfirmAction) return;

      // save the currently focused element so we can restore it on close
      previousFocusRef.current = document.activeElement as HTMLElement | null;

      // lock body scroll
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`;

      // auto-focus the confirm button after mount
      requestAnimationFrame(() => confirmBtnRef.current?.focus());

      return () => {
         document.body.style.overflow = "";
         document.body.style.paddingRight = "";
         // restore focus to the element that opened the dialog
         previousFocusRef.current?.focus();
      };
   }, [displayConfirmAction]);

   if (!displayConfirmAction) return null;

   return createPortal(
      <div
         ref={overlayRef}
         onClick={onOverlayClick}
         role="dialog"
         aria-modal="true"
         aria-labelledby="confirm-dialog-title"
         aria-describedby={confirmActionData.description ? "confirm-dialog-desc" : undefined}
         className="fixed inset-0 z-1000 flex items-center justify-center p-4"
         style={{
            backgroundColor: "rgba(0,0,0,.45)",
            backdropFilter: "blur(6px)",
         }}
      >
         <div
            className="theme-animation w-full max-w-md rounded-xl shadow-2xl overflow-hidden bg-[#111] border border-white/20"
            role="document"
         >
            {/* header */}
            <div className="flex items-start gap-4 px-5 pt-7 pb-4">
               <div
                  className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full"
                  style={{ backgroundColor: palette.iconBg, color: palette.iconColor }}
               >
                  <Icon />
               </div>

               <div className="min-w-0 flex-1">
                  <h2
                     id="confirm-dialog-title"
                     className="text-lg font-semibold leading-snug text-white"
                  >
                     {confirmActionData.title}
                  </h2>
                  {confirmActionData.description && (
                     <p
                        id="confirm-dialog-desc"
                        className="mt-2.5 text-[14px] leading-relaxed text-white/70"
                     >
                        {confirmActionData.description}
                     </p>
                  )}
               </div>

               <button
                  type="button"
                  onClick={close}
                  className="shrink-0 -mt-0.5 -mr-1 px-1.5 py-0.5 rounded-md text-[11px] font-medium text-white/40 border border-white/15 bg-white/5 hover:text-white hover:bg-white/10 hover:border-white/25 transition-colors cursor-pointer"
                  aria-label="Close dialog"
               >
                  Esc
               </button>
            </div>

            {/* actions */}
            <div className="flex items-center justify-end gap-3 px-6 py-3 mt-2 bg-white/5 border-t border-white/10">
               <button
                  type="button"
                  onClick={close}
                  className="px-4 py-1.5 bg-transparent border border-white/20 text-white text-[13px] font-medium rounded-md hover:bg-white/10 transition-colors cursor-pointer"
               >
                  {confirmActionData.cancelLabel}
               </button>

               <button
                  ref={confirmBtnRef}
                  type="button"
                  onClick={onConfirm}
                  disabled={isPending}
                  className="inline-flex items-center gap-2 px-4 py-1.5 text-[13px] font-medium text-white rounded-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                  style={{ backgroundColor: palette.accent }}
               >
                  {isPending && <BiLoader size={16} className="animate-spin" aria-hidden="true" />}
                  {confirmActionData.confirmLabel}
               </button>
            </div>
         </div>
      </div>,
      document.body,
   );
}