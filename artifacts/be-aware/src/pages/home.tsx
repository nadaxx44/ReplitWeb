import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import {
  Hero,
  Stats,
  Services,
  AwarenessVideos,
  About,
  RegulatoryReferences,
  SocialProof,
  ContactSection
} from "@/components/home-sections";
import { api } from "@/lib/api";

export default function Home() {
  const { data: settings = [] } = useQuery({
    queryKey: ["site-settings"],
    queryFn: () => api.getSettings(),
    staleTime: 60_000,
  });

  const sv = (key: string, fallback = "published") =>
    (settings as { key: string; value: string }[]).find(s => s.key === key)?.value ?? fallback;

  const showAwarenessVideos = sv("showAwarenessVideosSection", "hidden") === "published";

  return (
    <Layout>
      <Hero />
      <Stats />
      <Services />
      {showAwarenessVideos && <AwarenessVideos />}
      <About />
      <RegulatoryReferences />
      <SocialProof />
      <ContactSection />
    </Layout>
  );
}
