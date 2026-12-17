import { auth } from "@/auth";
import { AiSection } from "@/components/homepage/ai-section";
import { CtaSection } from "@/components/homepage/cta-section";
import { FeaturesSection } from "@/components/homepage/features-section";
import { HeroSection } from "@/components/homepage/hero-section";
import { HomepageFooter } from "@/components/homepage/homepage-footer";
import { HomepageNavbar } from "@/components/homepage/homepage-navbar";
import { PricingSection } from "@/components/homepage/pricing-section";

export default async function HomePage() {
  const session = await auth();
  const isAuthenticated = !!session?.user;

  return (
    <div className="min-h-screen bg-[#09090b] text-foreground">
      <HomepageNavbar isAuthenticated={isAuthenticated} />
      <main>
        <HeroSection isAuthenticated={isAuthenticated} />
        <FeaturesSection />
        <AiSection />
        <PricingSection isAuthenticated={isAuthenticated} />
        <CtaSection isAuthenticated={isAuthenticated} />
      </main>
      <HomepageFooter />
    </div>
  );
}
