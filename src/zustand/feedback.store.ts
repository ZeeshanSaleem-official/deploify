import { create } from "zustand";

interface FeedbackStore {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    openFeedback: () => void;
    closeFeedback: () => void;
}

export const useFeedbackStore = create<FeedbackStore>((set) => ({
    isOpen: false,
    setIsOpen: (isOpen) => set({ isOpen }),
    openFeedback: () => set({ isOpen: true }),
    closeFeedback: () => set({ isOpen: false }),
}));
