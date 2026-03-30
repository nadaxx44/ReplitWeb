import { Layout } from "@/components/layout";
import {
  Hero,
  Stats,
  Services,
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
      <UnifiedHub />
      <About />
      <RegulatoryReferences />
      <ContactSection />
    </Layout>
  );
}
