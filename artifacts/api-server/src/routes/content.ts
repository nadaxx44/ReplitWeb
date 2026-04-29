import { Router } from "express";
import { db } from "@workspace/db";
import { coursesTable, contentSurveysTable, contentSubmissionsTable, contentVersionsTable, courseSessionsTable, courseBookingsTable, courseEnrollmentsTable, paymentsTable, lmsCourseAccessRevocationsTable, surveySubmissionsTable, type InsertCourse } from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { requireAuth } from "../middlewares/requireAuth";
import { getAuth } from "@clerk/express";
import { clerkClient } from "@clerk/express";
import { eq, count, asc, desc, and, inArray, sql, or } from "drizzle-orm";
import { saveVersion } from "./approvals";

const router = Router();

// ── Seed Data ─────────────────────────────────────────────────────────────────
const DEFAULT_COURSES: Omit<InsertCourse, "sortOrder" | "isPublished">[] = [
  {
    framework: "nca", category: "ECC",
    nameEn: "ECC", nameAr: "ECC",
    fullNameEn: "Essential Cybersecurity Controls", fullNameAr: "الضوابط الأساسية للأمن السيبراني",
    shortDescEn: "Master the NCA's foundational cybersecurity controls for Saudi organizations.",
    shortDescAr: "أتقن الضوابط الأساسية للأمن السيبراني الصادرة عن الهيئة الوطنية للأمن السيبراني.",
    descEn: "The Essential Cybersecurity Controls (ECC) is NCA's flagship framework, establishing the minimum cybersecurity requirements for all government and critical national infrastructure entities in Saudi Arabia. This course takes you from understanding the structure of the 29 main controls to implementing them in your organization.",
    descAr: "تُعدّ الضوابط الأساسية للأمن السيبراني (ECC) الإطار الرئيسي للهيئة الوطنية، وتُحدد الحد الأدنى من متطلبات الأمن السيبراني لجميع الجهات الحكومية والبنية التحتية الحيوية في المملكة.",
    learnEn: ["Structure and scope of ECC's 29 main controls","Mapping controls to organizational functions","Conducting ECC gap assessments","Building an ECC compliance roadmap","Preparing for NCA audit and review cycles"],
    learnAr: ["هيكل ونطاق الضوابط الـ29 الأساسية في ECC","تعيين الضوابط على وظائف المنظمة","إجراء تقييمات الفجوات وفق ECC","بناء خارطة طريق الامتثال لـ ECC","الاستعداد لدورات التدقيق والمراجعة من قِبل الهيئة"],
    duration: "3 hours", level: "Intermediate", isPopular: true, isRecommended: true,
    modules: [
      { titleEn: "Introduction to NCA & ECC", titleAr: "مقدمة عن الهيئة وإطار ECC", descEn: "Overview of NCA's mandate and the ECC regulatory context.", descAr: "نظرة عامة على مهام الهيئة والسياق التنظيمي لـ ECC." },
      { titleEn: "The 29 Control Domains", titleAr: "مجالات الضوابط الـ29", descEn: "Deep dive into each control domain: governance, risk, operations, and more.", descAr: "تعمق في كل مجال من مجالات الضبط: الحوكمة والمخاطر والعمليات وغيرها." },
      { titleEn: "Gap Assessment Methodology", titleAr: "منهجية تقييم الفجوات", descEn: "How to assess current controls and quantify compliance gaps.", descAr: "كيفية تقييم الضوابط الحالية وقياس فجوات الامتثال." },
      { titleEn: "Implementation Roadmap", titleAr: "خارطة طريق التطبيق", descEn: "Phased approach to achieving full ECC compliance.", descAr: "نهج تدريجي لتحقيق الامتثال الكامل لـ ECC." },
      { titleEn: "Audit Readiness & Reporting", titleAr: "الاستعداد للتدقيق والتقارير", descEn: "Preparing evidence packages and engaging with NCA reviews.", descAr: "إعداد حزم الأدلة والتعامل مع مراجعات الهيئة." },
    ],
  },
  {
    framework: "nca", category: "DCC",
    nameEn: "DCC", nameAr: "DCC",
    fullNameEn: "Data Cybersecurity Controls", fullNameAr: "ضوابط البيانات للأمن السيبراني",
    shortDescEn: "Data protection and classification requirements under NCA's DCC standard.",
    shortDescAr: "متطلبات حماية البيانات وتصنيفها وفق معيار DCC الصادر عن الهيئة الوطنية.",
    descEn: "NCA's Data Cybersecurity Controls (DCC) provides a comprehensive framework for protecting organizational data throughout its lifecycle. This course covers classification, handling, protection, and breach response — with practical mapping to PDPL requirements.",
    descAr: "يوفر معيار ضوابط البيانات للأمن السيبراني (DCC) إطاراً شاملاً لحماية بيانات المنظمة طوال دورة حياتها.",
    learnEn: ["Data classification tiers and labeling","Data lifecycle protection controls","Storage, transit, and disposal security","Breach detection and notification procedures","Alignment between DCC and PDPL obligations"],
    learnAr: ["مستويات تصنيف البيانات والتسمية","ضوابط حماية دورة حياة البيانات","أمان التخزين والنقل والتخلص","إجراءات الكشف عن الاختراق والإخطار","التوافق بين DCC وإلزامات نظام PDPL"],
    duration: "2.5 hours", level: "Intermediate", isPopular: false, isRecommended: false,
    modules: [
      { titleEn: "Data Classification Framework", titleAr: "إطار تصنيف البيانات", descEn: "Establishing a consistent classification taxonomy across your organization.", descAr: "إنشاء تصنيف موحد للبيانات عبر المنظمة." },
      { titleEn: "Data Lifecycle Controls", titleAr: "ضوابط دورة حياة البيانات", descEn: "Protecting data from creation through secure deletion.", descAr: "حماية البيانات من الإنشاء حتى الحذف الآمن." },
      { titleEn: "Breach Response Procedures", titleAr: "إجراءات الاستجابة للخروقات", descEn: "Detection, containment, notification, and post-incident review.", descAr: "الكشف والاحتواء والإخطار والمراجعة بعد الحادثة." },
      { titleEn: "PDPL Alignment", titleAr: "التوافق مع نظام PDPL", descEn: "Mapping DCC controls to Saudi PDPL compliance obligations.", descAr: "ربط ضوابط DCC بالتزامات الامتثال لنظام PDPL." },
    ],
  },
  {
    framework: "nca", category: "CCC",
    nameEn: "CCC", nameAr: "CCC",
    fullNameEn: "Cloud Cybersecurity Controls", fullNameAr: "ضوابط الأمن السيبراني للحوسبة السحابية",
    shortDescEn: "Cybersecurity requirements for cloud service providers and consumers in Saudi Arabia.",
    shortDescAr: "متطلبات الأمن السيبراني لمزودي وعملاء الخدمات السحابية في المملكة.",
    descEn: "With cloud adoption accelerating across Saudi Arabia, the NCA Cloud Cybersecurity Controls (CCC) define mandatory requirements for organizations using or providing cloud services. This course covers risk management, data sovereignty, vendor assessment, and cloud-specific incident response.",
    descAr: "مع تسارع اعتماد الحوسبة السحابية في المملكة، تُحدد ضوابط CCC المتطلبات الإلزامية للمنظمات التي تستخدم أو تقدم الخدمات السحابية.",
    learnEn: ["Cloud service models and shared responsibility","NCA CCC control categories and requirements","Cloud provider assessment and due diligence","Data residency and sovereignty obligations","Cloud-specific incident detection and response"],
    learnAr: ["نماذج الخدمة السحابية والمسؤولية المشتركة","فئات ومتطلبات ضوابط NCA CCC","تقييم مزودي الخدمة السحابية وإجراء العناية الواجبة","إلزامات إقامة البيانات وسيادتها","الكشف عن الحوادث السحابية والاستجابة لها"],
    duration: "3.5 hours", level: "Advanced", isPopular: false, isRecommended: false,
    modules: [
      { titleEn: "Cloud Risk Fundamentals", titleAr: "أساسيات المخاطر السحابية", descEn: "Understanding unique risks in cloud environments versus on-premise.", descAr: "فهم المخاطر الخاصة في البيئات السحابية مقارنة بالبيئات المحلية." },
      { titleEn: "CCC Control Categories", titleAr: "فئات ضوابط CCC", descEn: "Detailed walkthrough of all CCC control domains.", descAr: "شرح تفصيلي لجميع مجالات ضوابط CCC." },
      { titleEn: "Provider Assessment", titleAr: "تقييم المزودين", descEn: "Questionnaires, certifications, and SLA security clauses.", descAr: "الاستبيانات والشهادات وبنود أمان اتفاقيات الخدمة." },
      { titleEn: "Data Sovereignty & Residency", titleAr: "سيادة البيانات وإقامتها", descEn: "Ensuring compliance with Saudi data localization requirements.", descAr: "ضمان الامتثال لمتطلبات توطين البيانات في المملكة." },
      { titleEn: "Cloud Incident Response", titleAr: "الاستجابة للحوادث السحابية", descEn: "Playbooks for cloud breaches, misconfigurations, and data exposure.", descAr: "دليل الاستجابة لخروقات السحابة والتكوينات الخاطئة وتسرب البيانات." },
    ],
  },
  {
    framework: "nca", category: "TCC",
    nameEn: "TCC", nameAr: "TCC",
    fullNameEn: "Telework Cybersecurity Controls", fullNameAr: "ضوابط الأمن السيبراني للعمل عن بُعد",
    shortDescEn: "Securing remote work environments under NCA's Telework Cybersecurity Controls.",
    shortDescAr: "تأمين بيئات العمل عن بُعد وفق ضوابط الأمن السيبراني للعمل عن بُعد.",
    descEn: "Remote work is now a permanent fixture in Saudi workplaces. The NCA Telework Cybersecurity Controls provide the security baseline for protecting employees, devices, and organizational data outside the corporate perimeter.",
    descAr: "أصبح العمل عن بُعد سمة دائمة في بيئات العمل السعودية. تُوفر ضوابط TCC خط الأمان الأساسي لحماية الموظفين والأجهزة وبيانات المنظمة خارج المحيط المؤسسي.",
    learnEn: ["Secure remote access architecture (VPN, zero-trust)","Endpoint security for remote devices","TCC policy requirements for employees and managers","Monitoring and logging in remote environments","Incident handling for remote work scenarios"],
    learnAr: ["هندسة الوصول الآمن عن بُعد (VPN والثقة الصفرية)","أمان الأجهزة الطرفية للعمل عن بُعد","متطلبات سياسة TCC للموظفين والمديرين","المراقبة والتسجيل في بيئات العمل عن بُعد","التعامل مع الحوادث في سيناريوهات العمل عن بُعد"],
    duration: "1.5 hours", level: "Beginner", isPopular: false, isRecommended: false,
    modules: [
      { titleEn: "Remote Work Risk Landscape", titleAr: "مشهد مخاطر العمل عن بُعد", descEn: "Common threats targeting remote workers and home environments.", descAr: "التهديدات الشائعة التي تستهدف العاملين عن بُعد والبيئات المنزلية." },
      { titleEn: "TCC Requirements Deep-Dive", titleAr: "تعمق في متطلبات TCC", descEn: "Control-by-control review of NCA's telework requirements.", descAr: "مراجعة ضابطاً بضابط لمتطلبات العمل عن بُعد الصادرة عن الهيئة." },
      { titleEn: "Secure Endpoint Setup", titleAr: "إعداد نقاط النهاية الآمنة", descEn: "Practical checklist for hardening remote devices.", descAr: "قائمة عملية لتعزيز أمان الأجهزة البعيدة." },
    ],
  },
  {
    framework: "nca", category: "OTCC",
    nameEn: "OTCC", nameAr: "OTCC",
    fullNameEn: "Operational Technology Cybersecurity Controls", fullNameAr: "ضوابط الأمن السيبراني لتقنية التشغيل",
    shortDescEn: "Protecting industrial and OT environments under NCA's critical infrastructure standards.",
    shortDescAr: "حماية البيئات الصناعية وتقنية التشغيل وفق معايير البنية التحتية الحيوية للهيئة.",
    descEn: "Operational Technology environments represent Saudi Arabia's most critical infrastructure. The NCA OTCC controls address the unique cybersecurity challenges of ICS, SCADA, and industrial networks where safety and uptime are paramount.",
    descAr: "تُمثل بيئات تقنية التشغيل أكثر البنى التحتية حيوية في المملكة. تعالج ضوابط OTCC التحديات الأمنية الفريدة لأنظمة ICS وSCADA والشبكات الصناعية.",
    learnEn: ["OT/ICS cybersecurity fundamentals and unique challenges","OTCC control domains and compliance mapping","OT network segmentation and DMZ design","Industrial protocol security (Modbus, DNP3, OPC)","Incident response for OT environments"],
    learnAr: ["أساسيات أمن تقنيات OT/ICS وتحدياتها الفريدة","مجالات ضوابط OTCC وربطها بالامتثال","تجزئة شبكات OT وتصميم منطقة DMZ","أمان البروتوكولات الصناعية","الاستجابة للحوادث في بيئات تقنية التشغيل"],
    duration: "4 hours", level: "Advanced", isPopular: false, isRecommended: true,
    modules: [
      { titleEn: "OT Security Fundamentals", titleAr: "أساسيات أمن تقنية التشغيل", descEn: "How OT differs from IT security and why traditional controls fall short.", descAr: "كيف يختلف أمن OT عن أمن IT ولماذا تقصر الضوابط التقليدية." },
      { titleEn: "OTCC Control Domains", titleAr: "مجالات ضوابط OTCC", descEn: "Step-by-step review of each OTCC domain and sub-controls.", descAr: "مراجعة خطوة بخطوة لكل مجال من مجالات OTCC وضوابطه الفرعية." },
      { titleEn: "Network Architecture & Segmentation", titleAr: "هندسة الشبكة والتجزئة", descEn: "Purdue model, DMZ design, and OT/IT boundary protection.", descAr: "نموذج Purdue وتصميم DMZ وحماية الحدود بين OT وIT." },
      { titleEn: "Industrial Protocol Security", titleAr: "أمان البروتوكولات الصناعية", descEn: "Securing legacy and modern industrial communication protocols.", descAr: "تأمين بروتوكولات الاتصالات الصناعية القديمة والحديثة." },
      { titleEn: "OT Incident Response", titleAr: "الاستجابة لحوادث تقنية التشغيل", descEn: "Playbooks that prioritize safety, availability, and recovery.", descAr: "دليل الاستجابة الذي يُعطي الأولوية للسلامة والتوفر والتعافي." },
    ],
  },
  {
    framework: "sdaia", category: "PDPL",
    nameEn: "PDPL", nameAr: "PDPL",
    fullNameEn: "Personal Data Protection Law", fullNameAr: "نظام حماية البيانات الشخصية",
    shortDescEn: "Saudi Arabia's data privacy law — obligations, rights, and compliance for organizations.",
    shortDescAr: "نظام خصوصية البيانات في المملكة — الالتزامات والحقوق والامتثال للمنظمات.",
    descEn: "Saudi Arabia's Personal Data Protection Law (PDPL), overseen by SDAIA, introduces sweeping obligations for any organization that collects or processes personal data of Saudi residents. This course covers every obligation in practical, actionable terms.",
    descAr: "يُفرض نظام حماية البيانات الشخصية (PDPL) الخاضع لإشراف SDAIA التزامات واسعة النطاق على أي منظمة تجمع أو تعالج البيانات الشخصية لمقيمي المملكة.",
    learnEn: ["PDPL scope, key definitions, and lawful bases for processing","Data subject rights: access, correction, deletion, portability","Controller and processor obligations","Consent management and legitimate interest","Cross-border data transfer restrictions","SDAIA enforcement, penalties, and grace periods"],
    learnAr: ["نطاق PDPL والتعريفات الأساسية والأسس القانونية للمعالجة","حقوق أصحاب البيانات: الوصول والتصحيح والحذف والنقل","التزامات المتحكمين والمعالجين","إدارة الموافقة والمصلحة المشروعة","قيود نقل البيانات عبر الحدود","تطبيق SDAIA والعقوبات وفترات السماح"],
    duration: "2 hours", level: "Beginner", isPopular: true, isRecommended: true,
    modules: [
      { titleEn: "PDPL Overview & Scope", titleAr: "نظرة عامة على PDPL ونطاقه", descEn: "Who the law applies to, what data it covers, and its regulatory structure.", descAr: "من يسري عليه النظام وما البيانات التي يشملها وهيكله التنظيمي." },
      { titleEn: "Lawful Basis for Processing", titleAr: "الأساس القانوني للمعالجة", descEn: "Consent, contract, legal obligation, vital interests, and legitimate purpose.", descAr: "الموافقة والعقد والالتزام القانوني والمصالح الحيوية والغرض المشروع." },
      { titleEn: "Data Subject Rights", titleAr: "حقوق أصحاب البيانات", descEn: "How to handle access requests, corrections, deletions, and objections.", descAr: "كيفية التعامل مع طلبات الاطلاع والتصحيح والحذف والاعتراض." },
      { titleEn: "Organizational Obligations", titleAr: "الالتزامات التنظيمية", descEn: "Policies, records of processing, DPIAs, and DPO requirements.", descAr: "السياسات وسجلات المعالجة ومتطلبات تقييم تأثير حماية البيانات." },
      { titleEn: "Enforcement & Penalties", titleAr: "التطبيق والعقوبات", descEn: "SDAIA's enforcement powers, fine structure, and compliance timeline.", descAr: "صلاحيات SDAIA التنفيذية وهيكل الغرامات والجدول الزمني للامتثال." },
    ],
  },
  {
    framework: "iso", category: "ISO 27001",
    nameEn: "ISO 27001", nameAr: "ISO 27001",
    fullNameEn: "Information Security Management System", fullNameAr: "نظام إدارة أمن المعلومات",
    shortDescEn: "The global standard for establishing and certifying an ISMS — from gap to certification.",
    shortDescAr: "المعيار العالمي لإنشاء نظام إدارة أمن المعلومات والحصول على شهادة الاعتماد.",
    descEn: "ISO/IEC 27001 is the world's most recognized information security standard. This course takes you end-to-end through establishing, implementing, maintaining, and certifying an Information Security Management System.",
    descAr: "يُعدّ ISO/IEC 27001 أشهر معيار لأمن المعلومات في العالم. يأخذك هذا الكورس من البداية إلى النهاية عبر مراحل إنشاء نظام إدارة أمن المعلومات وتطبيقه.",
    learnEn: ["ISMS scope definition and context of the organization","Risk assessment and risk treatment methodology (ISO 27005)","Statement of Applicability and Annex A controls","Internal audit and management review process","Stage 1 and Stage 2 certification audit preparation","Continual improvement and surveillance audits"],
    learnAr: ["تحديد نطاق نظام ISMS وسياق المنظمة","منهجية تقييم المخاطر ومعالجتها (ISO 27005)","بيان قابلية التطبيق وضوابط الملحق A","عملية التدقيق الداخلي ومراجعة الإدارة","الاستعداد لتدقيق الاعتماد المرحلة الأولى والثانية","التحسين المستمر وعمليات تدقيق المراقبة"],
    duration: "5 hours", level: "Intermediate", isPopular: true, isRecommended: true,
    modules: [
      { titleEn: "ISO 27001 Overview & Clauses 4–6", titleAr: "نظرة عامة وبنود 4 إلى 6", descEn: "Understanding context, leadership, and planning requirements.", descAr: "فهم السياق والقيادة ومتطلبات التخطيط." },
      { titleEn: "Risk Assessment (Clauses 6 & 8)", titleAr: "تقييم المخاطر (البنود 6 و8)", descEn: "Risk identification, analysis, evaluation, and treatment plans.", descAr: "تحديد المخاطر وتحليلها وتقييمها وخطط المعالجة." },
      { titleEn: "Annex A Controls Deep-Dive", titleAr: "تعمق في ضوابط الملحق A", descEn: "All 93 controls organized across 4 themes — practical implementation guidance.", descAr: "الـ93 ضابطاً منظمة في 4 محاور — إرشادات التطبيق العملي." },
      { titleEn: "Internal Audit & Management Review", titleAr: "التدقيق الداخلي ومراجعة الإدارة", descEn: "Planning and executing internal audits and management review meetings.", descAr: "تخطيط وتنفيذ عمليات التدقيق الداخلي واجتماعات مراجعة الإدارة." },
      { titleEn: "Certification Audit Preparation", titleAr: "الاستعداد لتدقيق الاعتماد", descEn: "Stage 1 & 2 audit process, evidence preparation, and nonconformity handling.", descAr: "عملية التدقيق في المرحلتين وإعداد الأدلة والتعامل مع عدم المطابقة." },
    ],
  },
  {
    framework: "iso", category: "ISO 27002",
    nameEn: "ISO 27002", nameAr: "ISO 27002",
    fullNameEn: "Information Security Controls", fullNameAr: "ضوابط أمن المعلومات",
    shortDescEn: "Detailed implementation guidance for all 93 information security controls.",
    shortDescAr: "إرشادات تفصيلية لتطبيق الضوابط الـ93 لأمن المعلومات.",
    descEn: "ISO/IEC 27002 is the companion code of practice to ISO 27001, providing detailed guidance on selecting, implementing, and managing information security controls. This advanced course explores each control theme: organizational, people, physical, and technological.",
    descAr: "يُعدّ ISO/IEC 27002 دليل الممارسة المرافق لـ ISO 27001، ويوفر إرشادات تفصيلية لاختيار ضوابط أمن المعلومات وتطبيقها وإدارتها.",
    learnEn: ["ISO 27002:2022 structure — 4 themes and 11 attributes","Organizational controls: policies, roles, supplier security","People controls: screening, training, disciplinary process","Physical controls: perimeter, equipment, clear desk policy","Technological controls: IAM, threat intelligence, logging, cryptography"],
    learnAr: ["هيكل ISO 27002:2022 — 4 محاور و11 سمة","الضوابط التنظيمية: السياسات والأدوار وأمان الموردين","ضوابط الأفراد: الفحص والتدريب والإجراءات التأديبية","الضوابط المادية: المحيط والمعدات وسياسة المكتب النظيف","الضوابط التكنولوجية: IAM وذكاء التهديدات والتسجيل والتشفير"],
    duration: "4 hours", level: "Advanced", isPopular: false, isRecommended: false,
    modules: [
      { titleEn: "The 2022 Restructure & Attribute Tagging", titleAr: "إعادة الهيكلة 2022 ووسم السمات", descEn: "How 27002:2022 reorganized controls and introduced the attribute tagging system.", descAr: "كيف أعادت 27002:2022 تنظيم الضوابط وأدخلت نظام وسم السمات." },
      { titleEn: "Organizational Controls (Sec 5)", titleAr: "الضوابط التنظيمية (القسم 5)", descEn: "37 controls covering governance, roles, assets, and supplier relationships.", descAr: "37 ضابطاً تغطي الحوكمة والأدوار والأصول وعلاقات الموردين." },
      { titleEn: "People Controls (Sec 6)", titleAr: "ضوابط الأفراد (القسم 6)", descEn: "8 controls for the human dimension of information security.", descAr: "8 ضوابط للبعد الإنساني في أمن المعلومات." },
      { titleEn: "Physical Controls (Sec 7)", titleAr: "الضوابط المادية (القسم 7)", descEn: "14 controls for securing physical spaces, equipment, and media.", descAr: "14 ضابطاً لتأمين المساحات المادية والمعدات والوسائط." },
      { titleEn: "Technological Controls (Sec 8)", titleAr: "الضوابط التكنولوجية (القسم 8)", descEn: "34 controls spanning IAM, cryptography, logging, and vulnerability management.", descAr: "34 ضابطاً تشمل IAM والتشفير والتسجيل وإدارة الثغرات." },
    ],
  },
  {
    framework: "sama", category: "CSF",
    nameEn: "CSF", nameAr: "CSF",
    fullNameEn: "Cybersecurity Framework", fullNameAr: "إطار الأمن السيبراني",
    shortDescEn: "SAMA's comprehensive cybersecurity framework for Saudi financial institutions.",
    shortDescAr: "الإطار الشامل للأمن السيبراني الصادر عن مؤسسة النقد للمؤسسات المالية.",
    descEn: "SAMA's Cybersecurity Framework is mandatory for all SAMA-regulated entities. This course covers the framework's five domains, maturity model, and compliance assessment process used by SAMA examiners.",
    descAr: "يُعدّ إطار الأمن السيبراني الصادر عن مؤسسة النقد إلزامياً لجميع الجهات الخاضعة لإشرافها.",
    learnEn: ["SAMA CSF structure: 5 domains and 49 sub-domains","Maturity model: Initial, Developing, Defined, Managed, Optimizing","Self-assessment methodology and scoring","Third-party vendor risk management requirements","SAMA examination process and evidence expectations"],
    learnAr: ["هيكل إطار SAMA CSF: 5 مجالات و49 نطاقاً فرعياً","نموذج النضج: أولي، وقيد التطوير، ومُعرَّف، ومُدار، ومُحسَّن","منهجية التقييم الذاتي والتقييم","متطلبات إدارة مخاطر مزودي الطرف الثالث","عملية فحص مؤسسة النقد وتوقعات الأدلة"],
    duration: "3 hours", level: "Intermediate", isPopular: true, isRecommended: false,
    modules: [
      { titleEn: "SAMA CSF Overview", titleAr: "نظرة عامة على إطار SAMA CSF", descEn: "Scope, applicability, and relationship to other Saudi regulations.", descAr: "النطاق والتطبيق والعلاقة مع الأنظمة السعودية الأخرى." },
      { titleEn: "The 5 Domains", titleAr: "المجالات الخمسة", descEn: "Cybersecurity Leadership, Policies, Risk Management, Operations, and Resilience.", descAr: "القيادة السيبرانية والسياسات وإدارة المخاطر والعمليات والمرونة." },
      { titleEn: "Maturity Assessment", titleAr: "تقييم النضج", descEn: "How to score your organization on the 5-tier maturity model.", descAr: "كيفية تقييم مستوى نضج منظمتك على نموذج النضج ذي الخمسة مستويات." },
      { titleEn: "Third-Party Risk Controls", titleAr: "ضوابط مخاطر الطرف الثالث", descEn: "Vendor onboarding, ongoing monitoring, and exit requirements.", descAr: "إلحاق المورد والمراقبة المستمرة ومتطلبات الخروج." },
      { titleEn: "SAMA Examination Readiness", titleAr: "الاستعداد لفحص مؤسسة النقد", descEn: "Document package, walkthrough sessions, and common findings.", descAr: "حزمة المستندات وجلسات الإيضاح والنتائج الشائعة." },
    ],
  },
  {
    framework: "sama", category: "MVC",
    nameEn: "MVC", nameAr: "MVC",
    fullNameEn: "Minimum Viable Cybersecurity Controls", fullNameAr: "الحد الأدنى من ضوابط الأمن السيبراني",
    shortDescEn: "Essential baseline controls for SAMA-regulated smaller and emerging financial entities.",
    shortDescAr: "الضوابط الأساسية للحد الأدنى للمؤسسات المالية الصغيرة والناشئة.",
    descEn: "SAMA's Minimum Viable Cybersecurity Controls provide a pragmatic, risk-proportionate baseline for smaller regulated entities who may not yet be ready for the full CSF.",
    descAr: "يوفر إطار الحد الأدنى من ضوابط الأمن السيبراني حداً أدنى عملياً يتناسب مع حجم المخاطر للجهات الصغيرة.",
    learnEn: ["MVC scope and which entities it applies to","Minimum control categories and prioritization","Risk-based implementation approach","Building toward full SAMA CSF compliance","Self-assessment template and reporting"],
    learnAr: ["نطاق إطار MVC والجهات التي يسري عليها","فئات الضوابط الدنيا وترتيب أولوياتها","نهج التطبيق القائم على المخاطر","التطور نحو الامتثال الكامل لإطار SAMA CSF","نموذج التقييم الذاتي والتقارير"],
    duration: "2 hours", level: "Beginner", isPopular: false, isRecommended: false,
    modules: [
      { titleEn: "MVC Applicability & Scope", titleAr: "نطاق تطبيق إطار MVC", descEn: "Determining if MVC applies to your entity and what it requires.", descAr: "تحديد ما إذا كان إطار MVC ينطبق على جهتك وما يتطلبه." },
      { titleEn: "Priority Control Implementation", titleAr: "تطبيق الضوابط ذات الأولوية", descEn: "The highest-impact controls to implement first.", descAr: "أعلى الضوابط تأثيراً لتطبيقها أولاً." },
      { titleEn: "Path to Full CSF Compliance", titleAr: "مسار الامتثال الكامل لـ CSF", descEn: "Incremental steps to graduate from MVC to full SAMA CSF.", descAr: "خطوات تدريجية للانتقال من MVC إلى الامتثال الكامل لـ SAMA CSF." },
    ],
  },
  {
    framework: "sama", category: "CRFR",
    nameEn: "CRFR", nameAr: "CRFR",
    fullNameEn: "Cyber Resilience & Fraud Risk Framework", fullNameAr: "إطار المرونة السيبرانية ومخاطر الاحتيال",
    shortDescEn: "Building operational resilience and fraud risk defenses in financial services.",
    shortDescAr: "بناء المرونة التشغيلية ودفاعات مخاطر الاحتيال في الخدمات المالية.",
    descEn: "Cyber resilience goes beyond compliance — it's the ability to withstand, adapt to, and recover from cyber attacks while maintaining critical services. This course covers SAMA's resilience expectations alongside fraud risk controls.",
    descAr: "تتجاوز المرونة السيبرانية متطلبات الامتثال — فهي القدرة على تحمل الهجمات السيبرانية والتكيف معها والتعافي منها مع الحفاظ على الخدمات الحيوية.",
    learnEn: ["Cyber resilience vs. cybersecurity — key distinctions","SAMA resilience expectations and testing requirements","Business continuity and disaster recovery alignment","Fraud risk typologies in financial services","Detection and response playbooks for cyber-fraud events","SAMA incident reporting obligations and timelines"],
    learnAr: ["الفرق بين المرونة السيبرانية والأمن السيبراني","توقعات مؤسسة النقد في مجال المرونة ومتطلبات الاختبار","التوافق مع استمرارية الأعمال والتعافي من الكوارث","أنواع مخاطر الاحتيال في الخدمات المالية","أدلة الكشف والاستجابة لأحداث الاحتيال السيبراني","التزامات وجداول زمنية لإبلاغ مؤسسة النقد عن الحوادث"],
    duration: "3.5 hours", level: "Advanced", isPopular: false, isRecommended: true,
    modules: [
      { titleEn: "Resilience Fundamentals", titleAr: "أساسيات المرونة", descEn: "What resilience means for financial institutions and SAMA's expectations.", descAr: "ما تعنيه المرونة للمؤسسات المالية وتوقعات مؤسسة النقد." },
      { titleEn: "Resilience Testing", titleAr: "اختبار المرونة", descEn: "Penetration testing, red team exercises, and business continuity drills.", descAr: "اختبار الاختراق وتمارين الفريق الأحمر وتدريبات استمرارية الأعمال." },
      { titleEn: "Fraud Risk Landscape", titleAr: "مشهد مخاطر الاحتيال", descEn: "Common fraud vectors in banking, payments, and digital channels.", descAr: "أكثر مسارات الاحتيال شيوعاً في الخدمات المصرفية والمدفوعات والقنوات الرقمية." },
      { titleEn: "Fraud Detection & Controls", titleAr: "الكشف عن الاحتيال وضوابطه", descEn: "Rule-based and behavioral analytics approaches to fraud prevention.", descAr: "مناهج قائمة على القواعد والتحليل السلوكي للوقاية من الاحتيال." },
      { titleEn: "SAMA Reporting & Obligations", titleAr: "إبلاغ مؤسسة النقد والالتزامات", descEn: "Incident classification, escalation windows, and regulatory filings.", descAr: "تصنيف الحوادث ونوافذ التصعيد والإيداعات التنظيمية." },
    ],
  },
];

let seeded = false;

async function seedIfEmpty() {
  if (seeded) return;
  try {
    const [row] = await db.select({ n: count() }).from(coursesTable);
    if (row.n === 0) {
      await db.insert(coursesTable).values(
        DEFAULT_COURSES.map((c, i) => ({ ...c, sortOrder: i, isPublished: true })),
      );
    }
    seeded = true;
  } catch {
    // ignore seed errors
  }
}

// ── Public: GET /content/courses ─────────────────────────────────────────────
router.get("/content/courses", async (req, res) => {
  await seedIfEmpty();
  try {
    const fw = req.query.framework as string | undefined;
    const rows = await db
      .select()
      .from(coursesTable)
      .where(eq(coursesTable.isPublished, true))
      .orderBy(asc(coursesTable.sortOrder), asc(coursesTable.id));
    const data = fw ? rows.filter(r => r.framework === fw) : rows;
    res.json(data);
  } catch (err) {
    console.error("GET /content/courses error", err);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

// ── Public: GET /content/courses/:id ─────────────────────────────────────────
// Admins can preview draft/in_review courses via ?preview=1
router.get("/content/courses/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid id" });
    const [row] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!row) return res.status(404).json({ error: "Course not found" });
    // Allow preview for non-published only if admin header is present
    if (!row.isPublished && req.query.preview !== "1") {
      return res.status(404).json({ error: "Course not found" });
    }
    res.json(row);
  } catch (err) {
    console.error("GET /content/courses/:id error", err);
    res.status(500).json({ error: "Failed to fetch course" });
  }
});

// ── Admin: GET /content/admin/courses ────────────────────────────────────────
router.get("/content/admin/courses", requireAdmin, async (_req, res) => {
  await seedIfEmpty();
  try {
    const rows = await db
      .select()
      .from(coursesTable)
      .orderBy(asc(coursesTable.sortOrder), asc(coursesTable.id));
    res.json(rows);
  } catch (err) {
    console.error("GET /content/admin/courses error", err);
    res.status(500).json({ error: "Failed to fetch courses" });
  }
});

// ── Admin: POST /content/admin/courses ───────────────────────────────────────
router.post("/content/admin/courses", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const body = req.body as InsertCourse;
    const [created] = await db.insert(coursesTable).values({
      ...body,
      createdBy: userId,
      lastEditedBy: userId,
      status: body.status ?? "draft",
    }).returning();
    res.json(created);
  } catch (err) {
    console.error("POST /content/admin/courses error", err);
    res.status(500).json({ error: "Failed to create course" });
  }
});

// ── Admin: PUT /content/admin/courses/:id ────────────────────────────────────
router.put("/content/admin/courses/:id", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const id = Number(req.params.id);
    const d = req.body;
    const [current] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!current) return res.status(404).json({ error: "Course not found" });

    // Save version snapshot before overwriting
    await saveVersion("fw_course", id, { ...current } as Record<string, unknown>, userId);

    // Determine status transition: if admin explicitly sets isPublished, sync status
    let newStatus = d.status ?? current.status ?? "draft";
    let newIsPublished = d.isPublished !== undefined ? Boolean(d.isPublished) : current.isPublished;
    if (d.isPublished === true && newStatus !== "published") newStatus = "published";
    if (d.isPublished === false && newStatus === "published") newStatus = "draft";
    if (newStatus === "published") newIsPublished = true;
    if (newStatus === "archived") newIsPublished = false;

    const [updated] = await db
      .update(coursesTable)
      .set({
        framework:    d.framework    ?? current.framework,
        category:     d.category     ?? current.category,
        nameEn:       d.nameEn       ?? current.nameEn,
        nameAr:       d.nameAr       ?? current.nameAr,
        fullNameEn:   d.fullNameEn   ?? current.fullNameEn,
        fullNameAr:   d.fullNameAr   ?? current.fullNameAr,
        shortDescEn:  d.shortDescEn  ?? current.shortDescEn,
        shortDescAr:  d.shortDescAr  ?? current.shortDescAr,
        descEn:       d.descEn       ?? current.descEn,
        descAr:       d.descAr       ?? current.descAr,
        learnEn:      d.learnEn      ?? current.learnEn,
        learnAr:      d.learnAr      ?? current.learnAr,
        duration:     d.duration     ?? current.duration,
        level:        d.level        ?? current.level,
        modules:      d.modules      ?? current.modules,
        isPopular:    d.isPopular    !== undefined ? Boolean(d.isPopular)    : current.isPopular,
        isRecommended:d.isRecommended !== undefined ? Boolean(d.isRecommended) : current.isRecommended,
        isPublished:  newIsPublished,
        sortOrder:    d.sortOrder    !== undefined ? Number(d.sortOrder)     : current.sortOrder,
        isPaid:       d.isPaid       !== undefined ? Boolean(d.isPaid)       : current.isPaid,
        price:        d.price        !== undefined ? Number(d.price)         : current.price,
        currency:     d.currency     ?? current.currency,
        status:       newStatus,
        lastEditedBy: userId,
        rejectionNote: d.rejectionNote !== undefined ? d.rejectionNote : current.rejectionNote,
        updatedAt:    new Date(),
      })
      .where(eq(coursesTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Course not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /content/admin/courses/:id error", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to update course" });
  }
});

// ── Admin: DELETE /content/admin/courses/:id ─────────────────────────────────
router.delete("/content/admin/courses/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Guard: block deletion if active sessions or confirmed bookings reference this course
    const [[sessionCount], [bookingCount]] = await Promise.all([
      db.select({ n: count() }).from(courseSessionsTable).where(eq(courseSessionsTable.courseId, id)),
      db.select({ n: count() }).from(courseBookingsTable).where(eq(courseBookingsTable.courseId, id)),
    ]);

    if ((sessionCount?.n ?? 0) > 0) {
      return res.status(409).json({
        error: `Cannot delete: this course has ${sessionCount.n} session(s). Remove all sessions first, or archive the course instead.`,
      });
    }
    if ((bookingCount?.n ?? 0) > 0) {
      return res.status(409).json({
        error: `Cannot delete: this course has ${bookingCount.n} booking(s). Archive the course instead.`,
      });
    }

    await db.delete(coursesTable).where(eq(coursesTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /content/admin/courses/:id error", err);
    res.status(500).json({ error: "Failed to delete course" });
  }
});

// ── Admin: POST /content/admin/courses/:id/duplicate ─────────────────────────
router.post("/content/admin/courses/:id/duplicate", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const id = Number(req.params.id);
    const [original] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!original) return res.status(404).json({ error: "Course not found" });
    const { id: _id, createdAt: _ca, updatedAt: _ua, ...rest } = original;
    const [copy] = await db
      .insert(coursesTable)
      .values({ ...rest, nameEn: `${rest.nameEn} (copy)`, nameAr: `${rest.nameAr} (نسخة)`, isPublished: false, status: "draft", createdBy: userId, lastEditedBy: userId, rejectionNote: null })
      .returning();
    res.json(copy);
  } catch (err) {
    console.error("POST /content/admin/courses/:id/duplicate error", err);
    res.status(500).json({ error: "Failed to duplicate course" });
  }
});

// ── Admin: POST /content/admin/courses/:id/submit-review ──────────────────────
router.post("/content/admin/courses/:id/submit-review", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const id = Number(req.params.id);
    const [current] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!current) return res.status(404).json({ error: "Course not found" });
    if (current.status === "published") return res.status(409).json({ error: "Course is already published" });

    // Create submission record for the approval queue
    const [submission] = await db.insert(contentSubmissionsTable).values({
      contentType: "fw_course",
      contentId: id,
      action: "edit",
      status: "pending",
      submittedBy: userId,
      proposedData: { ...current } as Record<string, unknown>,
      previousData: { status: current.status } as Record<string, unknown>,
    }).returning();

    // Update course status to in_review
    const [updated] = await db
      .update(coursesTable)
      .set({ status: "in_review", lastEditedBy: userId, updatedAt: new Date() })
      .where(eq(coursesTable.id, id))
      .returning();

    res.json({ course: updated, submission });
  } catch (err) {
    console.error("POST submit-review error", err);
    res.status(500).json({ error: "Failed to submit for review" });
  }
});

// ── Admin: POST /content/admin/courses/:id/approve ────────────────────────────
router.post("/content/admin/courses/:id/approve", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  const { note } = req.body ?? {};
  try {
    const id = Number(req.params.id);
    const [current] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!current) return res.status(404).json({ error: "Course not found" });

    // SoD: approver cannot be the creator
    if (current.createdBy === userId) {
      return res.status(403).json({ error: "You cannot approve your own course (Separation of Duties)" });
    }

    await saveVersion("fw_course", id, { ...current } as Record<string, unknown>, userId);

    const [updated] = await db
      .update(coursesTable)
      .set({ status: "approved", lastEditedBy: userId, rejectionNote: null, updatedAt: new Date() })
      .where(eq(coursesTable.id, id))
      .returning();

    // Mark any pending submissions for this course as approved
    await db
      .update(contentSubmissionsTable)
      .set({ status: "approved", reviewedBy: userId, reviewedAt: new Date(), reviewNote: note ?? null })
      .where(and(eq(contentSubmissionsTable.contentType, "fw_course"), eq(contentSubmissionsTable.contentId, id), eq(contentSubmissionsTable.status, "pending")));

    res.json(updated);
  } catch (err) {
    console.error("POST approve error", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to approve course" });
  }
});

// ── Admin: POST /content/admin/courses/:id/reject ─────────────────────────────
router.post("/content/admin/courses/:id/reject", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  const { note } = req.body ?? {};
  try {
    const id = Number(req.params.id);
    const [current] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!current) return res.status(404).json({ error: "Course not found" });

    const [updated] = await db
      .update(coursesTable)
      .set({ status: "draft", lastEditedBy: userId, rejectionNote: note ?? null, updatedAt: new Date() })
      .where(eq(coursesTable.id, id))
      .returning();

    await db
      .update(contentSubmissionsTable)
      .set({ status: "rejected", reviewedBy: userId, reviewedAt: new Date(), reviewNote: note ?? null })
      .where(and(eq(contentSubmissionsTable.contentType, "fw_course"), eq(contentSubmissionsTable.contentId, id), eq(contentSubmissionsTable.status, "pending")));

    res.json(updated);
  } catch (err) {
    console.error("POST reject error", err);
    res.status(500).json({ error: "Failed to reject course" });
  }
});

// ── Admin: POST /content/admin/courses/:id/publish ────────────────────────────
router.post("/content/admin/courses/:id/publish", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const id = Number(req.params.id);
    const [current] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!current) return res.status(404).json({ error: "Course not found" });
    if (current.status !== "approved" && current.status !== "draft") {
      return res.status(409).json({ error: "Course must be approved before publishing" });
    }
    // SoD check for non-draft direct publish
    if (current.status === "in_review" && current.createdBy === userId) {
      return res.status(403).json({ error: "Cannot publish your own submission (Separation of Duties)" });
    }

    await saveVersion("fw_course", id, { ...current } as Record<string, unknown>, userId);

    const [updated] = await db
      .update(coursesTable)
      .set({ status: "published", isPublished: true, lastEditedBy: userId, updatedAt: new Date() })
      .where(eq(coursesTable.id, id))
      .returning();

    res.json(updated);
  } catch (err) {
    console.error("POST publish error", err);
    res.status(500).json({ error: err instanceof Error ? err.message : "Failed to publish" });
  }
});

// ── Admin: POST /content/admin/courses/:id/archive ────────────────────────────
router.post("/content/admin/courses/:id/archive", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const id = Number(req.params.id);
    const [current] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!current) return res.status(404).json({ error: "Course not found" });

    await saveVersion("fw_course", id, { ...current } as Record<string, unknown>, userId);

    const [updated] = await db
      .update(coursesTable)
      .set({ status: "archived", isPublished: false, lastEditedBy: userId, updatedAt: new Date() })
      .where(eq(coursesTable.id, id))
      .returning();

    res.json(updated);
  } catch (err) {
    console.error("POST archive error", err);
    res.status(500).json({ error: "Failed to archive course" });
  }
});

// ── Admin: GET /content/admin/courses/:id/history ─────────────────────────────
router.get("/content/admin/courses/:id/history", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [versions, submissions] = await Promise.all([
      db.select().from(contentVersionsTable)
        .where(and(eq(contentVersionsTable.contentType, "fw_course"), eq(contentVersionsTable.contentId, id)))
        .orderBy(desc(contentVersionsTable.version))
        .limit(20),
      db.select().from(contentSubmissionsTable)
        .where(and(eq(contentSubmissionsTable.contentType, "fw_course"), eq(contentSubmissionsTable.contentId, id)))
        .orderBy(desc(contentSubmissionsTable.submittedAt))
        .limit(20),
    ]);
    res.json({ versions, submissions });
  } catch (err) {
    console.error("GET course history error", err);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

// ── Admin: POST /content/admin/courses/bulk-action ────────────────────────────
router.post("/content/admin/courses/bulk-action", requireAdmin, async (req, res) => {
  const userId = (req as any).userId as string;
  const { ids, action } = req.body ?? {};
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: "ids required" });
  const validActions = ["publish", "unpublish", "archive", "delete"];
  if (!validActions.includes(action)) return res.status(400).json({ error: "Invalid action" });

  try {
    const numIds = ids.map(Number).filter(Boolean);
    if (action === "delete") {
      // Pre-flight: check for sessions and bookings that would block deletion
      const [sessionCounts, bookingCounts] = await Promise.all([
        db.select({ courseId: courseSessionsTable.courseId, n: count() })
          .from(courseSessionsTable)
          .where(inArray(courseSessionsTable.courseId, numIds))
          .groupBy(courseSessionsTable.courseId),
        db.select({ courseId: courseBookingsTable.courseId, n: count() })
          .from(courseBookingsTable)
          .where(inArray(courseBookingsTable.courseId, numIds))
          .groupBy(courseBookingsTable.courseId),
      ]);

      const blockedBySessions = new Set(sessionCounts.filter(r => Number(r.n) > 0).map(r => r.courseId));
      const blockedByBookings = new Set(bookingCounts.filter(r => Number(r.n) > 0).map(r => r.courseId));
      const allBlocked = new Set([...blockedBySessions, ...blockedByBookings]);

      if (allBlocked.size > 0) {
        const reasons: string[] = [];
        if (blockedBySessions.size > 0) reasons.push(`${blockedBySessions.size} course(s) have active sessions`);
        if (blockedByBookings.size > 0) reasons.push(`${blockedByBookings.size} course(s) have bookings`);
        console.warn("Bulk delete blocked — FK dependencies:", { blockedBySessions: [...blockedBySessions], blockedByBookings: [...blockedByBookings] });
        return res.status(409).json({
          error: `Cannot delete: ${reasons.join(" and ")}. Please archive these courses instead.`,
          blockedIds: [...allBlocked],
        });
      }

      await db.delete(coursesTable).where(inArray(coursesTable.id, numIds));
    } else if (action === "publish") {
      await db.update(coursesTable)
        .set({ status: "published", isPublished: true, lastEditedBy: userId, updatedAt: new Date() })
        .where(inArray(coursesTable.id, numIds));
    } else if (action === "unpublish") {
      await db.update(coursesTable)
        .set({ status: "draft", isPublished: false, lastEditedBy: userId, updatedAt: new Date() })
        .where(inArray(coursesTable.id, numIds));
    } else if (action === "archive") {
      await db.update(coursesTable)
        .set({ status: "archived", isPublished: false, lastEditedBy: userId, updatedAt: new Date() })
        .where(inArray(coursesTable.id, numIds));
    }
    res.json({ ok: true, affected: numIds.length });
  } catch (err) {
    console.error("POST bulk-action error", err);
    res.status(500).json({ error: "Bulk action failed" });
  }
});

// ── Maturity Survey: standard 5-level scale ───────────────────────────────────
const MATURITY_SCALE = [
  "Not implemented",
  "Partially implemented",
  "Defined but inconsistent",
  "Implemented and monitored",
  "Fully optimized and continuously improved",
];

// ── Maturity Survey default questions ────────────────────────────────────────
const DEFAULT_MATURITY_QUESTIONS = [
  // Domain 1: Governance & Policy (weight 25%)
  { id: "gov-1", type: "rating", domain: "Governance & Policy", domainAr: "الحوكمة والسياسات", shortDomain: "Governance", shortDomainAr: "الحوكمة", text: "Our organization has a documented and approved cybersecurity policy.", textAr: "تمتلك منظمتنا سياسة أمن سيبراني موثقة ومعتمدة.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "gov-2", type: "rating", domain: "Governance & Policy", domainAr: "الحوكمة والسياسات", shortDomain: "Governance", shortDomainAr: "الحوكمة", text: "Security roles and responsibilities are formally defined and communicated across all teams.", textAr: "تم تحديد الأدوار والمسؤوليات الأمنية رسمياً وإيصالها إلى جميع الفرق.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "gov-3", type: "rating", domain: "Governance & Policy", domainAr: "الحوكمة والسياسات", shortDomain: "Governance", shortDomainAr: "الحوكمة", text: "Cybersecurity policies are reviewed, updated, and approved at least annually.", textAr: "تُراجع سياسات الأمن السيبراني وتُحدَّث وتُعتمد مرة على الأقل سنوياً.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "gov-4", type: "rating", domain: "Governance & Policy", domainAr: "الحوكمة والسياسات", shortDomain: "Governance", shortDomainAr: "الحوكمة", text: "Leadership actively sponsors and allocates dedicated budget for cybersecurity initiatives.", textAr: "تدعم القيادة العليا مبادرات الأمن السيبراني وتخصص لها ميزانية مخصصة.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  // Domain 2: Access Control & Identity (weight 20%)
  { id: "acc-1", type: "rating", domain: "Access Control & Identity", domainAr: "التحكم في الوصول وإدارة الهوية", shortDomain: "Access & Identity", shortDomainAr: "الوصول والهوية", text: "Access controls are consistently enforced based on the principle of least privilege.", textAr: "تُطبَّق ضوابط الوصول باستمرار وفق مبدأ الحد الأدنى من الصلاحيات.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "acc-2", type: "rating", domain: "Access Control & Identity", domainAr: "التحكم في الوصول وإدارة الهوية", shortDomain: "Access & Identity", shortDomainAr: "الوصول والهوية", text: "Multi-factor authentication (MFA) is enforced for all critical systems and remote access.", textAr: "يُفرض التحقق متعدد العوامل (MFA) على جميع الأنظمة الحساسة والوصول عن بُعد.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "acc-3", type: "rating", domain: "Access Control & Identity", domainAr: "التحكم في الوصول وإدارة الهوية", shortDomain: "Access & Identity", shortDomainAr: "الوصول والهوية", text: "User access rights are periodically reviewed and promptly revoked upon employee departure.", textAr: "تُراجع حقوق وصول المستخدمين دورياً وتُلغى فوراً عند انتهاء خدمة الموظفين.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "acc-4", type: "rating", domain: "Access Control & Identity", domainAr: "التحكم في الوصول وإدارة الهوية", shortDomain: "Access & Identity", shortDomainAr: "الوصول والهوية", text: "Privileged accounts are separately managed, monitored, and subject to additional controls.", textAr: "تُدار الحسابات ذات الصلاحيات العليا وتُراقَب بشكل منفصل وتخضع لضوابط إضافية.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  // Domain 3: Incident Response & Recovery (weight 25%)
  { id: "ir-1", type: "rating", domain: "Incident Response & Recovery", domainAr: "الاستجابة للحوادث والتعافي", shortDomain: "Incident Response", shortDomainAr: "الاستجابة للحوادث", text: "A documented and approved incident response plan is in place and accessible to relevant teams.", textAr: "تتوفر خطة استجابة للحوادث موثقة ومعتمدة ومتاحة للفرق المعنية.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "ir-2", type: "rating", domain: "Incident Response & Recovery", domainAr: "الاستجابة للحوادث والتعافي", shortDomain: "Incident Response", shortDomainAr: "الاستجابة للحوادث", text: "The incident response plan is tested regularly through drills, tabletop exercises, or simulations.", textAr: "تُختبر خطة الاستجابة للحوادث بانتظام عبر تمارين المحاكاة وجلسات الطاولة.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "ir-3", type: "rating", domain: "Incident Response & Recovery", domainAr: "الاستجابة للحوادث والتعافي", shortDomain: "Incident Response", shortDomainAr: "الاستجابة للحوادث", text: "Security incidents are formally logged, tracked, analyzed, and escalated through defined channels.", textAr: "توثَّق الحوادث الأمنية وتُتبَع وتُحلَّل وتُصعَّد عبر قنوات رسمية محددة.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "ir-4", type: "rating", domain: "Incident Response & Recovery", domainAr: "الاستجابة للحوادث والتعافي", shortDomain: "Incident Response", shortDomainAr: "الاستجابة للحوادث", text: "A business continuity and disaster recovery plan exists and has been tested within the past year.", textAr: "تتوفر خطة استمرارية الأعمال والتعافي من الكوارث وقد اختُبرت خلال العام الماضي.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  // Domain 4: Awareness & Training (weight 10%)
  { id: "aw-1", type: "rating", domain: "Awareness & Training", domainAr: "التوعية والتدريب", shortDomain: "Awareness", shortDomainAr: "التوعية", text: "All employees receive structured cybersecurity awareness training at least annually.", textAr: "يتلقى جميع الموظفون تدريباً منظماً على الوعي الأمني مرة على الأقل سنوياً.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "aw-2", type: "rating", domain: "Awareness & Training", domainAr: "التوعية والتدريب", shortDomain: "Awareness", shortDomainAr: "التوعية", text: "Employees are trained to recognize and report phishing, social engineering, and insider threats.", textAr: "يُدرَّب الموظفون على التعرف على التصيّد والهندسة الاجتماعية والتهديدات الداخلية والإبلاغ عنها.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "aw-3", type: "rating", domain: "Awareness & Training", domainAr: "التوعية والتدريب", shortDomain: "Awareness", shortDomainAr: "التوعية", text: "Security training content is regularly updated to reflect current threats, tactics, and regulatory changes.", textAr: "يُحدَّث محتوى التدريب الأمني بانتظام ليعكس التهديدات والأساليب والتغييرات التنظيمية الحالية.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "aw-4", type: "rating", domain: "Awareness & Training", domainAr: "التوعية والتدريب", shortDomain: "Awareness", shortDomainAr: "التوعية", text: "Phishing simulations and targeted awareness campaigns are conducted regularly and tracked.", textAr: "تُنفَّذ محاكاة التصيّد وحملات التوعية المستهدفة بانتظام ويُتتبع أثرها.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  // Domain 5: Risk & Compliance (weight 20%)
  { id: "cr-1", type: "rating", domain: "Risk & Compliance", domainAr: "إدارة المخاطر والامتثال", shortDomain: "Risk & Compliance", shortDomainAr: "المخاطر والامتثال", text: "Formal cybersecurity risk assessments are conducted at defined intervals and documented.", textAr: "تُجرى تقييمات رسمية لمخاطر الأمن السيبراني على فترات محددة وتوثَّق نتائجها.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "cr-2", type: "rating", domain: "Risk & Compliance", domainAr: "إدارة المخاطر والامتثال", shortDomain: "Risk & Compliance", shortDomainAr: "المخاطر والامتثال", text: "Security controls are mapped and tracked against relevant frameworks (e.g., NCA ECC, SAMA CSF, ISO 27001).", textAr: "ترتبط الضوابط الأمنية بالأطر التنظيمية ذات الصلة وتُتتبع (مثل ECC وSAMA وISO 27001).", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "cr-3", type: "rating", domain: "Risk & Compliance", domainAr: "إدارة المخاطر والامتثال", shortDomain: "Risk & Compliance", shortDomainAr: "المخاطر والامتثال", text: "Audit findings are tracked in a formal register and remediated within agreed timelines.", textAr: "تُتتبع نتائج التدقيق في سجل رسمي وتُعالَج ضمن الجداول الزمنية المتفق عليها.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
  { id: "cr-4", type: "rating", domain: "Risk & Compliance", domainAr: "إدارة المخاطر والامتثال", shortDomain: "Risk & Compliance", shortDomainAr: "المخاطر والامتثال", text: "Third-party and vendor cybersecurity risks are assessed before onboarding and reviewed periodically.", textAr: "تُقيَّم مخاطر الأمن السيبراني للجهات الخارجية والموردين قبل التعاقد وتُراجع دورياً.", options: MATURITY_SCALE, required: true, scoreWeight: 1 },
];

// ── Maturity Survey default score configuration ───────────────────────────────
const DEFAULT_MATURITY_SCORE_CONFIG = {
  weights: {
    "Governance & Policy": 0.25,
    "Access Control & Identity": 0.20,
    "Incident Response & Recovery": 0.25,
    "Awareness & Training": 0.10,
    "Risk & Compliance": 0.20,
  },
  recommendations: {
    "Governance & Policy": {
      low: "Establish formal cybersecurity policies, define leadership roles, and build a governance structure immediately.",
      lowAr: "أنشئ سياسات أمن سيبراني رسمية، وحدد الأدوار القيادية، وابنِ هيكل حوكمة فوراً.",
      medium: "Strengthen policy consistency, increase executive engagement, and ensure regular policy reviews.",
      mediumAr: "عزز اتساق السياسات، وزد مشاركة القيادة العليا، وتأكد من مراجعة السياسات بانتظام.",
      high: "Optimize governance with advanced metrics, automate compliance reporting, and drive continuous improvement.",
      highAr: "حسّن الحوكمة بمؤشرات متقدمة، وأتمت تقارير الامتثال، وادفع نحو التحسين المستمر.",
    },
    "Access Control & Identity": {
      low: "Implement least-privilege access controls, enforce MFA on all critical systems, and establish user lifecycle management.",
      lowAr: "طبّق ضوابط الوصول بالحد الأدنى من الصلاحيات، وفرض MFA على جميع الأنظمة الحساسة، وأسّس دورة حياة حساب المستخدم.",
      medium: "Improve access review consistency, expand MFA coverage, and enforce least-privilege across the entire organization.",
      mediumAr: "حسّن اتساق مراجعات الوصول، وسّع نطاق MFA، وطبّق مبدأ الحد الأدنى من الصلاحيات على مستوى المنظمة.",
      high: "Automate identity governance, adopt zero-trust architecture, and continuously audit privileged access.",
      highAr: "أتمت حوكمة الهوية، واعتمد بنية الثقة الصفرية، ودقّق الوصول المميز باستمرار.",
    },
    "Incident Response & Recovery": {
      low: "Develop and document an incident response plan, assign clear roles, and conduct your first tabletop exercise.",
      lowAr: "ضع وثّق خطة استجابة للحوادث، وحدد الأدوار بوضوح، ونفّذ أول تمرين محاكاة.",
      medium: "Increase test frequency, improve logging and escalation processes, and integrate with your BCP/DR plan.",
      mediumAr: "زد تكرار الاختبارات، وحسّن عمليات التسجيل والتصعيد، وتكامل مع خطة استمرارية الأعمال والتعافي.",
      high: "Automate incident detection and response, integrate threat intelligence feeds, and run advanced simulation exercises.",
      highAr: "أتمت الكشف عن الحوادث والاستجابة لها، وادمج تدفقات استخبارات التهديدات، ونفّذ تمارين محاكاة متقدمة.",
    },
    "Awareness & Training": {
      low: "Launch a basic security awareness program covering phishing recognition, password hygiene, and safe internet practices.",
      lowAr: "أطلق برنامجاً أساسياً للتوعية الأمنية يشمل التعرف على التصيّد وإدارة كلمات المرور والممارسات الآمنة على الإنترنت.",
      medium: "Increase training frequency, run phishing simulations, and tailor content to specific role-based risks.",
      mediumAr: "زد تكرار التدريب، ونفّذ محاكاة التصيّد، وخصّص المحتوى وفق المخاطر المرتبطة بكل دور.",
      high: "Implement continuous learning programs, measure behavioral security metrics, and cultivate a security-first culture.",
      highAr: "طبّق برامج التعلم المستمر، وقِس مؤشرات السلوك الأمني، وابنِ ثقافة تُعطي الأولوية للأمن.",
    },
    "Risk & Compliance": {
      low: "Initiate formal risk assessments, map controls to a relevant framework (NCA ECC / SAMA CSF / ISO 27001), and close critical gaps.",
      lowAr: "ابدأ بتقييمات المخاطر الرسمية، وربط الضوابط بإطار ذي صلة (ECC / SAMA / ISO 27001)، وأغلق الفجوات الحرجة.",
      medium: "Improve risk tracking processes, expand compliance mapping, and formalize third-party vendor risk management.",
      mediumAr: "حسّن عمليات تتبع المخاطر، وسّع ربط الامتثال، ورسّم إدارة مخاطر الموردين الخارجيين.",
      high: "Automate risk monitoring, integrate GRC tooling, and continuously assess supply chain and third-party cyber risks.",
      highAr: "أتمت مراقبة المخاطر، وادمج أدوات GRC، وقيّم مخاطر سلسلة التوريد والأطراف الثالثة باستمرار.",
    },
  },
};

const MATURITY_SEED_TITLE = "Quick Cybersecurity Maturity Assessment";
const MATURITY_SEED_DESC = "A quick 20-question assessment across 5 domains, weighted by importance: Governance (25%), Access Control (20%), Incident Response (25%), Awareness (10%), Risk & Compliance (20%). Aligned with ISO 27001, NIST CSF, NCA ECC, and SAMA CSF.";

// ── Public: GET /surveys/maturity — returns (or auto-seeds) the maturity survey
router.get("/surveys/maturity", async (_req, res) => {
  try {
    const [existing] = await db
      .select()
      .from(contentSurveysTable)
      .where(eq(contentSurveysTable.framework, "maturity"))
      .limit(1);

    if (existing) {
      // Auto-patch scoreConfig if missing (backward compatibility)
      if (!existing.scoreConfig) {
        const [patched] = await db
          .update(contentSurveysTable)
          .set({ scoreConfig: DEFAULT_MATURITY_SCORE_CONFIG as any, updatedAt: new Date() })
          .where(eq(contentSurveysTable.id, existing.id))
          .returning();
        res.json(patched);
      } else {
        res.json(existing);
      }
      return;
    }

    // Auto-seed on first request
    const [created] = await db.insert(contentSurveysTable).values({
      title: MATURITY_SEED_TITLE,
      framework: "maturity",
      description: MATURITY_SEED_DESC,
      questions: DEFAULT_MATURITY_QUESTIONS as any,
      isPublished: true,
      scoreConfig: DEFAULT_MATURITY_SCORE_CONFIG as any,
    }).returning();
    res.json(created);
  } catch (err) {
    console.error("GET /surveys/maturity error", err);
    res.status(500).json({ error: "Failed to load maturity survey" });
  }
});

// ── Admin: POST /content/admin/surveys/maturity/reset — reset to defaults ─────
router.post("/content/admin/surveys/maturity/reset", requireAdmin, async (_req, res) => {
  try {
    await db.delete(contentSurveysTable).where(eq(contentSurveysTable.framework, "maturity"));
    const [created] = await db.insert(contentSurveysTable).values({
      title: MATURITY_SEED_TITLE,
      framework: "maturity",
      description: MATURITY_SEED_DESC,
      questions: DEFAULT_MATURITY_QUESTIONS as any,
      isPublished: true,
      scoreConfig: DEFAULT_MATURITY_SCORE_CONFIG as any,
    }).returning();
    res.json(created);
  } catch (err) {
    console.error("POST /content/admin/surveys/maturity/reset error", err);
    res.status(500).json({ error: "Failed to reset maturity survey" });
  }
});

// ── Public: GET /content/surveys ─────────────────────────────────────────────
// Returns only surveys that are published AND have visibility = "public"
router.get("/content/surveys", async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(contentSurveysTable)
      .where(and(
        eq(contentSurveysTable.isPublished, true),
        eq(contentSurveysTable.visibility, "public"),
      ))
      .orderBy(asc(contentSurveysTable.id));
    res.json(rows);
  } catch (err) {
    console.error("GET /content/surveys error", err);
    res.status(500).json({ error: "Failed to fetch surveys" });
  }
});

// ── Admin: GET /content/admin/surveys ────────────────────────────────────────
router.get("/content/admin/surveys", requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(contentSurveysTable).orderBy(desc(contentSurveysTable.updatedAt));
    // Attach response counts
    const counts = await db
      .select({ surveyId: surveySubmissionsTable.surveyId, count: count() })
      .from(surveySubmissionsTable)
      .groupBy(surveySubmissionsTable.surveyId);
    const countMap = Object.fromEntries(counts.map(c => [c.surveyId, c.count]));
    res.json(rows.map(r => ({ ...r, responseCount: countMap[r.id] ?? 0 })));
  } catch (err) {
    console.error("GET /content/admin/surveys error", err);
    res.status(500).json({ error: "Failed to fetch surveys" });
  }
});

// ── Admin: POST /content/admin/surveys ───────────────────────────────────────
router.post("/content/admin/surveys", requireAdmin, async (req, res) => {
  try {
    const [created] = await db.insert(contentSurveysTable).values(req.body).returning();
    res.json(created);
  } catch (err) {
    console.error("POST /content/admin/surveys error", err);
    res.status(500).json({ error: "Failed to create survey" });
  }
});

// ── Admin: PUT /content/admin/surveys/:id ────────────────────────────────────
router.put("/content/admin/surveys/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [updated] = await db
      .update(contentSurveysTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(contentSurveysTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Survey not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /content/admin/surveys/:id error", err);
    res.status(500).json({ error: "Failed to update survey" });
  }
});

// ── Admin: DELETE /content/admin/surveys/:id ─────────────────────────────────
router.delete("/content/admin/surveys/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(contentSurveysTable).where(eq(contentSurveysTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /content/admin/surveys/:id error", err);
    res.status(500).json({ error: "Failed to delete survey" });
  }
});

// ── Admin: POST /content/admin/surveys/:id/duplicate ─────────────────────────
router.post("/content/admin/surveys/:id/duplicate", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [orig] = await db.select().from(contentSurveysTable).where(eq(contentSurveysTable.id, id)).limit(1);
    if (!orig) return res.status(404).json({ error: "Survey not found" });
    const { id: _id, createdAt: _ca, updatedAt: _ua, ...rest } = orig;
    const [created] = await db.insert(contentSurveysTable).values({
      ...rest,
      title: `${orig.title} (Copy)`,
      titleAr: orig.titleAr ? `${orig.titleAr} (نسخة)` : orig.titleAr,
      isPublished: false,
      surveyStatus: "draft",
    }).returning();
    res.json({ ...created, responseCount: 0 });
  } catch (err) {
    console.error("POST /content/admin/surveys/:id/duplicate error", err);
    res.status(500).json({ error: "Failed to duplicate survey" });
  }
});

// ── Admin: POST /content/admin/surveys/:id/publish ───────────────────────────
router.post("/content/admin/surveys/:id/publish", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [updated] = await db.update(contentSurveysTable)
      .set({ isPublished: true, surveyStatus: "published", updatedAt: new Date() })
      .where(eq(contentSurveysTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Survey not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to publish survey" });
  }
});

// ── Admin: POST /content/admin/surveys/:id/unpublish ─────────────────────────
router.post("/content/admin/surveys/:id/unpublish", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [updated] = await db.update(contentSurveysTable)
      .set({ isPublished: false, surveyStatus: "draft", updatedAt: new Date() })
      .where(eq(contentSurveysTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Survey not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to unpublish survey" });
  }
});

// ── Admin: POST /content/admin/surveys/:id/archive ───────────────────────────
router.post("/content/admin/surveys/:id/archive", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [updated] = await db.update(contentSurveysTable)
      .set({ isPublished: false, surveyStatus: "archived", updatedAt: new Date() })
      .where(eq(contentSurveysTable.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "Survey not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to archive survey" });
  }
});

// ── Admin: GET /content/admin/surveys/:id/response-count ─────────────────────
router.get("/content/admin/surveys/:id/response-count", requireAdmin, async (req, res) => {
  try {
    const surveyId = Number(req.params.id);
    const [cnt] = await db.select({ count: count() }).from(surveySubmissionsTable).where(eq(surveySubmissionsTable.surveyId, surveyId));
    res.json({ count: cnt?.count ?? 0 });
  } catch (err) {
    res.status(500).json({ error: "Failed to count responses" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// PUBLIC SURVEY SUBMISSION SYSTEM
// ═══════════════════════════════════════════════════════════════════════════════

// Simple in-memory rate limiter: max 5 submissions per IP per 10 min window
const ipRateMap = new Map<string, { count: number; resetAt: number }>();
function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRateMap.set(ip, { count: 1, resetAt: now + 10 * 60_000 });
    return false;
  }
  entry.count++;
  return entry.count > 5;
}

// ── Public: GET /public/surveys/:id ──────────────────────────────────────────
// Visibility rules:
//   "public"        → accessible (listed + direct link)
//   "direct-link"   → accessible via direct link only (not listed)
//   "hidden"        → accessible via direct link only (not listed)
//   "authenticated" → accessible only with a valid userId in the request
//   "private"       → never accessible via public API (admin-only)
router.get("/public/surveys/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    // userId can come from query param (GET) or body (POST-style fetch)
    const userId = (req.query.userId as string | undefined) ?? (req.body as any)?.userId;
    const [survey] = await db.select().from(contentSurveysTable).where(eq(contentSurveysTable.id, id)).limit(1);
    if (!survey) return res.status(404).json({ error: "Survey not found" });
    if (!survey.isPublished) return res.status(403).json({ error: "Survey is not active" });

    // ── Visibility enforcement ──
    const vis = survey.visibility ?? "direct-link";
    if (vis === "private") {
      return res.status(403).json({ error: "This survey is private" });
    }
    if (vis === "authenticated" && !userId) {
      return res.status(401).json({ error: "Login required to access this survey" });
    }

    // Check expiry
    if (survey.expiryDate && new Date() > new Date(survey.expiryDate)) {
      return res.status(410).json({ error: "Survey has expired" });
    }
    // Check max responses
    if (survey.maxResponses) {
      const [cnt] = await db.select({ count: count() }).from(surveySubmissionsTable).where(eq(surveySubmissionsTable.surveyId, id));
      if ((cnt?.count ?? 0) >= survey.maxResponses) {
        return res.status(410).json({ error: "Survey has reached its response limit" });
      }
    }

    // Return survey without scoreConfig (internal)
    const { scoreConfig: _sc, ...publicSurvey } = survey;
    res.json(publicSurvey);
  } catch (err) {
    console.error("GET /public/surveys/:id", err);
    res.status(500).json({ error: "Failed to load survey" });
  }
});

// ── Public: POST /public/surveys/:id/submit ───────────────────────────────────
router.post("/public/surveys/:id/submit", async (req, res) => {
  try {
    const surveyId = Number(req.params.id);
    const ip = (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ?? req.socket.remoteAddress ?? "";
    const { answers, userId } = req.body as { answers: Record<string, string | number | string[]>; userId?: string };

    // Rate limit by IP
    if (isRateLimited(ip)) {
      return res.status(429).json({ error: "Too many submissions. Please wait before trying again." });
    }

    const [survey] = await db.select().from(contentSurveysTable).where(eq(contentSurveysTable.id, surveyId)).limit(1);
    if (!survey || !survey.isPublished) return res.status(404).json({ error: "Survey not found or inactive" });

    // Check expiry
    if (survey.expiryDate && new Date() > new Date(survey.expiryDate)) {
      return res.status(410).json({ error: "Survey has expired" });
    }

    // Check max responses
    if (survey.maxResponses) {
      const [cnt] = await db.select({ count: count() }).from(surveySubmissionsTable).where(eq(surveySubmissionsTable.surveyId, surveyId));
      if ((cnt?.count ?? 0) >= survey.maxResponses) {
        return res.status(410).json({ error: "Survey has reached its response limit" });
      }
    }

    // Require login check
    if (survey.requireLogin && !userId) {
      return res.status(401).json({ error: "Login required to submit this survey" });
    }

    // One response per user
    if (survey.oneResponsePerUser && userId) {
      const [existing] = await db.select({ id: surveySubmissionsTable.id }).from(surveySubmissionsTable)
        .where(and(eq(surveySubmissionsTable.surveyId, surveyId), eq(surveySubmissionsTable.userId, userId))).limit(1);
      if (existing) return res.status(409).json({ error: "You have already submitted this survey" });
    }

    // One response per IP
    if (survey.oneResponsePerIp && ip) {
      const [existing] = await db.select({ id: surveySubmissionsTable.id }).from(surveySubmissionsTable)
        .where(and(eq(surveySubmissionsTable.surveyId, surveyId), eq(surveySubmissionsTable.ip, ip))).limit(1);
      if (existing) return res.status(409).json({ error: "A response from your network has already been submitted" });
    }

    // Validate required questions
    const questions = survey.questions ?? [];
    for (const q of questions) {
      if (q.required) {
        const ans = answers[q.id];
        if (ans === undefined || ans === null || ans === "" || (Array.isArray(ans) && ans.length === 0)) {
          return res.status(422).json({ error: `Required question not answered: ${q.text}` });
        }
      }
    }

    // Save submission
    const [submission] = await db.insert(surveySubmissionsTable).values({
      surveyId,
      userId: userId ?? null,
      ip,
      answers,
    }).returning();

    res.status(201).json({ ok: true, id: submission.id });
  } catch (err) {
    console.error("POST /public/surveys/:id/submit", err);
    res.status(500).json({ error: "Failed to submit survey" });
  }
});

// ── Admin: GET /content/admin/surveys/:id/responses ──────────────────────────
router.get("/content/admin/surveys/:id/responses", requireAdmin, async (req, res) => {
  try {
    const surveyId = Number(req.params.id);
    const [survey] = await db.select().from(contentSurveysTable).where(eq(contentSurveysTable.id, surveyId)).limit(1);
    if (!survey) return res.status(404).json({ error: "Survey not found" });

    const submissions = await db.select().from(surveySubmissionsTable)
      .where(eq(surveySubmissionsTable.surveyId, surveyId))
      .orderBy(desc(surveySubmissionsTable.submittedAt));

    const questions = (survey.questions ?? []) as Array<{ id: string; text: string; textAr?: string; type: string; options?: string[] }>;

    // Aggregate answers per question
    const aggregated: Record<string, { questionId: string; text: string; type: string; tally: Record<string, number>; textAnswers: string[] }> = {};
    for (const q of questions) {
      aggregated[q.id] = { questionId: q.id, text: q.text, type: q.type, tally: {}, textAnswers: [] };
    }
    for (const sub of submissions) {
      const ans = sub.answers as Record<string, string | number | string[]>;
      for (const [qId, val] of Object.entries(ans)) {
        if (!aggregated[qId]) continue;
        if (aggregated[qId].type === "text") {
          if (typeof val === "string" && val) aggregated[qId].textAnswers.push(val);
        } else {
          const key = String(val);
          aggregated[qId].tally[key] = (aggregated[qId].tally[key] ?? 0) + 1;
        }
      }
    }

    res.json({
      survey: { id: survey.id, title: survey.title, titleAr: survey.titleAr },
      total: submissions.length,
      submissions: submissions.slice(0, 100), // limit to latest 100 for admin view
      aggregated: Object.values(aggregated),
    });
  } catch (err) {
    console.error("GET /content/admin/surveys/:id/responses", err);
    res.status(500).json({ error: "Failed to fetch responses" });
  }
});

// ── Admin: GET /content/admin/surveys/:id/responses/export ───────────────────
router.get("/content/admin/surveys/:id/responses/export", requireAdmin, async (req, res) => {
  try {
    const surveyId = Number(req.params.id);
    const [survey] = await db.select().from(contentSurveysTable).where(eq(contentSurveysTable.id, surveyId)).limit(1);
    if (!survey) return res.status(404).json({ error: "Survey not found" });

    const submissions = await db.select().from(surveySubmissionsTable)
      .where(eq(surveySubmissionsTable.surveyId, surveyId))
      .orderBy(desc(surveySubmissionsTable.submittedAt));

    const questions = (survey.questions ?? []) as Array<{ id: string; text: string; type: string }>;

    // Build CSV
    const headers = ["ID", "Submitted At", "User ID", "IP", ...questions.map(q => q.text)];
    const escCsv = (v: unknown) => {
      const s = String(v ?? "");
      return s.includes(",") || s.includes('"') || s.includes("\n") ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = submissions.map(s => {
      const ans = s.answers as Record<string, string | number | string[]>;
      return [
        s.id,
        s.submittedAt.toISOString(),
        s.userId ?? "anonymous",
        s.ip ?? "",
        ...questions.map(q => ans[q.id] ?? ""),
      ].map(escCsv).join(",");
    });

    const csv = [headers.map(escCsv).join(","), ...rows].join("\n");
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="survey-${surveyId}-responses.csv"`);
    res.send(csv);
  } catch (err) {
    console.error("GET /content/admin/surveys/:id/responses/export", err);
    res.status(500).json({ error: "Failed to export" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// ENROLLMENT MANAGEMENT — Framework / Cybersecurity Courses
// ═══════════════════════════════════════════════════════════════════════════════

// ── GET /content/admin/courses/:id/enrollments ────────────────────────────────
// Returns all enrollees: manual assignments + paid (payments) + booked (bookings)
router.get("/content/admin/courses/:id/enrollments", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);

    // Manual assignments
    const assignments = await db.select().from(courseEnrollmentsTable)
      .where(eq(courseEnrollmentsTable.courseId, courseId));

    // Paid via Stripe (framework_course or session type) — include refunded for audit display
    const paid = await db.select().from(paymentsTable)
      .where(and(
        or(
          and(eq(paymentsTable.type, "framework_course"), eq(paymentsTable.referenceId, courseId)),
          and(eq(paymentsTable.type, "session"), eq(paymentsTable.parentCourseId, courseId)),
        ),
        or(eq(paymentsTable.status, "completed"), eq(paymentsTable.status, "refunded")),
      ));

    // Session bookings
    const bookings = await db.select().from(courseBookingsTable)
      .where(eq(courseBookingsTable.courseId, courseId));

    // Collect unique user IDs
    const userIds = new Set<string>();
    assignments.forEach(a => userIds.add(a.userId));
    paid.forEach(p => userIds.add(p.userId));
    bookings.forEach(b => { if (b.userId) userIds.add(b.userId); });

    // Fetch Clerk user details for all IDs
    const clerkUsers: Record<string, { name: string; email: string }> = {};
    for (const uid of Array.from(userIds)) {
      if (!uid) continue;
      try {
        const u = await clerkClient.users.getUser(uid);
        clerkUsers[uid] = {
          name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || "User",
          email: u.emailAddresses[0]?.emailAddress ?? "",
        };
      } catch { clerkUsers[uid] = { name: uid, email: "" }; }
    }

    // Fetch active revocations for this course
    const revocations = await db.select().from(lmsCourseAccessRevocationsTable)
      .where(eq(lmsCourseAccessRevocationsTable.courseId, courseId));
    const revokedSet = new Set(revocations.map(r => r.userId));
    const revocationByUser: Record<string, typeof revocations[0]> = {};
    for (const r of revocations) revocationByUser[r.userId] = r;

    // Merge into a single map (keyed by userId, deduplicating)
    const enrolleeMap: Record<string, {
      userId: string; name: string; email: string;
      source: string; enrolledAt: string; paymentId?: number; accessRevoked: boolean;
    }> = {};

    for (const a of assignments) {
      enrolleeMap[a.userId] = {
        userId: a.userId,
        name: clerkUsers[a.userId]?.name ?? a.userId,
        email: clerkUsers[a.userId]?.email ?? "",
        source: "assigned",
        enrolledAt: a.createdAt.toISOString(),
        accessRevoked: revokedSet.has(a.userId),
      };
    }
    for (const p of paid) {
      if (!enrolleeMap[p.userId]) {
        const isRefunded = p.status === "refunded";
        const baseSource = p.type === "session" ? "booked (paid)" : "paid";
        enrolleeMap[p.userId] = {
          userId: p.userId,
          name: clerkUsers[p.userId]?.name ?? p.userId,
          email: clerkUsers[p.userId]?.email ?? "",
          source: isRefunded ? "refunded" : baseSource,
          enrolledAt: p.createdAt.toISOString(),
          paymentId: p.id,
          accessRevoked: isRefunded ? true : revokedSet.has(p.userId),
        };
      }
    }
    for (const b of bookings) {
      if (b.userId && !enrolleeMap[b.userId]) {
        enrolleeMap[b.userId] = {
          userId: b.userId,
          name: clerkUsers[b.userId]?.name ?? b.name ?? b.userId,
          email: clerkUsers[b.userId]?.email ?? b.email ?? "",
          source: "booked",
          enrolledAt: b.createdAt.toISOString(),
          accessRevoked: revokedSet.has(b.userId),
        };
      }
    }

    // Add total stats
    const stats = {
      total: Object.keys(enrolleeMap).length,
      assigned: assignments.length,
      paid: paid.filter(p => p.type === "framework_course").length,
      booked: bookings.length + paid.filter(p => p.type === "session").length,
    };

    res.json({ enrollees: Object.values(enrolleeMap), stats });
  } catch (err) {
    console.error("GET /content/admin/courses/:id/enrollments", err);
    res.status(500).json({ error: "Failed to fetch enrollments" });
  }
});

// ── POST /content/admin/courses/:id/revoke/:userId — Revoke paid enrollment access ──
router.post("/content/admin/courses/:id/revoke/:userId", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const { userId } = req.params;
    const auth = (req as any).auth;
    const revokedBy = auth?.userId ?? "admin";
    const { paymentId, reason } = req.body as { paymentId?: number; reason?: string };

    // Upsert: if already revoked, do nothing
    const existing = await db.select().from(lmsCourseAccessRevocationsTable)
      .where(and(
        eq(lmsCourseAccessRevocationsTable.courseId, courseId),
        eq(lmsCourseAccessRevocationsTable.userId, userId),
      )).limit(1);
    if (existing.length > 0) return res.json({ message: "Already revoked" });

    await db.insert(lmsCourseAccessRevocationsTable).values({
      courseId, userId, paymentId: paymentId ?? null, revokedBy, reason: reason ?? null,
    });
    res.json({ message: "Access revoked" });
  } catch (err) {
    console.error("POST /content/admin/courses/:id/revoke/:userId", err);
    res.status(500).json({ error: "Failed to revoke access" });
  }
});

// ── DELETE /content/admin/courses/:id/revoke/:userId — Restore access ─────────
router.delete("/content/admin/courses/:id/revoke/:userId", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const { userId } = req.params;
    await db.delete(lmsCourseAccessRevocationsTable)
      .where(and(
        eq(lmsCourseAccessRevocationsTable.courseId, courseId),
        eq(lmsCourseAccessRevocationsTable.userId, userId),
      ));
    res.json({ message: "Access restored" });
  } catch (err) {
    console.error("DELETE /content/admin/courses/:id/revoke/:userId", err);
    res.status(500).json({ error: "Failed to restore access" });
  }
});

// ── POST /content/admin/courses/:id/enrollments/assign ───────────────────────
// Assign one or more users to a course by email
router.post("/content/admin/courses/:id/enrollments/assign", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const auth = (req as any).auth;
    const adminUserId = auth?.userId ?? "admin";
    const { emails, notes } = req.body as { emails: string | string[]; notes?: string };

    const emailList = (Array.isArray(emails) ? emails : [emails])
      .map((e: string) => e?.trim().toLowerCase())
      .filter(Boolean);

    if (!emailList.length) return res.status(400).json({ error: "At least one email is required" });

    const [course] = await db.select({ id: coursesTable.id, nameEn: coursesTable.nameEn })
      .from(coursesTable).where(eq(coursesTable.id, courseId)).limit(1);
    if (!course) return res.status(404).json({ error: "Course not found" });

    const created: { email: string; userId: string }[] = [];
    const errors: { email: string; error: string }[] = [];

    for (const email of emailList) {
      try {
        const result = await clerkClient.users.getUserList({ emailAddress: [email] });
        if (!result.data.length) { errors.push({ email, error: "User not found" }); continue; }
        const user = result.data[0];
        await db.insert(courseEnrollmentsTable).values({
          courseId, userId: user.id, assignedBy: adminUserId, source: "assigned", notes: notes ?? "",
        }).onConflictDoNothing();
        created.push({ email, userId: user.id });
      } catch (e: any) {
        errors.push({ email, error: e.message ?? "Unknown error" });
      }
    }

    res.json({ created, errors });
  } catch (err) {
    console.error("POST /content/admin/courses/:id/enrollments/assign", err);
    res.status(500).json({ error: "Failed to assign users" });
  }
});

// ── DELETE /content/admin/courses/:id/enrollments/:userId ────────────────────
router.delete("/content/admin/courses/:id/enrollments/:userId", requireAdmin, async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const userId = req.params.userId;
    await db.delete(courseEnrollmentsTable)
      .where(and(eq(courseEnrollmentsTable.courseId, courseId), eq(courseEnrollmentsTable.userId, userId)));
    res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /content/admin/courses/:id/enrollments/:userId", err);
    res.status(500).json({ error: "Failed to remove enrollment" });
  }
});

// ── GET /content/admin/courses/enrollment-stats ───────────────────────────────
// Quick enrollment counts for all courses (for the course list view)
router.get("/content/admin/enrollment-stats", requireAdmin, async (_req, res) => {
  try {
    const assignedCounts = await db
      .select({ courseId: courseEnrollmentsTable.courseId, cnt: count() })
      .from(courseEnrollmentsTable)
      .groupBy(courseEnrollmentsTable.courseId);

    const paidCounts = await db
      .select({ courseId: paymentsTable.referenceId, cnt: count() })
      .from(paymentsTable)
      .where(and(eq(paymentsTable.type, "framework_course"), eq(paymentsTable.status, "completed")))
      .groupBy(paymentsTable.referenceId);

    const bookedCounts = await db
      .select({ courseId: courseBookingsTable.courseId, cnt: count() })
      .from(courseBookingsTable)
      .groupBy(courseBookingsTable.courseId);

    // Merge into a map
    const stats: Record<number, { assigned: number; paid: number; booked: number; total: number }> = {};
    for (const r of assignedCounts) {
      if (!stats[r.courseId]) stats[r.courseId] = { assigned: 0, paid: 0, booked: 0, total: 0 };
      stats[r.courseId].assigned = Number(r.cnt);
    }
    for (const r of paidCounts) {
      if (!stats[r.courseId]) stats[r.courseId] = { assigned: 0, paid: 0, booked: 0, total: 0 };
      stats[r.courseId].paid = Number(r.cnt);
    }
    for (const r of bookedCounts) {
      if (!stats[r.courseId]) stats[r.courseId] = { assigned: 0, paid: 0, booked: 0, total: 0 };
      stats[r.courseId].booked = Number(r.cnt);
    }
    for (const id of Object.keys(stats)) {
      const s = stats[Number(id)];
      s.total = s.assigned + s.paid + s.booked;
    }

    res.json(stats);
  } catch (err) {
    console.error("GET /content/admin/enrollment-stats", err);
    res.status(500).json({ error: "Failed to fetch enrollment stats" });
  }
});

export default router;
