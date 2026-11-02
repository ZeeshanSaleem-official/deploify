"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiPostgresql, SiMongodb, SiMysql, SiRedis } from "react-icons/si";

gsap.registerPlugin(ScrollTrigger);

const databases = [
    { name: "PostgreSQL", icon: SiPostgresql, color: "text-[#336791]", bg: "bg-[#336791]/10", border: "border-[#336791]/30" },
    { name: "MongoDB", icon: SiMongodb, color: "text-[#47A248]", bg: "bg-[#47A248]/10", border: "border-[#47A248]/30" },
    { name: "MySQL", icon: SiMysql, color: "text-[#4479A1]", bg: "bg-[#4479A1]/10", border: "border-[#4479A1]/30" },
    { name: "Redis", icon: SiRedis, color: "text-[#DC382D]", bg: "bg-[#DC382D]/10", border: "border-[#DC382D]/30" },
];

export default function DatabaseProvisioningSection() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: "top 80%",
                }
            });

            tl.fromTo(".db-header",
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }
            )
                .fromTo(".db-card",
                    { y: 40, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" },
                    "-=0.4"
                )
                .fromTo(".db-footer",
                    { y: 20, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
                    "-=0.2"
                );
        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section ref={containerRef} className="py-32 relative flex flex-col items-center justify-center overflow-hidden border-t border-white/5">

            <div className="z-10 container mx-auto px-6 lg:px-20">
                <div className="db-header text-center max-w-3xl mx-auto mb-16 opacity-0">
                    <h2
                        style={{ fontFamily: "var(--font-serif), serif" }}
                        className="text-[clamp(3rem,8vw,5.5rem)] leading-[0.95] tracking-[-0.02em] text-white font-black mx-auto mb-6"
                    >
                        Instant <br /> <span className="italic font-normal">Database Provisioning</span>
                    </h2>
                    <p className="mx-auto max-w-xl text-base leading-relaxed text-neutral-400">
                        Stop wrestling with database infrastructure. Spin up fully isolated, secure, and production-ready databases in a single click. We handle the networking, encryption, and deployment.
                    </p>
                </div>

                <div className="flex flex-col items-center justify-center gap-8 w-full max-w-5xl mx-auto p-8 md:p-14 rounded-4xl border border-white/20 shadow-2xl relative overflow-hidden">

                    <div className="w-full flex flex-wrap items-center justify-around gap-8 relative z-10">
                        {databases.map((db) => (
                            <div
                                key={db.name}
                                className={`db-card group cursor-default opacity-0 flex flex-col items-center text-center`}
                            >
                                <div className={`w-20 h-20 md:w-24 md:h-24 rounded-2xl ${db.bg} flex items-center justify-center mb-5 border border-white/20 group-hover:scale-110 group-hover:-translate-y-2 transition-all duration-300 relative`}>
                                    <div className={`absolute inset-0 ${db.bg} blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                                    <db.icon className={`text-4xl md:text-5xl ${db.color} relative z-10`} />
                                </div>
                                <h3 className="text-lg md:text-xl font-medium text-white/80 group-hover:text-white transition-colors">{db.name}</h3>
                            </div>
                        ))}
                    </div>

                    <div className="w-full h-px bg-linear-to-r from-transparent via-white/20 to-transparent mt-4 mb-2 relative z-10"></div>

                    <p className="text-neutral-400 text-center relative z-10 text-sm md:text-base max-w-xl">
                        Provision isolated instances instantly with secure AES-GCM encrypted credentials and private networking.
                    </p>
                </div>

                <div className="db-footer mt-16 flex justify-center opacity-0">
                    <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 text-white/80 text-sm font-medium shadow-[0_0_20px_rgba(255,255,255,0.05)] hover:bg-white/10 transition-colors">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                        </span>
                        Includes built-in Web GUI for all databases
                    </div>
                </div>
            </div>
        </section>
    );
}
