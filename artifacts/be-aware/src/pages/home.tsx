import { Layout } from "@/components/layout";
import {
  Hero,
  QuickFeatures,
  Stats,
  Services,
  AwarenessLibrary,
  AwarenessVideo,
  QuizSection,
  KnowledgeHub,
  About,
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
      <AwarenessVideo />
      <QuizSection />
      <KnowledgeHub />
      <About />
      <ContactSection />
    </Layout>
  );
}
