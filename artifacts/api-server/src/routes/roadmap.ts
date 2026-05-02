import { Router } from "express";
import { db } from "@workspace/db";
import { roadmapTracks } from "@workspace/db/schema";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

/* ── SEED DATA ─────────────────────────────────────────────────────────────── */
const DEFAULT_TRACKS = [
  {
    slug: "blue-team",
    sectionKey: "core",
    iconName: "Shield",
    colorClass: "text-blue-700",
    bgClass: "bg-blue-50/60",
    borderClass: "border-blue-200",
    sortOrder: 0,
    labelEn: "Blue Team",
    labelAr: "الفريق الأزرق (Blue Team)",
    descriptionEn: "Focuses on protecting systems, monitoring events, detecting threats, and responding to incidents. One of the best entry points for beginners because it combines practical understanding with daily security operations.",
    descriptionAr: "يركز على حماية الأنظمة، مراقبة الأحداث، اكتشاف التهديدات، والاستجابة للحوادث. أحد أفضل نقاط الدخول للمبتدئين لأنه يجمع بين الفهم العملي وعمليات الأمن اليومية.",
    learnEn: ["SOC Operations — monitor alerts and handle security incidents", "Log Analysis — parse and interpret system and network logs", "Threat Detection — identify malicious patterns and anomalies", "Incident Response — contain, eradicate, and recover from incidents", "Vulnerability Management — identify and remediate system weaknesses", "Alert Triage — filter and prioritize security alerts by severity", "Detection Engineering — build SIEM rules and detection use cases"],
    learnAr: ["مركز عمليات الأمن (SOC) — مراقبة التنبيهات ومعالجة الحوادث الأمنية", "تحليل السجلات — قراءة وتفسير سجلات الأنظمة والشبكات", "اكتشاف التهديدات — رصد الأنماط الخبيثة والسلوك الشاذ", "الاستجابة للحوادث — الاحتواء والاستئصال والاسترداد", "إدارة الثغرات — تحديد الأولويات ومعالجة ثغرات الأنظمة", "فرز التنبيهات — تصنيف التنبيهات وترتيبها حسب الخطورة", "هندسة الاكتشاف — بناء قواعد SIEM وحالات استخدام الكشف"],
    tools: ["Splunk", "QRadar", "EDR / XDR", "Wireshark", "IDS / IPS", "Firewall", "Threat Intel Portals"],
    certs: [
      { level: "Beginner", items: ["ISC2 CC", "CompTIA Security+"] },
      { level: "Intermediate", items: ["CompTIA CySA+", "CSX-P", "GSEC", "CRIA (CREST)", "CRT (CREST)", "SSCP", "CND", "PCNSA", "NSE 4/5/6", "RHCSS (Red Hat EX-415)"] },
      { level: "Advanced", items: ["GCIH", "GCIA", "GCFA", "GREM", "ECIH", "CCIM (CREST)", "CHFI", "PCNSE", "CCT (CREST)", "Specialized SIEM / DFIR / Threat Hunting"] },
    ],
    rolesEn: ["SOC Analyst", "Security Analyst", "Incident Responder", "Threat Hunter", "DFIR Analyst"],
    rolesAr: ["محلل SOC", "محلل أمني", "مستجيب للحوادث", "صائد التهديدات", "محلل DFIR"],
    projectsEn: ["Analyze logs from a simulated incident using Splunk or a SIEM", "Complete the TryHackMe SOC Analyst learning path", "Build a home lab with Windows + Linux + Sysmon + Wazuh", "Create SIEM detection rules and reduce false positives", "Write a full incident report with timeline and recommendations", "Perform a vulnerability review and write a remediation plan"],
    projectsAr: ["تحليل سجلات من حادثة محاكاة باستخدام Splunk أو SIEM", "إكمال مسار محلل SOC على TryHackMe", "بناء مختبر منزلي: Windows + Linux + Sysmon + Wazuh", "إنشاء قواعد كشف SIEM وتقليل التنبيهات الخاطئة", "كتابة تقرير حادثة متكامل مع الجدول الزمني والتوصيات", "إجراء مراجعة ثغرات وإعداد خطة المعالجة"],
    noteEn: null,
    noteAr: null,
  },
  {
    slug: "red-team",
    sectionKey: "core",
    iconName: "Bug",
    colorClass: "text-red-700",
    bgClass: "bg-red-50/60",
    borderClass: "border-red-200",
    sortOrder: 1,
    labelEn: "Red Team",
    labelAr: "الفريق الأحمر (Red Team)",
    descriptionEn: "Focuses on simulating attackers and identifying vulnerabilities before they are exploited. Suitable for people who enjoy challenge, creativity, and deep system analysis.",
    descriptionAr: "يركز على محاكاة المهاجمين وتحديد الثغرات قبل استغلالها. مناسب لمن يستمتعون بالتحدي والإبداع والتحليل العميق للأنظمة.",
    learnEn: ["Penetration Testing — structured security assessments of systems and networks", "Web Application Security — test apps using the OWASP methodology", "Exploitation Techniques — identify and exploit vulnerabilities ethically", "Privilege Escalation — move from limited to administrative access", "Active Directory Attacks — exploit AD misconfigurations and trust relationships", "Social Engineering — simulate phishing and human-based attack scenarios", "Red Teaming — execute full adversary simulation exercises", "Report Writing — document findings clearly for technical and executive audiences"],
    learnAr: ["اختبار الاختراق — تقييمات أمنية منهجية للأنظمة والشبكات", "أمن تطبيقات الويب — اختبار التطبيقات وفق منهجية OWASP", "تقنيات الاستغلال — اكتشاف الثغرات واستغلالها بطريقة أخلاقية", "تصعيد الصلاحيات — الانتقال من صلاحيات محدودة إلى إدارية", "هجمات Active Directory — استغلال الإعدادات الخاطئة وعلاقات الثقة", "الهندسة الاجتماعية — محاكاة هجمات التصيد والاستهداف البشري", "Red Teaming — تنفيذ تمارين محاكاة خصم متكاملة", "كتابة التقارير — توثيق النتائج للجمهور التقني والإداري"],
    tools: ["Kali Linux", "Burp Suite", "Metasploit", "Nmap", "OWASP ZAP", "BloodHound", "Hashcat"],
    certs: [
      { level: "Beginner", items: ["eJPT"] },
      { level: "Intermediate", items: ["PenTest+", "PNPT", "GPEN", "GWAPT", "CEH", "CPENT", "CPSA (CREST)", "CRT (CREST)"] },
      { level: "Advanced", items: ["OSCP", "OSWE", "OSEP", "OSED", "OSCE3", "GPXN", "OSCE or equivalent advanced certifications"] },
    ],
    rolesEn: ["Penetration Tester", "Ethical Hacker", "Red Team Operator", "Vulnerability Assessor", "Adversary Simulation Specialist"],
    rolesAr: ["مختبر اختراق", "هاكر أخلاقي", "مشغل Red Team", "مقيّم ثغرات", "متخصص محاكاة الخصم"],
    projectsEn: ["Complete the TryHackMe Jr. Penetration Tester learning path", "Solve 10 Hack The Box machines and document your methodology", "Test a web application against OWASP Top 10 on DVWA", "Write a professional pentest report with executive summary", "Build an Active Directory lab and practice attack techniques", "Participate in a CTF competition on picoCTF or similar platform"],
    projectsAr: ["إكمال مسار اختبار الاختراق المبتدئ على TryHackMe", "حل 10 آلات على Hack The Box وتوثيق منهجيتك", "اختبار تطبيق ويب ضد OWASP Top 10 باستخدام DVWA", "كتابة تقرير اختراق احترافي مع ملخص تنفيذي", "بناء مختبر Active Directory والتدرب على تقنيات الهجوم", "المشاركة في مسابقة CTF على picoCTF أو منصة مماثلة"],
    noteEn: "CEH may help when required by HR or compliance, but it is not always the strongest option in practical depth compared to paths like eJPT or OSCP.",
    noteAr: "شهادة CEH قد تكون مطلوبة من قِبل HR أو الامتثال في بعض الجهات، لكنها ليست الأقوى من الناحية العملية مقارنةً بمسارات مثل eJPT أو OSCP.",
  },
  {
    slug: "grc",
    sectionKey: "core",
    iconName: "BarChart3",
    colorClass: "text-indigo-700",
    bgClass: "bg-indigo-50/60",
    borderClass: "border-indigo-200",
    sortOrder: 2,
    labelEn: "GRC — Governance, Risk & Compliance",
    labelAr: "الحوكمة والمخاطر والامتثال (GRC)",
    descriptionEn: "Represents the governance and management side of cybersecurity. Focuses on risk, policies, compliance, governance, and audit. Especially important in Saudi Arabia due to strong regulatory focus.",
    descriptionAr: "يمثل الجانب الإداري والتنظيمي للأمن السيبراني. يركز على المخاطر والسياسات والامتثال والحوكمة والتدقيق. بالغ الأهمية في المملكة العربية السعودية نظراً للتركيز التنظيمي القوي.",
    learnEn: ["Cybersecurity Governance — establish direction, accountability, and security policies", "Risk Assessment — identify, analyze, and prioritize information security risks", "Policy Development — write enforceable security policies and procedures", "Compliance Management — map controls to NCA, SAMA, and ISO requirements", "Audit & Control Testing — assess whether controls are implemented and effective", "Maturity Assessment — benchmark security posture against recognized frameworks", "Control Mapping — align multiple standards to eliminate gaps and overlaps"],
    learnAr: ["حوكمة الأمن السيبراني — تحديد الاتجاه والمسؤوليات والسياسات الأمنية", "تقييم المخاطر — تحديد مخاطر أمن المعلومات وتحليلها وترتيب أولوياتها", "تطوير السياسات — صياغة سياسات وإجراءات أمنية واضحة وقابلة للتطبيق", "إدارة الامتثال — ربط الضوابط بمتطلبات NCA وSAMA وISO", "التدقيق واختبار الضوابط — تقييم تطبيق الضوابط وفاعليتها", "تقييم النضج — قياس الوضع الأمني مقارنةً بالأطر المعتمدة", "ربط الضوابط — محاذاة معايير متعددة للقضاء على الثغرات والتداخل"],
    tools: ["Excel / Risk Register", "GRC Platforms", "Power BI", "Policy Libraries", "Audit Working Papers", "Compliance Dashboards"],
    certs: [
      { level: "Beginner / Transition", items: ["CISMP", "ISO 27001 Foundation"] },
      { level: "Intermediate", items: ["CISA", "CGRC", "AAIA", "ISO 27001 Lead Implementer", "ISO 27001 Lead Auditor"] },
      { level: "Advanced", items: ["CISM", "CRISC", "CGEIT", "CompTIA SecurityX", "CISSP", "ISSAP", "ISSEP", "ISSMP", "CCISO", "SABSA SCF/SCP/SCM"] },
    ],
    rolesEn: ["GRC Analyst", "Compliance Officer", "Information Security Auditor", "Cyber Risk Specialist", "Information Security Manager"],
    rolesAr: ["محلل GRC", "مسؤول الامتثال", "مدقق أمن المعلومات", "متخصص مخاطر سيبرانية", "مدير أمن المعلومات"],
    projectsEn: ["Build a Risk Register in Excel with likelihood, impact, and treatment columns", "Conduct a Gap Assessment against ISO 27001 or NCA ECC controls", "Write a complete Information Security Policy for a fictional organization", "Build a Compliance Matrix mapping ISO 27001, NCA, and SAMA controls", "Map ISO 27001, NCA ECC, and SAMA CSF controls to identify shared gaps", "Prepare a board-level security risk summary presentation"],
    projectsAr: ["بناء سجل مخاطر في Excel مع أعمدة الاحتمالية والأثر والمعالجة", "إجراء تقييم فجوات مقابل ضوابط ISO 27001 أو NCA ECC", "كتابة سياسة أمن معلومات شاملة لمنظمة افتراضية", "بناء مصفوفة امتثال تربط ISO 27001 وNCA وSAMA", "ربط ضوابط ISO وNCA ECC وSAMA CSF لتحديد الثغرات", "إعداد ملخص مخاطر أمني للقيادة العليا"],
    noteEn: null,
    noteAr: null,
  },
  {
    slug: "purple-team",
    sectionKey: "core",
    iconName: "Crosshair",
    colorClass: "text-purple-700",
    bgClass: "bg-purple-50/60",
    borderClass: "border-purple-200",
    sortOrder: 3,
    labelEn: "Purple Team",
    labelAr: "الفريق البنفسجي (Purple Team)",
    descriptionEn: "Purple Team is not a standalone team, but an operational model that integrates Red Team (offensive) and Blue Team (defensive) capabilities into a continuous feedback loop. It focuses on validating security controls, improving detection and response capabilities, and measuring the effectiveness of cybersecurity defenses across the full attack lifecycle.",
    descriptionAr: "Purple Team ليس فريقاً مستقلاً، بل هو نموذج تشغيلي يدمج قدرات الفريق الأحمر (الهجومي) والفريق الأزرق (الدفاعي) في حلقة تغذية راجعة مستمرة. يركز على التحقق من فاعلية الضوابط الأمنية، وتحسين قدرات الاكتشاف والاستجابة، وقياس مدى صمود الدفاعات عبر دورة حياة الهجوم الكاملة.",
    learnEn: ["Facilitate real-time collaboration between Red Team and Blue Team during attack simulations", "Identify detection gaps across the Cyber Kill Chain (MITRE ATT&CK aligned)", "Translate attack techniques (TTPs) into actionable detection rules (SIEM / EDR)", "Continuously validate and improve security controls through iterative testing", "Support threat hunting activities using adversary-informed scenarios", "Measure security effectiveness using KPIs: MTTD, MTTR, and detection coverage"],
    learnAr: ["تيسير التعاون الفوري بين الفريقين الأحمر والأزرق خلال محاكاة الهجوم", "رصد ثغرات الاكتشاف عبر Cyber Kill Chain وفق إطار MITRE ATT&CK", "تحويل تقنيات الهجوم (TTPs) إلى قواعد كشف قابلة للتنفيذ في SIEM وEDR", "التحقق المستمر من الضوابط الأمنية وتحسينها عبر اختبارات دورية", "دعم عمليات صيد التهديدات باستخدام سيناريوهات مبنية على سلوك المهاجمين", "قياس فاعلية الأمن بمؤشرات أداء: MTTD وMTTR ونسبة تغطية الاكتشاف"],
    tools: ["Microsoft Sentinel", "Splunk", "CrowdStrike", "Defender for Endpoint", "Atomic Red Team", "MITRE ATT&CK"],
    certs: [
      { level: "Beginner", items: ["ISC2 CC", "CompTIA Security+"] },
      { level: "Intermediate", items: ["CompTIA CySA+", "GSEC", "GPEN"] },
      { level: "Advanced", items: ["GCIH", "OSCP", "GCIA", "Specialized SIEM / DFIR / Threat Hunting"] },
    ],
    rolesEn: ["Cybersecurity Analyst", "Threat Hunter", "Security Operations Specialist", "Detection Engineer", "Penetration Tester (Purple-aligned)", "Cybersecurity Engineer", "Security Architect", "Cybersecurity Risk Specialist"],
    rolesAr: ["محلل أمن سيبراني", "صائد التهديدات", "متخصص عمليات أمنية", "مهندس الاكتشاف", "مختبر اختراق (Purple-aligned)", "مهندس أمن سيبراني", "معماري أمن", "متخصص مخاطر سيبرانية"],
    projectsEn: ["Run an Atomic Red Team simulation and measure SIEM detection coverage", "Tune Splunk detection rules based on Red Team exercise findings", "Build a detection coverage dashboard mapped to MITRE ATT&CK tactics", "Document a full Purple Team exercise with joint Red/Blue recommendations"],
    projectsAr: ["تنفيذ محاكاة هجوم باستخدام Atomic Red Team وقياس نسبة اكتشافها بالـ SIEM", "تعديل قواعد كشف Splunk استناداً إلى نتائج تمرين Red Team", "بناء لوحة تغطية اكتشاف مرتبطة بتكتيكات MITRE ATT&CK", "توثيق تمرين Purple Team متكامل مع التوصيات المشتركة"],
    noteEn: null,
    noteAr: null,
  },
  {
    slug: "cloud-security",
    sectionKey: "complementary",
    iconName: "Cloud",
    colorClass: "text-cyan-700",
    bgClass: "bg-cyan-50/40",
    borderClass: "border-cyan-200",
    sortOrder: 0,
    labelEn: "Cloud Security",
    labelAr: "أمن السحابة",
    descriptionEn: "",
    descriptionAr: "",
    learnEn: ["IAM & Identity", "Logging & Monitoring", "Cloud Misconfigurations", "Shared Responsibility Model", "Container & Kubernetes Security"],
    learnAr: ["IAM والهوية", "التسجيل والمراقبة", "التكوينات الخاطئة", "نموذج المسؤولية المشتركة", "أمن الحاويات وKubernetes"],
    tools: ["AWS", "Azure", "GCP"],
    certs: [
      { level: "Intermediate", items: ["AWS Security Specialty", "Azure Security Engineer Associate"] },
      { level: "Advanced", items: ["CCSP"] },
    ],
    rolesEn: [],
    rolesAr: [],
    projectsEn: ["Configure AWS IAM roles with least-privilege policies", "Detect and remediate S3 bucket misconfigurations", "Build a CloudTrail monitoring dashboard with security alerts", "Scan a Docker container for vulnerabilities using Trivy"],
    projectsAr: ["إعداد AWS IAM Roles وسياسات الحد الأدنى من الصلاحيات", "الكشف عن التكوينات الخاطئة في S3 وتأمينها", "بناء لوحة مراقبة CloudTrail وتنبيهات الأمان", "فحص حاوية Docker بحثاً عن ثغرات باستخدام Trivy"],
    noteEn: null,
    noteAr: null,
  },
  {
    slug: "app-security",
    sectionKey: "complementary",
    iconName: "Code2",
    colorClass: "text-violet-700",
    bgClass: "bg-violet-50/40",
    borderClass: "border-violet-200",
    sortOrder: 1,
    labelEn: "Application Security",
    labelAr: "أمن التطبيقات",
    descriptionEn: "",
    descriptionAr: "",
    learnEn: ["OWASP Top 10", "Secure SDLC", "Code Review", "DevSecOps", "API Security"],
    learnAr: ["OWASP Top 10", "دورة SDLC الآمنة", "مراجعة الكود", "DevSecOps", "أمن APIs"],
    tools: [],
    certs: [
      { level: "Intermediate", items: ["GWAPT", "Practical DevSecOps"] },
      { level: "Advanced", items: ["CSSLP", "OSWE", "OWASP Testing Guide"] },
    ],
    rolesEn: [],
    rolesAr: [],
    projectsEn: ["Perform a web application security assessment aligned with OWASP Top 10", "Conduct a secure code review on an open-source application and document findings", "Build and test a CI/CD pipeline with integrated SAST and DAST tools", "Document API security test findings using Burp Suite"],
    projectsAr: ["أجرِ تقييماً أمنياً لتطبيق ويب وفق منهجية OWASP Top 10", "نفّذ مراجعة كود آمن لتطبيق مفتوح المصدر وحدّد الثغرات", "ابنِ واختبر خط CI/CD مدمج مع أدوات SAST وDASTtools", "وثّق نتائج اختبار API باستخدام Burp Suite"],
    noteEn: null,
    noteAr: null,
  },
  {
    slug: "network-security",
    sectionKey: "complementary",
    iconName: "Globe",
    colorClass: "text-orange-700",
    bgClass: "bg-orange-50/40",
    borderClass: "border-orange-200",
    sortOrder: 2,
    labelEn: "Network Security",
    labelAr: "الأمن السيبراني للشبكات",
    descriptionEn: "",
    descriptionAr: "",
    learnEn: ["Firewalls & IDS/IPS", "Secure Network Architecture", "VPN & Secure Remote Access", "Network Segmentation", "Traffic Analysis & Monitoring"],
    learnAr: ["جدران الحماية والـ IDS/IPS", "بنية الشبكات الآمنة", "الـ VPN والوصول عن بُعد الآمن", "تجزئة الشبكات (Segmentation)", "مراقبة حركة الشبكة"],
    tools: [],
    certs: [
      { level: "Beginner", items: ["CompTIA Network+"] },
      { level: "Intermediate", items: ["PCNSA", "NSE 4/5/6", "CND"] },
      { level: "Advanced", items: ["PCNSE"] },
    ],
    rolesEn: [],
    rolesAr: [],
    projectsEn: ["Design a segmented and secured network architecture in GNS3 or Packet Tracer", "Configure Firewall rules and access control lists", "Analyze network traffic using Wireshark and identify anomalies", "Set up a secure VPN and test remote connectivity"],
    projectsAr: ["تصميم بنية شبكة مجزأة ومؤمنة في GNS3 أو Packet Tracer", "تكوين قواعد Firewall وقوائم التحكم بالوصول", "تحليل حركة الشبكة باستخدام Wireshark وتحديد الشذوذ", "إعداد VPN آمن واختبار اتصاله عن بعد"],
    noteEn: null,
    noteAr: null,
  },
  {
    slug: "ics-ot",
    sectionKey: "complementary",
    iconName: "Cpu",
    colorClass: "text-amber-700",
    bgClass: "bg-amber-50/40",
    borderClass: "border-amber-200",
    sortOrder: 3,
    labelEn: "ICS / OT Security",
    labelAr: "أمن الأنظمة الصناعية (ICS/OT)",
    descriptionEn: "Focuses on securing Industrial Control Systems, Operational Technology, and SCADA environments critical to energy, utilities, manufacturing, and critical national infrastructure.",
    descriptionAr: "يركز على تأمين أنظمة التحكم الصناعية والتقنيات التشغيلية وبيئات SCADA الحيوية في قطاعات الطاقة والمرافق والتصنيع والبنية التحتية الوطنية.",
    learnEn: ["ICS/SCADA Architecture & Protocols (Modbus, DNP3, IEC 61850)", "OT Network Segmentation using the Purdue Model", "ICS Vulnerability Assessment & Risk Management", "Industrial Incident Response & Recovery", "IEC 62443 Framework & Security Zones", "OT Asset Inventory & Continuous Monitoring"],
    learnAr: ["بنية ICS/SCADA والبروتوكولات (Modbus، DNP3، IEC 61850)", "تجزئة شبكة OT وفق نموذج Purdue", "تقييم الثغرات وإدارة المخاطر في بيئات ICS", "الاستجابة للحوادث والتعافي في البيئات الصناعية", "إطار IEC 62443 ومناطق الأمان", "جرد أصول OT ومراقبتها المستمرة"],
    tools: ["Claroty", "Nozomi Networks", "Dragos", "Wireshark", "Nmap (passive)", "OSIsoft PI"],
    certs: [
      { level: "Beginner", items: ["CompTIA Security+"] },
      { level: "Intermediate", items: ["GICSP"] },
      { level: "Advanced", items: ["GRID", "IEC 62443 Cybersecurity Expert"] },
    ],
    rolesEn: [],
    rolesAr: [],
    projectsEn: ["Design a network segmentation model for an ICS environment using the Purdue Model", "Perform a passive OT network discovery and asset inventory exercise", "Map ICS vulnerabilities and controls to IEC 62443 security levels", "Develop an incident response playbook for an ICS/OT environment"],
    projectsAr: ["تصميم نموذج تجزئة شبكة لبيئة ICS وفق نموذج Purdue", "إجراء اكتشاف سلبي لشبكة OT وإعداد قائمة جرد الأصول", "تحليل ثغرات ICS وربط الضوابط بمستويات أمان IEC 62443", "إعداد دليل الاستجابة للحوادث لبيئة ICS/OT"],
    noteEn: null,
    noteAr: null,
  },
];

let seeded = false;

async function ensureSeeded() {
  if (seeded) return;
  for (const t of DEFAULT_TRACKS) {
    await db.insert(roadmapTracks).values(t as any).onConflictDoNothing();
  }
  seeded = true;
}

/* ── PUBLIC ROUTES ─────────────────────────────────────────────────────────── */

router.get("/roadmap/tracks", async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(roadmapTracks)
      .where(eq(roadmapTracks.isEnabled, true))
      .orderBy(asc(roadmapTracks.sectionKey), asc(roadmapTracks.sortOrder));
    res.json(rows);
  } catch (err) {
    console.error("GET /roadmap/tracks error", err);
    res.status(500).json({ error: "Failed to fetch tracks" });
  }
});

/* ── ADMIN ROUTES ──────────────────────────────────────────────────────────── */

router.get("/roadmap/tracks/admin", requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(roadmapTracks)
      .orderBy(asc(roadmapTracks.sectionKey), asc(roadmapTracks.sortOrder));
    res.json(rows);
  } catch (err) {
    console.error("GET /roadmap/tracks/admin error", err);
    res.status(500).json({ error: "Failed to fetch tracks" });
  }
});

router.post("/roadmap/tracks", requireAdmin, async (req, res) => {
  try {
    const data = req.body;
    const [row] = await db.insert(roadmapTracks).values({
      ...data,
      updatedAt: new Date(),
    }).returning();
    res.status(201).json(row);
  } catch (err) {
    console.error("POST /roadmap/tracks error", err);
    res.status(500).json({ error: "Failed to create track" });
  }
});

router.put("/roadmap/tracks/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { id: _id, createdAt: _c, ...data } = req.body;
    const [row] = await db
      .update(roadmapTracks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(roadmapTracks.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: "Track not found" });
    res.json(row);
  } catch (err) {
    console.error("PUT /roadmap/tracks/:id error", err);
    res.status(500).json({ error: "Failed to update track" });
  }
});

router.patch("/roadmap/tracks/:id/toggle", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { isEnabled } = req.body;
    const [row] = await db
      .update(roadmapTracks)
      .set({ isEnabled: Boolean(isEnabled), updatedAt: new Date() })
      .where(eq(roadmapTracks.id, id))
      .returning();
    if (!row) return res.status(404).json({ error: "Track not found" });
    res.json(row);
  } catch (err) {
    console.error("PATCH /roadmap/tracks/:id/toggle error", err);
    res.status(500).json({ error: "Failed to toggle track" });
  }
});

router.delete("/roadmap/tracks/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await db.delete(roadmapTracks).where(eq(roadmapTracks.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /roadmap/tracks/:id error", err);
    res.status(500).json({ error: "Failed to delete track" });
  }
});

export default router;
