"use client";

import React, { useState, useRef, useEffect } from "react";
import { FiChevronDown } from "react-icons/fi";
import { useFeedbackStore } from "@/zustand/feedback.store";
import { toast } from "sonner";

const TOPICS = [
    "AI",
    "Accounts and Access Controls",
    "Billing",
    "CI/CD (Builds, Deployments, Environment Variables)",
    "Dashboard Interface (Navigation, UI Issues)",
    "Domains",
    "Observability (Logs, Monitoring)",
    "Storage"
];

const EMOJIS = [
    { icon: "😭", value: "crying" },
    { icon: "☹️", value: "sad" },
    { icon: "🙂", value: "happy" },
    { icon: "🤩", value: "star" }
];

export default function FeedBack() {
    const { isOpen, closeFeedback } = useFeedbackStore();
    const [selectedTopic, setSelectedTopic] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [feedbackText, setFeedbackText] = useState("");
    const [selectedEmoji, setSelectedEmoji] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const handleSubmit = async () => {
        if (!selectedTopic || !feedbackText || !selectedEmoji) {
            toast.error("Please fill in all fields");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/v1/users/me/feedback`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({
                    topic: selectedTopic,
                    feedbackText: feedbackText,
                    emoji: selectedEmoji,
                }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || "Failed to submit feedback");
            }

            toast.success("Feedback submitted successfully!");
            setFeedbackText("");
            setSelectedTopic("");
            setSelectedEmoji("");
            closeFeedback();
        } catch (error: unknown) {
            toast.error(error instanceof Error ? error.message : "Something went wrong.");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Close on click outside for dropdown
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Close modal on Escape key press
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                closeFeedback();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, closeFeedback]);

    if (!isOpen) return null;

    return (
        <div 
            className="fixed top-0 left-0 z-50 h-screen w-full flex items-center justify-center backdrop-blur-sm bg-black/10"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    closeFeedback();
                }
            }}
        >
            <div className="theme-animation w-[380px] bg-[#0A0A0A] border border-white/10 rounded-xl p-3 flex flex-col gap-3 shadow-2xl font-sans">
                {/* Header with Esc button */}
                <div className="flex items-center justify-between px-1 pb-1">
                    <h3 className="text-white/90 text-sm font-medium">Send Feedback</h3>
                    <button
                        onClick={closeFeedback}
                        className="shrink-0 px-1.5 py-0.5 rounded-md text-[11px] font-medium text-white/40 border border-white/15 bg-white/5 hover:text-white hover:bg-white/10 hover:border-white/25 transition-colors cursor-pointer"
                        aria-label="Close dialog"
                    >
                        Esc
                    </button>
                </div>

                {/* Topic Dropdown */}
                <div className="relative" ref={dropdownRef}>
                    <button
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="w-full flex items-center justify-between bg-transparent border border-white/10 rounded-lg px-3 py-2.5 text-left transition-colors hover:border-white/20 focus:outline-none focus:border-white/30"
                    >
                        <span className={`text-sm ${selectedTopic ? 'text-white' : 'text-white/60'}`}>
                            {selectedTopic || "Select a topic..."}
                        </span>
                        <FiChevronDown className={`text-white/60 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isDropdownOpen && (
                        <div className="absolute z-10 top-full left-0 right-0 mt-2 bg-[#0f0f0f] border border-white/10 rounded-xl shadow-2xl overflow-y-auto max-h-[300px] py-2 custom-scrollbar">
                            <div className="px-3 pb-2 text-white/40 text-sm border-b border-white/5 mb-1 hidden">
                                Select a topic...
                            </div>
                            {TOPICS.map((topic, index) => (
                                <button
                                    key={index}
                                    onClick={() => {
                                        setSelectedTopic(topic);
                                        setIsDropdownOpen(false);
                                    }}
                                    className="w-full text-left px-4 py-2 text-sm text-white/90 hover:bg-white/10 transition-colors"
                                >
                                    {topic}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Textarea */}
                <div>
                    <textarea
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        placeholder="Your feedback..."
                        className="w-full h-[140px] bg-transparent border border-white/10 rounded-lg p-3 text-sm text-white placeholder-white/40 resize-none hover:border-white/20 focus:outline-none focus:border-white/30 transition-colors"
                    />
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-1">
                    <div className="flex gap-2">
                        {EMOJIS.map((emoji) => (
                            <button
                                key={emoji.value}
                                onClick={() => setSelectedEmoji(emoji.value)}
                                className={`text-xl transition-all duration-200 ${selectedEmoji === emoji.value
                                    ? "opacity-100 scale-110"
                                    : "opacity-50 hover:opacity-100 hover:scale-110"
                                    }`}
                            >
                                {emoji.icon}
                            </button>
                        ))}
                    </div>
                    <button
                        className="bg-white text-black font-semibold text-sm px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Sending..." : "Send"}
                    </button>
                </div>
            </div>
        </div>
    );
}
