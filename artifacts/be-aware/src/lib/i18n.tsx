import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = "en" | "ar";

const translations = {
  en: {
    nav: {
      services: "Services",
      content: "Content",
      hub: "Knowledge Hub",
      about: "About",
      contact: "Contact",
      toggleLang: "عربي",
    },
    hero: {
      title: "Be Aware Cybersecurity",
      subtitle: "Stronger awareness for a safer future",
      desc: "A specialized platform for cybersecurity awareness and professional governance, risk, and compliance services with awareness content, quizzes, and interactive surveys.",
      ctaServices: "Explore Services",
      ctaContent: "Awareness Content",
    },
    features: {
      f1: { title: "Advisory Services", desc: "Cybersecurity and GRC advisory" },
      f2: { title: "Content Library", desc: "Posters, articles, and videos" },
      f3: { title: "Interactive Quizzes", desc: "Assessments and engaging surveys" },
      f4: { title: "Direct Support", desc: "Contact our team for expert inquiries" },
    },
    stats: {
      title: "Our Impact & Commitment",
      s1Label: "Service Areas",
      s2Label: "Content Pieces",
      s3Label: "Beneficiaries",
    },
    services: {
      title: "Our Services",
      s1: { title: "Cybersecurity Awareness", desc: "Campaigns, posters, and comprehensive educational content." },
      s2: { title: "Quizzes & Surveys", desc: "Measure awareness and identify critical improvement areas." },
      s3: { title: "GRC Consulting", desc: "Governance, risk, compliance, and structured security policies." },
      s4: { title: "Visual Content", desc: "High-quality educational videos and tailored design materials." },
    },
    library: {
      title: "Awareness Library",
      t1: "Cybersecurity posters",
      t2: "Campaign articles",
      t3: "Educational videos",
      t4: "Compliance content",
    },
    quiz: {
      title: "Test Your Knowledge",
      question: "What is the best action when you receive a suspicious email?",
      opt1: "Open the link immediately",
      opt2: "Download the attachment and scan later",
      opt3: "Verify the sender and link before interacting",
      correctMsg: "Correct! Verifying the sender is always the best primary step.",
      wrongMsg: "Incorrect. Taking immediate action like opening links or downloading attachments can compromise your security.",
      checkBtn: "Check Answer",
    },
    hub: {
      title: "Knowledge Hub",
      a1: "Raising Cyber Maturity Without Losing Sight of Compliance",
      a2: "Safe Transformation and Building a Digitally Aware Culture",
      readMore: "Read Article",
    },
    about: {
      title: "A Platform Growing with Expertise and Vision",
      desc: "We are committed to building a strong presence in cybersecurity awareness and professional advisory services. Our vision is to ensure robust digital environments for organizations through continuous education, strategic compliance, and risk mitigation.",
    },
    contact: {
      title: "Get in Touch",
      fname: "First Name",
      lname: "Last Name",
      email: "Email Address",
      phone: "Phone Number",
      type: "Inquiry Type",
      msg: "Message Details",
      submit: "Send Message",
      types: {
        t1: "Consultation",
        t2: "Poster or content design",
        t3: "Survey or quiz",
        t4: "Other service",
      },
      placeholderType: "Select inquiry type",
      successTitle: "Message Sent",
      successDesc: "Thank you for contacting us. We will respond shortly.",
    },
    footer: {
      newsletterTitle: "Subscribe to our Newsletter",
      newsletterSub: "Subscribe",
      linksTitle: "Quick Links",
      contactTitle: "Connect With Us",
      rights: "© 2024 Be Aware Cybersecurity. All rights reserved.",
    },
  },
  ar: {
    nav: {
      services: "الخدمات",
      content: "المحتوى",
      hub: "مركز المعرفة",
      about: "من نحن",
      contact: "اتصل بنا",
      toggleLang: "EN",
    },
    hero: {
      title: "كن نبيه للأمن السيبراني",
      subtitle: "وعي أقوى لمستقبل أكثر أمانًا",
      desc: "منصة متخصصة في نشر الوعي بالأمن السيبراني وتقديم الخدمات والاستشارات الاحترافية في الحوكمة والمخاطر والامتثال مع محتوى توعوي واختبارات واستبيانات تفاعلية.",
      ctaServices: "استكشف الخدمات",
      ctaContent: "المحتوى التوعوي",
    },
    features: {
      f1: { title: "خدمات استشارية", desc: "استشارات الأمن السيبراني والحوكمة" },
      f2: { title: "مكتبة المحتوى", desc: "بوسترات، مقالات، ومقاطع فيديو" },
      f3: { title: "اختبارات تفاعلية", desc: "تقييمات واستبيانات جذابة" },
      f4: { title: "دعم مباشر", desc: "تواصل مع فريقنا للاستفسارات" },
    },
    stats: {
      title: "أثرنا والتزامنا",
      s1Label: "مجالات خدمة",
      s2Label: "قطعة محتوى",
      s3Label: "مستفيد",
    },
    services: {
      title: "خدماتنا",
      s1: { title: "التوعية بالأمن السيبراني", desc: "حملات، بوسترات، ومحتوى تعليمي شامل." },
      s2: { title: "الاختبارات والاستبيانات", desc: "قياس الوعي وتحديد مجالات التحسين." },
      s3: { title: "استشارات الحوكمة والمخاطر", desc: "الحوكمة، المخاطر، الامتثال، والسياسات." },
      s4: { title: "المحتوى المرئي", desc: "فيديوهات تعليمية ومواد تصميم احترافية." },
    },
    library: {
      title: "المكتبة التوعوية",
      t1: "بوسترات سيبرانية",
      t2: "مقالات الحملات",
      t3: "فيديوهات تعليمية",
      t4: "محتوى الامتثال",
    },
    quiz: {
      title: "اختبر معلوماتك",
      question: "ما أفضل خطوة عند استلام رسالة بريد مشبوهة؟",
      opt1: "فتح الرابط مباشرة",
      opt2: "تحميل المرفق ثم الفحص لاحقًا",
      opt3: "التحقق من المرسل والرابط قبل التفاعل",
      correctMsg: "إجابة صحيحة! التحقق من المرسل هو دائماً الخطوة الأفضل.",
      wrongMsg: "إجابة خاطئة. اتخاذ إجراءات فورية مثل فتح الروابط أو تحميل المرفقات قد يعرضك للخطر.",
      checkBtn: "تحقق من الإجابة",
    },
    hub: {
      title: "مركز المعرفة",
      a1: "رفع النضج السيبراني دون فقدان التركيز على الامتثال",
      a2: "التحول الآمن وبناء ثقافة رقمية واعية داخل الجهات",
      readMore: "اقرأ المقال",
    },
    about: {
      title: "منصة تنمو بخبرة ورؤية",
      desc: "نحن ملتزمون ببناء حضور قوي في التوعية بالأمن السيبراني والخدمات الاستشارية الاحترافية. رؤيتنا هي ضمان بيئات رقمية آمنة للمنظمات من خلال التعليم المستمر، والامتثال الاستراتيجي، والتخفيف من المخاطر.",
    },
    contact: {
      title: "تواصل معنا",
      fname: "الاسم الأول",
      lname: "الاسم الأخير",
      email: "البريد الإلكتروني",
      phone: "رقم الهاتف",
      type: "نوع الاستفسار",
      msg: "تفاصيل الرسالة",
      submit: "إرسال الرسالة",
      types: {
        t1: "استشارة",
        t2: "تصميم محتوى أو بوستر",
        t3: "استبيان أو اختبار",
        t4: "خدمة أخرى",
      },
      placeholderType: "اختر نوع الاستفسار",
      successTitle: "تم الإرسال بنجاح",
      successDesc: "شكرًا لتواصلك معنا. سنقوم بالرد في أقرب وقت.",
    },
    footer: {
      newsletterTitle: "اشترك في النشرة الإخبارية",
      newsletterSub: "اشتراك",
      linksTitle: "روابط سريعة",
      contactTitle: "تواصل معنا",
      rights: "© 2024 كن نبيه للأمن السيبراني. جميع الحقوق محفوظة.",
    },
  },
};

type Translations = typeof translations.en;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  isRtl: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [language]);

  const value = {
    language,
    setLanguage,
    t: translations[language],
    isRtl: language === "ar",
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
