import Header from "@/components/Header";
import Hero from "@/components/Hero";
import EarthSection from "@/components/EarthSection";
import BrandBanner from "@/components/BrandBanner";
import StackSupportGrid from "@/components/StackSupportGrid";
import ShipFlow from "@/components/ShipFlow";
import ArchitectureMap from "@/components/ArchitectureMap";
import ScrollJourney from "@/components/ScrollJourney";
import DatabaseProvisioningSection from "@/components/DatabaseProvisioningSection";
import Footer from "@/components/Footer";

export default function Home() {
    return (
        <div className="min-h-screen"
            style={{
                backgroundImage: "url(/bg-hero.webp)",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundAttachment: "fixed"
            }}>
            <Header />
            <Hero />
            <EarthSection />
            <StackSupportGrid />
            <ShipFlow />
            <DatabaseProvisioningSection />
            <ScrollJourney />
            <ArchitectureMap />
            <BrandBanner />
            <Footer />
        </div>
    );
}
