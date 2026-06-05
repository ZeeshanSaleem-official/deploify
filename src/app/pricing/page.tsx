import type { Metadata } from "next";
import PricingPage from "@/components/PricingPage";

export const metadata: Metadata = {
    title: "Pricing",
    description:
        "Simple, transparent pricing for every stage of your journey. From free hobby projects to enterprise-grade deployments — Deploify scales with you.",
};

export default function Page() {
    return <PricingPage />;
}
