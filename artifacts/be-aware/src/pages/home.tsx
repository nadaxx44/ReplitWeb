import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import {
  Hero,
  TrustBadges,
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

  // Reliable hash-based scrolling: when navigating to /#section from another page,
  // wait for sections to mount then scroll to the target. Retries briefly for slow renders.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    let attempts = 0;
    let timerId: number | null = null;
    let cancelled = false;
    const maxAttempts = 20; // ~2s total
    const tryScroll = () => {
      if (cancelled) return;
      const el = document.getElementById(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (++attempts < maxAttempts) {
        timerId = window.setTimeout(tryScroll, 100);
      }
    };
    timerId = window.setTimeout(tryScroll, 50);
    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  return (
    <Layout>
      <Hero />
      <TrustBadges />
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
