import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ShieldCheck, Shield, BookOpen, Play,
  Lock, Eye, Server, Key, Users,
  Bug, Flame, Wifi, ArrowRight, ArrowLeft, Home, FileText
} from "lucide-react";

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

export default function KnowledgeHubPage() {
  const { t, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const kh = t.knowledgeHub;

  const videos = [
    { title: kh.v1Title, desc: kh.v1Desc, embedId: "inWWhr5tnEA" },
    { title: kh.v2Title, desc: kh.v2Desc, embedId: "XBkzBrXlle0" },
    { title: kh.v3Title, desc: kh.v3Desc, embedId: "aEmF3Iylvr4" },
  ];

  const bestPractices = [
    { icon: Lock, title: kh.bp1Title, desc: kh.bp1Desc },
    { icon: Eye, title: kh.bp2Title, desc: kh.bp2Desc },
    { icon: Server, title: kh.bp3Title, desc: kh.bp3Desc },
    { icon: Shield, title: kh.bp4Title, desc: kh.bp4Desc },
    { icon: Key, title: kh.bp5Title, desc: kh.bp5Desc },
    { icon: Users, title: kh.bp6Title, desc: kh.bp6Desc },
  ];

  const concepts = [
    { icon: ShieldCheck, title: kh.c1Title, desc: kh.c1Desc },
    { icon: FileText, title: kh.c2Title, desc: kh.c2Desc },
    { icon: Wifi, title: kh.c3Title, desc: kh.c3Desc },
    { icon: Bug, title: kh.c4Title, desc: kh.c4Desc },
    { icon: Flame, title: kh.c5Title, desc: kh.c5Desc },
    { icon: Lock, title: kh.c6Title, desc: kh.c6Desc },
  ];

  const articles = [
    { title: kh.a1Title, tag: t.hub.tagCompliance, img: "article-1.png", desc: kh.a1Desc },
    { title: kh.a2Title, tag: t.hub.tagCulture, img: "article-2.png", desc: kh.a2Desc },
  ];

  return (
    <Layout>
      <div dir={isRtl ? "rtl" : "ltr"}>
        <section className="pt-28 pb-16 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial="hidden" animate="visible" variants={fadeUpVariant}>
              <div className="inline-flex items-center gap-2 bg-primary/20 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
                <BookOpen className="w-4 h-4" />
                {t.hub.title}
              </div>
              <h1 className="text-3xl md:text-5xl font-bold font-display mb-4">{t.hub.title}</h1>
              <p className="text-slate-400 max-w-2xl mx-auto text-lg">{kh.pageSubtitle}</p>
            </motion.div>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
                <Play className="w-4 h-4" />
                {kh.videosTitle}
              </div>
              <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{kh.videosTitle}</h2>
              <p className="text-muted-foreground">{kh.videosSubtitle}</p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid md:grid-cols-3 gap-6">
              {videos.map((v, i) => (
                <motion.div key={i} variants={fadeUpVariant}>
                  <Card className="overflow-hidden border-border hover:shadow-xl transition-all duration-300 h-full">
                    <div className="aspect-video">
                      <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${v.embedId}`}
                        title={v.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-bold font-display text-lg mb-1">{v.title}</h3>
                      <p className="text-muted-foreground text-sm">{v.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="py-20 bg-muted/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{kh.conceptsTitle}</h2>
              <p className="text-muted-foreground">{kh.conceptsSubtitle}</p>
              <div className="w-24 h-1 bg-primary mx-auto mt-4 rounded-full"></div>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {concepts.map((c, i) => (
                <motion.div key={i} variants={fadeUpVariant}>
                  <Card className="h-full border-border/40 hover:border-primary/30 hover:shadow-lg transition-all duration-300 group">
                    <CardContent className="p-6 flex items-start gap-4">
                      <div className="shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                        <c.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold font-display text-lg mb-1">{c.title}</h3>
                        <p className="text-muted-foreground text-sm">{c.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="py-20 bg-background">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{kh.bestPracticesTitle}</h2>
              <p className="text-muted-foreground">{kh.bestPracticesSubtitle}</p>
              <div className="w-24 h-1 bg-primary mx-auto mt-4 rounded-full"></div>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {bestPractices.map((bp, i) => (
                <motion.div key={i} variants={fadeUpVariant}>
                  <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl p-6 border border-primary/10 hover:border-primary/30 transition-all duration-300 h-full group">
                    <div className="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <bp.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold font-display text-lg mb-2">{bp.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{bp.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section className="py-20 bg-muted/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold font-display mb-2">{kh.articlesTitle}</h2>
              <div className="w-24 h-1 bg-primary mx-auto mt-4 rounded-full"></div>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8">
              {articles.map((a, i) => (
                <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
                  <Card className="overflow-hidden border-border shadow-md hover:shadow-xl transition-all duration-300 group h-full">
                    <div className="h-56 overflow-hidden relative">
                      <img
                        src={`${import.meta.env.BASE_URL}images/${a.img}`}
                        alt={a.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-4 start-4 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary">
                        {a.tag}
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="text-xl font-bold font-display mb-2 group-hover:text-primary transition-colors">{a.title}</h3>
                      <p className="text-muted-foreground text-sm mb-4">{a.desc}</p>
                      <Button variant="link" className="px-0 text-primary font-bold hover:no-underline flex items-center gap-2">
                        {t.hub.readMore}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-gradient-to-br from-primary to-secondary">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
              <ShieldCheck className="w-14 h-14 text-white/80 mx-auto mb-6" />
              <h2 className="text-2xl md:text-3xl font-bold text-white font-display mb-4">{kh.ctaTitle}</h2>
              <p className="text-white/80 mb-8 text-lg">{kh.ctaDesc}</p>
              <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center">
                <Button
                  onClick={() => setLocation("/exam")}
                  size="lg"
                  className="rounded-full px-10 bg-white text-primary hover:bg-white/90 font-bold flex items-center gap-2"
                >
                  {kh.ctaBtn}
                  {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                </Button>
                <Button
                  onClick={() => {
                    setLocation("/");
                    setTimeout(() => document.querySelector('#services')?.scrollIntoView({ behavior: 'smooth' }), 150);
                  }}
                  variant="outline"
                  size="lg"
                  className="rounded-full px-10 border-white/30 text-white hover:bg-white/10 flex items-center gap-2"
                >
                  <Shield className="w-4 h-4" />
                  {isRtl ? "استكشف خدماتنا" : "Explore Services"}
                </Button>
                <Button
                  onClick={() => setLocation("/")}
                  variant="outline"
                  size="lg"
                  className="rounded-full px-10 border-white/30 text-white hover:bg-white/10 flex items-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  {kh.backHome}
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
