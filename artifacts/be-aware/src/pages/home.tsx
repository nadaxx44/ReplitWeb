import { Layout } from "@/components/layout";
import {
  Hero,
  QuickFeatures,
  Stats,
  Services,
  AwarenessLibrary,
  KnowledgeHub,
  About,
  RegulatoryReferences,
  ContactSection
} from "@/components/home-sections";

export default function Home() {
  return (
    <Layout>
      <Hero />
      <QuickFeatures />
      <Stats />
      <Services />
      <AwarenessLibrary />
      <KnowledgeHub />
      <About />
      <RegulatoryReferences />
      <ContactSection />
    </Layout>
  );
}
