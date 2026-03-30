import { Layout } from "@/components/layout";
import {
  Hero,
  Stats,
  Services,
  BookingCTA,
  UnifiedHub,
  About,
  RegulatoryReferences,
  ContactSection
} from "@/components/home-sections";

export default function Home() {
  return (
    <Layout>
      <Hero />
      <Stats />
      <Services />
      <BookingCTA />
      <UnifiedHub />
      <About />
      <RegulatoryReferences />
      <ContactSection />
    </Layout>
  );
}
