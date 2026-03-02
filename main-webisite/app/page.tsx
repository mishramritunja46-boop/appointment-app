"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSection from "@/components/hero-section";
import ServicesSection from "@/components/service-section";
import WhyChooseSection from "@/components/why-chose-me-section";
import CTASection from "@/components/cta-section";

export default function HomePage() {
  return (
    <>
      <Header />
      <HeroSection />
      <ServicesSection />
      <WhyChooseSection />
      <CTASection />
      <Footer />
    </>
  );
}