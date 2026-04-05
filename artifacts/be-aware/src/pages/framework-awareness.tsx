import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft, ArrowRight, X, Clock, BarChart2, BookOpen,
  CheckCircle, ChevronRight, Star, Sparkles, CalendarCheck,
  GraduationCap, Layers, ShieldCheck, Filter,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.07 } } };

type Level = "Beginner" | "Intermediate" | "Advanced";
type FrameworkKey = "nca" | "sdaia" | "iso" | "sama";

interface Module {
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
}

interface Course {
  id: string;
  framework: FrameworkKey;
  nameEn: string;
  nameAr: string;
  fullNameEn: string;
  fullNameAr: string;
  shortDescEn: string;
  shortDescAr: string;
  descEn: string;
  descAr: string;
  learnEn: string[];
  learnAr: string[];
  duration: string;
  level: Level;
  modules: Module[];
  popular?: boolean;
  recommended?: boolean;
}

const COURSES: Course[] = [
  // ── NCA ──────────────────────────────────────────────────────────────────
  {
    id: "nca-ecc",
    framework: "nca",
    nameEn: "ECC",
    nameAr: "ECC",
    fullNameEn: "Essential Cybersecurity Controls",
    fullNameAr: "الضوابط الأساسية للأمن السيبراني",
    shortDescEn: "Master the NCA's foundational cybersecurity controls for Saudi organizations.",
    shortDescAr: "أتقن الضوابط الأساسية للأمن السيبراني الصادرة عن الهيئة الوطنية للأمن السيبراني.",
    descEn: "The Essential Cybersecurity Controls (ECC) is NCA's flagship framework, establishing the minimum cybersecurity requirements for all government and critical national infrastructure entities in Saudi Arabia. This course takes you from understanding the structure of the 29 main controls to implementing them in your organization.",
    descAr: "تُعدّ الضوابط الأساسية للأمن السيبراني (ECC) الإطار الرئيسي للهيئة الوطنية للأمن السيبراني، وتُحدد الحد الأدنى من متطلبات الأمن السيبراني لجميع الجهات الحكومية والبنية التحتية الحيوية في المملكة العربية السعودية.",
    learnEn: [
      "Structure and scope of ECC's 29 main controls",
      "Mapping controls to organizational functions",
      "Conducting ECC gap assessments",
      "Building an ECC compliance roadmap",
      "Preparing for NCA audit and review cycles",
    ],
    learnAr: [
      "هيكل ونطاق الضوابط الـ29 الأساسية في ECC",
      "تعيين الضوابط على وظائف المنظمة",
      "إجراء تقييمات الفجوات وفق ECC",
      "بناء خارطة طريق الامتثال لـ ECC",
      "الاستعداد لدورات التدقيق والمراجعة من قِبل الهيئة",
    ],
    duration: "3 hours",
    level: "Intermediate",
    popular: true,
    recommended: true,
    modules: [
      { titleEn: "Introduction to NCA & ECC", titleAr: "مقدمة عن الهيئة وإطار ECC", descEn: "Overview of NCA's mandate and the ECC regulatory context.", descAr: "نظرة عامة على مهام الهيئة والسياق التنظيمي لـ ECC." },
      { titleEn: "The 29 Control Domains", titleAr: "مجالات الضوابط الـ29", descEn: "Deep dive into each control domain: governance, risk, operations, and more.", descAr: "تعمق في كل مجال من مجالات الضبط: الحوكمة والمخاطر والعمليات وغيرها." },
      { titleEn: "Gap Assessment Methodology", titleAr: "منهجية تقييم الفجوات", descEn: "How to assess current controls and quantify compliance gaps.", descAr: "كيفية تقييم الضوابط الحالية وقياس فجوات الامتثال." },
      { titleEn: "Implementation Roadmap", titleAr: "خارطة طريق التطبيق", descEn: "Phased approach to achieving full ECC compliance.", descAr: "نهج تدريجي لتحقيق الامتثال الكامل لـ ECC." },
      { titleEn: "Audit Readiness & Reporting", titleAr: "الاستعداد للتدقيق والتقارير", descEn: "Preparing evidence packages and engaging with NCA reviews.", descAr: "إعداد حزم الأدلة والتعامل مع مراجعات الهيئة." },
    ],
  },
  {
    id: "nca-dcc",
    framework: "nca",
    nameEn: "DCC",
    nameAr: "DCC",
    fullNameEn: "Data Cybersecurity Controls",
    fullNameAr: "ضوابط البيانات للأمن السيبراني",
    shortDescEn: "Data protection and classification requirements under NCA's DCC standard.",
    shortDescAr: "متطلبات حماية البيانات وتصنيفها وفق معيار DCC الصادر عن الهيئة الوطنية.",
    descEn: "NCA's Data Cybersecurity Controls (DCC) provides a comprehensive framework for protecting organizational data throughout its lifecycle. This course covers classification, handling, protection, and breach response — with practical mapping to PDPL requirements.",
    descAr: "يوفر معيار ضوابط البيانات للأمن السيبراني (DCC) إطاراً شاملاً لحماية بيانات المنظمة طوال دورة حياتها.",
    learnEn: [
      "Data classification tiers and labeling",
      "Data lifecycle protection controls",
      "Storage, transit, and disposal security",
      "Breach detection and notification procedures",
      "Alignment between DCC and PDPL obligations",
    ],
    learnAr: [
      "مستويات تصنيف البيانات والتسمية",
      "ضوابط حماية دورة حياة البيانات",
      "أمان التخزين والنقل والتخلص",
      "إجراءات الكشف عن الاختراق والإخطار",
      "التوافق بين DCC وإلزامات نظام PDPL",
    ],
    duration: "2.5 hours",
    level: "Intermediate",
    modules: [
      { titleEn: "Data Classification Framework", titleAr: "إطار تصنيف البيانات", descEn: "Establishing a consistent classification taxonomy across your organization.", descAr: "إنشاء تصنيف موحد للبيانات عبر المنظمة." },
      { titleEn: "Data Lifecycle Controls", titleAr: "ضوابط دورة حياة البيانات", descEn: "Protecting data from creation through secure deletion.", descAr: "حماية البيانات من الإنشاء حتى الحذف الآمن." },
      { titleEn: "Breach Response Procedures", titleAr: "إجراءات الاستجابة للخروقات", descEn: "Detection, containment, notification, and post-incident review.", descAr: "الكشف والاحتواء والإخطار والمراجعة بعد الحادثة." },
      { titleEn: "PDPL Alignment", titleAr: "التوافق مع نظام PDPL", descEn: "Mapping DCC controls to Saudi PDPL compliance obligations.", descAr: "ربط ضوابط DCC بالتزامات الامتثال لنظام PDPL." },
    ],
  },
  {
    id: "nca-ccc",
    framework: "nca",
    nameEn: "CCC",
    nameAr: "CCC",
    fullNameEn: "Cloud Cybersecurity Controls",
    fullNameAr: "ضوابط الأمن السيبراني للحوسبة السحابية",
    shortDescEn: "Cybersecurity requirements for cloud service providers and consumers in Saudi Arabia.",
    shortDescAr: "متطلبات الأمن السيبراني لمزودي وعملاء الخدمات السحابية في المملكة.",
    descEn: "With cloud adoption accelerating across Saudi Arabia, the NCA Cloud Cybersecurity Controls (CCC) define mandatory requirements for organizations using or providing cloud services. This course covers risk management, data sovereignty, vendor assessment, and cloud-specific incident response.",
    descAr: "مع تسارع اعتماد الحوسبة السحابية في المملكة، تُحدد ضوابط CCC المتطلبات الإلزامية للمنظمات التي تستخدم أو تقدم الخدمات السحابية.",
    learnEn: [
      "Cloud service models (IaaS, PaaS, SaaS) and shared responsibility",
      "NCA CCC control categories and requirements",
      "Cloud provider assessment and due diligence",
      "Data residency and sovereignty obligations",
      "Cloud-specific incident detection and response",
    ],
    learnAr: [
      "نماذج الخدمة السحابية والمسؤولية المشتركة",
      "فئات ومتطلبات ضوابط NCA CCC",
      "تقييم مزودي الخدمة السحابية وإجراء العناية الواجبة",
      "إلزامات إقامة البيانات وسيادتها",
      "الكشف عن الحوادث السحابية والاستجابة لها",
    ],
    duration: "3.5 hours",
    level: "Advanced",
    modules: [
      { titleEn: "Cloud Risk Fundamentals", titleAr: "أساسيات المخاطر السحابية", descEn: "Understanding unique risks in cloud environments versus on-premise.", descAr: "فهم المخاطر الخاصة في البيئات السحابية مقارنة بالبيئات المحلية." },
      { titleEn: "CCC Control Categories", titleAr: "فئات ضوابط CCC", descEn: "Detailed walkthrough of all CCC control domains.", descAr: "شرح تفصيلي لجميع مجالات ضوابط CCC." },
      { titleEn: "Provider Assessment", titleAr: "تقييم المزودين", descEn: "Questionnaires, certifications, and SLA security clauses.", descAr: "الاستبيانات والشهادات وبنود أمان اتفاقيات الخدمة." },
      { titleEn: "Data Sovereignty & Residency", titleAr: "سيادة البيانات وإقامتها", descEn: "Ensuring compliance with Saudi data localization requirements.", descAr: "ضمان الامتثال لمتطلبات توطين البيانات في المملكة." },
      { titleEn: "Cloud Incident Response", titleAr: "الاستجابة للحوادث السحابية", descEn: "Playbooks for cloud breaches, misconfigurations, and data exposure.", descAr: "دليل الاستجابة لخروقات السحابة والتكوينات الخاطئة وتسرب البيانات." },
    ],
  },
  {
    id: "nca-tcc",
    framework: "nca",
    nameEn: "TCC",
    nameAr: "TCC",
    fullNameEn: "Telework Cybersecurity Controls",
    fullNameAr: "ضوابط الأمن السيبراني للعمل عن بُعد",
    shortDescEn: "Securing remote work environments under NCA's Telework Cybersecurity Controls.",
    shortDescAr: "تأمين بيئات العمل عن بُعد وفق ضوابط الأمن السيبراني للعمل عن بُعد.",
    descEn: "Remote work is now a permanent fixture in Saudi workplaces. The NCA Telework Cybersecurity Controls provide the security baseline for protecting employees, devices, and organizational data outside the corporate perimeter.",
    descAr: "أصبح العمل عن بُعد سمة دائمة في بيئات العمل السعودية. تُوفر ضوابط TCC خط الأمان الأساسي لحماية الموظفين والأجهزة وبيانات المنظمة خارج المحيط المؤسسي.",
    learnEn: [
      "Secure remote access architecture (VPN, zero-trust)",
      "Endpoint security for remote devices",
      "TCC policy requirements for employees and managers",
      "Monitoring and logging in remote environments",
      "Incident handling for remote work scenarios",
    ],
    learnAr: [
      "هندسة الوصول الآمن عن بُعد (VPN والثقة الصفرية)",
      "أمان الأجهزة الطرفية للعمل عن بُعد",
      "متطلبات سياسة TCC للموظفين والمديرين",
      "المراقبة والتسجيل في بيئات العمل عن بُعد",
      "التعامل مع الحوادث في سيناريوهات العمل عن بُعد",
    ],
    duration: "1.5 hours",
    level: "Beginner",
    modules: [
      { titleEn: "Remote Work Risk Landscape", titleAr: "مشهد مخاطر العمل عن بُعد", descEn: "Common threats targeting remote workers and home environments.", descAr: "التهديدات الشائعة التي تستهدف العاملين عن بُعد والبيئات المنزلية." },
      { titleEn: "TCC Requirements Deep-Dive", titleAr: "تعمق في متطلبات TCC", descEn: "Control-by-control review of NCA's telework requirements.", descAr: "مراجعة ضابطاً بضابط لمتطلبات العمل عن بُعد الصادرة عن الهيئة." },
      { titleEn: "Secure Endpoint Setup", titleAr: "إعداد نقاط النهاية الآمنة", descEn: "Practical checklist for hardening remote devices.", descAr: "قائمة عملية لتعزيز أمان الأجهزة البعيدة." },
    ],
  },
  {
    id: "nca-otcc",
    framework: "nca",
    nameEn: "OTCC",
    nameAr: "OTCC",
    fullNameEn: "Operational Technology Cybersecurity Controls",
    fullNameAr: "ضوابط الأمن السيبراني لتقنية التشغيل",
    shortDescEn: "Protecting industrial and OT environments under NCA's critical infrastructure standards.",
    shortDescAr: "حماية البيئات الصناعية وتقنية التشغيل وفق معايير البنية التحتية الحيوية للهيئة.",
    descEn: "Operational Technology environments — from power grids to oil & gas — represent Saudi Arabia's most critical infrastructure. The NCA OTCC controls address the unique cybersecurity challenges of ICS, SCADA, and industrial networks where safety and uptime are paramount.",
    descAr: "تُمثل بيئات تقنية التشغيل — من شبكات الكهرباء إلى النفط والغاز — أكثر البنى التحتية حيوية في المملكة. تعالج ضوابط OTCC التحديات الأمنية الفريدة لأنظمة ICS وSCADA والشبكات الصناعية.",
    learnEn: [
      "OT/ICS cybersecurity fundamentals and unique challenges",
      "OTCC control domains and compliance mapping",
      "OT network segmentation and DMZ design",
      "Industrial protocol security (Modbus, DNP3, OPC)",
      "Incident response for OT environments",
    ],
    learnAr: [
      "أساسيات أمن تقنيات OT/ICS وتحدياتها الفريدة",
      "مجالات ضوابط OTCC وربطها بالامتثال",
      "تجزئة شبكات OT وتصميم منطقة DMZ",
      "أمان البروتوكولات الصناعية (Modbus وDNP3 وOPC)",
      "الاستجابة للحوادث في بيئات تقنية التشغيل",
    ],
    duration: "4 hours",
    level: "Advanced",
    recommended: true,
    modules: [
      { titleEn: "OT Security Fundamentals", titleAr: "أساسيات أمن تقنية التشغيل", descEn: "How OT differs from IT security and why traditional controls fall short.", descAr: "كيف يختلف أمن OT عن أمن IT ولماذا تقصر الضوابط التقليدية." },
      { titleEn: "OTCC Control Domains", titleAr: "مجالات ضوابط OTCC", descEn: "Step-by-step review of each OTCC domain and sub-controls.", descAr: "مراجعة خطوة بخطوة لكل مجال من مجالات OTCC وضوابطه الفرعية." },
      { titleEn: "Network Architecture & Segmentation", titleAr: "هندسة الشبكة والتجزئة", descEn: "Purdue model, DMZ design, and OT/IT boundary protection.", descAr: "نموذج Purdue وتصميم DMZ وحماية الحدود بين OT وIT." },
      { titleEn: "Industrial Protocol Security", titleAr: "أمان البروتوكولات الصناعية", descEn: "Securing legacy and modern industrial communication protocols.", descAr: "تأمين بروتوكولات الاتصالات الصناعية القديمة والحديثة." },
      { titleEn: "OT Incident Response", titleAr: "الاستجابة لحوادث تقنية التشغيل", descEn: "Playbooks that prioritize safety, availability, and recovery.", descAr: "دليل الاستجابة الذي يُعطي الأولوية للسلامة والتوفر والتعافي." },
    ],
  },

  // ── SDAIA ─────────────────────────────────────────────────────────────────
  {
    id: "sdaia-pdpl",
    framework: "sdaia",
    nameEn: "PDPL",
    nameAr: "PDPL",
    fullNameEn: "Personal Data Protection Law",
    fullNameAr: "نظام حماية البيانات الشخصية",
    shortDescEn: "Saudi Arabia's data privacy law — obligations, rights, and compliance for organizations.",
    shortDescAr: "نظام خصوصية البيانات في المملكة — الالتزامات والحقوق والامتثال للمنظمات.",
    descEn: "Saudi Arabia's Personal Data Protection Law (PDPL), overseen by SDAIA, introduces sweeping obligations for any organization that collects or processes personal data of Saudi residents. This course covers every obligation — from lawful basis to cross-border transfers — in practical, actionable terms.",
    descAr: "يُفرض نظام حماية البيانات الشخصية (PDPL) الخاضع لإشراف SDAIA التزامات واسعة النطاق على أي منظمة تجمع أو تعالج البيانات الشخصية لمقيمي المملكة.",
    learnEn: [
      "PDPL scope, key definitions, and lawful bases for processing",
      "Data subject rights: access, correction, deletion, portability",
      "Controller and processor obligations",
      "Consent management and legitimate interest",
      "Cross-border data transfer restrictions",
      "SDAIA enforcement, penalties, and grace periods",
    ],
    learnAr: [
      "نطاق PDPL والتعريفات الأساسية والأسس القانونية للمعالجة",
      "حقوق أصحاب البيانات: الوصول والتصحيح والحذف والنقل",
      "التزامات المتحكمين والمعالجين",
      "إدارة الموافقة والمصلحة المشروعة",
      "قيود نقل البيانات عبر الحدود",
      "تطبيق SDAIA والعقوبات وفترات السماح",
    ],
    duration: "2 hours",
    level: "Beginner",
    popular: true,
    recommended: true,
    modules: [
      { titleEn: "PDPL Overview & Scope", titleAr: "نظرة عامة على PDPL ونطاقه", descEn: "Who the law applies to, what data it covers, and its regulatory structure.", descAr: "من يسري عليه النظام وما البيانات التي يشملها وهيكله التنظيمي." },
      { titleEn: "Lawful Basis for Processing", titleAr: "الأساس القانوني للمعالجة", descEn: "Consent, contract, legal obligation, vital interests, and legitimate purpose.", descAr: "الموافقة والعقد والالتزام القانوني والمصالح الحيوية والغرض المشروع." },
      { titleEn: "Data Subject Rights", titleAr: "حقوق أصحاب البيانات", descEn: "How to handle access requests, corrections, deletions, and objections.", descAr: "كيفية التعامل مع طلبات الاطلاع والتصحيح والحذف والاعتراض." },
      { titleEn: "Organizational Obligations", titleAr: "الالتزامات التنظيمية", descEn: "Policies, records of processing, DPIAs, and DPO requirements.", descAr: "السياسات وسجلات المعالجة ومتطلبات تقييم تأثير حماية البيانات." },
      { titleEn: "Enforcement & Penalties", titleAr: "التطبيق والعقوبات", descEn: "SDAIA's enforcement powers, fine structure, and compliance timeline.", descAr: "صلاحيات SDAIA التنفيذية وهيكل الغرامات والجدول الزمني للامتثال." },
    ],
  },

  // ── ISO ───────────────────────────────────────────────────────────────────
  {
    id: "iso-27001",
    framework: "iso",
    nameEn: "ISO 27001",
    nameAr: "ISO 27001",
    fullNameEn: "Information Security Management System",
    fullNameAr: "نظام إدارة أمن المعلومات",
    shortDescEn: "The global standard for establishing and certifying an ISMS — from gap to certification.",
    shortDescAr: "المعيار العالمي لإنشاء نظام إدارة أمن المعلومات والحصول على شهادة الاعتماد.",
    descEn: "ISO/IEC 27001 is the world's most recognized information security standard. This course takes you end-to-end through establishing, implementing, maintaining, and certifying an Information Security Management System — from initial scoping through a successful Stage 2 audit.",
    descAr: "يُعدّ ISO/IEC 27001 أشهر معيار لأمن المعلومات في العالم. يأخذك هذا الكورس من البداية إلى النهاية عبر مراحل إنشاء نظام إدارة أمن المعلومات وتطبيقه والمحافظة عليه والحصول على شهادة الاعتماد.",
    learnEn: [
      "ISMS scope definition and context of the organization",
      "Risk assessment and risk treatment methodology (ISO 27005)",
      "Statement of Applicability and Annex A controls",
      "Internal audit and management review process",
      "Stage 1 and Stage 2 certification audit preparation",
      "Continual improvement and surveillance audits",
    ],
    learnAr: [
      "تحديد نطاق نظام ISMS وسياق المنظمة",
      "منهجية تقييم المخاطر ومعالجتها (ISO 27005)",
      "بيان قابلية التطبيق وضوابط الملحق A",
      "عملية التدقيق الداخلي ومراجعة الإدارة",
      "الاستعداد لتدقيق الاعتماد المرحلة الأولى والثانية",
      "التحسين المستمر وعمليات تدقيق المراقبة",
    ],
    duration: "5 hours",
    level: "Intermediate",
    popular: true,
    recommended: true,
    modules: [
      { titleEn: "ISO 27001 Overview & Clauses 4–6", titleAr: "نظرة عامة وبنود 4 إلى 6", descEn: "Understanding context, leadership, and planning requirements.", descAr: "فهم السياق والقيادة ومتطلبات التخطيط." },
      { titleEn: "Risk Assessment (Clauses 6 & 8)", titleAr: "تقييم المخاطر (البنود 6 و8)", descEn: "Risk identification, analysis, evaluation, and treatment plans.", descAr: "تحديد المخاطر وتحليلها وتقييمها وخطط المعالجة." },
      { titleEn: "Annex A Controls Deep-Dive", titleAr: "تعمق في ضوابط الملحق A", descEn: "All 93 controls organized across 4 themes — practical implementation guidance.", descAr: "الـ93 ضابطاً منظمة في 4 محاور — إرشادات التطبيق العملي." },
      { titleEn: "Internal Audit & Management Review", titleAr: "التدقيق الداخلي ومراجعة الإدارة", descEn: "Planning and executing internal audits and management review meetings.", descAr: "تخطيط وتنفيذ عمليات التدقيق الداخلي واجتماعات مراجعة الإدارة." },
      { titleEn: "Certification Audit Preparation", titleAr: "الاستعداد لتدقيق الاعتماد", descEn: "Stage 1 & 2 audit process, evidence preparation, and nonconformity handling.", descAr: "عملية التدقيق في المرحلتين الأولى والثانية وإعداد الأدلة والتعامل مع عدم المطابقة." },
    ],
  },
  {
    id: "iso-27002",
    framework: "iso",
    nameEn: "ISO 27002",
    nameAr: "ISO 27002",
    fullNameEn: "Information Security Controls",
    fullNameAr: "ضوابط أمن المعلومات",
    shortDescEn: "Detailed implementation guidance for all 93 information security controls.",
    shortDescAr: "إرشادات تفصيلية لتطبيق الضوابط الـ93 لأمن المعلومات.",
    descEn: "ISO/IEC 27002 is the companion code of practice to ISO 27001, providing detailed guidance on selecting, implementing, and managing information security controls. This advanced course explores each control theme: organizational, people, physical, and technological.",
    descAr: "يُعدّ ISO/IEC 27002 دليل الممارسة المرافق لـ ISO 27001، ويوفر إرشادات تفصيلية لاختيار ضوابط أمن المعلومات وتطبيقها وإدارتها.",
    learnEn: [
      "ISO 27002:2022 structure — 4 themes and 11 attributes",
      "Organizational controls: policies, roles, supplier security",
      "People controls: screening, training, disciplinary process",
      "Physical controls: perimeter, equipment, clear desk policy",
      "Technological controls: IAM, threat intelligence, logging, cryptography",
    ],
    learnAr: [
      "هيكل ISO 27002:2022 — 4 محاور و11 سمة",
      "الضوابط التنظيمية: السياسات والأدوار وأمان الموردين",
      "ضوابط الأفراد: الفحص والتدريب والإجراءات التأديبية",
      "الضوابط المادية: المحيط والمعدات وسياسة المكتب النظيف",
      "الضوابط التكنولوجية: IAM وذكاء التهديدات والتسجيل والتشفير",
    ],
    duration: "4 hours",
    level: "Advanced",
    modules: [
      { titleEn: "The 2022 Restructure & Attribute Tagging", titleAr: "إعادة الهيكلة 2022 ووسم السمات", descEn: "How 27002:2022 reorganized controls and introduced the attribute tagging system.", descAr: "كيف أعادت 27002:2022 تنظيم الضوابط وأدخلت نظام وسم السمات." },
      { titleEn: "Organizational Controls (Sec 5)", titleAr: "الضوابط التنظيمية (القسم 5)", descEn: "37 controls covering governance, roles, assets, and supplier relationships.", descAr: "37 ضابطاً تغطي الحوكمة والأدوار والأصول وعلاقات الموردين." },
      { titleEn: "People Controls (Sec 6)", titleAr: "ضوابط الأفراد (القسم 6)", descEn: "8 controls for the human dimension of information security.", descAr: "8 ضوابط للبعد الإنساني في أمن المعلومات." },
      { titleEn: "Physical Controls (Sec 7)", titleAr: "الضوابط المادية (القسم 7)", descEn: "14 controls for securing physical spaces, equipment, and media.", descAr: "14 ضابطاً لتأمين المساحات المادية والمعدات والوسائط." },
      { titleEn: "Technological Controls (Sec 8)", titleAr: "الضوابط التكنولوجية (القسم 8)", descEn: "34 controls spanning IAM, cryptography, logging, and vulnerability management.", descAr: "34 ضابطاً تشمل IAM والتشفير والتسجيل وإدارة الثغرات." },
    ],
  },

  // ── SAMA ──────────────────────────────────────────────────────────────────
  {
    id: "sama-csf",
    framework: "sama",
    nameEn: "CSF",
    nameAr: "CSF",
    fullNameEn: "Cybersecurity Framework",
    fullNameAr: "إطار الأمن السيبراني",
    shortDescEn: "SAMA's comprehensive cybersecurity framework for Saudi financial institutions.",
    shortDescAr: "الإطار الشامل للأمن السيبراني الصادر عن مؤسسة النقد العربي السعودي للمؤسسات المالية.",
    descEn: "SAMA's Cybersecurity Framework is mandatory for all SAMA-regulated entities — banks, insurance companies, and financial market infrastructure. This course covers the framework's five domains, maturity model, and compliance assessment process used by SAMA examiners.",
    descAr: "يُعدّ إطار الأمن السيبراني الصادر عن مؤسسة النقد إلزامياً لجميع الجهات الخاضعة لإشرافها. يغطي هذا الكورس المجالات الخمسة للإطار ونموذج النضج وعملية تقييم الامتثال.",
    learnEn: [
      "SAMA CSF structure: 5 domains and 49 sub-domains",
      "Maturity model: Initial, Developing, Defined, Managed, Optimizing",
      "Self-assessment methodology and scoring",
      "Third-party vendor risk management requirements",
      "SAMA examination process and evidence expectations",
    ],
    learnAr: [
      "هيكل إطار SAMA CSF: 5 مجالات و49 نطاقاً فرعياً",
      "نموذج النضج: أولي، وقيد التطوير، ومُعرَّف، ومُدار، ومُحسَّن",
      "منهجية التقييم الذاتي والتقييم",
      "متطلبات إدارة مخاطر مزودي الطرف الثالث",
      "عملية فحص مؤسسة النقد وتوقعات الأدلة",
    ],
    duration: "3 hours",
    level: "Intermediate",
    popular: true,
    modules: [
      { titleEn: "SAMA CSF Overview", titleAr: "نظرة عامة على إطار SAMA CSF", descEn: "Scope, applicability, and relationship to other Saudi regulations.", descAr: "النطاق والتطبيق والعلاقة مع الأنظمة السعودية الأخرى." },
      { titleEn: "The 5 Domains", titleAr: "المجالات الخمسة", descEn: "Cybersecurity Leadership, Policies, Risk Management, Operations, and Resilience.", descAr: "القيادة السيبرانية والسياسات وإدارة المخاطر والعمليات والمرونة." },
      { titleEn: "Maturity Assessment", titleAr: "تقييم النضج", descEn: "How to score your organization on the 5-tier maturity model.", descAr: "كيفية تقييم مستوى نضج منظمتك على نموذج النضج ذي الخمسة مستويات." },
      { titleEn: "Third-Party Risk Controls", titleAr: "ضوابط مخاطر الطرف الثالث", descEn: "Vendor onboarding, ongoing monitoring, and exit requirements.", descAr: "إلحاق المورد والمراقبة المستمرة ومتطلبات الخروج." },
      { titleEn: "SAMA Examination Readiness", titleAr: "الاستعداد لفحص مؤسسة النقد", descEn: "Document package, walkthrough sessions, and common findings.", descAr: "حزمة المستندات وجلسات الإيضاح والنتائج الشائعة." },
    ],
  },
  {
    id: "sama-mvc",
    framework: "sama",
    nameEn: "MVC",
    nameAr: "MVC",
    fullNameEn: "Minimum Viable Cybersecurity Controls",
    fullNameAr: "الحد الأدنى من ضوابط الأمن السيبراني",
    shortDescEn: "Essential baseline controls for SAMA-regulated smaller and emerging financial entities.",
    shortDescAr: "الضوابط الأساسية للحد الأدنى للمؤسسات المالية الصغيرة والناشئة الخاضعة لإشراف مؤسسة النقد.",
    descEn: "SAMA's Minimum Viable Cybersecurity Controls provide a pragmatic, risk-proportionate baseline for smaller regulated entities who may not yet be ready for the full CSF. This course helps you implement the minimum requirements efficiently and build toward full compliance.",
    descAr: "يوفر إطار الحد الأدنى من ضوابط الأمن السيبراني الصادر عن مؤسسة النقد حداً أدنى عملياً يتناسب مع حجم المخاطر للجهات الخاضعة للإشراف الأصغر حجماً.",
    learnEn: [
      "MVC scope and which entities it applies to",
      "Minimum control categories and prioritization",
      "Risk-based implementation approach",
      "Building toward full SAMA CSF compliance",
      "Self-assessment template and reporting",
    ],
    learnAr: [
      "نطاق إطار MVC والجهات التي يسري عليها",
      "فئات الضوابط الدنيا وترتيب أولوياتها",
      "نهج التطبيق القائم على المخاطر",
      "التطور نحو الامتثال الكامل لإطار SAMA CSF",
      "نموذج التقييم الذاتي والتقارير",
    ],
    duration: "2 hours",
    level: "Beginner",
    modules: [
      { titleEn: "MVC Applicability & Scope", titleAr: "نطاق تطبيق إطار MVC", descEn: "Determining if MVC applies to your entity and what it requires.", descAr: "تحديد ما إذا كان إطار MVC ينطبق على جهتك وما يتطلبه." },
      { titleEn: "Priority Control Implementation", titleAr: "تطبيق الضوابط ذات الأولوية", descEn: "The highest-impact controls to implement first.", descAr: "أعلى الضوابط تأثيراً لتطبيقها أولاً." },
      { titleEn: "Path to Full CSF Compliance", titleAr: "مسار الامتثال الكامل لـ CSF", descEn: "Incremental steps to graduate from MVC to full SAMA CSF.", descAr: "خطوات تدريجية للانتقال من MVC إلى الامتثال الكامل لـ SAMA CSF." },
    ],
  },
  {
    id: "sama-crfr",
    framework: "sama",
    nameEn: "CRFR",
    nameAr: "CRFR",
    fullNameEn: "Cyber Resilience & Fraud Risk Framework",
    fullNameAr: "إطار المرونة السيبرانية ومخاطر الاحتيال",
    shortDescEn: "Building operational resilience and fraud risk defenses in financial services.",
    shortDescAr: "بناء المرونة التشغيلية ودفاعات مخاطر الاحتيال في الخدمات المالية.",
    descEn: "Cyber resilience goes beyond compliance — it's the ability to withstand, adapt to, and recover from cyber attacks while maintaining critical services. This course covers SAMA's resilience expectations alongside fraud risk controls, giving you a complete operational continuity toolkit.",
    descAr: "تتجاوز المرونة السيبرانية متطلبات الامتثال — فهي القدرة على تحمل الهجمات السيبرانية والتكيف معها والتعافي منها مع الحفاظ على الخدمات الحيوية.",
    learnEn: [
      "Cyber resilience vs. cybersecurity — key distinctions",
      "SAMA resilience expectations and testing requirements",
      "Business continuity and disaster recovery alignment",
      "Fraud risk typologies in financial services",
      "Detection and response playbooks for cyber-fraud events",
      "SAMA incident reporting obligations and timelines",
    ],
    learnAr: [
      "الفرق بين المرونة السيبرانية والأمن السيبراني",
      "توقعات مؤسسة النقد في مجال المرونة ومتطلبات الاختبار",
      "التوافق مع استمرارية الأعمال والتعافي من الكوارث",
      "أنواع مخاطر الاحتيال في الخدمات المالية",
      "أدلة الكشف والاستجابة لأحداث الاحتيال السيبراني",
      "التزامات وجداول زمنية لإبلاغ مؤسسة النقد عن الحوادث",
    ],
    duration: "3.5 hours",
    level: "Advanced",
    recommended: true,
    modules: [
      { titleEn: "Resilience Fundamentals", titleAr: "أساسيات المرونة", descEn: "What resilience means for financial institutions and SAMA's expectations.", descAr: "ما تعنيه المرونة للمؤسسات المالية وتوقعات مؤسسة النقد." },
      { titleEn: "Resilience Testing", titleAr: "اختبار المرونة", descEn: "Penetration testing, red team exercises, and business continuity drills.", descAr: "اختبار الاختراق وتمارين الفريق الأحمر وتدريبات استمرارية الأعمال." },
      { titleEn: "Fraud Risk Landscape", titleAr: "مشهد مخاطر الاحتيال", descEn: "Common fraud vectors in banking, payments, and digital channels.", descAr: "أكثر مسارات الاحتيال شيوعاً في الخدمات المصرفية والمدفوعات والقنوات الرقمية." },
      { titleEn: "Fraud Detection & Controls", titleAr: "الكشف عن الاحتيال وضوابطه", descEn: "Rule-based and behavioral analytics approaches to fraud prevention.", descAr: "مناهج قائمة على القواعد والتحليل السلوكي للوقاية من الاحتيال." },
      { titleEn: "SAMA Reporting & Obligations", titleAr: "إبلاغ مؤسسة النقد والالتزامات", descEn: "Incident classification, escalation windows, and regulatory filings.", descAr: "تصنيف الحوادث ونوافذ التصعيد والإيداعات التنظيمية." },
    ],
  },
];

const FRAMEWORKS: { key: FrameworkKey; nameEn: string; nameAr: string; descEn: string; descAr: string; colorClass: string; badgeBg: string }[] = [
  { key: "nca",   nameEn: "NCA",   nameAr: "الهيئة الوطنية",  descEn: "National Cybersecurity Authority",      descAr: "الهيئة الوطنية للأمن السيبراني",    colorClass: "bg-blue-600",   badgeBg: "bg-blue-50 text-blue-700 border-blue-200" },
  { key: "sdaia", nameEn: "SDAIA", nameAr: "سداية",            descEn: "Data & AI Authority",                  descAr: "هيئة البيانات والذكاء الاصطناعي",   colorClass: "bg-violet-600", badgeBg: "bg-violet-50 text-violet-700 border-violet-200" },
  { key: "iso",   nameEn: "ISO",   nameAr: "ISO",              descEn: "International Standards",              descAr: "المعايير الدولية",                   colorClass: "bg-indigo-600", badgeBg: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  { key: "sama",  nameEn: "SAMA",  nameAr: "ساما",             descEn: "Saudi Central Bank",                   descAr: "مؤسسة النقد العربي السعودي",         colorClass: "bg-emerald-600",badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
];

const LEVEL_COLORS: Record<Level, string> = {
  Beginner:     "bg-green-50 text-green-700 border border-green-200",
  Intermediate: "bg-amber-50 text-amber-700 border border-amber-200",
  Advanced:     "bg-rose-50  text-rose-700  border border-rose-200",
};

export default function FrameworkAwarenessPage() {
  const [, setLocation] = useLocation();
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";

  const [activeFramework, setActiveFramework] = useState<FrameworkKey>("nca");
  const [levelFilter, setLevelFilter] = useState<Level | "all">("all");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const lbl = {
    backHome:     isAr ? "الرئيسية" : "Back to Home",
    badge:        isAr ? "مجموعة الدورات التدريبية" : "Course Catalog",
    title:        isAr ? "التوعية بأطر الأمن السيبراني" : "Cybersecurity Framework Awareness",
    subtitle:     isAr
      ? "دورات تدريبية متخصصة تُترجم الأطر التنظيمية المعقدة — NCA وSDAIA وISO وSAMA — إلى محتوى قابل للتطبيق."
      : "Specialized courses that translate complex regulatory frameworks — NCA, SDAIA, ISO, and SAMA — into clear, actionable understanding.",
    filterLevel:  isAr ? "المستوى:" : "Level:",
    allLevels:    isAr ? "الكل" : "All",
    beginner:     isAr ? "مبتدئ" : "Beginner",
    intermediate: isAr ? "متوسط" : "Intermediate",
    advanced:     isAr ? "متقدم" : "Advanced",
    duration:     isAr ? "المدة" : "Duration",
    level:        isAr ? "المستوى" : "Level",
    whatYouLearn: isAr ? "ما ستتعلمه" : "What You'll Learn",
    modules:      isAr ? "المحاور" : "Modules",
    viewDetails:  isAr ? "التفاصيل" : "View Details",
    enroll:       isAr ? "سجّل الآن" : "Enroll",
    popular:      isAr ? "الأكثر طلباً" : "Popular",
    recommended:  isAr ? "موصى به" : "Recommended",
    noResults:    isAr ? "لا توجد دورات بهذا المستوى في هذا الإطار." : "No courses at this level for the selected framework.",
    close:        isAr ? "إغلاق" : "Close",
    outcomes:     isAr ? "مخرجات التعلم" : "Learning Outcomes",
    courseModules:isAr ? "محاور الدورة" : "Course Modules",
    bookSession:  isAr ? "احجز جلسة" : "Book a Session",
    fullTitle:    isAr ? "الدورة الكاملة" : "Full Course",
  };

  const levelOptions: { key: Level | "all"; label: string }[] = [
    { key: "all",          label: lbl.allLevels },
    { key: "Beginner",     label: lbl.beginner },
    { key: "Intermediate", label: lbl.intermediate },
    { key: "Advanced",     label: lbl.advanced },
  ];

  const filteredCourses = COURSES.filter(
    c => c.framework === activeFramework && (levelFilter === "all" || c.level === levelFilter),
  );

  const currentFw = FRAMEWORKS.find(f => f.key === activeFramework)!;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  return (
    <Layout>
      <div className={isRtl ? "rtl" : "ltr"}>

        {/* ── Hero ── */}
        <section className="relative bg-gradient-to-br from-[#0F4C81] via-[#1a3a6b] to-indigo-900 text-white py-24 overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <Button variant="ghost" onClick={() => setLocation("/")}
              className="text-white/70 hover:text-white hover:bg-white/10 rounded-full mb-8 gap-2">
              <BackIcon className="w-4 h-4" />
              {lbl.backHome}
            </Button>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/30 text-white/90 font-semibold text-sm mb-6">
              <GraduationCap className="w-4 h-4" />
              {lbl.badge}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-display mb-4 max-w-3xl">
              {lbl.title}
            </h1>
            <p className="text-white/70 text-lg max-w-2xl leading-relaxed">
              {lbl.subtitle}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {FRAMEWORKS.map(fw => (
                <div key={fw.key} className="flex items-center gap-1.5 bg-white/10 border border-white/20 px-3 py-1 rounded-full text-sm text-white/80">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isAr ? fw.nameAr : fw.nameEn}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Main Content ── */}
        <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50/30 min-h-[60vh]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

            {/* Framework Tabs */}
            <div className="flex flex-wrap gap-2">
              {FRAMEWORKS.map(fw => (
                <button
                  key={fw.key}
                  onClick={() => { setActiveFramework(fw.key); setLevelFilter("all"); }}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all duration-200 border ${
                    activeFramework === fw.key
                      ? `${fw.colorClass} text-white border-transparent shadow-md`
                      : "bg-white text-slate-600 border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]"
                  }`}
                >
                  {isAr ? fw.nameAr : fw.nameEn}
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${activeFramework === fw.key ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                    {COURSES.filter(c => c.framework === fw.key).length}
                  </span>
                </button>
              ))}
            </div>

            {/* Framework Description + Level Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">{isAr ? currentFw.descAr : currentFw.descEn}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <Filter className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs text-slate-400 font-medium">{lbl.filterLevel}</span>
                {levelOptions.map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setLevelFilter(key)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border ${
                      levelFilter === key
                        ? "bg-[#0F4C81] text-white border-[#0F4C81]"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Course Cards */}
            <AnimatePresence mode="wait">
              {filteredCourses.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="py-16 text-center text-slate-400 text-sm"
                >
                  {lbl.noResults}
                </motion.div>
              ) : (
                <motion.div
                  key={activeFramework + levelFilter}
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="grid sm:grid-cols-2 gap-5"
                >
                  {filteredCourses.map(course => (
                    <motion.div key={course.id} variants={fadeUp}>
                      <CourseCard
                        course={course}
                        isAr={isAr}
                        fw={currentFw}
                        lbl={lbl}
                        onViewDetails={() => setSelectedCourse(course)}
                        onEnroll={() => setLocation("/book-a-session")}
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </section>

        {/* ── Course Detail Modal ── */}
        <AnimatePresence>
          {selectedCourse && (
            <CourseDetailModal
              course={selectedCourse}
              isAr={isAr}
              isRtl={isRtl}
              fw={FRAMEWORKS.find(f => f.key === selectedCourse.framework)!}
              lbl={lbl}
              onClose={() => setSelectedCourse(null)}
              onEnroll={() => { setSelectedCourse(null); setLocation("/book-a-session"); }}
            />
          )}
        </AnimatePresence>

      </div>
    </Layout>
  );
}

// ── Course Card ──────────────────────────────────────────────────────────────
function CourseCard({
  course, isAr, fw, lbl, onViewDetails, onEnroll,
}: {
  course: Course;
  isAr: boolean;
  fw: typeof FRAMEWORKS[number];
  lbl: Record<string, string>;
  onViewDetails: () => void;
  onEnroll: () => void;
}) {
  return (
    <Card className="border border-slate-100 shadow-sm hover:shadow-md transition-all duration-200 rounded-3xl overflow-hidden group">
      <CardContent className="p-0">
        {/* Top accent bar */}
        <div className={`h-1 w-full ${fw.colorClass}`} />

        <div className="p-6 space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${fw.badgeBg}`}>
                  {isAr ? fw.nameAr : fw.nameEn}
                </span>
                {course.popular && (
                  <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    <Star className="w-2.5 h-2.5" /> {lbl.popular}
                  </span>
                )}
                {course.recommended && (
                  <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                    <Sparkles className="w-2.5 h-2.5" /> {lbl.recommended}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-slate-800 leading-tight">
                {course.nameEn}{" "}
                <span className="text-slate-400 font-medium text-sm">
                  — {isAr ? course.fullNameAr : course.fullNameEn}
                </span>
              </h3>
            </div>
          </div>

          {/* Short desc */}
          <p className="text-sm text-slate-500 leading-relaxed">
            {isAr ? course.shortDescAr : course.shortDescEn}
          </p>

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {course.duration}
            </span>
            <span className="flex items-center gap-1">
              <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${LEVEL_COLORS[course.level]}`}>
                {course.level === "Beginner" ? lbl.beginner : course.level === "Intermediate" ? lbl.intermediate : lbl.advanced}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              {course.modules.length} {isAr ? "محاور" : "modules"}
            </span>
          </div>

          {/* What you'll learn (preview — top 3) */}
          <div className="space-y-1.5">
            {(isAr ? course.learnAr : course.learnEn).slice(0, 3).map((item, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-slate-600">
                <CheckCircle className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
            {(isAr ? course.learnAr : course.learnEn).length > 3 && (
              <p className="text-[10px] text-slate-400 ps-5">
                +{(isAr ? course.learnAr : course.learnEn).length - 3} {isAr ? "المزيد" : "more"}
              </p>
            )}
          </div>

          {/* CTAs */}
          <div className="flex gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 rounded-xl text-xs border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]"
              onClick={onViewDetails}
            >
              <BookOpen className="w-3.5 h-3.5 me-1.5" />
              {lbl.viewDetails}
            </Button>
            <Button
              size="sm"
              className="flex-1 rounded-xl text-xs bg-[#0F4C81] hover:bg-[#0a3a6b] text-white"
              onClick={onEnroll}
            >
              <CalendarCheck className="w-3.5 h-3.5 me-1.5" />
              {lbl.enroll}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Course Detail Modal ──────────────────────────────────────────────────────
function CourseDetailModal({
  course, isAr, isRtl, fw, lbl, onClose, onEnroll,
}: {
  course: Course;
  isAr: boolean;
  isRtl: boolean;
  fw: typeof FRAMEWORKS[number];
  lbl: Record<string, string>;
  onClose: () => void;
  onEnroll: () => void;
}) {
  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
      />

      {/* Panel */}
      <motion.div
        className={`fixed inset-y-0 ${isRtl ? "left-0" : "right-0"} z-50 w-full max-w-xl bg-white shadow-2xl overflow-y-auto`}
        initial={{ x: isRtl ? "-100%" : "100%" }}
        animate={{ x: 0 }}
        exit={{ x: isRtl ? "-100%" : "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        {/* Sticky header */}
        <div className={`sticky top-0 z-10 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${fw.badgeBg}`}>
              {isAr ? fw.nameAr : fw.nameEn}
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${LEVEL_COLORS[course.level]}`}>
              {course.level === "Beginner" ? lbl.beginner : course.level === "Intermediate" ? lbl.intermediate : lbl.advanced}
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4 text-slate-600" />
          </button>
        </div>

        <div className="p-6 space-y-7">
          {/* Title */}
          <div>
            <div className={`w-12 h-1.5 rounded-full mb-4 ${fw.colorClass}`} />
            <h2 className="text-2xl font-bold text-slate-900 leading-snug">
              {course.nameEn}
            </h2>
            <p className="text-base text-slate-500 mt-1">
              {isAr ? course.fullNameAr : course.fullNameEn}
            </p>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Clock className="w-4 h-4 text-slate-400" />
              <span><span className="font-semibold">{course.duration}</span></span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Layers className="w-4 h-4 text-slate-400" />
              <span>{course.modules.length} {isAr ? "محاور" : "modules"}</span>
            </div>
            {course.popular && (
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                <Star className="w-3 h-3" /> {lbl.popular}
              </span>
            )}
            {course.recommended && (
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-3 h-3" /> {lbl.recommended}
              </span>
            )}
          </div>

          {/* Full description */}
          <div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {isAr ? course.descAr : course.descEn}
            </p>
          </div>

          {/* Learning Outcomes */}
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              {lbl.outcomes}
            </h3>
            <div className="space-y-2">
              {(isAr ? course.learnAr : course.learnEn).map((item, i) => (
                <div key={i} className="flex items-start gap-2.5 text-sm text-slate-600">
                  <ChevronRight className="w-4 h-4 text-[#0F4C81] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Modules */}
          <div>
            <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0F4C81]" />
              {lbl.courseModules}
            </h3>
            <div className="space-y-2">
              {course.modules.map((mod, i) => (
                <div key={i} className="flex gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="w-6 h-6 rounded-full bg-[#0F4C81]/10 text-[#0F4C81] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{isAr ? mod.titleAr : mod.titleEn}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{isAr ? mod.descAr : mod.descEn}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-3 pt-2 pb-4">
            <Button
              className="flex-1 rounded-2xl bg-[#0F4C81] hover:bg-[#0a3a6b] text-white gap-2"
              onClick={onEnroll}
            >
              <CalendarCheck className="w-4 h-4" />
              {lbl.enroll}
            </Button>
            <Button
              variant="outline"
              className="rounded-2xl border-slate-200 hover:border-[#0F4C81] hover:text-[#0F4C81]"
              onClick={onClose}
            >
              {lbl.close}
            </Button>
          </div>
        </div>
      </motion.div>
    </>
  );
}
