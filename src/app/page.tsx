import Header from "@/components/Header";
import Hero from "@/components/Hero";
import BrandBanner from "@/components/BrandBanner";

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
            <BrandBanner />
        </div>
    );
}