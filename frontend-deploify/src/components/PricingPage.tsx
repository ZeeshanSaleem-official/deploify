"use client";

import React, { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { FaCheck, FaTimes, FaRocket, FaBuilding, FaUser, FaBolt, FaShieldAlt, FaInfinity, FaHeadset } from "react-icons/fa";

// ─── Types ──────────────────────────────────────────────────────────────────

type BillingCycle = "monthly" | "yearly";

interface PlanFeature {
  text: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  badge?: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  cta: string;
  ctaHref: string;
  highlight: boolean;
  icon: React.ReactNode;
  accentColor: string;
  borderColor: string;
  glowColor: string;
  badgeColor: string;
  features: PlanFeature[];
}

// ─── Data ────────────────────────────────────────────────────────────────────

const PLANS: Plan[] = [
  {
    id: "hobby",
    name: "Hobby",
    description: "Perfect for side projects, experiments, and learning.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    cta: "Start for free",
    ctaHref: "/register",
    highlight: false,
    icon: <FaUser size={22} />,
    accentColor: "text-neutral-300",
    borderColor: "border-white/10",
    glowColor: "",
    badgeColor: "",
    features: [
      { text: "3 Projects", included: true },
      { text: "1 GB Build Cache", included: true },
      { text: "100 GB Bandwidth / mo", included: true },
      { text: "Automatic HTTPS", included: true },
      { text: "Community Support", included: true },
      { text: "Custom Domains", included: false },
      { text: "Team Collaboration", included: false },
      { text: "Priority Builds", included: false },
      { text: "SLA Guarantee", included: false },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    badge: "Most Popular",
    description: "For developers who ship serious products to production.",
    monthlyPrice: 20,
    yearlyPrice: 16,
    cta: "Get started",
    ctaHref: "/register",
    highlight: true,
    icon: <FaBolt size={22} />,
    accentColor: "text-blue-400",
    borderColor: "border-blue-500/50",
    glowColor: "shadow-[0_0_60px_rgba(59,130,246,0.2)]",
    badgeColor: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
    features: [
      { text: "Unlimited Projects", included: true },
      { text: "20 GB Build Cache", included: true },
      { text: "1 TB Bandwidth / mo", included: true },
      { text: "Automatic HTTPS", included: true },
      { text: "Email Support", included: true },
      { text: "Custom Domains", included: true },
      { text: "Team Collaboration (5 seats)", included: true },
      { text: "Priority Builds", included: true },
      { text: "SLA Guarantee", included: false },
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "Built for organizations that need scale, security, and SLA.",
    monthlyPrice: 99,
    yearlyPrice: 79,
    cta: "Contact sales",
    ctaHref: "/contact",
    highlight: false,
    icon: <FaBuilding size={22} />,
    accentColor: "text-purple-400",
    borderColor: "border-purple-500/30",
    glowColor: "shadow-[0_0_40px_rgba(168,85,247,0.15)]",
    badgeColor: "",
    features: [
      { text: "Unlimited Projects", included: true },
      { text: "Unlimited Build Cache", included: true },
      { text: "Unlimited Bandwidth", included: true },
      { text: "Automatic HTTPS", included: true },
      { text: "Dedicated Support (24/7)", included: true },
      { text: "Custom Domains", included: true },
      { text: "Team Collaboration (Unlimited)", included: true },
      { text: "Priority Builds", included: true },
      { text: "99.99% SLA Guarantee", included: true },
    ],
  },
];

const PERKS = [
  {
    icon: <FaRocket size={20} />,
    title: "Instant Deployments",
    description: "Push to Git and your app is live within seconds, every time.",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
    border: "border-blue-400/20",
  },
  {
    icon: <FaShieldAlt size={20} />,
    title: "Bank-Grade Security",
    description: "End-to-end encryption, SOC 2 compliance, and tenant isolation.",
    color: "text-green-400",
    bg: "bg-green-400/10",
    border: "border-green-400/20",
  },
  {
    icon: <FaInfinity size={20} />,
    title: "Infinite Scale",
    description: "Auto-scale from zero to millions of requests without ops work.",
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    border: "border-purple-400/20",
  },
  {
    icon: <FaHeadset size={20} />,
    title: "Human Support",
    description: "Real engineers available to help you ship faster and smarter.",
    color: "text-orange-400",
    bg: "bg-orange-400/10",
    border: "border-orange-400/20",
  },
];

const FAQS = [
  {
    question: "Can I switch plans at any time?",
    answer:
      "Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately and billing is prorated automatically.",
  },
  {
    question: "What happens if I exceed my bandwidth limit?",
    answer:
      "We'll notify you as you approach your limit. For Hobby plans, projects are throttled. Pro and Enterprise plans have overage pricing or can be upgraded on demand.",
  },
  {
    question: "Do you support custom domains?",
    answer:
      "Pro and Enterprise plans support unlimited custom domains with automatic HTTPS via Let's Encrypt — zero configuration required.",
  },
  {
    question: "Is there a free trial for paid plans?",
    answer:
      "Yes! Pro comes with a 14-day free trial. No credit card required to start. Cancel anytime.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept all major credit cards (Visa, Mastercard, Amex), PayPal, and wire transfers for Enterprise customers.",
  },
  {
    question: "Do you offer discounts for open-source projects?",
    answer:
      "Absolutely! Open-source maintainers can apply for a free Pro plan. Reach out to us with your repository details.",
  },
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function BillingToggle({
  billing,
  onChange,
}: {
  billing: BillingCycle;
  onChange: (b: BillingCycle) => void;
}) {
  return (
    <div className="flex items-center justify-center gap-4 mb-14">
      <button
        id="billing-monthly"
        onClick={() => onChange("monthly")}
        className={`text-sm font-medium transition-colors duration-200 cursor-pointer ${
          billing === "monthly" ? "text-white" : "text-neutral-500 hover:text-neutral-300"
        }`}
      >
        Monthly
      </button>

      <button
        id="billing-toggle"
        onClick={() => onChange(billing === "monthly" ? "yearly" : "monthly")}
        aria-label="Toggle billing cycle"
        className="relative w-12 h-6 rounded-full bg-white/10 border border-white/15 cursor-pointer transition-all duration-300 hover:border-white/25"
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform duration-300 ${
            billing === "yearly" ? "translate-x-6" : "translate-x-0"
          }`}
        />
      </button>

      <button
        id="billing-yearly"
        onClick={() => onChange("yearly")}
        className={`text-sm font-medium transition-colors duration-200 flex items-center gap-2 cursor-pointer ${
          billing === "yearly" ? "text-white" : "text-neutral-500 hover:text-neutral-300"
        }`}
      >
        Yearly
        <span className="px-2 py-0.5 rounded-full bg-green-500/15 border border-green-500/25 text-green-400 text-[11px] font-semibold">
          Save 20%
        </span>
      </button>
    </div>
  );
}

function PricingCard({ plan, billing }: { plan: Plan; billing: BillingCycle }) {
  const price = billing === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
  const isFree = price === 0;

  return (
    <div
      className={`
        relative flex flex-col rounded-2xl border backdrop-blur-md p-8
        bg-white/[0.03] transition-all duration-500
        hover:-translate-y-1
        ${plan.borderColor}
        ${plan.glowColor}
        ${plan.highlight ? "ring-1 ring-blue-500/30" : ""}
      `}
    >
      {/* Popular Badge */}
      {plan.badge && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
          <span
            className={`px-4 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase ${plan.badgeColor}`}
          >
            {plan.badge}
          </span>
        </div>
      )}

      {/* Plan header */}
      <div className="flex items-center gap-3 mb-4">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center
            ${plan.highlight ? "bg-blue-500/20" : "bg-white/8"}
            ${plan.accentColor}
          `}
        >
          {plan.icon}
        </div>
        <div>
          <h3 className="text-white font-bold text-lg leading-none">{plan.name}</h3>
        </div>
      </div>

      <p className="text-neutral-400 text-sm leading-relaxed mb-6">{plan.description}</p>

      {/* Price */}
      <div className="mb-8 flex items-end gap-1.5">
        {isFree ? (
          <span className="text-5xl font-black text-white tracking-tight">Free</span>
        ) : (
          <>
            <span className="text-neutral-400 text-lg mb-1">$</span>
            <span className="text-5xl font-black text-white tracking-tight">{price}</span>
            <span className="text-neutral-400 text-sm mb-1.5">/ mo</span>
          </>
        )}
      </div>

      {/* CTA */}
      <Link
        id={`pricing-cta-${plan.id}`}
        href={plan.ctaHref}
        className={`
          w-full inline-flex items-center justify-center rounded-lg px-4 py-2.5
          text-[13px] font-semibold transition-all duration-200 mb-8
          active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-white/25 focus-visible:ring-offset-2 focus-visible:ring-offset-black
          ${
            plan.highlight
              ? "bg-white text-black hover:bg-neutral-200 shadow-sm"
              : "bg-white/8 text-white border border-white/12 hover:bg-white/12 hover:border-white/20"
          }
        `}
      >
        {plan.cta}
      </Link>

      {/* Divider */}
      <div className="w-full h-px bg-white/8 mb-6" />

      {/* Features */}
      <ul className="space-y-3 flex-1">
        {plan.features.map((f, i) => (
          <li key={i} className="flex items-center gap-3 text-sm">
            {f.included ? (
              <FaCheck
                size={12}
                className={`shrink-0 ${plan.highlight ? "text-blue-400" : plan.accentColor}`}
              />
            ) : (
              <FaTimes size={12} className="shrink-0 text-neutral-600" />
            )}
            <span className={f.included ? "text-neutral-300" : "text-neutral-600"}>
              {f.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PerkCard({ perk }: { perk: (typeof PERKS)[0] }) {
  return (
    <div
      className={`
        group flex items-start gap-4 p-6 rounded-2xl border backdrop-blur-md
        bg-white/[0.03] transition-all duration-500 hover:-translate-y-1
        ${perk.border}
      `}
    >
      <div
        className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${perk.bg} ${perk.color} transition-transform duration-300 group-hover:scale-110`}
      >
        {perk.icon}
      </div>
      <div>
        <h4 className="text-white font-semibold mb-1">{perk.title}</h4>
        <p className="text-neutral-400 text-sm leading-relaxed">{perk.description}</p>
      </div>
    </div>
  );
}

function FaqItem({ faq, defaultOpen = false }: { faq: (typeof FAQS)[0]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-white/8 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left text-sm font-medium text-neutral-200 hover:text-white transition-colors duration-200 cursor-pointer focus-visible:outline-none"
      >
        <span>{faq.question}</span>
        <span
          className={`ml-4 shrink-0 text-neutral-500 transition-transform duration-300 ${
            open ? "rotate-45" : "rotate-0"
          }`}
          aria-hidden="true"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M8 3v10M3 8h10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </span>
      </button>
      {open && (
        <p className="pb-5 text-sm text-neutral-400 leading-relaxed pr-8">{faq.answer}</p>
      )}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function PricingPage() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundImage: "url(/bg-hero.webp)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <Header />

      <main>
        {/* ── Hero ─────────────────────────────────────────────────── */}
        <section
          className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-10 text-center"
          aria-labelledby="pricing-heading"
        >
          {/* Radial glow */}
          <div
            className="pointer-events-none absolute inset-0 -z-10"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(59,130,246,0.12) 0%, transparent 70%)",
            }}
          />

          {/* Pill */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-4 py-1.5 text-[13px] font-medium text-neutral-300 backdrop-blur-sm">
            <FaRocket size={11} className="text-blue-400" />
            Simple, transparent pricing
          </div>

          <h1
            id="pricing-heading"
            style={{ fontFamily: "var(--font-serif), serif" }}
            className="mx-auto max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)] font-normal leading-[0.97] tracking-[-0.02em] text-white mb-6"
          >
            Choose the plan that&nbsp;
            <span className="italic">scales</span>&nbsp;with you
          </h1>

          <p className="mx-auto max-w-xl text-base leading-relaxed text-neutral-400 sm:text-[17px] mb-12">
            From weekend projects to enterprise deployments — Deploify has a plan
            built for every stage of your journey.
          </p>

          {/* Billing Toggle */}
          <BillingToggle billing={billing} onChange={setBilling} />
        </section>

        {/* ── Pricing Cards ─────────────────────────────────────────── */}
        <section
          className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-28"
          aria-label="Pricing plans"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PLANS.map((plan) => (
              <PricingCard key={plan.id} plan={plan} billing={billing} />
            ))}
          </div>
        </section>

        {/* ── Perks / Included in every plan ───────────────────────── */}
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-28">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-white to-gray-400 mb-4 tracking-tight">
              Included in every plan
            </h2>
            <p className="text-neutral-400 text-lg max-w-2xl mx-auto">
              Core capabilities that every Deploify user gets out of the box — no
              asterisks, no gotchas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {PERKS.map((perk, i) => (
              <PerkCard key={i} perk={perk} />
            ))}
          </div>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────────── */}
        <section className="relative mx-auto max-w-3xl px-4 sm:px-6 pb-28">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-white to-gray-400 mb-4 tracking-tight">
              Frequently asked questions
            </h2>
            <p className="text-neutral-400 text-base">
              Can&apos;t find the answer? Reach out via&nbsp;
              <a
                href="mailto:support@deploify.io"
                className="text-blue-400 hover:text-blue-300 transition-colors underline underline-offset-2"
              >
                support@deploify.io
              </a>
            </p>
          </div>

          <div className="rounded-2xl border border-white/8 bg-white/[0.02] backdrop-blur-md px-6 md:px-10">
            {FAQS.map((faq, i) => (
              <FaqItem key={i} faq={faq} defaultOpen={i === 0} />
            ))}
          </div>
        </section>

        {/* ── CTA Banner ────────────────────────────────────────────── */}
        <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-28">
          <div
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-md p-12 md:p-20 text-center"
            style={{
              background:
                "linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(0,0,0,0) 50%, rgba(168,85,247,0.08) 100%)",
            }}
          >
            {/* Decorative dots */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              <div className="absolute top-8 left-8 w-2 h-2 rounded-full bg-blue-500/40" />
              <div className="absolute top-12 right-16 w-1.5 h-1.5 rounded-full bg-purple-500/40" />
              <div className="absolute bottom-10 left-1/3 w-1 h-1 rounded-full bg-blue-400/30" />
              <div className="absolute bottom-8 right-8 w-2 h-2 rounded-full bg-purple-500/30" />
            </div>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/4 px-4 py-1.5 text-[13px] font-medium text-neutral-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              No credit card required to start
            </div>

            <h2
              style={{ fontFamily: "var(--font-serif), serif" }}
              className="text-[clamp(2rem,5vw,3.5rem)] font-normal tracking-tight text-white mb-4 leading-tight"
            >
              Start deploying for&nbsp;<span className="italic">free</span>&nbsp;today
            </h2>
            <p className="text-neutral-400 text-base sm:text-lg mb-10 max-w-xl mx-auto leading-relaxed">
              Join thousands of developers who ship faster with Deploify. Get your
              first project live in under two minutes.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                id="pricing-cta-start-free"
                href="/register"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-black shadow-sm transition-all duration-200 hover:bg-neutral-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <FaRocket size={13} />
                Get started free
              </Link>
              <Link
                id="pricing-cta-docs"
                href="/docs"
                className="text-sm font-medium text-neutral-300 transition-colors duration-200 hover:text-white focus-visible:outline-none"
              >
                Read the docs →
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
