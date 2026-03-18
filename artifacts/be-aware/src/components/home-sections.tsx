import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  ShieldCheck, FileText, ListChecks, MessageSquare, 
  Target, BarChart, Briefcase, MonitorPlay, 
  Image as ImageIcon, Newspaper, Video, CheckCircle, Shield,
  Clock, ArrowLeft, X
} from "lucide-react";

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

export function Hero() {
  const { t } = useLanguage();
  return (
    <section className="relative min-h-[90vh] flex items-center pt-20 overflow-hidden">
      {/* Background: gradient + SVG circuit pattern */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#F4F8FB] via-[#e8f1f9] to-[#daeaf7]">
        <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
          <g stroke="#0F4C81" strokeWidth="1" fill="none">
            <line x1="100" y1="0" x2="100" y2="800"/><line x1="300" y1="0" x2="300" y2="800"/><line x1="500" y1="0" x2="500" y2="800"/><line x1="700" y1="0" x2="700" y2="800"/><line x1="900" y1="0" x2="900" y2="800"/><line x1="1100" y1="0" x2="1100" y2="800"/>
            <line x1="0" y1="100" x2="1200" y2="100"/><line x1="0" y1="300" x2="1200" y2="300"/><line x1="0" y1="500" x2="1200" y2="500"/><line x1="0" y1="700" x2="1200" y2="700"/>
            <circle cx="100" cy="100" r="5" fill="#0F4C81"/><circle cx="300" cy="300" r="5" fill="#0F4C81"/><circle cx="500" cy="100" r="5" fill="#0F4C81"/><circle cx="700" cy="300" r="5" fill="#0F4C81"/><circle cx="900" cy="100" r="5" fill="#0F4C81"/><circle cx="100" cy="500" r="5" fill="#0F4C81"/><circle cx="500" cy="500" r="5" fill="#0F4C81"/><circle cx="900" cy="700" r="5" fill="#0F4C81"/><circle cx="1100" cy="300" r="5" fill="#0F4C81"/>
            <polyline points="100,100 200,100 200,300 300,300"/><polyline points="500,100 600,100 600,300 700,300"/><polyline points="900,100 1000,100 1000,300 1100,300"/><polyline points="100,500 200,500 200,700 300,700"/><polyline points="500,500 600,500 600,700 700,700"/>
          </g>
          <g fill="#2E86C1" opacity="0.15">
            <path d="M600,80 L630,110 L620,150 L600,160 L580,150 L570,110 Z"/>
            <path d="M950,200 L975,220 L968,250 L950,258 L932,250 L925,220 Z"/>
            <path d="M250,400 L275,420 L268,450 L250,458 L232,450 L225,420 Z"/>
          </g>
        </svg>
        <div className="absolute inset-0 bg-gradient-to-r from-[#F4F8FB]/98 via-[#F4F8FB]/85 to-[#F4F8FB]/40"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid lg:grid-cols-2 gap-12 items-center w-full">
        <motion.div 
          initial="hidden" 
          animate="visible" 
          variants={staggerContainer}
          className="max-w-2xl space-y-8"
        >
          <motion.div variants={fadeUpVariant} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold text-sm">
            <Shield className="w-4 h-4" />
            <span>{t.hero.subtitle}</span>
          </motion.div>
          
          <motion.h1 variants={fadeUpVariant} className="text-5xl lg:text-7xl font-bold text-foreground font-display leading-[1.1]">
            {t.hero.title}
          </motion.h1>
          
          <motion.p variants={fadeUpVariant} className="text-lg lg:text-xl text-muted-foreground leading-relaxed">
            {t.hero.desc}
          </motion.p>
          
          <motion.div variants={fadeUpVariant} className="flex flex-wrap gap-4 pt-4">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-full px-8 h-14 text-lg shadow-lg shadow-primary/25">
              {t.hero.ctaServices}
            </Button>
            <Button size="lg" variant="outline" className="rounded-full px-8 h-14 text-lg border-2 border-primary/20 hover:bg-primary/5 text-foreground">
              {t.hero.ctaContent}
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export function QuickFeatures() {
  const { t } = useLanguage();
  const features = [
    { icon: ShieldCheck, title: t.features.f1.title, desc: t.features.f1.desc },
    { icon: FileText, title: t.features.f2.title, desc: t.features.f2.desc },
    { icon: ListChecks, title: t.features.f3.title, desc: t.features.f3.desc },
    { icon: MessageSquare, title: t.features.f4.title, desc: t.features.f4.desc },
  ];

  return (
    <section className="py-16 bg-background relative z-20 -mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer}
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((f, i) => (
            <motion.div key={i} variants={fadeUpVariant}>
              <Card className="border border-border/50 shadow-lg shadow-black/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-card">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <f.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg font-display">{f.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

function AnimatedNumber({ end, suffix = "" }: { end: number, suffix?: string }) {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const stepTime = Math.max(10, Math.floor(duration / end));
    
    const timer = setInterval(() => {
      start += Math.ceil(end / 50);
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, stepTime);
    
    return () => clearInterval(timer);
  }, [end]);

  return <span>{count}{suffix}</span>;
}

export function Stats() {
  const { t } = useLanguage();
  return (
    <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-display">{t.stats.title}</h2>
          <div className="w-24 h-1 bg-secondary mx-auto mt-6 rounded-full"></div>
        </div>
        
        <div className="grid md:grid-cols-3 gap-12 text-center divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-primary-foreground/20">
          <div className="pt-8 md:pt-0">
            <div className="text-5xl md:text-6xl font-black font-display text-secondary-foreground mb-2">
              <AnimatedNumber end={15} suffix="+" />
            </div>
            <div className="text-lg font-medium text-primary-foreground/80">{t.stats.s1Label}</div>
          </div>
          <div className="pt-8 md:pt-0">
            <div className="text-5xl md:text-6xl font-black font-display text-secondary-foreground mb-2">
              <AnimatedNumber end={100} suffix="+" />
            </div>
            <div className="text-lg font-medium text-primary-foreground/80">{t.stats.s2Label}</div>
          </div>
          <div className="pt-8 md:pt-0">
            <div className="text-5xl md:text-6xl font-black font-display text-secondary-foreground mb-2">
              <AnimatedNumber end={50} suffix="+" />
            </div>
            <div className="text-lg font-medium text-primary-foreground/80">{t.stats.s3Label}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  const { t } = useLanguage();
  const services = [
    { icon: Target, title: t.services.s1.title, desc: t.services.s1.desc },
    { icon: BarChart, title: t.services.s2.title, desc: t.services.s2.desc },
    { icon: Briefcase, title: t.services.s3.title, desc: t.services.s3.desc },
    { icon: MonitorPlay, title: t.services.s4.title, desc: t.services.s4.desc },
  ];

  return (
    <section id="services" className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="text-center mb-16 space-y-4"
        >
          <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground">{t.services.title}</h2>
          <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
        </motion.div>

        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
          className="grid md:grid-cols-2 gap-8"
        >
          {services.map((s, i) => (
            <motion.div key={i} variants={fadeUpVariant}>
              <Card className="h-full border-border/40 hover:border-primary/30 shadow-sm hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 overflow-hidden group">
                <CardContent className="p-8 flex items-start gap-6 h-full">
                  <div className="shrink-0 w-16 h-16 rounded-2xl bg-background border border-border shadow-sm flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                    <s.icon className="w-8 h-8" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-xl font-bold font-display">{s.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{s.desc}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export function AwarenessLibrary() {
  const { t } = useLanguage();
  const items = [
    { icon: ImageIcon, label: t.library.t1, color: "text-blue-500", bg: "bg-blue-500/10" },
    { icon: Newspaper, label: t.library.t2, color: "text-indigo-500", bg: "bg-indigo-500/10" },
    { icon: Video, label: t.library.t3, color: "text-teal-500", bg: "bg-teal-500/10" },
    { icon: ShieldCheck, label: t.library.t4, color: "text-cyan-600", bg: "bg-cyan-600/10" },
  ];

  return (
    <section id="content" className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
            <h2 className="text-3xl md:text-4xl font-bold font-display text-foreground mb-4">{t.library.title}</h2>
            <div className="w-24 h-1 bg-primary rounded-full"></div>
          </motion.div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {items.map((item, i) => (
            <motion.div 
              key={i}
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
              className="group cursor-pointer"
            >
              <div className={`aspect-square rounded-3xl ${item.bg} border border-border flex flex-col items-center justify-center p-6 gap-4 group-hover:scale-105 transition-transform duration-300`}>
                <item.icon className={`w-12 h-12 md:w-16 md:h-16 ${item.color} group-hover:scale-110 transition-transform`} />
                <span className="font-bold text-center font-display text-foreground leading-tight">{item.label}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function QuizSection() {
  const { t } = useLanguage();
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSelect = (idx: number) => {
    if (!submitted) setSelected(idx);
  };

  const handleSubmit = () => {
    if (selected !== null) setSubmitted(true);
  };

  const resetQuiz = () => {
    setSelected(null);
    setSubmitted(false);
  };

  const options = [t.quiz.opt1, t.quiz.opt2, t.quiz.opt3];
  const correctIndex = 2; // opt3 is correct

  return (
    <section className="py-24 bg-gradient-to-br from-primary to-secondary text-primary-foreground relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="bg-background text-foreground rounded-3xl p-8 md:p-12 shadow-2xl shadow-black/20"
        >
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold font-display text-primary mb-4">{t.quiz.title}</h2>
            <p className="text-xl font-medium">{t.quiz.question}</p>
          </div>

          <div className="space-y-4 mb-8">
            {options.map((opt, i) => {
              const isSelected = selected === i;
              const isCorrect = i === correctIndex;
              
              let styleClass = "border-border hover:border-primary/50 hover:bg-muted";
              if (isSelected && !submitted) styleClass = "border-primary bg-primary/5 ring-2 ring-primary/20";
              if (submitted && isCorrect) styleClass = "border-green-500 bg-green-50 text-green-900";
              if (submitted && isSelected && !isCorrect) styleClass = "border-red-500 bg-red-50 text-red-900";
              if (submitted && !isSelected && !isCorrect) styleClass = "opacity-50";

              return (
                <div 
                  key={i}
                  onClick={() => handleSelect(i)}
                  className={`p-5 rounded-xl border-2 cursor-pointer transition-all duration-200 flex items-center gap-4 ${styleClass}`}
                >
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0
                    ${isSelected && !submitted ? "border-primary" : "border-muted-foreground/30"}
                    ${submitted && isCorrect ? "border-green-500 bg-green-500" : ""}
                    ${submitted && isSelected && !isCorrect ? "border-red-500 bg-red-500" : ""}
                  `}>
                    {submitted && isCorrect && <CheckCircle className="w-4 h-4 text-white" />}
                  </div>
                  <span className="font-medium">{opt}</span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-4">
            {!submitted ? (
              <Button 
                onClick={handleSubmit} 
                disabled={selected === null}
                size="lg"
                className="w-full md:w-auto px-12 rounded-full h-14 text-lg bg-primary hover:bg-primary/90 text-white"
              >
                {t.quiz.checkBtn}
              </Button>
            ) : (
              <div className="w-full">
                <div className={`p-4 rounded-xl mb-6 text-center font-bold ${selected === correctIndex ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                  {selected === correctIndex ? t.quiz.correctMsg : t.quiz.wrongMsg}
                </div>
                <Button onClick={resetQuiz} variant="outline" className="w-full md:w-auto mx-auto block rounded-full">
                  Try Again
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function KnowledgeHub() {
  const { t, isRtl } = useLanguage();
  const [openArticle, setOpenArticle] = useState<number | null>(null);

  const cardImages = ["article-1.png", "article-2.png"];
  const cardTitles = [t.hub.a1, t.hub.a2];
  const articles = t.hub.articles;
  const openData = openArticle !== null ? articles[openArticle] : null;

  return (
    <section id="hub" className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold font-display">{t.hub.title}</h2>
          <div className="w-24 h-1 bg-primary mx-auto mt-4 rounded-full"></div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {cardTitles.map((title, i) => (
            <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
              <Card className="overflow-hidden border-border shadow-md hover:shadow-xl transition-all duration-300 group cursor-pointer" onClick={() => setOpenArticle(i)}>
                <div className="h-64 overflow-hidden relative">
                  <img 
                    src={`${import.meta.env.BASE_URL}images/${cardImages[i]}`} 
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 start-4 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary">
                    {articles[i]?.tag}
                  </div>
                  <div className="absolute top-4 end-4 bg-background/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{articles[i]?.readTime} {t.hub.minRead}</span>
                  </div>
                </div>
                <CardContent className="p-8">
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2 leading-relaxed">
                    {articles[i]?.excerpt}
                  </p>
                  <h3 className="text-xl font-bold font-display mb-6 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                    {title}
                  </h3>
                  <Button variant="link" className="px-0 text-primary font-bold hover:no-underline flex items-center gap-2">
                    {t.hub.readMore}
                    <ArrowLeft className={`w-4 h-4 transition-transform ${isRtl ? "group-hover:-translate-x-1" : "group-hover:translate-x-1 rotate-180"}`} />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Article Reader Dialog */}
      <Dialog open={openArticle !== null} onOpenChange={(open) => !open && setOpenArticle(null)}>
        <DialogContent className="max-w-3xl w-full p-0 overflow-hidden max-h-[90vh] flex flex-col">
          {openData && openArticle !== null && (
            <>
              {/* Hero image */}
              <div className="h-56 relative shrink-0">
                <img
                  src={`${import.meta.env.BASE_URL}images/${cardImages[openArticle]}`}
                  alt={cardTitles[openArticle]}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                <div className="absolute bottom-4 start-6 flex items-center gap-3">
                  <span className="bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">{openData.tag}</span>
                  <span className="text-xs text-white/80 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {openData.readTime} {t.hub.minRead}
                  </span>
                </div>
              </div>

              <ScrollArea className="flex-1 overflow-auto">
                <div className="p-8 space-y-8">
                  <DialogHeader>
                    <DialogTitle className="text-2xl md:text-3xl font-bold font-display leading-tight text-start">
                      {cardTitles[openArticle]}
                    </DialogTitle>
                  </DialogHeader>

                  {/* Intro */}
                  <p className="text-lg text-muted-foreground leading-relaxed border-s-4 border-primary ps-5 italic">
                    {openData.intro}
                  </p>

                  {/* Sections */}
                  <div className="space-y-8">
                    {openData.sections.map((section, si) => (
                      <div key={si} className="space-y-3">
                        <h3 className="text-xl font-bold text-foreground font-display flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center shrink-0">
                            {si + 1}
                          </span>
                          {section.heading}
                        </h3>
                        <div className="text-muted-foreground leading-relaxed space-y-3 ps-11">
                          {section.body.split("\n\n").map((para, pi) => (
                            <p key={pi}>{para}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Conclusion */}
                  <div className="bg-primary/5 border border-primary/15 rounded-2xl p-6">
                    <div className="flex items-start gap-3">
                      <Shield className="w-6 h-6 text-primary mt-0.5 shrink-0" />
                      <p className="text-foreground font-medium leading-relaxed">{openData.conclusion}</p>
                    </div>
                  </div>

                  <div className="pb-4">
                    <Button
                      variant="outline"
                      onClick={() => setOpenArticle(null)}
                      className="rounded-full"
                    >
                      {t.hub.close}
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function About() {
  const { t } = useLanguage();
  return (
    <section id="about" className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold font-display leading-tight">{t.about.title}</h2>
            <div className="w-24 h-1 bg-secondary rounded-full"></div>
            <p className="text-lg text-muted-foreground leading-relaxed pt-4">
              {t.about.desc}
            </p>
            <ul className="space-y-4 pt-4">
              {[t.features.f1.title, t.features.f2.title, t.features.f3.title].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-foreground font-medium">
                  <CheckCircle className="w-6 h-6 text-secondary" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant} className="relative">
            <div className="aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src={`${import.meta.env.BASE_URL}images/about-img.png`} 
                alt="About us" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-8 -start-8 bg-primary text-white p-8 rounded-3xl shadow-xl max-w-xs hidden md:block">
              <Shield className="w-12 h-12 mb-4" />
              <div className="text-xl font-bold">{t.hero.title}</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const contactSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(5),
  type: z.string().min(1),
  message: z.string().min(10)
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactSection() {
  const { t } = useLanguage();
  const { toast } = useToast();
  
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema)
  });

  const onSubmit = (data: ContactFormValues) => {
    console.log("Form data:", data);
    toast({
      title: t.contact.successTitle,
      description: t.contact.successDesc,
      variant: "default",
    });
    form.reset();
  };

  return (
    <section id="contact" className="py-24 bg-muted/50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold font-display mb-4">{t.contact.title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>

          <Card className="border-none shadow-xl bg-background rounded-3xl overflow-hidden">
            <CardContent className="p-8 md:p-12">
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">{t.contact.fname}</label>
                    <Input {...form.register("firstName")} className="bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20 h-12" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">{t.contact.lname}</label>
                    <Input {...form.register("lastName")} className="bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20 h-12" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">{t.contact.email}</label>
                    <Input type="email" {...form.register("email")} className="bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20 h-12" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold">{t.contact.phone}</label>
                    <Input type="tel" {...form.register("phone")} className="bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20 h-12" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">{t.contact.type}</label>
                  <select 
                    {...form.register("type")} 
                    className="w-full h-12 px-4 rounded-md border-transparent bg-muted/50 focus:border-primary focus:ring-primary/20 focus:outline-none focus:ring-2 transition-all"
                  >
                    <option value="">{t.contact.placeholderType}</option>
                    <option value="consult">{t.contact.types.t1}</option>
                    <option value="design">{t.contact.types.t2}</option>
                    <option value="survey">{t.contact.types.t3}</option>
                    <option value="other">{t.contact.types.t4}</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">{t.contact.msg}</label>
                  <Textarea {...form.register("message")} className="min-h-[150px] bg-muted/50 border-transparent focus:border-primary focus:ring-primary/20" />
                </div>

                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-14 text-lg rounded-full bg-primary hover:bg-primary/90 text-white shadow-lg"
                  disabled={form.formState.isSubmitting}
                >
                  {form.formState.isSubmitting ? "..." : t.contact.submit}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
