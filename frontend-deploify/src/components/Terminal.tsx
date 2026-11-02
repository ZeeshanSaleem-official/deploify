"use client";

import { useState, useEffect, useRef, useCallback, memo } from "react";

/* ── Constants ─────────────────────────────────────────────── */

const TYPING_SPEED_MS = 40;
const LINE_PAUSE_MS = 120;
const RESTART_DELAY_MS = 1500;

const COMMANDS: readonly string[] = [
    "Connecting to GitHub...",
    "Repository detected: my-fullstack-app",
    "Analyzing project structure...",
    "├── frontend/ (Next.js 14)",
    "├── backend/ (Go 1.21)",
    "└── database required: PostgreSQL",
    "Building Docker images...",
    "Provisioning PostgreSQL database...",
    "Deploying containers...",
    "✓ Frontend: https://app.deploify.io",
    "✓ Backend: https://api.deploify.io",
    "✓ Database: Connected",
    "Deployment complete in 4m 23s",
] as const;

/* ── Completed line (memoised to prevent re‑renders) ──────── */

const CompletedLine = memo(function CompletedLine({
    text,
}: {
    text: string;
}) {
    const isSuccess = text.startsWith("✓");
    const isTree = /^[├└│]/.test(text);

    return (
        <div
            className={`whitespace-pre ${isSuccess
                ? "text-emerald-400"
                : isTree
                    ? "text-zinc-500"
                    : "text-zinc-400"
                }`}
        >
            <span className="text-emerald-400 select-none" aria-hidden="true">
                →
            </span>{" "}
            {text}
        </div>
    );
});

/* ── Typing engine ─────────────────────────────────────────── */

function TerminalTyping() {
    const [lineIndex, setLineIndex] = useState(0);
    const [charIndex, setCharIndex] = useState(0);
    const [completed, setCompleted] = useState<string[]>([]);
    const scrollRef = useRef<HTMLDivElement>(null);
    const rafId = useRef<number>(0);

    /* Auto‑scroll to bottom on new content */
    const scrollToBottom = useCallback(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, []);

    /* Typing effect — advances one character at a time */
    useEffect(() => {
        if (lineIndex >= COMMANDS.length) return;

        const timer = window.setTimeout(
            () => {
                if (charIndex < COMMANDS[lineIndex].length) {
                    setCharIndex((c) => c + 1);
                } else {
                    setCompleted((prev) => [...prev, COMMANDS[lineIndex]]);
                    setLineIndex((l) => l + 1);
                    setCharIndex(0);
                }
                /* Schedule scroll after React paints */
                rafId.current = requestAnimationFrame(scrollToBottom);
            },
            charIndex === 0 && lineIndex > 0 ? LINE_PAUSE_MS : TYPING_SPEED_MS,
        );

        return () => {
            clearTimeout(timer);
            cancelAnimationFrame(rafId.current);
        };
    }, [lineIndex, charIndex, scrollToBottom]);

    /* Restart loop — resets everything after 1.5s once typing finishes */
    useEffect(() => {
        if (lineIndex < COMMANDS.length) return;

        const restartTimer = window.setTimeout(() => {
            setLineIndex(0);
            setCharIndex(0);
            setCompleted([]);
        }, RESTART_DELAY_MS);

        return () => clearTimeout(restartTimer);
    }, [lineIndex]);

    const isTyping = lineIndex < COMMANDS.length;
    const currentText = isTyping
        ? COMMANDS[lineIndex].substring(0, charIndex)
        : "";

    return (
        <div
            ref={scrollRef}
            className="overflow-y-auto font-mono text-sm leading-6"
            role="log"
            aria-live="polite"
            aria-label="Deployment terminal output"
        >
            {completed.map((line, i) => (
                <CompletedLine key={i} text={line} />
            ))}

            {isTyping && (
                <div className="text-white">
                    <span
                        className="text-emerald-400 select-none"
                        aria-hidden="true"
                    >
                        →
                    </span>{" "}
                    {currentText}
                    <span
                        className="ml-px inline-block w-[8px] animate-pulse text-emerald-400"
                        aria-hidden="true"
                    >
                        ▊
                    </span>
                </div>
            )}

            {!isTyping && (
                <div className="mt-2 text-emerald-400 font-semibold">
                    <span className="select-none" aria-hidden="true">
                        →
                    </span>{" "}
                    Ready ✓
                </div>
            )}
        </div>
    );
}

/* ── Terminal shell ────────────────────────────────────────── */

export default function Terminal() {
    return (
        <div className="relative w-full" aria-label="Deployment preview terminal">
            {/* Ambient glow */}
            <div
                className="pointer-events-none absolute -inset-4 rounded-2xl bg-linear-to-r from-white/3 via-emerald-500/4 to-transparent blur-2xl"
                aria-hidden="true"
            />

            <div className="relative overflow-hidden rounded-xl border border-white/8 bg-zinc-950/90 shadow-2xl shadow-black/50 backdrop-blur-sm">
                {/* ── Title bar ──────────────────────────────── */}
                <div className="flex items-center gap-2 border-b border-white/6 bg-zinc-900/60 px-4 py-3">
                    <div
                        className="h-3 w-3 rounded-full bg-[#FF5F57]"
                        aria-hidden="true"
                    />
                    <div
                        className="h-3 w-3 rounded-full bg-[#FEBC2E]"
                        aria-hidden="true"
                    />
                    <div
                        className="h-3 w-3 rounded-full bg-[#28C840]"
                        aria-hidden="true"
                    />
                    <span className="ml-2 select-none font-mono text-xs text-zinc-400">
                        deployment-logs
                    </span>
                </div>

                {/* ── Terminal body ───────────────────────────── */}
                <div className="h-[340px] p-5">
                    <TerminalTyping />
                </div>
            </div>
        </div>
    );
}
