import { create } from "zustand";

export type ConfirmVariant = "danger" | "warning" | "info";

export interface ConfirmActionData {
   title: string;
   description?: string;
   confirmLabel?: string;
   cancelLabel?: string;
   variant?: ConfirmVariant;
   onConfirm?: () => Promise<void> | void;
}

interface ConfirmStore {
   displayConfirmAction: boolean;
   confirmActionData: ConfirmActionData;
   setDisplayConfirmAction: (display: boolean) => void;
   confirmAction: (data: ConfirmActionData) => void;
}

const defaultData: ConfirmActionData = {
   title: "",
   description: "",
   confirmLabel: "Confirm",
   cancelLabel: "Cancel",
   variant: "danger",
};

export const useConfirmStore = create<ConfirmStore>((set) => ({

   displayConfirmAction: false,
   confirmActionData: defaultData,

   setDisplayConfirmAction: (display) =>
      set(display
         ? { displayConfirmAction: true }
         : { displayConfirmAction: false, confirmActionData: defaultData }
      ),

   confirmAction: (data) =>
      set({
         displayConfirmAction: true,
         confirmActionData: {
            title: data.title,
            description: data.description,
            confirmLabel: data.confirmLabel || "Confirm",
            cancelLabel: data.cancelLabel || "Cancel",
            variant: data.variant || "danger",
            onConfirm: data.onConfirm,
         },
      }),
}));

// Granular selectors to prevent unnecessary re-renders across consuming components
export const useConfirmAction = () => useConfirmStore((s) => s.confirmAction);
