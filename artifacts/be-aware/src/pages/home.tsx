import { Layout } from "@/components/layout";
import {
  Hero,
  Stats,
  Services,
  About,
  RegulatoryReferences,
  SocialProof,
  ContactSection
} from "@/components/home-sections";

export default function Home() {
  return (
    <Layout>
      <Hero />
      <Stats />
      <Services />
      <About />
      <RegulatoryReferences />
      <SocialProof />
      <ContactSection />
    </Layout>
  );
}
