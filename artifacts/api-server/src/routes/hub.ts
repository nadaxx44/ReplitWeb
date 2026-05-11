import { Router } from "express";
import { db } from "@workspace/db";
import {
  homepageVideosTable, type InsertHomepageVideo,
  hubContentTable, type InsertHubContent,
  lmsCoursesTable,
  lmsUserProgressTable,
} from "@workspace/db/schema";
import { requireAdmin } from "../middlewares/requireAdmin";
import { eq, asc, ilike, and, or, sql } from "drizzle-orm";
import { saveVersion } from "./approvals";
import path from "path";
import fs from "fs";

const UPLOADS_DIR = path.resolve("/home/runner/workspace/uploads");

// Normalize a hub_content row so that `frameworks` is always a populated array.
// Backward-compat: existing rows with framework text but empty frameworks array are lifted.
type HubRow = typeof hubContentTable.$inferSelect;
function normalizeHubRow(row: HubRow): HubRow {
  if (!row.frameworks || row.frameworks.length === 0) {
    return { ...row, frameworks: row.framework ? [row.framework] : [] };
  }
  return row;
}

// Normalize the request body before writing to DB.
// Ensures both `frameworks` (jsonb) and `framework` (text compat) are set.
function normalizeHubBody(body: Record<string, unknown>): Record<string, unknown> {
  const fwArray: string[] = Array.isArray(body.frameworks)
    ? (body.frameworks as string[])
    : typeof body.framework === "string" && body.framework
      ? [body.framework as string]
      : [];
  const fwFirst = fwArray[0] ?? "";
  return { ...body, frameworks: fwArray, framework: fwFirst };
}

async function syncHubLmsCourse(hub: typeof hubContentTable.$inferSelect) {
  const [existing] = await db
    .select({ id: lmsCoursesTable.id })
    .from(lmsCoursesTable)
    .where(eq(lmsCoursesTable.hubContentId, hub.id));

  if (hub.lmsEnabled) {
    const courseData = {
      titleEn:            hub.titleEn,
      titleAr:            hub.titleAr,
      descEn:             hub.descEn,
      descAr:             hub.descAr,
      videoUrl:           hub.lmsVideoUrl,
      completionMode:     hub.lmsCompletionMode,
      quizEnabled:        hub.lmsQuizEnabled,
      certificateEnabled: hub.lmsCertEnabled,
      passingScore:       hub.lmsPassingScore,
      maxAttempts:        hub.lmsMaxAttempts,
      isPublished:        hub.isPublished,
      isAssignable:       hub.lmsAssignable,
      lmsContentType:     hub.lmsContentType,
      hubContentId:       hub.id,
      category:           hub.category,
      framework:          hub.framework,
      audience:           hub.audience,
      tags:               hub.tags,
      tagsAr:             hub.tagsAr,
      updatedAt:          new Date(),
    };
    if (existing) {
      await db.update(lmsCoursesTable).set(courseData).where(eq(lmsCoursesTable.id, existing.id));
    } else {
      await db.insert(lmsCoursesTable).values({ ...courseData, thumbnailUrl: hub.img ?? "" });
    }
  } else if (existing) {
    await db.update(lmsCoursesTable)
      .set({ isPublished: false, updatedAt: new Date() })
      .where(eq(lmsCoursesTable.id, existing.id));
  }
}

const router = Router();

// ── Seed: Homepage Videos ─────────────────────────────────────────────────────
const SEED_HOMEPAGE_VIDEOS: Omit<InsertHomepageVideo, "sortOrder" | "isPublished">[] = [
  {
    titleEn: "Introduction to Cybersecurity Awareness",
    titleAr: "مقدمة في التوعية بالأمن السيبراني",
    descEn: "A beginner-friendly overview of why cybersecurity awareness matters and what every employee should know to stay protected.",
    descAr: "نظرة عامة للمبتدئين حول أهمية التوعية بالأمن السيبراني وما يجب على كل موظف معرفته للبقاء محميًا.",
    img: "video-thumb-1.png",
    sourceType: "upload",
    videoUrl: "",
    duration: "3:24",
    tags: ["Beginner", "Awareness"],
    tagsAr: ["للمبتدئين", "توعية"],
    language: "both",
  },
  {
    titleEn: "How Phishing Attacks Work",
    titleAr: "كيف تعمل هجمات التصيّد الاحتيالي",
    descEn: "A visual walkthrough of a real phishing attack — from the attacker's perspective. Understand how they craft convincing lures and how you can spot them.",
    descAr: "جولة مرئية في هجوم تصيّد احتيالي حقيقي — من منظور المهاجم. افهم كيف يصنعون الطُّعم المقنع وكيف يمكنك اكتشافه.",
    img: "video-thumb-2.png",
    sourceType: "upload",
    videoUrl: "",
    duration: "4:10",
    tags: ["Phishing", "Email Threats"],
    tagsAr: ["تصيّد احتيالي", "تهديدات البريد"],
    language: "both",
  },
  {
    titleEn: "Password Security & MFA",
    titleAr: "أمن كلمات المرور والمصادقة متعددة العوامل",
    descEn: "Everything you need to know about creating strong passwords and enabling multi-factor authentication on your most critical accounts.",
    descAr: "كل ما تحتاج معرفته حول إنشاء كلمات مرور قوية وتفعيل المصادقة متعددة العوامل على أهم حساباتك.",
    img: "poster-password.png",
    sourceType: "upload",
    videoUrl: "",
    duration: "5:05",
    tags: ["Passwords", "MFA"],
    tagsAr: ["كلمات المرور", "المصادقة"],
    language: "both",
  },
  {
    titleEn: "Secure Remote Work Practices",
    titleAr: "ممارسات العمل عن بُعد الآمن",
    descEn: "Practical guidance for maintaining security while working from home — covering VPN usage, secure Wi-Fi, and protecting sensitive data outside the office.",
    descAr: "إرشادات عملية للحفاظ على الأمن أثناء العمل من المنزل — تشمل استخدام VPN وتأمين Wi-Fi وحماية البيانات الحساسة.",
    img: "poster-device.png",
    sourceType: "upload",
    videoUrl: "",
    duration: "6:20",
    tags: ["Remote Work", "Best Practices"],
    tagsAr: ["العمل عن بُعد", "أفضل الممارسات"],
    language: "both",
  },
];

// ── Seed: Knowledge Hub Content ───────────────────────────────────────────────
type SeedItem = Omit<InsertHubContent, "sortOrder" | "isPublished">;

const SEED_HUB_CONTENT: SeedItem[] = [
  {
    titleEn: "NCA ECC: Understanding Saudi Arabia's Core Cybersecurity Framework",
    titleAr: "ضوابط ECC: فهم الإطار الأساسي للأمن السيبراني في المملكة",
    descEn: "A deep dive into the NCA Essential Cybersecurity Controls — who they apply to, what they cover, and how to achieve compliance.",
    descAr: "تعمق في الضوابط الأساسية للأمن السيبراني — من ينطبق عليها، وما تشمله، وكيفية تحقيق الامتثال.",
    contentType: "article",
    sourceType: "internal",
    url: "",
    img: "article-1.png",
    bodyEn: "The Essential Cybersecurity Controls (ECC-1:2018) issued by the National Cybersecurity Authority (NCA) are the primary cybersecurity regulatory framework for government entities and critical national infrastructure in Saudi Arabia.\n\nScope & Applicability:\nECC applies to all government entities, semi-government entities, and organizations forming part of the critical national infrastructure operating in Saudi Arabia.\n\nFive Control Domains:\n1. Cybersecurity Governance — policies, roles, responsibilities, and oversight\n2. Cybersecurity Defense — technical and procedural controls for protecting systems\n3. Cybersecurity Resilience — business continuity and disaster recovery capabilities\n4. Third-Party Cybersecurity — vendor and partner risk management\n5. Industrial Control Systems — protecting OT and SCADA environments\n\nCompliance Approach:\n• Conduct a gap assessment against the 114 main controls\n• Prioritize controls based on risk level and operational impact\n• Document policies, procedures, and implementation evidence\n• Prepare for NCA audits with comprehensive compliance records",
    bodyAr: "الضوابط الأساسية للأمن السيبراني (ECC-1:2018) الصادرة عن هيئة الأمن السيبراني الوطنية هي الإطار التنظيمي الأساسي للأمن السيبراني للجهات الحكومية والبنية التحتية الحيوية في المملكة العربية السعودية.",
    category: "compliance",
    tags: ["NCA", "ECC", "Compliance", "Framework"],
    tagsAr: ["هيئة الأمن السيبراني", "ECC", "الامتثال"],
    audience: "grc",
    language: "both",
    isFeatured: true,
    readTime: "8",
    duration: "",
  },
  {
    titleEn: "Building a Cybersecurity Culture: From Policy to Practice",
    titleAr: "بناء ثقافة الأمن السيبراني: من السياسة إلى التطبيق",
    descEn: "Practical strategies for embedding cybersecurity awareness into your organization's DNA — beyond compliance checklists.",
    descAr: "استراتيجيات عملية لترسيخ ثقافة الأمن السيبراني في مؤسستك — تتجاوز قوائم الامتثال إلى التطبيق الفعلي.",
    contentType: "article",
    sourceType: "internal",
    url: "",
    img: "article-2.png",
    bodyEn: "Cybersecurity culture is not a one-time training exercise — it is an ongoing organizational commitment that permeates hiring, onboarding, daily operations, and leadership behavior.\n\nKey Pillars of Security Culture:\n1. Leadership Commitment — security must be visible from the top\n2. Continuous Awareness — regular training, phishing simulations, and updates\n3. Clear Policies — simple, accessible, and enforced security policies\n4. Incident Learning — treat near-misses as learning opportunities, not failures\n5. Positive Reinforcement — reward secure behaviors, not just penalize violations",
    bodyAr: "ثقافة الأمن السيبراني ليست تدريبًا لمرة واحدة — بل هي التزام تنظيمي مستمر يتخلل التوظيف والتأهيل والعمليات اليومية وسلوك القيادة.",
    category: "awareness",
    tags: ["Awareness", "Culture", "Training", "Employees"],
    tagsAr: ["التوعية", "الثقافة", "التدريب", "الموظفين"],
    audience: "management",
    language: "both",
    isFeatured: true,
    readTime: "6",
    duration: "",
  },
  {
    titleEn: "Cybersecurity Incident Response Framework",
    titleAr: "إطار الاستجابة للحوادث السيبرانية",
    descEn: "A structured guide to preparing for, detecting, containing, recovering from, and learning from cyber incidents.",
    descAr: "دليل منظم للاستعداد للحوادث السيبرانية واكتشافها واحتوائها والتعافي منها واستخلاص الدروس منها.",
    contentType: "article",
    sourceType: "internal",
    url: "",
    fileName: "Sample Incident Response Procedure.docx",
    img: "Thumbnail_Incident_Response_Framework_1776708434916.png",
    bodyEn: "Cybersecurity incidents are inevitable in today’s digital environment. Organizations must be prepared with a structured and well-defined incident response framework to minimize damage, protect sensitive data, and ensure operational continuity.\n\n1. Incident Response Lifecycle\n\nThe incident response process consists of five key phases:\n\nPreparation\nOrganizations must establish policies, procedures, monitoring capabilities, and train personnel to effectively respond to incidents.\n\nIdentification & Analysis\nIncidents are identified through monitoring tools such as IDS/IPS, antivirus systems, and user reports. Once detected, incidents are analyzed to determine their source, scope, and impact.\n\nContainment & Eradication\nContainment limits the spread of the attack and prevents further damage. Eradication focuses on removing malicious components and fixing vulnerabilities.\n\nRecovery\nSystems are restored to normal operations by reinstalling systems, applying patches, restoring data, and validating system integrity.\n\nPost-Incident Activities\nOrganizations conduct lessons learned sessions to improve future response capabilities and update controls and procedures.\n\n2. Incident Classification\nIncidents are classified based on impact levels: low, medium, and high. Impact is assessed across confidentiality, integrity, and availability.\n\n3. Cyber Incident Response Team (CIRT)\nA dedicated CIRT is responsible for monitoring threats, investigating incidents, coordinating response activities, and protecting organizational assets.\n\n4. Key Objectives\n• Minimize operational disruption\n• Protect sensitive data\n• Ensure compliance with regulations\n• Support investigation and forensic activities\n\n5. Communication & Reporting\nEffective communication is critical. All incidents must be reported through secure channels and handled based on predefined escalation procedures.\n\n6. Lessons Learned\nPost-incident analysis ensures continuous improvement by identifying weaknesses and strengthening security posture.\n\nConclusion\nA strong incident response framework enhances organizational resilience, reduces risks, and ensures faster recovery from cyber threats.",
    bodyAr: "في ظل التهديدات السيبرانية المتزايدة، أصبح من الضروري أن تمتلك الجهات إطارًا واضحًا ومنظمًا للاستجابة للحوادث، بهدف تقليل الأضرار وحماية البيانات وضمان استمرارية الأعمال.\n\n1. دورة حياة الاستجابة للحوادث\n\nيتكون إطار الاستجابة للحوادث من خمس مراحل أساسية:\n\nالاستعداد\nتشمل إعداد السياسات والإجراءات، وتدريب الفرق، وتوفير أدوات المراقبة.\n\nالاكتشاف والتحليل\nيتم اكتشاف الحوادث من خلال أنظمة المراقبة أو بلاغات المستخدمين، ثم تحليلها لتحديد المصدر والأثر.\n\nالاحتواء والمعالجة\nيهدف الاحتواء إلى تقليل انتشار الهجوم، بينما تركز المعالجة على إزالة التهديدات ومعالجة الثغرات.\n\nالتعافي\nاستعادة الأنظمة للعمل بشكل طبيعي مع التأكد من سلامتها.\n\nما بعد الحادث\nتحليل الحادث واستخلاص الدروس لتحسين الاستجابة مستقبلًا.\n\n2. تصنيف الحوادث\nيتم تصنيف الحوادث حسب مستوى التأثير: منخفض، متوسط، عالي. ويتم تقييم التأثير بناءً على السرية والسلامة والتوفر.\n\n3. فريق الاستجابة للحوادث (CIRT)\nيتولى الفريق مراقبة التهديدات، تحليل الحوادث، تنسيق الاستجابة، وحماية الأصول التقنية.\n\n4. الأهداف الرئيسية\n• تقليل تأثير الحوادث\n• حماية البيانات الحساسة\n• تحقيق الامتثال\n• دعم التحقيقات الرقمية\n\n5. الاتصال والإبلاغ\nيجب الإبلاغ عن الحوادث عبر قنوات آمنة ووفق إجراءات محددة.\n\n6. الدروس المستفادة\nتحسين العمليات بناءً على تحليل الحوادث السابقة.\n\nالخلاصة\nوجود إطار فعال للاستجابة للحوادث يعزز جاهزية المنظمة ويقلل المخاطر ويسرّع التعافي.",
    category: "awareness",
    tags: ["Incident Response", "Awareness", "CIRT", "Recovery"],
    tagsAr: ["الاستجابة للحوادث", "التوعية", "فريق الاستجابة", "التعافي"],
    audience: "general",
    framework: "",
    language: "both",
    isFeatured: true,
    readTime: "5",
    duration: "",
  },
  {
    titleEn: "Sample Incident Response Procedure",
    titleAr: "نموذج إجراءات الاستجابة للحوادث",
    descEn: "A ready-to-reference, practical Incident Response Procedure covering all six standard IR phases — aligned with NIST SP 800-61 and ISO 27001 Annex A.16.",
    descAr: "إجراء عملي جاهز للاستخدام يغطي المراحل الست القياسية للاستجابة للحوادث، متوافق مع NIST SP 800-61 ومعيار ISO 27001.",
    contentType: "guide",
    sourceType: "internal",
    url: "",
    img: "Thumbnail_Incident_Response_Framework_1776708434916.png",
    bodyEn: `SAMPLE INCIDENT RESPONSE PROCEDURE
Aligned with NIST SP 800-61 | ISO 27001 Annex A.16 | NCA ECC Domain 3

──────────────────────────────────────────
1. PURPOSE & SCOPE
──────────────────────────────────────────
This procedure defines the structured steps your organization follows when a cybersecurity incident is detected, suspected, or reported. It applies to all staff, contractors, and third parties who handle organizational information or operate systems on its behalf.

──────────────────────────────────────────
PHASE 1 — PREPARATION
──────────────────────────────────────────
Preparation is the most critical phase. It determines how fast and effectively you can respond when an incident occurs.

Key Actions:
• Establish an Incident Response Team (IRT) with clearly assigned roles:
  – IR Lead / Manager: overall coordination and escalation decisions
  – Security Analyst: technical investigation and containment actions
  – IT Operations: system isolation, backup restoration, patch deployment
  – Legal / Compliance: regulatory notification obligations
  – Communications: internal messaging and external PR if required
• Maintain an up-to-date asset inventory including all critical systems, data owners, and network diagrams
• Deploy monitoring tools: SIEM, IDS/IPS, EDR, log aggregation platforms
• Define and publish an Incident Classification Matrix (see Phase 2)
• Establish and rehearse communication trees and escalation paths
• Pre-configure and test out-of-band communication channels (e.g., a separate messaging platform independent of potentially compromised corporate systems)
• Conduct tabletop exercises at least annually for each incident scenario type
• Maintain pre-approved emergency change procedures to speed up containment actions

Sample Preparation Checklist:
☐ IR policy and procedure documented and approved
☐ IRT members identified and trained
☐ Monitoring and alerting tools operational
☐ Contact list for law enforcement, legal counsel, and regulators available
☐ Forensic investigation tools and preserved evidence chain-of-custody process defined

──────────────────────────────────────────
PHASE 2 — IDENTIFICATION
──────────────────────────────────────────
Identification is the process of detecting and confirming that a security incident has occurred, and understanding its initial scope.

Detection Sources:
• Automated alerts from SIEM, IDS/IPS, or endpoint protection tools
• User reports via IT helpdesk or a dedicated security hotline
• Threat intelligence feeds flagging indicators of compromise (IoCs)
• Anomalous access patterns surfaced by data loss prevention (DLP) tools
• Third-party notifications (ISPs, law enforcement, or affected partners)

Incident Classification Matrix:
Classify every incident by severity to determine the appropriate response speed and escalation level.

• Critical (P1): Active ransomware encryption; confirmed data exfiltration; compromise of privileged accounts; attack on operational technology / industrial control systems. Response time: Immediate — within 1 hour.
• High (P2): Malware infection on a corporate endpoint; unauthorized access to sensitive systems; successful phishing attack with credential harvest. Response time: Within 4 hours.
• Medium (P3): Suspicious login attempts with no confirmed compromise; policy violation with possible data exposure; malware blocked before execution. Response time: Within 24 hours.
• Low (P4): Isolated spam or phishing email with no user interaction; routine vulnerability scan findings; minor policy violations. Response time: Within 72 hours.

Documentation at Identification Stage:
• Incident ID and timestamp of detection
• Reporting party (user, system, third party)
• Affected systems, accounts, or data
• Initial assessment of impact (confidentiality, integrity, availability)
• Preliminary classification (P1–P4)

──────────────────────────────────────────
PHASE 3 — CONTAINMENT
──────────────────────────────────────────
Containment limits the damage and prevents the incident from spreading to additional systems, while preserving evidence for investigation.

Short-Term Containment Actions (immediate, within hours):
• Isolate affected hosts from the network (disable network adapters or place in a quarantine VLAN — do not power off)
• Disable or lock compromised user accounts
• Block malicious IP addresses, domains, or file hashes at the firewall and proxy level
• Preserve system state: take memory dumps and disk images before any remediation

Long-Term Containment Actions (while eradication is prepared):
• Deploy temporary firewall rules to restrict lateral movement
• Increase monitoring on related systems and accounts for signs of spread
• Rotate credentials for accounts that may have been exposed
• Notify relevant internal stakeholders based on the escalation matrix
• Assess whether regulatory notification obligations are triggered (e.g., Saudi PDPL: notify NCA within 72 hours for high-severity incidents affecting personal data)

Evidence Preservation Guidelines:
• Use write-blockers when acquiring disk images
• Record chain-of-custody for all collected evidence
• Maintain secure, tamper-evident storage
• Document all investigation actions with timestamps

──────────────────────────────────────────
PHASE 4 — ERADICATION
──────────────────────────────────────────
Eradication removes the root cause and ensures the threat is fully eliminated from the environment before systems are restored.

Key Actions:
• Identify the root cause: Was it a phishing email? An unpatched vulnerability? A misconfigured service? Compromised credentials?
• Remove all malicious artifacts: malware files, persistence mechanisms (registry keys, scheduled tasks, startup scripts), backdoors, and unauthorized accounts
• Apply patches or configuration fixes to close the exploited vulnerability
• Reset credentials for all affected and potentially exposed accounts
• Scan all related systems — lateral movement often means multiple hosts are affected
• Verify with security tooling (EDR, AV, threat hunting) that no traces of the threat remain

Do Not Restore Until:
☐ Root cause is definitively identified
☐ All identified malware and persistence mechanisms are removed
☐ Exploited vulnerabilities are patched or mitigated
☐ All affected credentials are reset

──────────────────────────────────────────
PHASE 5 — RECOVERY
──────────────────────────────────────────
Recovery restores affected systems to normal, verified operation in a controlled and monitored manner.

Recovery Steps:
1. Restore systems from clean, verified backups (validate backup integrity before use)
2. Rebuild compromised systems from a known-good baseline where full re-imaging is required
3. Validate system integrity before reconnecting to the network (hash verification, AV scan, configuration audit)
4. Reintroduce services gradually — in priority order based on business criticality
5. Monitor restored systems intensively during a defined stabilization period (recommended: minimum 30 days post-incident)
6. Confirm with system owners and business stakeholders that operations are functioning normally

Post-Recovery Verification Checklist:
☐ All restored systems scanned and verified clean
☐ Credentials rotated for affected accounts
☐ Logging and monitoring confirmed operational on restored systems
☐ Stakeholders notified that services are restored
☐ Stabilization monitoring period formally started

──────────────────────────────────────────
PHASE 6 — LESSONS LEARNED
──────────────────────────────────────────
The lessons learned phase captures what happened, evaluates the response, and produces concrete improvements to prevent recurrence.

Conduct a Post-Incident Review (PIR) within 2 weeks of incident closure.

PIR Agenda:
1. Timeline Reconstruction — build a complete chronological sequence of events from first indicator to full recovery
2. Root Cause Analysis — what vulnerability, misconfiguration, or human error allowed the incident to occur?
3. Response Effectiveness — what worked well? What caused delays? Were escalation paths followed?
4. Impact Assessment — what data, systems, or operations were affected? What was the estimated business impact?
5. Control Gaps — which security controls failed or were absent?
6. Improvement Actions — assign specific, time-bound remediation tasks to responsible owners

PIR Output: A written Incident Report containing:
• Executive summary (non-technical, 1 page)
• Technical timeline
• Root cause analysis
• Impact assessment
• Remediation actions with owners and due dates
• Metrics: Mean Time to Detect (MTTD), Mean Time to Contain (MTTC), Mean Time to Recover (MTTR)

Use PIR findings to update:
• Incident response procedures and playbooks
• Security awareness training materials
• Risk register entries
• Monitoring rules and alerting thresholds

──────────────────────────────────────────
REGULATORY ALIGNMENT NOTES
──────────────────────────────────────────
• NIST SP 800-61 Rev. 2: The six phases map directly to the NIST IR lifecycle (Prepare → Detect & Analyze → Contain/Eradicate/Recover → Post-Incident Activity)
• ISO 27001:2022 Annex A.5.26 – Response to information security incidents
• ISO 27001:2022 Annex A.5.27 – Learning from information security incidents
• NCA ECC Domain 3 (Cybersecurity Resilience) — requires documented IR procedures, CIRT establishment, and regular exercises
• Saudi PDPL — incidents involving personal data must be reported to the relevant authority within 72 hours of discovery`,
    bodyAr: `نموذج إجراءات الاستجابة للحوادث
متوافق مع NIST SP 800-61 | ISO 27001 المرفق أ.16 | ضوابط ECC للهيئة الوطنية للأمن السيبراني

──────────────────────────────────────────
1. الغرض والنطاق
──────────────────────────────────────────
تُحدد هذه الإجراءات الخطوات المنظمة التي تتبعها مؤسستك عند اكتشاف حادثة أمنية سيبرانية أو الاشتباه بها أو الإبلاغ عنها. تنطبق على جميع الموظفين والمقاولين والأطراف الثالثة الذين يتعاملون مع المعلومات التنظيمية أو يشغّلون الأنظمة نيابةً عنها.

──────────────────────────────────────────
المرحلة الأولى — الاستعداد
──────────────────────────────────────────
الاستعداد هو المرحلة الأكثر أهمية؛ إذ يحدد مدى سرعة وفاعلية الاستجابة عند وقوع حادثة.

الإجراءات الرئيسية:
• تشكيل فريق الاستجابة للحوادث (IRT) مع تحديد الأدوار بوضوح:
  – قائد الاستجابة: التنسيق العام واتخاذ قرارات التصعيد
  – محلل الأمن: التحقيق التقني وإجراءات الاحتواء
  – عمليات تقنية المعلومات: عزل الأنظمة، واستعادة النسخ الاحتياطية، ونشر التحديثات
  – الشؤون القانونية والامتثال: الالتزامات التنظيمية للإخطار
  – الاتصالات: الرسائل الداخلية والعلاقات العامة الخارجية عند الحاجة
• الاحتفاظ بجرد محدّث للأصول يشمل جميع الأنظمة الحيوية وأصحاب البيانات ومخططات الشبكة
• نشر أدوات المراقبة: SIEM وأنظمة IDS/IPS وEDR ومنصات تجميع السجلات
• تحديد وإعلان مصفوفة تصنيف الحوادث (راجع المرحلة الثانية)
• إجراء تمارين محاكاة (Tabletop Exercises) سنويًا على الأقل لكل نوع من سيناريوهات الحوادث

──────────────────────────────────────────
المرحلة الثانية — الاكتشاف والتحليل
──────────────────────────────────────────
هي عملية رصد وتأكيد وقوع حادثة أمنية وفهم نطاقها الأولي.

مصادر الاكتشاف:
• تنبيهات تلقائية من SIEM أو IDS/IPS أو أدوات الحماية على الأجهزة
• بلاغات المستخدمين عبر مكتب المساعدة أو خط ساخن مخصص للأمن
• مصادر استخبارات التهديدات التي تُشير إلى مؤشرات الاختراق (IoCs)
• إشعارات من أطراف ثالثة (مزودو الخدمة، أجهزة إنفاذ القانون، الشركاء)

مصفوفة تصنيف الحوادث:
• حرج (P1): تشفير برامج الفدية النشطة؛ تسريب بيانات مؤكد؛ اختراق حسابات ذات صلاحيات عالية. وقت الاستجابة: فوري — خلال ساعة.
• عالٍ (P2): إصابة بالبرمجيات الخبيثة على جهاز مؤسسي؛ وصول غير مصرح به لأنظمة حساسة. وقت الاستجابة: خلال 4 ساعات.
• متوسط (P3): محاولات تسجيل دخول مشبوهة دون اختراق مؤكد؛ انتهاك سياسة مع احتمال كشف بيانات. وقت الاستجابة: خلال 24 ساعة.
• منخفض (P4): رسائل تصيّد مُحجوبة دون تفاعل من المستخدم؛ انتهاكات سياسية بسيطة. وقت الاستجابة: خلال 72 ساعة.

──────────────────────────────────────────
المرحلة الثالثة — الاحتواء
──────────────────────────────────────────
يهدف الاحتواء إلى الحدّ من الضرر ومنع الحادثة من الانتشار إلى أنظمة إضافية مع الحفاظ على الأدلة للتحقيق.

إجراءات الاحتواء الفوري:
• عزل الأجهزة المتأثرة عن الشبكة (تعطيل محولات الشبكة أو وضعها في شبكة VLAN معزولة — لا تُوقف تشغيل الجهاز)
• تعطيل أو قفل الحسابات المخترقة
• حجب عناوين IP الخبيثة والنطاقات وهاشات الملفات على جدار الحماية والبروكسي
• الحفاظ على حالة النظام: أخذ صور ذاكرة وأقراص قبل أي إصلاح

إجراءات الاحتواء طويل الأمد:
• نشر قواعد جدار حماية مؤقتة لتقييد الحركة الجانبية
• رفع مستوى المراقبة على الأنظمة والحسابات ذات الصلة
• تغيير بيانات اعتماد الحسابات التي ربما تعرضت للكشف
• تقييم ما إذا كانت التزامات الإخطار التنظيمي منطبقة (مثل نظام حماية البيانات الشخصية السعودي: الإخطار خلال 72 ساعة)

──────────────────────────────────────────
المرحلة الرابعة — الاستئصال
──────────────────────────────────────────
يُزيل الاستئصال السبب الجذري ويضمن القضاء التام على التهديد من البيئة قبل استعادة الأنظمة.

الإجراءات الرئيسية:
• تحديد السبب الجذري: هل كانت رسالة تصيّد؟ ثغرة غير مُرقّعة؟ إعداد خاطئ؟ بيانات اعتماد مخترقة؟
• إزالة جميع المكونات الخبيثة: ملفات البرمجيات الخبيثة، آليات الاستمرارية، الحسابات غير المصرح بها
• تطبيق التحديثات أو إصلاح الإعدادات لسد الثغرة المُستغلة
• إعادة تعيين بيانات اعتماد جميع الحسابات المتأثرة
• فحص جميع الأنظمة ذات الصلة للتأكد من خلوها من التهديد

لا تستعيد العمليات إلا بعد:
☐ التحقق من تحديد السبب الجذري بشكل قاطع
☐ إزالة جميع البرمجيات الخبيثة وآليات الاستمرارية
☐ تطبيق رقع الثغرات المُستغلة أو التخفيف منها
☐ إعادة تعيين جميع بيانات الاعتماد المتأثرة

──────────────────────────────────────────
المرحلة الخامسة — التعافي
──────────────────────────────────────────
يستعيد التعافي الأنظمة المتأثرة إلى وضع التشغيل الطبيعي والموثَّق بصورة تدريجية وخاضعة للمراقبة.

خطوات التعافي:
1. استعادة الأنظمة من نسخ احتياطية نظيفة وموثَّقة (تحقق من سلامة النسخ الاحتياطية قبل الاستخدام)
2. إعادة بناء الأنظمة المخترقة من خط أساس موثوق عند الحاجة
3. التحقق من سلامة النظام قبل إعادة الاتصال بالشبكة
4. إعادة إدخال الخدمات تدريجيًا بترتيب الأولوية بحسب الأهمية التشغيلية
5. مراقبة الأنظمة المستعادة بشكل مكثف خلال فترة استقرار محددة (يُنصح بـ 30 يومًا على الأقل)
6. التأكيد مع أصحاب الأنظمة وأصحاب المصلحة من الأعمال على العودة الطبيعية للعمليات

──────────────────────────────────────────
المرحلة السادسة — الدروس المستفادة
──────────────────────────────────────────
تُسجّل هذه المرحلة ما حدث وتُقيّم الاستجابة وتُنتج تحسينات ملموسة لمنع التكرار.

أجرِ مراجعة ما بعد الحادثة (PIR) خلال أسبوعين من إغلاق الحادثة.

محاور المراجعة:
1. إعادة بناء الجدول الزمني — تسلسل زمني كامل من أول مؤشر حتى الاستعادة الكاملة
2. تحليل السبب الجذري — ما الثغرة أو الإعداد الخاطئ أو الخطأ البشري الذي أتاح وقوع الحادثة؟
3. فاعلية الاستجابة — ما الذي نجح؟ وما الذي تسبب في تأخيرات؟
4. تقييم الأثر — ما البيانات أو الأنظمة أو العمليات المتأثرة؟ وما الأثر التجاري المُقدَّر؟
5. ثغرات الضوابط — أي ضوابط أمنية فشلت أو كانت غائبة؟
6. إجراءات التحسين — تعيين مهام تصحيحية محددة وزمنية لأصحاب المسؤولية

مخرجات المراجعة:
• ملخص تنفيذي (غير تقني، صفحة واحدة)
• جدول زمني تقني
• تحليل السبب الجذري
• تقييم الأثر
• مؤشرات الأداء: متوسط وقت الاكتشاف (MTTD)، الاحتواء (MTTC)، التعافي (MTTR)

──────────────────────────────────────────
التوافق التنظيمي
──────────────────────────────────────────
• NIST SP 800-61 Rev. 2: المراحل الست تتوافق مباشرةً مع دورة حياة IR من NIST
• ISO 27001:2022 المرفق أ.5.26 — الاستجابة لحوادث أمن المعلومات
• ISO 27001:2022 المرفق أ.5.27 — التعلم من حوادث أمن المعلومات
• ضوابط ECC للهيئة الوطنية، المجال 3 (المرونة السيبرانية) — تشترط توثيق إجراءات IR وتشكيل CIRT وإجراء تدريبات دورية
• نظام حماية البيانات الشخصية السعودي (PDPL) — الإخطار عن الحوادث المتضمنة بيانات شخصية خلال 72 ساعة من الاكتشاف`,
    category: "compliance",
    tags: ["Incident Response", "NIST", "ISO 27001", "Compliance", "Procedure", "CIRT", "Guide"],
    tagsAr: ["الاستجابة للحوادث", "NIST", "ISO 27001", "الامتثال", "إجراءات", "فريق الاستجابة"],
    audience: "grc",
    framework: "iso27001",
    language: "both",
    isFeatured: true,
    readTime: "12",
    duration: "",
  },
  {
    titleEn: "Introduction to Cybersecurity Awareness",
    titleAr: "مقدمة في التوعية بالأمن السيبراني",
    descEn: "A beginner-friendly overview of why cybersecurity awareness matters for every employee.",
    descAr: "نظرة عامة للمبتدئين حول أهمية التوعية بالأمن السيبراني لكل موظف.",
    contentType: "video",
    sourceType: "upload",
    url: "",
    img: "video-thumb-1.png",
    bodyEn: "",
    bodyAr: "",
    category: "awareness",
    tags: ["Beginner", "Awareness", "Video"],
    tagsAr: ["للمبتدئين", "توعية", "فيديو"],
    audience: "general",
    language: "both",
    isFeatured: false,
    readTime: "",
    duration: "3:24",
  },
  {
    titleEn: "How Phishing Attacks Work",
    titleAr: "كيف تعمل هجمات التصيّد الاحتيالي",
    descEn: "A visual walkthrough of a real phishing attack — from the attacker's perspective.",
    descAr: "جولة مرئية في هجوم تصيّد احتيالي حقيقي — من منظور المهاجم.",
    contentType: "video",
    sourceType: "upload",
    url: "",
    img: "video-thumb-2.png",
    bodyEn: "",
    bodyAr: "",
    category: "phishing",
    tags: ["Phishing", "Email Threats", "Video"],
    tagsAr: ["تصيّد احتيالي", "تهديدات البريد", "فيديو"],
    audience: "employees",
    language: "both",
    isFeatured: false,
    readTime: "",
    duration: "4:10",
  },
  {
    titleEn: "NCA ECC Compliance Guide (PDF)",
    titleAr: "دليل الامتثال لـ ECC (PDF)",
    descEn: "An overview of Saudi Arabia's NCA ECC framework — what it covers, who it applies to, and how to achieve compliance.",
    descAr: "نظرة عامة على إطار ECC للهيئة الوطنية — ما الذي يشمله، ومن ينطبق عليه، وكيفية تحقيق الامتثال.",
    contentType: "pdf",
    sourceType: "upload",
    url: "",
    img: "compliance-nca.png",
    bodyEn: "",
    bodyAr: "",
    category: "compliance",
    tags: ["NCA", "ECC", "PDF", "Framework"],
    tagsAr: ["هيئة الأمن السيبراني", "ECC", "PDF"],
    audience: "grc",
    language: "both",
    isFeatured: false,
    readTime: "",
    duration: "",
  },
  {
    titleEn: "ISO 27001 ISMS Guide (PDF)",
    titleAr: "دليل نظام إدارة أمن المعلومات ISO 27001 (PDF)",
    descEn: "ISO 27001 is the global gold standard for Information Security Management Systems. Understand the basics and what certification means for your organization.",
    descAr: "إيزو 27001 هو المعيار الدولي الذهبي لأنظمة إدارة أمن المعلومات. تعرّف على الأساسيات وما تعنيه الشهادة.",
    contentType: "pdf",
    sourceType: "upload",
    url: "",
    img: "compliance-iso.png",
    bodyEn: "",
    bodyAr: "",
    category: "iso 27001",
    tags: ["ISO 27001", "ISMS", "PDF", "International"],
    tagsAr: ["إيزو 27001", "ISMS", "PDF"],
    audience: "grc",
    language: "both",
    isFeatured: false,
    readTime: "",
    duration: "",
  },
  {
    titleEn: "Password Security & MFA",
    titleAr: "أمن كلمات المرور والمصادقة متعددة العوامل",
    descEn: "Everything you need to know about creating strong passwords and enabling multi-factor authentication.",
    descAr: "كل ما تحتاج معرفته حول إنشاء كلمات مرور قوية وتفعيل المصادقة متعددة العوامل.",
    contentType: "guide",
    sourceType: "internal",
    url: "",
    img: "poster-password.png",
    bodyEn: "Strong passwords and multi-factor authentication (MFA) are your first and most important lines of defense.\n\nPassword Best Practices:\n• Use at least 12 characters\n• Mix uppercase, lowercase, numbers, and symbols\n• Never reuse passwords across sites\n• Use a password manager\n• Change passwords immediately if a breach is suspected\n\nMFA Setup:\n• Enable MFA on all critical accounts (email, banking, work tools)\n• Prefer authenticator apps over SMS for higher security\n• Backup codes should be stored securely offline",
    bodyAr: "كلمات المرور القوية والمصادقة متعددة العوامل هي خطوط دفاعك الأولى والأهم.",
    category: "password security",
    tags: ["Passwords", "MFA", "Best Practices", "Guide"],
    tagsAr: ["كلمات المرور", "المصادقة", "أفضل الممارسات"],
    audience: "general",
    language: "both",
    isFeatured: false,
    readTime: "4",
    duration: "",
  },
  {
    titleEn: "Cybersecurity Risk Assessment Fundamentals",
    titleAr: "أساسيات تقييم مخاطر الأمن السيبراني",
    descEn: "A practical guide to conducting your first cybersecurity risk assessment — identifying assets, threats, and vulnerabilities.",
    descAr: "دليل عملي لإجراء أول تقييم للمخاطر السيبرانية — تحديد الأصول والتهديدات والثغرات.",
    contentType: "guide",
    sourceType: "internal",
    url: "",
    img: "compliance-nca.png",
    bodyEn: "A cybersecurity risk assessment helps organizations identify what could go wrong, how likely it is, and what the impact would be — enabling informed decisions about where to invest in security controls.\n\nFive Steps:\n1. Asset Inventory — list all systems, data, and processes\n2. Threat Identification — what could harm your assets?\n3. Vulnerability Assessment — what weaknesses exist?\n4. Risk Analysis — likelihood × impact for each threat-vulnerability pair\n5. Risk Treatment — accept, mitigate, transfer, or avoid each risk",
    bodyAr: "يساعد تقييم مخاطر الأمن السيبراني المنظمات على تحديد ما قد يحدث خطأ، ومدى احتماليته، وما سيكون تأثيره.",
    category: "compliance",
    tags: ["Risk Assessment", "GRC", "Guide", "Compliance"],
    tagsAr: ["تقييم المخاطر", "الحوكمة", "دليل", "الامتثال"],
    audience: "grc",
    framework: "nca",
    language: "both",
    isFeatured: false,
    readTime: "5",
    duration: "",
  },

  // ── General Awareness Series (15 items) ─────────────────────────────────────
  {
    titleEn: "Why Passwords Alone Are Not Enough",
    titleAr: "لماذا كلمات المرور وحدها لا تكفي",
    descEn: "Passwords can be guessed, stolen, or leaked. Discover why a second layer of security is now essential for every account.",
    descAr: "يمكن تخمين كلمات المرور أو سرقتها أو تسريبها. اكتشف لماذا أصبح مستوى أمان ثانٍ ضروريًا لكل حساب.",
    contentType: "article", sourceType: "internal", url: "", img: "poster-password.png",
    bodyEn: "Every year, billions of passwords are exposed through data breaches, phishing attacks, and brute-force attempts. Even a complex password can be compromised if reused across sites or entered on a fake login page.\n\nWhy Passwords Fail:\n• Password reuse — one breach exposes all accounts\n• Phishing — users voluntarily hand over credentials to attackers\n• Credential stuffing — automated attacks using leaked password lists\n• Weak passwords — still common despite years of security training\n\nThe Solution — Multi-Factor Authentication:\nMFA adds a second verification step beyond the password. Even if an attacker has your password, they cannot access your account without the second factor.\n\nTypes of MFA:\n1. SMS codes (convenient but least secure)\n2. Authenticator apps — Google Authenticator, Microsoft Authenticator (recommended)\n3. Hardware keys — YubiKey and similar (most secure)\n4. Biometric — fingerprint or face recognition\n\nOrganizations that enforce MFA reduce account compromise risk by over 99%.",
    bodyAr: "كل عام، تتعرض مليارات كلمات المرور للاختراق عبر انتهاكات البيانات وهجمات التصيّد ومحاولات القوة الغاشمة. حتى كلمة المرور المعقدة يمكن اختراقها إذا أُعيد استخدامها عبر المواقع أو أُدخلت في صفحة تسجيل دخول مزيفة.",
    category: "password security", tags: ["Passwords", "MFA", "Security Basics"], tagsAr: ["كلمات المرور", "المصادقة الثنائية", "أساسيات الأمن"],
    audience: "general", framework: "", language: "both", isFeatured: true, readTime: "5", duration: "",
  },
  {
    titleEn: "The Hidden Risks of Phishing Emails",
    titleAr: "المخاطر الخفية في رسائل التصيّد الاحتيالي",
    descEn: "Phishing remains the #1 cause of data breaches. Learn what makes these emails so convincing — and how to identify them before it's too late.",
    descAr: "يظل التصيّد الاحتيالي السبب الرئيسي لخروقات البيانات. تعرّف على ما يجعل هذه الرسائل مقنعة للغاية وكيف تكتشفها قبل فوات الأوان.",
    contentType: "article", sourceType: "internal", url: "", img: "video-thumb-2.png",
    bodyEn: "Phishing emails are designed to look legitimate — mimicking banks, IT helpdesks, government agencies, and popular services. Attackers invest significant effort in making them indistinguishable from real communications.\n\nCommon Phishing Tactics:\n• Urgency — 'Your account will be suspended in 24 hours'\n• Authority — impersonating your CEO or IT department\n• Fear — 'Suspicious login detected on your account'\n• Reward — 'You've won a prize! Click to claim'\n\nRed Flags to Look For:\n1. Sender email domain doesn't match the company (e.g., support@amaz0n.com)\n2. Generic greetings — 'Dear Customer' instead of your name\n3. Suspicious links — hover before clicking to see the real URL\n4. Unexpected attachments — especially .exe, .zip, or Office files with macros\n5. Requests for sensitive information via email\n\nWhat to Do:\n• Never click links in suspicious emails — navigate directly to the website\n• Report suspicious emails to your IT security team\n• When in doubt, call the sender using a known phone number",
    bodyAr: "تم تصميم رسائل البريد الإلكتروني الاحتيالية لتبدو شرعية — تحاكي البنوك وفرق الدعم الفني والوكالات الحكومية والخدمات الشائعة.",
    category: "phishing", tags: ["Phishing", "Email Security", "Awareness"], tagsAr: ["تصيّد احتيالي", "أمن البريد", "توعية"],
    audience: "employees", framework: "", language: "both", isFeatured: true, readTime: "6", duration: "",
  },
  {
    titleEn: "How Social Engineering Really Works",
    titleAr: "كيف تعمل الهندسة الاجتماعية فعلاً",
    descEn: "Attackers don't always need malware. They manipulate people directly. Understand the psychological tactics used to deceive employees.",
    descAr: "لا يحتاج المهاجمون دائمًا إلى برمجيات خبيثة. إنهم يتلاعبون بالناس مباشرة. افهم التكتيكات النفسية المستخدمة لخداع الموظفين.",
    contentType: "article", sourceType: "internal", url: "", img: "article-2.png",
    bodyEn: "Social engineering exploits human psychology rather than technical vulnerabilities. It is often the easiest path into an organization because people, not systems, are typically the weakest link.\n\nCore Psychological Triggers Used:\n1. Authority — 'This is your CEO, I need this urgently'\n2. Scarcity — 'You only have 2 minutes before your account is locked'\n3. Reciprocity — attackers build rapport before making requests\n4. Liking — people comply more with people they like or trust\n5. Social proof — 'Everyone in your team has already submitted this'\n\nTypes of Social Engineering Attacks:\n• Pretexting — creating a fabricated scenario to extract information\n• Baiting — leaving infected USB drives in parking lots\n• Quid pro quo — offering IT help in exchange for credentials\n• Tailgating — following authorized personnel into secure areas\n• Vishing — voice phishing calls impersonating banks or IT support\n\nProtection:\n• Always verify identity through a second channel before acting\n• Follow the 'think before you click — or speak' principle\n• Security awareness training that includes simulation exercises",
    bodyAr: "تستغل الهندسة الاجتماعية علم النفس البشري بدلاً من الثغرات التقنية. وغالبًا ما تكون أسهل طريق للدخول إلى المنظمة لأن الناس وليس الأنظمة هم عادةً الحلقة الأضعف.",
    category: "social engineering", tags: ["Social Engineering", "Human Factor", "Awareness"], tagsAr: ["الهندسة الاجتماعية", "العامل البشري", "توعية"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "7", duration: "",
  },
  {
    titleEn: "10 Employee Mistakes That Cause Breaches",
    titleAr: "10 أخطاء يرتكبها الموظفون وتتسبب في الاختراقات",
    descEn: "Most data breaches involve a human error. Here are the top ten mistakes employees make — and how to avoid them.",
    descAr: "معظم خروقات البيانات تنطوي على خطأ بشري. إليك أكثر عشرة أخطاء شيوعًا يرتكبها الموظفون وكيفية تجنبها.",
    contentType: "article", sourceType: "internal", url: "", img: "article-1.png",
    bodyEn: "Human error remains the #1 factor in 74% of all data breaches (Verizon DBIR 2023). Understanding common mistakes is the first step to preventing them.\n\nTop 10 Employee Mistakes:\n1. Clicking phishing links without verification\n2. Using weak or reused passwords\n3. Sharing login credentials with colleagues\n4. Leaving screens unlocked in public or open office areas\n5. Using personal email for work communications\n6. Connecting to public Wi-Fi without a VPN\n7. Ignoring security update prompts\n8. Forwarding sensitive documents to personal accounts\n9. Discussing confidential information in public spaces\n10. Failing to report suspicious activity\n\nAll of these mistakes can be prevented through security awareness training, clear policies, and a culture that encourages reporting without fear of blame.",
    bodyAr: "يظل الخطأ البشري العامل الرقم 1 في 74% من جميع خروقات البيانات. فهم الأخطاء الشائعة هو الخطوة الأولى للوقاية منها.",
    category: "awareness", tags: ["Human Error", "Best Practices", "Employees"], tagsAr: ["الخطأ البشري", "أفضل الممارسات", "الموظفين"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "4", duration: "",
  },
  {
    titleEn: "Why Multi-Factor Authentication Matters",
    titleAr: "لماذا تهم المصادقة متعددة العوامل",
    descEn: "MFA blocks 99.9% of automated account attacks. Here's how it works and why your organization should enforce it across all critical systems.",
    descAr: "تحجب المصادقة متعددة العوامل 99.9% من الهجمات الآلية على الحسابات. تعرف على كيفية عملها ولماذا يجب على مؤسستك تطبيقها.",
    contentType: "article", sourceType: "internal", url: "", img: "poster-password.png",
    bodyEn: "Multi-Factor Authentication (MFA) requires users to verify their identity using two or more factors before gaining access to an account or system.\n\nThe Three Factors of Authentication:\n1. Something you know — password or PIN\n2. Something you have — phone, hardware token, or smart card\n3. Something you are — fingerprint, face scan, or voice recognition\n\nWhy MFA Is Critical:\n• Password theft is extremely common\n• MFA stops automated credential stuffing attacks completely\n• Microsoft reports MFA blocks 99.9% of account compromise attempts\n• Required by many regulatory frameworks (NCA, SAMA, ISO 27001)\n\nImplementation Tips:\n• Start with the most critical accounts: email, VPN, admin consoles\n• Use authenticator apps rather than SMS where possible\n• Provide users with clear setup guidance and backup codes\n• Monitor and audit MFA bypass attempts",
    bodyAr: "تتطلب المصادقة متعددة العوامل من المستخدمين التحقق من هويتهم باستخدام عاملين أو أكثر قبل الوصول إلى حساب أو نظام.",
    category: "mfa", tags: ["MFA", "Authentication", "Security Controls"], tagsAr: ["المصادقة الثنائية", "التحقق", "ضوابط الأمن"],
    audience: "general", framework: "", language: "both", isFeatured: false, readTime: "5", duration: "",
  },
  {
    titleEn: "The Risk of Public Wi-Fi",
    titleAr: "مخاطر شبكات Wi-Fi العامة",
    descEn: "Public Wi-Fi networks are a playground for attackers. Learn what happens when you connect and how to protect yourself on the go.",
    descAr: "شبكات Wi-Fi العامة ملعب للمهاجمين. تعرف على ما يحدث عند الاتصال وكيف تحمي نفسك أثناء التنقل.",
    contentType: "article", sourceType: "internal", url: "", img: "poster-device.png",
    bodyEn: "Public Wi-Fi — in coffee shops, airports, hotels, and malls — is convenient but carries serious security risks. These networks are often unencrypted and can be monitored by anyone on the same network.\n\nAttacks Possible on Public Wi-Fi:\n• Man-in-the-Middle (MitM) — intercepting traffic between your device and the internet\n• Evil twin attacks — rogue hotspots with legitimate-sounding names (e.g., 'Airport_Free_WiFi')\n• Packet sniffing — capturing unencrypted data transmitted over the network\n• Session hijacking — stealing authentication cookies to impersonate you\n\nHow to Stay Safe:\n1. Use a VPN — encrypts all your traffic regardless of the network\n2. Only visit HTTPS websites — look for the padlock icon\n3. Disable auto-connect to known networks\n4. Avoid accessing banking, email, or work systems on public Wi-Fi\n5. Use your mobile hotspot instead of public networks for sensitive work\n6. Forget public networks after use",
    bodyAr: "شبكات Wi-Fi العامة في المقاهي والمطارات والفنادق والمراكز التجارية مريحة لكنها تحمل مخاطر أمنية خطيرة.",
    category: "awareness", tags: ["Wi-Fi", "Remote Work", "Best Practices"], tagsAr: ["واي فاي", "العمل عن بُعد", "أفضل الممارسات"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "4", duration: "",
  },
  {
    titleEn: "How Attackers Exploit Human Behavior",
    titleAr: "كيف يستغل المهاجمون السلوك البشري",
    descEn: "Cybercriminals are experts in human psychology. Discover the behavioral patterns they exploit — and what training can help.",
    descAr: "مجرمو الإنترنت خبراء في علم النفس البشري. اكتشف الأنماط السلوكية التي يستغلونها وما يمكن للتدريب فعله.",
    contentType: "article", sourceType: "internal", url: "", img: "article-2.png",
    bodyEn: "The most sophisticated firewalls and endpoint protection tools can be bypassed with a well-crafted email or phone call. Attackers study human psychology to craft attacks that override rational thinking.\n\nKey Behavioral Exploits:\n• Habit — people follow routines; attackers time attacks during busy periods\n• Cognitive overload — overwhelming people to reduce critical thinking\n• In-group bias — we trust people who seem like 'one of us'\n• Risk normalization — repeated exposure makes threats seem less real\n• Confirmation bias — we dismiss information that contradicts our beliefs\n\nHow Training Helps:\n1. Phishing simulations build recognition skills through experience\n2. Clear policies reduce decision fatigue by providing default responses\n3. Reporting culture means suspicious activity gets caught earlier\n4. Leadership modeling — when executives follow security protocols, staff follow\n\nEffective security awareness moves beyond compliance checkbox training to building genuine behavioral change.",
    bodyAr: "يمكن تجاوز أكثر جدران الحماية تطورًا وأدوات الحماية من خلال بريد إلكتروني أو مكالمة هاتفية مصممة بعناية.",
    category: "social engineering", tags: ["Human Factor", "Behavioral Security", "Awareness"], tagsAr: ["العامل البشري", "الأمن السلوكي", "توعية"],
    audience: "management", framework: "", language: "both", isFeatured: false, readTime: "6", duration: "",
  },
  {
    titleEn: "What Every Employee Should Know About Cybersecurity",
    titleAr: "ما يجب على كل موظف معرفته عن الأمن السيبراني",
    descEn: "A concise, practical guide for all employees — regardless of their technical role — covering the essentials every person in your organization needs.",
    descAr: "دليل عملي موجز لجميع الموظفين — بغض النظر عن دورهم التقني — يغطي الأساسيات التي يحتاجها كل شخص في مؤسستك.",
    contentType: "article", sourceType: "internal", url: "", img: "video-thumb-1.png",
    bodyEn: "You don't need to be a cybersecurity expert to protect your organization. You just need to know the basics — and apply them consistently.\n\nThe 5 Essentials for Every Employee:\n1. Use strong, unique passwords and enable MFA on every account\n2. Think before you click — verify the sender before opening links or attachments\n3. Lock your screen when stepping away from your desk\n4. Report suspicious activity immediately — never ignore a warning sign\n5. Follow your organization's data classification policy — know what's confidential\n\nThe Golden Rule:\nIf something feels wrong — a strange email, an unexpected request, an unfamiliar caller — stop and verify through a separate channel before acting.\n\nYour role in cybersecurity is as important as any technical control. Security is everyone's responsibility.",
    bodyAr: "لا تحتاج إلى أن تكون خبيرًا في الأمن السيبراني لحماية مؤسستك. تحتاج فقط إلى معرفة الأساسيات وتطبيقها باستمرار.",
    category: "awareness", tags: ["Security Basics", "All Employees", "Essentials"], tagsAr: ["أساسيات الأمن", "جميع الموظفين", "الأساسيات"],
    audience: "general", framework: "", language: "both", isFeatured: true, readTime: "4", duration: "",
  },
  {
    titleEn: "The Real Cost of a Cyber Attack",
    titleAr: "التكلفة الحقيقية لهجوم إلكتروني",
    descEn: "Beyond the immediate damage, cyber attacks carry hidden long-term costs. Explore the true financial and reputational impact of a breach.",
    descAr: "ما وراء الضرر الفوري، تحمل الهجمات الإلكترونية تكاليف خفية طويلة الأمد. استكشف التأثير المالي والسمعي الحقيقي للاختراق.",
    contentType: "article", sourceType: "internal", url: "", img: "compliance-nca.png",
    bodyEn: "The average cost of a data breach globally reached $4.45 million in 2023 (IBM Security). In the Middle East and GCC region, breaches are even more costly at an average of $8.75 million per incident.\n\nDirect Costs:\n• Incident response and forensics investigation\n• Legal and regulatory fines (PDPL violations can reach millions)\n• Customer notification requirements\n• System recovery and remediation\n• Ransom payments (in ransomware cases)\n\nIndirect Costs — Often Larger:\n• Customer trust and loyalty loss — 55% of customers stop doing business after a breach\n• Reputation damage taking 2-3 years to recover\n• Staff time diverted from productive work\n• Increased insurance premiums\n• Regulatory scrutiny and audit costs\n• Share price impact for public companies\n\nSmall Investment, Large Protection:\nA comprehensive cybersecurity awareness program typically costs less than 1% of what a breach would cost to remediate.",
    bodyAr: "بلغ متوسط تكلفة خرق البيانات عالميًا 4.45 مليون دولار في 2023. في منطقة الشرق الأوسط ودول الخليج، تكون الخروقات أكثر تكلفة بمتوسط 8.75 مليون دولار لكل حادثة.",
    category: "awareness", tags: ["Cyber Risk", "Business Impact", "Management"], tagsAr: ["المخاطر السيبرانية", "تأثير الأعمال", "الإدارة"],
    audience: "management", framework: "", language: "both", isFeatured: false, readTime: "6", duration: "",
  },
  {
    titleEn: "How to Spot Suspicious Links",
    titleAr: "كيف تكشف الروابط المشبوهة",
    descEn: "One wrong click can compromise your entire organization. Learn the techniques for identifying malicious links before they cause damage.",
    descAr: "نقرة واحدة خاطئة قد تعرض مؤسستك بأكملها للخطر. تعلّم تقنيات تحديد الروابط الخبيثة قبل أن تتسبب في ضرر.",
    contentType: "article", sourceType: "internal", url: "", img: "video-thumb-2.png",
    bodyEn: "Malicious links are the primary delivery method for phishing attacks, malware, and credential theft. Learning to identify them is one of the most valuable security skills you can develop.\n\nChecking Links Before Clicking:\n1. Hover over the link to reveal the real URL in your browser's status bar\n2. Look for misspellings — amaz0n.com, paypa1.com, microsofit.com\n3. Check for excessive subdomains — 'login.bank.evildomain.com' is evil, not your bank\n4. Be wary of URL shorteners (bit.ly, tinyurl) — they hide the real destination\n5. Look for HTTPS — but remember, even phishing sites can have SSL certificates\n\nURL Red Flags:\n• Random character strings — 'secure.login.xkz123.net'\n• Unfamiliar top-level domains — .xyz, .click, .info on financial sites\n• IP addresses instead of domain names — http://192.168.1.1/login\n• Extremely long URLs designed to obscure the real domain\n\nWhen in Doubt: Don't click. Navigate directly to the website by typing the URL yourself.",
    bodyAr: "الروابط الخبيثة هي الطريقة الأساسية لتسليم هجمات التصيّد والبرمجيات الخبيثة وسرقة بيانات الاعتماد.",
    category: "phishing", tags: ["URL Safety", "Phishing Prevention", "Clicking"], tagsAr: ["أمان الروابط", "منع التصيّد", "النقر"],
    audience: "general", framework: "", language: "both", isFeatured: false, readTime: "5", duration: "",
  },
  {
    titleEn: "Why Security Updates Matter",
    titleAr: "لماذا تهم تحديثات الأمن",
    descEn: "Unpatched systems are one of the top attack vectors. Learn why delaying security updates is a significant risk and how to build a patching culture.",
    descAr: "الأنظمة غير المُصحَّحة هي أحد أهم مداخل الهجوم. تعلم لماذا تأخير تحديثات الأمن يمثل خطرًا كبيرًا.",
    contentType: "article", sourceType: "internal", url: "", img: "article-1.png",
    bodyEn: "Every software vulnerability patched by an update is a door to your systems that attackers will try to exploit. When a patch is released, attackers immediately begin developing exploits for organizations that haven't updated yet.\n\nWhy Organizations Delay Patching:\n• Fear of breaking existing functionality\n• Complex legacy systems\n• Lack of patch management processes\n• Business continuity concerns\n\nThe Patch Gap Risk:\n• 60% of breaches involved an unpatched vulnerability for which a patch was already available\n• Average time to exploit a new vulnerability is 15 days after public disclosure\n• Some organizations take 60-100 days to patch critical vulnerabilities\n\nBuilding a Patching Culture:\n1. Implement a formal patch management policy with defined SLAs by severity\n2. Test patches in a staging environment before production rollout\n3. Use automated patch management tools where possible\n4. Track and report on patch compliance metrics to leadership\n5. Classify critical patches for emergency deployment within 24-48 hours",
    bodyAr: "كل ثغرة أمنية يعالجها تحديث هي باب لأنظمتك سيحاول المهاجمون استغلاله.",
    category: "awareness", tags: ["Patch Management", "Vulnerability", "Updates"], tagsAr: ["إدارة التصحيحات", "الثغرات", "التحديثات"],
    audience: "technical", framework: "", language: "both", isFeatured: false, readTime: "5", duration: "",
  },
  {
    titleEn: "How Data Leaks Happen Inside Organizations",
    titleAr: "كيف تحدث تسريبات البيانات داخل المؤسسات",
    descEn: "Not all data breaches come from outside. Insider threats — both intentional and accidental — are a major source of organizational data loss.",
    descAr: "ليست جميع خروقات البيانات من الخارج. التهديدات الداخلية — المتعمدة وغير المتعمدة — مصدر رئيسي لفقدان بيانات المؤسسة.",
    contentType: "article", sourceType: "internal", url: "", img: "article-2.png",
    bodyEn: "Insider threats account for 25-30% of all data breaches. They can be deliberate (malicious insiders) or accidental (careless employees) — and both can cause significant damage.\n\nTypes of Insider Threats:\n1. Malicious insider — disgruntled employee intentionally exfiltrating data\n2. Negligent employee — accidentally sending sensitive data to the wrong person\n3. Compromised insider — employee whose credentials have been stolen and abused\n4. Third-party insider — vendor or contractor with excessive access privileges\n\nCommon Insider Data Leak Scenarios:\n• Emailing sensitive files to personal accounts before leaving the company\n• Using unauthorized cloud storage (shadow IT)\n• Accidental misdirected emails containing confidential attachments\n• Discussing confidential information on personal messaging apps\n• Excessive data access not needed for the employee's role\n\nMitigation Strategies:\n• Data Loss Prevention (DLP) tools\n• Least-privilege access control\n• User Activity Monitoring for high-risk roles\n• Offboarding procedures including immediate access revocation\n• Clear data classification policy training",
    bodyAr: "تمثل التهديدات الداخلية ما بين 25 و30٪ من جميع خروقات البيانات.",
    category: "data protection", tags: ["Insider Threat", "Data Loss", "DLP"], tagsAr: ["التهديد الداخلي", "فقدان البيانات", "حماية البيانات"],
    audience: "management", framework: "", language: "both", isFeatured: false, readTime: "6", duration: "",
  },
  {
    titleEn: "Why Cyber Awareness Is Everyone's Responsibility",
    titleAr: "لماذا التوعية السيبرانية مسؤولية الجميع",
    descEn: "Cybersecurity cannot be left to the IT team alone. Every employee, from the CEO to the receptionist, plays a critical role in the security chain.",
    descAr: "لا يمكن ترك الأمن السيبراني لفريق تقنية المعلومات وحده. كل موظف، من المدير التنفيذي إلى موظف الاستقبال، يلعب دورًا حاسمًا في سلسلة الأمن.",
    contentType: "article", sourceType: "internal", url: "", img: "video-thumb-1.png",
    bodyEn: "The biggest misconception in cybersecurity is that it's an IT problem. In reality, 82% of breaches involve a human element — and that human is rarely the IT team.\n\nWhy Everyone Is a Target:\n• Attackers target the path of least resistance, which is usually people\n• Every employee with email access is a potential entry point\n• The higher the authority, the higher the phishing target value (CEO fraud)\n• Even physical security (tailgating, badge sharing) affects cybersecurity\n\nWhat Different Roles Can Do:\nCEOs and Executives: Model secure behavior, fund security programs, don't ask for security exceptions\nManagers: Enforce policies, support team training, create a blame-free reporting culture\nAll Employees: Follow policies, report suspicious activity, complete awareness training\nIT Staff: Implement technical controls and stay updated on emerging threats\n\nOrganizations that foster a shared security culture experience 52% fewer security incidents than those that treat security as purely a technical problem.",
    bodyAr: "المفهوم الخاطئ الأكبر في الأمن السيبراني هو أنه مشكلة تقنية المعلومات. في الواقع، 82٪ من الخروقات تنطوي على عنصر بشري.",
    category: "awareness", tags: ["Culture", "Everyone", "Responsibility"], tagsAr: ["الثقافة", "الجميع", "المسؤولية"],
    audience: "general", framework: "", language: "both", isFeatured: false, readTime: "4", duration: "",
  },
  {
    titleEn: "The Most Common Cyber Threats Today",
    titleAr: "أكثر التهديدات الإلكترونية شيوعًا اليوم",
    descEn: "From ransomware to supply chain attacks, the threat landscape is evolving rapidly. Here's what organizations in the GCC need to be aware of in 2024-2025.",
    descAr: "من برامج الفدية إلى هجمات سلسلة التوريد، يتطور مشهد التهديدات بسرعة. إليك ما تحتاج المؤسسات في دول الخليج أن تعرفه.",
    contentType: "article", sourceType: "internal", url: "", img: "compliance-nca.png",
    bodyEn: "The cyber threat landscape in 2024-2025 is more diverse and sophisticated than ever. Understanding the most prevalent threats helps organizations prioritize their defenses.\n\nTop Threats:\n1. Ransomware — encrypts your data and demands payment; now often paired with data theft\n2. Business Email Compromise (BEC) — impersonating executives to authorize fraudulent transfers\n3. Phishing and Spear Phishing — targeting individuals with personalized attacks\n4. Supply Chain Attacks — compromising trusted vendors to reach target organizations\n5. Credential Stuffing — automated attacks using leaked username/password pairs\n6. AI-Enhanced Attacks — deepfake audio, AI-generated phishing at scale\n\nGCC-Specific Context:\n• Critical infrastructure (energy, finance, health) is a prime target in the region\n• NCA CSRI report shows a 300% increase in cyber incidents since 2020\n• Ransomware groups specifically target organizations unprepared for recovery\n\nDefense Priority:\n1. Email security and anti-phishing controls\n2. Endpoint Detection and Response (EDR)\n3. Employee awareness training (the last line of defense)\n4. Incident response planning",
    bodyAr: "مشهد التهديدات الإلكترونية في 2024-2025 أكثر تنوعًا وتطورًا من أي وقت مضى.",
    category: "awareness", tags: ["Threat Landscape", "GCC", "Ransomware", "2024"], tagsAr: ["مشهد التهديدات", "دول الخليج", "برامج الفدية"],
    audience: "management", framework: "", language: "both", isFeatured: false, readTime: "7", duration: "",
  },
  {
    titleEn: "How to Build a Security-First Culture",
    titleAr: "كيف تبني ثقافة تضع الأمن في المقام الأول",
    descEn: "Security culture goes beyond annual training. Learn the practical steps to embed security thinking into your organization's daily operations.",
    descAr: "ثقافة الأمن تتجاوز التدريب السنوي. تعلم الخطوات العملية لترسيخ التفكير الأمني في العمليات اليومية لمؤسستك.",
    contentType: "article", sourceType: "internal", url: "", img: "article-1.png",
    bodyEn: "A security-first culture means that security is not an afterthought — it is part of how your organization thinks, communicates, and makes decisions every day.\n\nFoundation Pillars:\n1. Executive Sponsorship — security must be visibly supported by leadership\n2. Clear Policies — simple, accessible, and consistently enforced\n3. Continuous Education — regular training, not just annual checkboxes\n4. Psychological Safety — employees must feel safe reporting mistakes without blame\n5. Recognition — reward secure behaviors, celebrate good security choices\n\nPractical Steps to Build the Culture:\n• Run quarterly phishing simulations with immediate feedback (not punishment)\n• Include security in new employee onboarding from day one\n• Share real breach stories — people remember stories, not statistics\n• Establish a security champion network — one per department\n• Measure culture through metrics: report rates, training completion, repeat phishing clicks\n\nMaturity Journey:\nLevel 1 — Compliance mindset (doing security because we have to)\nLevel 2 — Awareness (understanding why security matters)\nLevel 3 — Ownership (each employee takes personal responsibility)\nLevel 4 — Culture (security is embedded in organizational DNA)",
    bodyAr: "ثقافة الأمن أولاً تعني أن الأمن ليس فكرة لاحقة — بل هو جزء من طريقة تفكير مؤسستك وتواصلها وقراراتها كل يوم.",
    category: "awareness", tags: ["Culture", "Leadership", "Training", "Organization"], tagsAr: ["الثقافة", "القيادة", "التدريب", "المؤسسة"],
    audience: "management", framework: "", language: "both", isFeatured: true, readTime: "8", duration: "",
  },

  // ── Practical / Behavioral Awareness Series (15 items) ──────────────────────
  {
    titleEn: "How Phishing Attacks Trick Users",
    titleAr: "كيف تخدع هجمات التصيّد المستخدمين",
    descEn: "A step-by-step breakdown of how a phishing attack is crafted and executed — from the attacker's perspective — and what breaks the chain.",
    descAr: "تفصيل خطوة بخطوة لكيفية صياغة هجوم تصيّد احتيالي وتنفيذه من منظور المهاجم وما يكسر السلسلة.",
    contentType: "article", sourceType: "internal", url: "", img: "video-thumb-2.png",
    bodyEn: "Understanding how a phishing attack is constructed helps you recognize them before they succeed.\n\nPhishing Attack Lifecycle:\n1. Target Selection — attacker identifies target organization and key individuals\n2. Reconnaissance — social media, LinkedIn, company website scraped for details\n3. Pretext Creation — crafting a believable scenario (invoice, HR notice, IT alert)\n4. Infrastructure Setup — domain registration, spoofed email setup, fake login page\n5. Delivery — email sent, often timed around busy periods (Monday mornings, year-end)\n6. Exploitation — target clicks the link or opens the attachment\n7. Data Harvesting — credentials captured, malware installed, or further access gained\n\nWhat Breaks the Chain:\n• Suspicious sender verification (check the full email address, not just display name)\n• Not clicking links — going directly to the site instead\n• MFA — even if credentials are captured, MFA prevents account access\n• Reporting the email — others in the organization get warned\n• Email filtering — many phishing emails blocked before they reach the inbox",
    bodyAr: "فهم كيفية بناء هجوم التصيّد الاحتيالي يساعدك على التعرف عليه قبل أن ينجح.",
    category: "phishing", tags: ["Phishing", "Attack Lifecycle", "Prevention"], tagsAr: ["التصيّد", "دورة الهجوم", "الوقاية"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "6", duration: "",
  },
  {
    titleEn: "Real Examples of Social Engineering Attacks",
    titleAr: "أمثلة حقيقية على هجمات الهندسة الاجتماعية",
    descEn: "Case studies of real social engineering incidents — what happened, how it was discovered, and what could have prevented it.",
    descAr: "دراسات حالة لحوادث هندسة اجتماعية حقيقية — ما حدث، كيف اكتُشف، وما كان يمكن أن يمنعه.",
    contentType: "article", sourceType: "internal", url: "", img: "article-2.png",
    bodyEn: "Learning from real incidents is far more impactful than theoretical training. These case studies illustrate the diversity and sophistication of social engineering attacks.\n\nCase Study 1 — CEO Fraud:\nAn attacker posed as the CEO of a manufacturing company and sent an email to the CFO requesting an urgent wire transfer of SAR 2.3M for a confidential acquisition. The CFO, under pressure, authorized the transfer without following the dual-approval process. The money was unrecoverable.\nLesson: No urgent financial request should bypass the approval process — regardless of who appears to be asking.\n\nCase Study 2 — IT Vishing Attack:\nA bank employee received a call from someone claiming to be from the IT helpdesk. The caller said they detected suspicious activity on the employee's account and needed to verify their credentials to fix it. The employee provided their username and password.\nLesson: IT will never ask for your password over the phone.\n\nCase Study 3 — USB Drop Attack:\nInfected USB drives branded with a company's logo were left in the parking lot. Three employees picked them up and plugged them into work computers 'to find out who they belonged to' — each one installed malware.\nLesson: Never plug in an unknown USB device.",
    bodyAr: "التعلم من الحوادث الحقيقية أكثر تأثيرًا بكثير من التدريب النظري.",
    category: "social engineering", tags: ["Case Studies", "Real Attacks", "Behavioral Security"], tagsAr: ["دراسات الحالة", "هجمات حقيقية", "الأمن السلوكي"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "8", duration: "",
  },
  {
    titleEn: "How to Create Strong and Secure Passwords",
    titleAr: "كيف تنشئ كلمات مرور قوية وآمنة",
    descEn: "A practical guide to creating passwords that are genuinely hard to crack — and easy enough to manage with the right tools.",
    descAr: "دليل عملي لإنشاء كلمات مرور يصعب اختراقها فعلاً ويسهل إدارتها بالأدوات الصحيحة.",
    contentType: "guide", sourceType: "internal", url: "", img: "poster-password.png",
    bodyEn: "A strong password is your first line of defense. But 'strong' means something specific — and most common advice is outdated.\n\nWhat Makes a Password Strong:\n• Length — aim for 16+ characters; length beats complexity\n• Randomness — avoid dictionary words, names, or predictable patterns\n• Uniqueness — never reuse passwords across different accounts\n• No personal information — no birthdays, pet names, or phone numbers\n\nCreating Strong Passwords:\nMethod 1 — Passphrase: Combine 4-5 random words: 'coffee-umbrella-satellite-river-42' — long, memorable, strong\nMethod 2 — Password Manager: Use a tool like 1Password, Bitwarden, or LastPass to generate and store unique random passwords for every account\nMethod 3 — Random string: Use a password generator for high-security accounts: 'X#kP9mQ!vL2@nT7'\n\nPassword Manager Benefits:\n• Remembers all passwords — you only need one master password\n• Generates truly random unique passwords for every site\n• Flags compromised passwords from known breach lists\n• Fills forms automatically — no more retyping\n\nAvoid These Common Mistakes:\n• Adding '1!' to the end of a weak password\n• Replacing letters with numbers (p@ssw0rd is not secure)\n• Using the same password with minor variations",
    bodyAr: "كلمة المرور القوية هي خط دفاعك الأول.",
    category: "password security", tags: ["Passwords", "Password Manager", "Best Practices"], tagsAr: ["كلمات المرور", "مدير كلمات المرور", "أفضل الممارسات"],
    audience: "general", framework: "", language: "both", isFeatured: false, readTime: "5", duration: "",
  },
  {
    titleEn: "Why Password Reuse Is Dangerous",
    titleAr: "لماذا إعادة استخدام كلمة المرور خطيرة",
    descEn: "Using the same password across multiple accounts means one breach compromises everything. Here's how credential stuffing attacks work.",
    descAr: "استخدام كلمة المرور نفسها عبر حسابات متعددة يعني أن اختراقًا واحدًا يعرض كل شيء للخطر. تعرف كيف تعمل هجمات حشو بيانات الاعتماد.",
    contentType: "article", sourceType: "internal", url: "", img: "poster-password.png",
    bodyEn: "Billions of username and password combinations are available on the dark web from past breaches. Attackers use these lists in automated 'credential stuffing' attacks — trying the same credentials across thousands of websites automatically.\n\nHow Credential Stuffing Works:\n1. Attacker purchases a list of leaked credentials (e.g., from a 2022 LinkedIn breach)\n2. Automated tool tries those credentials against banking, email, corporate, and SaaS sites\n3. When a match is found, the attacker gains access to that account\n4. Process runs 24/7 across thousands of accounts simultaneously\n\nThe Reuse Risk in Numbers:\n• 81% of hacking-related breaches use stolen or weak passwords\n• 65% of people admit to reusing passwords across multiple accounts\n• A single set of credentials can compromise 10-20 accounts if reused\n\nThe Solution:\n1. Use a unique password for every account — no exceptions\n2. Use a password manager so you don't have to remember them all\n3. Enable MFA on every account — especially email and work accounts\n4. Check if your email has been in a breach at haveibeenpwned.com\n5. Change passwords immediately for any account flagged in a breach",
    bodyAr: "مليارات من مجموعات اسم المستخدم وكلمة المرور متاحة على الشبكة المظلمة من الخروقات السابقة.",
    category: "password security", tags: ["Password Reuse", "Credential Stuffing", "Security Risk"], tagsAr: ["إعادة استخدام المرور", "حشو بيانات الاعتماد", "مخاطر الأمن"],
    audience: "general", framework: "", language: "both", isFeatured: false, readTime: "5", duration: "",
  },
  {
    titleEn: "How MFA Protects Your Accounts",
    titleAr: "كيف تحمي المصادقة متعددة العوامل حساباتك",
    descEn: "A practical walkthrough of how MFA works in real scenarios — and why it remains one of the most effective account security controls available.",
    descAr: "جولة عملية في كيفية عمل المصادقة متعددة العوامل في سيناريوهات حقيقية ولماذا تظل من أكثر ضوابط أمان الحساب فعالية.",
    contentType: "article", sourceType: "internal", url: "", img: "poster-password.png",
    bodyEn: "Multi-Factor Authentication (MFA) works by requiring you to prove your identity using something beyond just a password. Even if an attacker steals your password, they still cannot access your account without the second factor.\n\nHow It Works in Practice:\n1. You enter your username and password\n2. The system sends a verification request (code, push notification, or prompt)\n3. You approve using your registered device or authenticator app\n4. Access is granted only when both factors are verified\n\nReal Scenario — MFA Saves an Account:\nAn employee's password was stolen in a phishing attack. The attacker tried to log in from an unfamiliar device in a different country. The MFA prompt appeared on the employee's phone — they rejected it and immediately changed their password. No breach occurred.\n\nMFA Types (Strongest to Weakest):\n1. Hardware security keys (FIDO2/WebAuthn) — most secure\n2. Authenticator apps (TOTP) — recommended for most users\n3. Push notifications — convenient, but vulnerable to MFA fatigue attacks\n4. Email codes — acceptable but not ideal\n5. SMS codes — weakest MFA; better than nothing but susceptible to SIM swapping\n\nMFA Fatigue Attacks:\nAttackers repeatedly send MFA push requests hoping the user will approve one out of frustration. Solution: Use number-matching MFA, and never approve a request you didn't initiate.",
    bodyAr: "تعمل المصادقة متعددة العوامل بمطالبتك بإثبات هويتك باستخدام شيء يتجاوز مجرد كلمة المرور.",
    category: "mfa", tags: ["MFA", "Account Security", "Authentication"], tagsAr: ["المصادقة الثنائية", "أمان الحساب", "التحقق"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "6", duration: "",
  },
  {
    titleEn: "How Attackers Bypass Weak Security Controls",
    titleAr: "كيف يتحايل المهاجمون على ضوابط الأمن الضعيفة",
    descEn: "Weak controls give a false sense of security. Learn the common bypass techniques attackers use and what makes controls genuinely effective.",
    descAr: "الضوابط الضعيفة تعطي شعورًا زائفًا بالأمان. تعلم تقنيات التحايل الشائعة التي يستخدمها المهاجمون وما يجعل الضوابط فعالة حقًا.",
    contentType: "article", sourceType: "internal", url: "", img: "compliance-nca.png",
    bodyEn: "Security controls are only as effective as their implementation. Attackers actively look for gaps between what organizations think they have and what they actually have.\n\nCommon Control Bypass Techniques:\n\nAntivirus Bypass:\n• Packing and obfuscating malware to avoid signature detection\n• Using legitimate tools (Living off the Land) instead of malware\n• File types not scanned by AV (certain image or document formats)\n\nFirewall Bypass:\n• Using allowed ports (80, 443) for command-and-control communications\n• DNS tunneling — exfiltrating data through DNS queries\n• Exploiting misconfigured firewall rules\n\nMFA Bypass:\n• MFA fatigue — repeated push notifications until user approves\n• SIM swapping to intercept SMS codes\n• Phishing the MFA token in real-time (AiTM attacks)\n• Exploiting account recovery processes\n\nWhat Makes Controls Effective:\n1. Defense in depth — multiple overlapping controls\n2. Regular testing — penetration testing and red team exercises\n3. Monitoring and alerting — detecting bypass attempts quickly\n4. User awareness — the human element behind every control",
    bodyAr: "الضوابط الأمنية فعالة بقدر تطبيقها. يبحث المهاجمون بنشاط عن الفجوات بين ما تعتقد المؤسسات أنها تمتلكه وما تمتلكه فعلاً.",
    category: "awareness", tags: ["Security Controls", "Bypass", "Technical"], tagsAr: ["ضوابط الأمن", "التحايل", "تقني"],
    audience: "technical", framework: "", language: "both", isFeatured: false, readTime: "7", duration: "",
  },
  {
    titleEn: "How to Recognize Fake Login Pages",
    titleAr: "كيف تتعرف على صفحات تسجيل الدخول المزيفة",
    descEn: "Fake login pages look almost identical to real ones. This guide shows you how to spot the differences before entering your credentials.",
    descAr: "صفحات تسجيل الدخول المزيفة تبدو مطابقة تقريبًا للحقيقية. يريك هذا الدليل كيفية اكتشاف الاختلافات قبل إدخال بيانات اعتمادك.",
    contentType: "article", sourceType: "internal", url: "", img: "video-thumb-2.png",
    bodyEn: "Fake login pages — also known as phishing pages — are designed to capture your username and password by mimicking legitimate websites with high accuracy.\n\nHow They're Created:\n• Attackers copy the HTML/CSS of a real login page\n• Host it on a lookalike domain or a compromised website\n• Send phishing emails with links to the fake page\n• Capture submitted credentials in real-time\n\nHow to Spot a Fake Login Page:\n\n1. Check the URL carefully:\n• Look at the full URL in the address bar (not just the display name)\n• Legitimate sites: accounts.google.com / login.microsoftonline.com\n• Fake: accounts.google-security-alert.com / microsoft-login.secure-verify.net\n\n2. Look for the padlock (HTTPS):\n• Real sites use HTTPS — but so do many phishing sites\n• HTTPS alone does NOT mean the site is safe — always check the domain\n\n3. Unexpected redirects:\n• If you clicked a link and ended up at a login page you didn't expect, be suspicious\n\n4. Minor visual differences:\n• Different fonts, slightly off colors, low-resolution logos\n• Missing elements from the real page\n\nIf You're Unsure:\n• Close the tab and navigate to the website by typing the URL directly\n• Use a password manager — it won't autofill on a domain it doesn't recognize",
    bodyAr: "صفحات تسجيل الدخول المزيفة مصممة لالتقاط اسم المستخدم وكلمة المرور عن طريق محاكاة المواقع الشرعية بدقة عالية.",
    category: "phishing", tags: ["Phishing Pages", "URL Safety", "Credential Protection"], tagsAr: ["صفحات التصيّد", "أمان الروابط", "حماية بيانات الاعتماد"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "6", duration: "",
  },
  {
    titleEn: "What Happens When You Click a Malicious Link",
    titleAr: "ماذا يحدث عندما تنقر على رابط خبيث",
    descEn: "The 60 seconds after clicking a malicious link can compromise your device, your credentials, and your organization. Here's what happens in real time.",
    descAr: "60 ثانية بعد النقر على رابط خبيث يمكن أن تعرض جهازك وبيانات اعتمادك ومؤسستك للخطر. إليك ما يحدث في الوقت الفعلي.",
    contentType: "article", sourceType: "internal", url: "", img: "video-thumb-2.png",
    bodyEn: "One click is all it takes. Here's a real-time breakdown of what can happen after clicking a malicious link.\n\nScenario 1 — Credential Harvesting:\n1. Click → redirected to fake login page\n2. Enter credentials → captured instantly by attacker server\n3. Redirected to real site → you think login was successful\n4. Attacker uses credentials within minutes to access your accounts\n\nScenario 2 — Drive-by Download:\n1. Click → page exploits browser vulnerability automatically\n2. Malware downloaded and installed silently\n3. Malware runs in background — keylogger, ransomware, or backdoor\n4. Organization network potentially compromised through your device\n\nScenario 3 — Malware via Attachment:\n1. Click → prompted to download or open a document\n2. Document asks you to enable macros 'to view content'\n3. Enabling macros executes malicious code\n4. Malware installed, attacker now has persistent access\n\nIf You've Clicked:\n1. Disconnect from the network immediately (unplug ethernet, disable Wi-Fi)\n2. Do NOT power off — this can destroy forensic evidence\n3. Report to IT security immediately\n4. Change passwords for any accounts accessed on the device\n5. Let IT run a full forensic scan before using the device again",
    bodyAr: "نقرة واحدة هي كل ما يلزم. فيما يلي تفصيل في الوقت الفعلي لما يمكن أن يحدث بعد النقر على رابط خبيث.",
    category: "phishing", tags: ["Malware", "Drive-by Download", "Incident"], tagsAr: ["برمجيات خبيثة", "تنزيل تلقائي", "حادثة"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "5", duration: "",
  },
  {
    titleEn: "How Email Spoofing Works",
    titleAr: "كيف يعمل انتحال هوية البريد الإلكتروني",
    descEn: "Attackers can make emails appear to come from anyone — including your CEO or your bank. Learn how spoofing works and how to detect it.",
    descAr: "يمكن للمهاجمين إظهار الرسائل على أنها صادرة من أي شخص — بما في ذلك رئيسك التنفيذي أو بنكك. تعرف كيف يعمل الانتحال وكيف تكشفه.",
    contentType: "article", sourceType: "internal", url: "", img: "video-thumb-2.png",
    bodyEn: "Email spoofing occurs when an attacker forges the sender information in an email to make it appear to come from a legitimate source.\n\nHow Email Spoofing Works:\nEmail was designed without strong authentication. The 'From' field in an email is like the return address on a paper envelope — anyone can write anything there. Spoofing exploits this by:\n• Setting the display name to look legitimate ('CEO Name')\n• Setting the 'From' address to a lookalike domain\n• In advanced attacks, actually forging the exact domain using misconfigured mail servers\n\nTypes of Spoofing:\n1. Display name spoofing — 'CEO Name <attacker@gmail.com>' — easiest, most common\n2. Domain spoofing — using similar domain: c0mpany.com vs company.com\n3. Exact domain spoofing — only possible if DMARC is not properly configured\n\nEmail Authentication Standards:\n• SPF (Sender Policy Framework) — lists authorized sending mail servers\n• DKIM (DomainKeys Identified Mail) — cryptographic signature on emails\n• DMARC — policy enforcement layer that uses SPF and DKIM results\n\nOrganizations with a properly configured DMARC policy (reject mode) prevent their domains from being spoofed. Check your domain at dmarcian.com or mxtoolbox.com.",
    bodyAr: "يحدث انتحال البريد الإلكتروني عندما يزور المهاجم معلومات المرسل في رسالة بريد إلكتروني لتبدو أنها صادرة من مصدر شرعي.",
    category: "phishing", tags: ["Email Spoofing", "DMARC", "Technical"], tagsAr: ["انتحال البريد", "DMARC", "تقني"],
    audience: "technical", framework: "", language: "both", isFeatured: false, readTime: "6", duration: "",
  },
  {
    titleEn: "How to Identify Suspicious Attachments",
    titleAr: "كيف تحدد المرفقات المشبوهة",
    descEn: "Malicious attachments remain a primary malware delivery vector. Learn which file types are highest risk and how to evaluate any attachment safely.",
    descAr: "تظل المرفقات الخبيثة وسيلة أساسية لتسليم البرمجيات الخبيثة. تعلم أنواع الملفات الأكثر خطورة وكيفية تقييم أي مرفق بأمان.",
    contentType: "article", sourceType: "internal", url: "", img: "article-1.png",
    bodyEn: "Malicious email attachments are responsible for a significant portion of malware infections. Attackers use trusted file formats to bypass suspicion.\n\nHighest Risk File Types:\n1. Office documents (.doc, .xls, .ppt) — can contain malicious macros\n2. Executable files (.exe, .bat, .cmd) — directly run malware\n3. Archive files (.zip, .rar, .7z) — often used to bypass AV scanning\n4. PDF files — can contain embedded links or scripts\n5. Script files (.js, .vbs, .ps1) — executed by the system directly\n\nAttacker Tricks with Attachments:\n• Double extensions: 'invoice.pdf.exe' — shows as 'invoice.pdf' if extensions hidden\n• Macros: Office files prompting 'Enable Content' or 'Enable Macros'\n• Password-protected zips: bypass email scanning, password included in the email body\n• Fake invoice or HR documents: high open rates due to relevance\n\nSafe Attachment Evaluation Checklist:\n□ Were you expecting this attachment from this sender?\n□ Does the sender's email address match their identity?\n□ Is the request urgent and out of the ordinary?\n□ Does the file type match what was expected?\n□ If Office file, does it ask you to enable macros?\n\nIf uncertain, don't open — send the email to your security team for analysis.",
    bodyAr: "تتسبب مرفقات البريد الإلكتروني الخبيثة في جزء كبير من إصابات البرمجيات الخبيثة.",
    category: "phishing", tags: ["Attachments", "Malware", "Email Security"], tagsAr: ["المرفقات", "برمجيات خبيثة", "أمن البريد"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "5", duration: "",
  },
  {
    titleEn: "The Risk of Sharing Sensitive Information Online",
    titleAr: "مخاطر مشاركة المعلومات الحساسة عبر الإنترنت",
    descEn: "OSINT (Open Source Intelligence) allows attackers to build a detailed profile of you and your organization using only public information. Here's what's at risk.",
    descAr: "تسمح المعلومات مفتوحة المصدر للمهاجمين ببناء ملف تعريفي مفصل عنك وعن مؤسستك باستخدام المعلومات العامة فقط. إليك ما هو في خطر.",
    contentType: "article", sourceType: "internal", url: "", img: "article-2.png",
    bodyEn: "Every post on social media, every photo shared, every conference bio, every LinkedIn update gives attackers raw material to craft targeted attacks.\n\nWhat Attackers Collect:\n• Your name, role, department, and organization\n• Your colleagues' names and roles\n• Organizational structure and reporting lines\n• Technology used (often visible in job postings)\n• Physical office location details\n• Employee travel patterns from conference check-ins\n• Emotional signals (frustration posts, complaints)\n\nHow It's Used:\n1. Spear phishing — highly personalized attacks using specific details\n2. Pretexting — 'I met you at [conference you attended]' to build trust\n3. Business Email Compromise — impersonating executives using org chart info\n4. Physical security bypass — tailgating using known employee names\n\nWhat to Control:\n• Review your LinkedIn privacy settings\n• Avoid posting organizational technology details publicly\n• Don't share office badge or access card photos\n• Be mindful of what appears in the background of photos\n• Review what appears when you Google yourself\n\nOSINT is not about preventing all public sharing — it is about being intentional and aware of what information you expose.",
    bodyAr: "كل منشور على وسائل التواصل الاجتماعي، وكل صورة مشاركة، يمنح المهاجمين مادة خام لصياغة هجمات مستهدفة.",
    category: "social engineering", tags: ["OSINT", "Social Media", "Information Security"], tagsAr: ["المعلومات المفتوحة", "التواصل الاجتماعي", "أمن المعلومات"],
    audience: "general", framework: "", language: "both", isFeatured: false, readTime: "6", duration: "",
  },
  {
    titleEn: "How Attackers Use Urgency to Manipulate Users",
    titleAr: "كيف يستخدم المهاجمون الاستعجال للتلاعب بالمستخدمين",
    descEn: "Urgency is the most commonly used manipulation technique in cyberattacks. Learn why it works and how to override your instinct to act immediately.",
    descAr: "الاستعجال هو أكثر تقنيات التلاعب استخدامًا في الهجمات الإلكترونية. تعلم لماذا يعمل وكيف تتجاوز غريزتك للتصرف فورًا.",
    contentType: "article", sourceType: "internal", url: "", img: "article-2.png",
    bodyEn: "Urgency is a manipulation superweapon because it short-circuits rational thinking. When we feel time pressure, we act before we think — exactly what attackers want.\n\nWhy Urgency Works:\n• Activates the brain's fight-or-flight response\n• Reduces critical thinking and skepticism\n• Creates fear of consequences (account locked, fine applied, job at risk)\n• Prevents the target from seeking verification\n\nUrgency in Different Attack Types:\n\nPhishing Emails:\n• 'Your account will be permanently deleted in 2 hours'\n• 'Action required: Verify your payment details immediately'\n• 'Critical security alert: Unusual login detected'\n\nVishing (Voice Phishing):\n• 'This is your bank — there's suspicious activity, I need to verify now'\n• 'IT security here — your computer is being hacked, I need remote access'\n\nCEO Fraud:\n• 'I'm in a meeting, I need this transfer done in the next 30 minutes'\n• 'This is confidential — process this and don't tell anyone'\n\nThe Urgency Override Protocol:\n1. Stop — when you feel urgency pressure, pause deliberately\n2. Verify — call the person using a known number, not one provided in the message\n3. Check — consult a colleague or your security team if uncertain\n4. Never let time pressure override your verification process",
    bodyAr: "الاستعجال سلاح تلاعب خارق لأنه يوقف التفكير النقدي. عندما نشعر بضغط الوقت، نتصرف قبل أن نفكر.",
    category: "social engineering", tags: ["Urgency", "Manipulation", "Psychological Tactics"], tagsAr: ["الاستعجال", "التلاعب", "التكتيكات النفسية"],
    audience: "general", framework: "", language: "both", isFeatured: false, readTime: "5", duration: "",
  },
  {
    titleEn: "How to Secure Your Personal Devices",
    titleAr: "كيف تؤمّن أجهزتك الشخصية",
    descEn: "Personal devices connected to corporate networks or email are a significant risk vector. A practical guide to hardening your phone, laptop, and tablet.",
    descAr: "الأجهزة الشخصية المتصلة بشبكات الشركات أو البريد الإلكتروني تمثل ناقلًا خطيرًا للمخاطر. دليل عملي لتأمين هاتفك وجهازك المحمول والجهاز اللوحي.",
    contentType: "guide", sourceType: "internal", url: "", img: "poster-device.png",
    bodyEn: "Personal devices — smartphones, home laptops, and tablets — are increasingly used for work. They often lack the security controls of corporate devices and can become entry points for attackers.\n\nEssential Device Security Checklist:\n\nFor Smartphones:\n□ Enable full-disk encryption (enabled by default on modern iOS and Android)\n□ Use a strong PIN (6+ digits) or biometric unlock\n□ Keep iOS/Android updated — enable automatic updates\n□ Install apps only from official app stores\n□ Review app permissions — revoke camera, location, and contacts from apps that don't need them\n□ Enable remote wipe in case of loss or theft\n□ Don't root or jailbreak your device\n\nFor Laptops/Computers:\n□ Use a strong account password and screen lock timeout (5 minutes or less)\n□ Enable BitLocker (Windows) or FileVault (Mac) full-disk encryption\n□ Keep operating system and applications updated\n□ Install reputable antivirus/endpoint protection\n□ Use a VPN when on public or shared networks\n□ Enable firewall\n□ Don't use administrator accounts for daily activities\n\nFor All Devices:\n□ Enable MFA on all accounts accessed from the device\n□ Don't share devices with others for work activities\n□ Avoid using work accounts on shared or public computers",
    bodyAr: "الأجهزة الشخصية — الهواتف الذكية وأجهزة الكمبيوتر المحمولة المنزلية والأجهزة اللوحية — تُستخدم بشكل متزايد للعمل.",
    category: "awareness", tags: ["Device Security", "Endpoint", "BYOD"], tagsAr: ["أمان الأجهزة", "نقطة النهاية", "الأجهزة الشخصية"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "6", duration: "",
  },
  {
    titleEn: "Common Mistakes in Password Management",
    titleAr: "الأخطاء الشائعة في إدارة كلمات المرور",
    descEn: "Despite years of security advice, password mistakes remain extremely common. Here are the top errors people make and how to correct them.",
    descAr: "على الرغم من سنوات من النصائح الأمنية، تظل أخطاء كلمات المرور شائعة للغاية. إليك أكثر الأخطاء التي يرتكبها الناس وكيفية تصحيحها.",
    contentType: "article", sourceType: "internal", url: "", img: "poster-password.png",
    bodyEn: "Password hygiene is one of the most basic but most frequently neglected aspects of personal security.\n\nMistake 1 — Using Predictable Patterns:\n• 'Company@2024', 'Password1!', 'Summer2023'\n• Adding years or special characters at the end of a dictionary word\n• These patterns are tested first by attackers\n\nMistake 2 — Reusing Passwords:\n• One password for everything means one breach compromises everything\n• 'I use the same password everywhere but it's complex' is not security\n\nMistake 3 — Writing Passwords Down Insecurely:\n• Sticky note on monitor, password list in a 'passwords.txt' file\n• Solution: Use a password manager — that's what it's for\n\nMistake 4 — Sharing Passwords:\n• Sharing with colleagues 'just temporarily'\n• Shared accounts create no accountability and increase exposure\n\nMistake 5 — Not Changing Compromised Passwords:\n• Ignoring 'your password was found in a breach' alerts\n• Waiting to change until 'something happens'\n\nMistake 6 — Security Questions with Real Answers:\n• 'What was your first pet's name?' is findable on social media\n• Use a password manager to store random fake answers for security questions\n\nThe Fix:\nA password manager + unique passwords + MFA on every account eliminates 90% of account security risk.",
    bodyAr: "نظافة كلمات المرور هي أحد أكثر الجوانب أساسية والأكثر إهمالاً في الأمن الشخصي.",
    category: "password security", tags: ["Password Mistakes", "Best Practices", "Security Hygiene"], tagsAr: ["أخطاء كلمات المرور", "أفضل الممارسات", "النظافة الأمنية"],
    audience: "general", framework: "", language: "both", isFeatured: false, readTime: "5", duration: "",
  },
  {
    titleEn: "How to Respond to a Suspected Cyber Attack",
    titleAr: "كيف تستجيب لهجوم إلكتروني مشتبه به",
    descEn: "What you do in the first minutes after discovering a cyber incident can significantly reduce its impact. Here's a practical first-responder guide.",
    descAr: "ما تفعله في الدقائق الأولى بعد اكتشاف حادثة إلكترونية يمكن أن يقلل تأثيرها بشكل كبير. إليك دليل الاستجابة الأولى العملي.",
    contentType: "guide", sourceType: "internal", url: "", img: "compliance-nca.png",
    bodyEn: "The first response to a cyber incident is often the most important. Fast, appropriate action limits damage. Wrong actions — like shutting down systems or telling people — can destroy evidence or help the attacker.\n\nFirst 15 Minutes — Employee Actions:\n1. Don't panic — stay calm and act methodically\n2. Disconnect from the network — unplug ethernet cable, disable Wi-Fi (on your device ONLY, not the whole network)\n3. Don't power off — keep the device on to preserve forensic evidence\n4. Don't click anything else — stop interacting with the affected system\n5. Call your IT security team or report via the incident reporting channel immediately\n6. Document what you saw — note the time, what you clicked, what appeared\n\nThings NOT to Do:\n• Don't tell the attacker you've noticed by closing applications or deleting files\n• Don't restore from backup without IT guidance\n• Don't share on social media or external channels\n• Don't continue using the compromised device\n\nFor Security Teams:\n• Activate your Incident Response Plan\n• Identify the scope — is this isolated or spread?\n• Preserve logs before they are overwritten\n• Follow NCA-CSIRT reporting requirements if critical infrastructure is involved\n\nRemember:\nA good incident response doesn't mean a breach never happened — it means the impact was minimized through fast, coordinated action.",
    bodyAr: "الاستجابة الأولى لحادثة إلكترونية هي الأكثر أهمية في أغلب الأحيان. الإجراء السريع والمناسب يحد من الضرر.",
    category: "incident response", tags: ["Incident Response", "First Responder", "Breach"], tagsAr: ["الاستجابة للحوادث", "المستجيب الأول", "الاختراق"],
    audience: "employees", framework: "", language: "both", isFeatured: false, readTime: "7", duration: "",
  },
];

// ── Seed helper ───────────────────────────────────────────────────────────────

// In-memory flags: once seeded (or table already has rows), skip further DB checks.
let _homepageVideosSeeded = false;
let _hubContentSeeded = false;

async function seedHomepageVideos() {
  if (_homepageVideosSeeded) return;
  const [row] = await db.select({ id: homepageVideosTable.id }).from(homepageVideosTable).limit(1);
  if (row) { _homepageVideosSeeded = true; return; }
  for (let i = 0; i < SEED_HOMEPAGE_VIDEOS.length; i++) {
    await db.insert(homepageVideosTable).values({
      ...SEED_HOMEPAGE_VIDEOS[i],
      sortOrder: i,
      isPublished: true,
    });
  }
  _homepageVideosSeeded = true;
}

// Only seeds when the table is completely empty (first install).
// Never re-inserts items that an admin has deliberately deleted.
async function seedHubContent() {
  if (_hubContentSeeded) return;
  const [row] = await db.select({ id: hubContentTable.id }).from(hubContentTable).limit(1);
  if (row) {
    _hubContentSeeded = true;
    await ensureExtraHubContent();
    return;
  }
  for (let i = 0; i < SEED_HUB_CONTENT.length; i++) {
    await db.insert(hubContentTable).values({ ...SEED_HUB_CONTENT[i], sortOrder: i, isPublished: true });
  }
  _hubContentSeeded = true;
  await ensureExtraHubContent();
}

// ── Ensure-insert: items added after initial seeding ──────────────────────────
// Idempotent — keyed by `url`. Inserts if missing, never duplicates, never
// re-inserts items an admin has deleted intentionally (different url).
let _extraHubContentEnsured = false;
const EXTRA_HUB_ITEMS: SeedItem[] = [
  {
    titleEn: "NCA Requirements vs ISO 27001:2022 — Gap Analysis",
    titleAr: "متطلبات الهيئة الوطنية للأمن السيبراني (NCA) مقابل ISO 27001:2022",
    descEn: "Comprehensive bilingual gap analysis comparing 707+ NCA controls (ECC, CCC, DCC, CSCC, OTCC, TCC, OSMACC, NCNICC) against ISO 27001:2022 Annex A — with intersection mapping, additional NCA requirements, ISO-only controls, and a 12-month compliance roadmap.",
    descAr: "تحليل شامل للفجوات بين أكثر من ٧٠٧ ضوابط NCA ومعيار ISO 27001:2022 Annex A — مع جداول التقاطع، الفجوات الإضافية، وخارطة طريق امتثال لمدة ١٢ شهراً.",
    contentType: "article",
    sourceType: "internal",
    url: "/knowledge-hub/articles/nca-vs-iso27001-gap-analysis",
    img: "article-1.png",
    bodyEn: "",
    bodyAr: "",
    category: "compliance",
    tags: ["NCA", "ISO 27001", "Gap Analysis", "Compliance"],
    tagsAr: ["هيئة الأمن السيبراني", "ISO 27001", "تحليل الفجوات", "الامتثال"],
    audience: "grc",
    framework: "nca",
    frameworks: ["nca", "iso27001"],
    language: "both",
    isFeatured: true,
    readTime: "25",
    duration: "",
  },
];

async function ensureExtraHubContent() {
  if (_extraHubContentEnsured) return;
  for (const item of EXTRA_HUB_ITEMS) {
    if (!item.url) continue;
    const [existing] = await db
      .select({ id: hubContentTable.id })
      .from(hubContentTable)
      .where(eq(hubContentTable.url, item.url))
      .limit(1);
    if (existing) continue;
    const [maxRow] = await db
      .select({ maxOrder: sql<number>`COALESCE(MAX(${hubContentTable.sortOrder}), -1)` })
      .from(hubContentTable);
    await db.insert(hubContentTable).values({
      ...item,
      sortOrder: Number(maxRow?.maxOrder ?? -1) + 1,
      isPublished: true,
    });
  }
  _extraHubContentEnsured = true;
}

// ── NCA Library Files: bulk seed ───────────────────────────────────────────────
// Each entry maps one uploaded file to:
//   - controlIds: NCA control IDs this document supports
//   - lang: "ar" | "en" | "both"
//   - dest: the filename already present in UPLOADS_DIR (nca-*.docx)
type NcaFileEntry = {
  dest: string;
  lang: "ar" | "en" | "both";
  controlIds: string[];
  titleEn: string;
  titleAr: string;
  category: string;
};

const NCA_LIBRARY_FILES: NcaFileEntry[] = [
  // ── Strategy
  { dest: "nca-cybersecurity_strategy_and_roadmap_template_en-.docx", lang: "en", controlIds: ["1-1-1","1-1-2","1-1-3"], titleEn: "Cybersecurity Strategy and Roadmap Template", titleAr: "نموذج إستراتيجية وخارطة طريق الأمن السيبراني", category: "governance" },
  // ── Organisation
  { dest: "nca-cybersecurity_organizational_structure_template_ar_.docx", lang: "ar", controlIds: ["1-2-1","1-4-1","1-4-2"], titleEn: "Cybersecurity Organizational Structure Template (AR)", titleAr: "نموذج الهيكل التنظيمي للأمن السيبراني", category: "governance" },
  { dest: "nca-cybersecurity_organizational_structure_template_en-.docx", lang: "en", controlIds: ["1-2-1","1-4-1","1-4-2"], titleEn: "Cybersecurity Organizational Structure Template", titleAr: "نموذج الهيكل التنظيمي للأمن السيبراني (EN)", category: "governance" },
  { dest: "nca-cybersecurity_roles_and_responsibilities_template_ar_.docx", lang: "ar", controlIds: ["1-4-1","1-4-2"], titleEn: "Cybersecurity Roles and Responsibilities Template (AR)", titleAr: "نموذج الأدوار والمسؤوليات للأمن السيبراني", category: "governance" },
  { dest: "nca-cybersecurity_steering_committee_regulating_document_template_ar_final.docx", lang: "ar", controlIds: ["1-2-3"], titleEn: "Cybersecurity Steering Committee Regulating Document (AR)", titleAr: "وثيقة تنظيم لجنة توجيه الأمن السيبراني", category: "governance" },
  { dest: "nca-cybersecurity_steering_committee_regulating_document_template_en-.docx", lang: "en", controlIds: ["1-2-3"], titleEn: "Cybersecurity Steering Committee Regulating Document", titleAr: "وثيقة تنظيم لجنة توجيه الأمن السيبراني (EN)", category: "governance" },
  // ── Corporate Policy
  { dest: "nca-policy_corporate_cybersecurity_template_ar_final.docx", lang: "ar", controlIds: ["1-3-1","1-3-2","1-3-3","1-3-4"], titleEn: "Corporate Cybersecurity Policy Template (AR)", titleAr: "سياسة الأمن السيبراني المؤسسية", category: "governance" },
  { dest: "nca-policy_corporate-cybersecurity-policy_template_en-.docx", lang: "en", controlIds: ["1-3-1","1-3-2","1-3-3","1-3-4"], titleEn: "Corporate Cybersecurity Policy Template", titleAr: "سياسة الأمن السيبراني المؤسسية (EN)", category: "governance" },
  // ── HR
  { dest: "nca-policy_human_resources_template_ar_final.docx", lang: "ar", controlIds: ["1-9-1","1-9-2","1-9-3","1-9-4"], titleEn: "Human Resources Cybersecurity Policy (AR)", titleAr: "سياسة الأمن السيبراني للموارد البشرية", category: "governance" },
  { dest: "nca-policy_human_resources_template_en.docx", lang: "en", controlIds: ["1-9-1","1-9-2","1-9-3","1-9-4"], titleEn: "Human Resources Cybersecurity Policy", titleAr: "سياسة الأمن السيبراني للموارد البشرية (EN)", category: "governance" },
  { dest: "nca-form_confidentiality-agreement_template_ar_v0.4.docx", lang: "ar", controlIds: ["1-9-2"], titleEn: "Confidentiality Agreement Template (AR)", titleAr: "نموذج اتفاقية عدم الإفصاح", category: "governance" },
  { dest: "nca-form_confidentiality-agreement_template_en-.docx", lang: "en", controlIds: ["1-9-2"], titleEn: "Confidentiality Agreement Template", titleAr: "نموذج اتفاقية عدم الإفصاح (EN)", category: "governance" },
  { dest: "nca-form_policy-undertaking_template_ar_v0.4.docx", lang: "ar", controlIds: ["1-9-2"], titleEn: "Policy Undertaking Form (AR)", titleAr: "نموذج التعهد بالسياسة", category: "governance" },
  { dest: "nca-form_policy-undertaking_template.docx", lang: "both", controlIds: ["1-9-2"], titleEn: "Policy Undertaking Form", titleAr: "نموذج التعهد بالسياسة", category: "governance" },
  // ── Risk
  { dest: "nca-policy_cybersecurity_risk_management_template_ar_final_1.1.docx", lang: "ar", controlIds: ["1-5-1","1-5-2","1-5-3","1-5-4"], titleEn: "Cybersecurity Risk Management Policy (AR)", titleAr: "سياسة إدارة مخاطر الأمن السيبراني", category: "governance" },
  { dest: "nca-policy_cybersecurity_risk_management_template_en---.docx", lang: "en", controlIds: ["1-5-1","1-5-2","1-5-3","1-5-4"], titleEn: "Cybersecurity Risk Management Policy", titleAr: "سياسة إدارة مخاطر الأمن السيبراني (EN)", category: "governance" },
  // ── Project checklists
  { dest: "nca-checklist_cybersecurity_requirements_in_it_projects_and_change_management_template_ar_v0.4.docx", lang: "ar", controlIds: ["1-6-1","1-6-2","1-6-3","1-6-4"], titleEn: "Cybersecurity Requirements in IT Projects Checklist (AR)", titleAr: "قائمة متطلبات الأمن السيبراني في مشاريع تقنية المعلومات", category: "governance" },
  { dest: "nca-checklist_cybersecurity-requirements-in-it-projects-and-change-management_template_en.docx", lang: "en", controlIds: ["1-6-1","1-6-2","1-6-3","1-6-4"], titleEn: "Cybersecurity Requirements in IT Projects Checklist", titleAr: "قائمة متطلبات الأمن السيبراني في مشاريع تقنية المعلومات (EN)", category: "governance" },
  { dest: "nca-checklist_cybersecurity_requirements_in_software_development_template_ar_v0.4.docx", lang: "ar", controlIds: ["1-6-3"], titleEn: "Cybersecurity Requirements in Software Development Checklist (AR)", titleAr: "قائمة متطلبات الأمن السيبراني في تطوير البرمجيات", category: "governance" },
  { dest: "nca-checklist_cybersecurity-requirements-in-software-development_template_en.docx", lang: "en", controlIds: ["1-6-3"], titleEn: "Cybersecurity Requirements in Software Development Checklist", titleAr: "قائمة متطلبات الأمن السيبراني في تطوير البرمجيات (EN)", category: "governance" },
  // ── Compliance / Audit
  { dest: "nca-policy_compliance_with_cybersecurity_legislation_and_regulations_template_ar_final.docx", lang: "ar", controlIds: ["1-7-1"], titleEn: "Compliance with Cybersecurity Legislation Policy (AR)", titleAr: "سياسة الالتزام بالتشريعات والتنظيمات", category: "compliance" },
  { dest: "nca-policy_compliance_with_cybersecurity_legislation_and_regulations_template_en-.docx", lang: "en", controlIds: ["1-7-1"], titleEn: "Compliance with Cybersecurity Legislation Policy", titleAr: "سياسة الالتزام بالتشريعات والتنظيمات (EN)", category: "compliance" },
  { dest: "nca-policy_cybersecurity_review_and_audit_template_ar_final.docx", lang: "ar", controlIds: ["1-8-1","1-8-2","1-8-3"], titleEn: "Cybersecurity Review and Audit Policy (AR)", titleAr: "سياسة المراجعة والتدقيق للأمن السيبراني", category: "compliance" },
  { dest: "nca-policy_cybersecurity_review_and_audit_template_en.docx", lang: "en", controlIds: ["1-8-1","1-8-2","1-8-3"], titleEn: "Cybersecurity Review and Audit Policy", titleAr: "سياسة المراجعة والتدقيق للأمن السيبراني (EN)", category: "compliance" },
  // ── Asset Management
  { dest: "nca-policy_asset_management_template_ar_v0.3_1_.docx", lang: "ar", controlIds: ["2-1-1","2-1-2","2-1-3"], titleEn: "Asset Management Policy (AR)", titleAr: "سياسة إدارة الأصول", category: "technical" },
  { dest: "nca-policy_asset_management_template_en.docx", lang: "en", controlIds: ["2-1-1","2-1-2","2-1-3"], titleEn: "Asset Management Policy", titleAr: "سياسة إدارة الأصول (EN)", category: "technical" },
  { dest: "nca-policy_asset_acceptable_use_template_ar_final.docx", lang: "ar", controlIds: ["2-1-2"], titleEn: "Asset Acceptable Use Policy (AR)", titleAr: "سياسة الاستخدام المقبول للأصول", category: "technical" },
  { dest: "nca-policy_asset_acceptable_use_template_en-.docx", lang: "en", controlIds: ["2-1-2"], titleEn: "Asset Acceptable Use Policy", titleAr: "سياسة الاستخدام المقبول للأصول (EN)", category: "technical" },
  // ── IAM
  { dest: "nca-policy_identity_and_access_management_template_ar_final.docx", lang: "ar", controlIds: ["2-2-1","2-2-2","2-2-3","2-2-4","2-2-5"], titleEn: "Identity and Access Management Policy (AR)", titleAr: "سياسة إدارة الهويات والصلاحيات", category: "technical" },
  { dest: "nca-policy_identity_and_access_management_template_en-.docx", lang: "en", controlIds: ["2-2-1","2-2-2","2-2-3","2-2-4","2-2-5"], titleEn: "Identity and Access Management Policy", titleAr: "سياسة إدارة الهويات والصلاحيات (EN)", category: "technical" },
  { dest: "nca-standard_identity-and-access-management_template_ar_v0.3.docx", lang: "ar", controlIds: ["2-2-1","2-2-2","2-2-3","2-2-4","2-2-5"], titleEn: "Identity and Access Management Standard (AR)", titleAr: "معيار إدارة الهويات والصلاحيات", category: "technical" },
  { dest: "nca-standard_identity-and-access-management_template_en-.docx", lang: "en", controlIds: ["2-2-1","2-2-2","2-2-3","2-2-4","2-2-5"], titleEn: "Identity and Access Management Standard", titleAr: "معيار إدارة الهويات والصلاحيات (EN)", category: "technical" },
  { dest: "nca-standard_privileged-access-workstation_template_en.docx", lang: "en", controlIds: ["2-2-3"], titleEn: "Privileged Access Workstation Standard", titleAr: "معيار محطة العمل ذات الصلاحيات المميزة (EN)", category: "technical" },
  { dest: "nca-standard_privileged_access_workstation_template_ar_v0.4.docx.docx", lang: "ar", controlIds: ["2-2-3"], titleEn: "Privileged Access Workstation Standard (AR)", titleAr: "معيار محطة العمل ذات الصلاحيات المميزة", category: "technical" },
  // ── Hardening / Config
  { dest: "nca-policy_configuration_and_hardening_template_en-.docx", lang: "en", controlIds: ["2-3-1"], titleEn: "Configuration and Hardening Policy", titleAr: "سياسة التكوين والتحصين الأمني (EN)", category: "technical" },
  { dest: "nca-standard_secure-configuration-and-hardening_template_ar.docx", lang: "ar", controlIds: ["2-3-1"], titleEn: "Secure Configuration and Hardening Standard (AR)", titleAr: "معيار التكوين الآمن والتحصين", category: "technical" },
  { dest: "nca-standard_secure-configuration-and-hardening_template_en_v0.3-.docx", lang: "en", controlIds: ["2-3-1"], titleEn: "Secure Configuration and Hardening Standard", titleAr: "معيار التكوين الآمن والتحصين (EN)", category: "technical" },
  { dest: "nca-standard_servers_security_template_ar_final.docx", lang: "ar", controlIds: ["2-3-1","2-3-2"], titleEn: "Servers Security Standard (AR)", titleAr: "معيار أمن الخوادم", category: "technical" },
  { dest: "nca-standard_servers_security_template_en-.docx", lang: "en", controlIds: ["2-3-1","2-3-2"], titleEn: "Servers Security Standard", titleAr: "معيار أمن الخوادم (EN)", category: "technical" },
  { dest: "nca-policy_servers_security_template_ar_final.docx", lang: "ar", controlIds: ["2-3-1","2-3-2"], titleEn: "Servers Security Policy (AR)", titleAr: "سياسة أمن الخوادم", category: "technical" },
  { dest: "nca-policy_servers_security_template_en-.docx", lang: "en", controlIds: ["2-3-1","2-3-2"], titleEn: "Servers Security Policy", titleAr: "سياسة أمن الخوادم (EN)", category: "technical" },
  { dest: "nca-standard_workstations_security_template_ar_final.docx", lang: "ar", controlIds: ["2-3-1","2-6-1"], titleEn: "Workstations Security Standard (AR)", titleAr: "معيار أمن محطات العمل", category: "technical" },
  { dest: "nca-standard_workstations_security_template_en-.docx", lang: "en", controlIds: ["2-3-1","2-6-1"], titleEn: "Workstations Security Standard", titleAr: "معيار أمن محطات العمل (EN)", category: "technical" },
  { dest: "nca-policy_workstations_and_mobile_devices_and_byod_security_template_ar_final_1_.docx", lang: "ar", controlIds: ["2-3-1","2-6-1"], titleEn: "Workstations, Mobile Devices and BYOD Security Policy (AR)", titleAr: "سياسة أمن محطات العمل والأجهزة المحمولة", category: "technical" },
  { dest: "nca-policy_workstations_and_mobile_devices_and_byod_security_template_en-.docx", lang: "en", controlIds: ["2-3-1","2-6-1"], titleEn: "Workstations, Mobile Devices and BYOD Security Policy", titleAr: "سياسة أمن محطات العمل والأجهزة المحمولة (EN)", category: "technical" },
  { dest: "nca-standard_virtualization_security_template_ar_v0.4.docx", lang: "ar", controlIds: ["2-3-1","2-3-4"], titleEn: "Virtualization Security Standard (AR)", titleAr: "معيار أمن الافتراضية", category: "technical" },
  { dest: "nca-standard_virtualization_security_template_en_.docx", lang: "en", controlIds: ["2-3-1","2-3-4"], titleEn: "Virtualization Security Standard", titleAr: "معيار أمن الافتراضية (EN)", category: "technical" },
  // ── Malware / EDR
  { dest: "nca-policy_anti-malware_template_ar_final.docx", lang: "ar", controlIds: ["2-3-3"], titleEn: "Anti-Malware Protection Policy (AR)", titleAr: "سياسة الحماية من البرامج الضارة", category: "technical" },
  { dest: "nca-policy_anti-malware_protection-_template_en-.docx", lang: "en", controlIds: ["2-3-3"], titleEn: "Anti-Malware Protection Policy (EN)", titleAr: "سياسة الحماية من البرامج الضارة (EN)", category: "technical" },
  { dest: "nca-standard_malware_protection_template_ar_final.docx", lang: "ar", controlIds: ["2-3-3"], titleEn: "Malware Protection Standard (AR)", titleAr: "معيار الحماية من البرامج الضارة", category: "technical" },
  { dest: "nca-standard_malware_protection_template_en-.docx", lang: "en", controlIds: ["2-3-3"], titleEn: "Malware Protection Standard", titleAr: "معيار الحماية من البرامج الضارة (EN)", category: "technical" },
  { dest: "nca-standard_edr_template_ar_v0.5.docx", lang: "ar", controlIds: ["2-3-3"], titleEn: "EDR Standard (AR)", titleAr: "معيار الكشف والاستجابة لنقاط النهاية", category: "technical" },
  { dest: "nca-standard_edr_template_en_-.docx", lang: "en", controlIds: ["2-3-3"], titleEn: "EDR Standard", titleAr: "معيار الكشف والاستجابة لنقاط النهاية (EN)", category: "technical" },
  // ── Patch
  { dest: "nca-policy_patch_management_template_en-.docx", lang: "en", controlIds: ["2-3-2","2-10-1"], titleEn: "Patch Management Policy", titleAr: "سياسة إدارة التحديثات (EN)", category: "technical" },
  { dest: "nca-standard_patch_management_template_ar_v0.3.docx", lang: "ar", controlIds: ["2-3-2","2-10-1"], titleEn: "Patch Management Standard (AR)", titleAr: "معيار إدارة التحديثات", category: "technical" },
  { dest: "nca-standard_patch_management_template_en_-.docx", lang: "en", controlIds: ["2-3-2","2-10-1"], titleEn: "Patch Management Standard", titleAr: "معيار إدارة التحديثات (EN)", category: "technical" },
  // ── Email
  { dest: "nca-policy_email_security_template_ar_final.docx", lang: "ar", controlIds: ["2-4-1"], titleEn: "Email Security Policy (AR)", titleAr: "سياسة أمن البريد الإلكتروني", category: "technical" },
  { dest: "nca-policy_email_security_template_en-.docx", lang: "en", controlIds: ["2-4-1"], titleEn: "Email Security Policy", titleAr: "سياسة أمن البريد الإلكتروني (EN)", category: "technical" },
  { dest: "nca-standard_email_protection_template_ar_final.docx", lang: "ar", controlIds: ["2-4-1"], titleEn: "Email Protection Standard (AR)", titleAr: "معيار حماية البريد الإلكتروني", category: "technical" },
  { dest: "nca-standard_email_protection_template_en-.docx", lang: "en", controlIds: ["2-4-1"], titleEn: "Email Protection Standard", titleAr: "معيار حماية البريد الإلكتروني (EN)", category: "technical" },
  // ── Network
  { dest: "nca-policy_network_security_template_en-.docx", lang: "en", controlIds: ["2-5-1","2-5-2","2-5-3"], titleEn: "Network Security Policy", titleAr: "سياسة أمن الشبكات (EN)", category: "technical" },
  { dest: "nca-standard_network_security_template_ar_final.docx", lang: "ar", controlIds: ["2-5-1","2-5-2","2-5-3"], titleEn: "Network Security Standard (AR)", titleAr: "معيار أمن الشبكات", category: "technical" },
  { dest: "nca-standard_network_security_template_en-.docx", lang: "en", controlIds: ["2-5-1","2-5-2","2-5-3"], titleEn: "Network Security Standard", titleAr: "معيار أمن الشبكات (EN)", category: "technical" },
  { dest: "nca-standard_wireless_network_security_template_ar_final.docx", lang: "ar", controlIds: ["2-5-3"], titleEn: "Wireless Network Security Standard (AR)", titleAr: "معيار أمن الشبكات اللاسلكية", category: "technical" },
  { dest: "nca-standard_wireless_network_security_template_en.docx", lang: "en", controlIds: ["2-5-3"], titleEn: "Wireless Network Security Standard", titleAr: "معيار أمن الشبكات اللاسلكية (EN)", category: "technical" },
  { dest: "nca-standard_ndr_template_ar_v0.5.docx", lang: "ar", controlIds: ["2-5-2"], titleEn: "NDR Standard (AR)", titleAr: "معيار الكشف والاستجابة للشبكات", category: "technical" },
  { dest: "nca-standard_ndr_template_en_v0.9-.docx", lang: "en", controlIds: ["2-5-2"], titleEn: "NDR Standard", titleAr: "معيار الكشف والاستجابة للشبكات (EN)", category: "technical" },
  { dest: "nca-standard_proxy_template_ar_v0.4.docx", lang: "ar", controlIds: ["2-5-1"], titleEn: "Proxy Standard (AR)", titleAr: "معيار الخادم الوكيل", category: "technical" },
  { dest: "nca-standard_proxy_template_en.docx", lang: "en", controlIds: ["2-5-1"], titleEn: "Proxy Standard", titleAr: "معيار الخادم الوكيل (EN)", category: "technical" },
  { dest: "nca-standard_data-diode-standard_template_ar_v0.4.docx", lang: "ar", controlIds: ["2-5-1"], titleEn: "Data Diode Standard (AR)", titleAr: "معيار صمام البيانات", category: "technical" },
  { dest: "nca-standard_data-diode-standard_template_en_.docx", lang: "en", controlIds: ["2-5-1"], titleEn: "Data Diode Standard", titleAr: "معيار صمام البيانات (EN)", category: "technical" },
  // ── Mobile
  { dest: "nca-standard_mobile_devices_security_template_ar_final.docx", lang: "ar", controlIds: ["2-6-1"], titleEn: "Mobile Devices Security Standard (AR)", titleAr: "معيار أمن الأجهزة المحمولة", category: "technical" },
  { dest: "nca-standard_mobile_devices_security_template_en-.docx", lang: "en", controlIds: ["2-6-1"], titleEn: "Mobile Devices Security Standard", titleAr: "معيار أمن الأجهزة المحمولة (EN)", category: "technical" },
  // ── Data
  { dest: "nca-policy_data_cybersecurity_template_ar_v0.3.docx", lang: "ar", controlIds: ["2-7-1","2-7-2","2-7-3"], titleEn: "Data Cybersecurity Policy (AR)", titleAr: "سياسة أمن البيانات", category: "technical" },
  { dest: "nca-policy_data_cybersecurity_template_en.docx", lang: "en", controlIds: ["2-7-1","2-7-2","2-7-3"], titleEn: "Data Cybersecurity Policy", titleAr: "سياسة أمن البيانات (EN)", category: "technical" },
  { dest: "nca-standard_data-protection_template_ar_v0.5.docx", lang: "ar", controlIds: ["2-7-1","2-7-2","2-7-3"], titleEn: "Data Protection Standard (AR)", titleAr: "معيار حماية البيانات", category: "technical" },
  { dest: "nca-standard_data-protection_template_en_-.docx", lang: "en", controlIds: ["2-7-1","2-7-2","2-7-3"], titleEn: "Data Protection Standard", titleAr: "معيار حماية البيانات (EN)", category: "technical" },
  { dest: "nca-policy_database_security_template_ar_final.docx", lang: "ar", controlIds: ["2-7-1"], titleEn: "Database Security Policy (AR)", titleAr: "سياسة أمن قواعد البيانات", category: "technical" },
  { dest: "nca-policy_database_security_template_en-.docx", lang: "en", controlIds: ["2-7-1"], titleEn: "Database Security Policy", titleAr: "سياسة أمن قواعد البيانات (EN)", category: "technical" },
  { dest: "nca-policy_storage_media_policy_template_ar_v0.3.docx", lang: "ar", controlIds: ["2-7-3"], titleEn: "Storage Media Policy (AR)", titleAr: "سياسة وسائط التخزين", category: "technical" },
  { dest: "nca-policy_storage_media_policy_template_en.docx", lang: "en", controlIds: ["2-7-3"], titleEn: "Storage Media Policy", titleAr: "سياسة وسائط التخزين (EN)", category: "technical" },
  // ── Cryptography
  { dest: "nca-policy_cryptography_template_ar_final.docx", lang: "ar", controlIds: ["2-8-1"], titleEn: "Cryptography Policy (AR)", titleAr: "سياسة التشفير", category: "technical" },
  { dest: "nca-standard_key-management-standard_template_en--.docx", lang: "en", controlIds: ["2-8-1"], titleEn: "Key Management Standard", titleAr: "معيار إدارة المفاتيح (EN)", category: "technical" },
  { dest: "nca-standard_key_management_template_ar_v0.4.docx", lang: "ar", controlIds: ["2-8-1"], titleEn: "Key Management Standard (AR)", titleAr: "معيار إدارة المفاتيح", category: "technical" },
  // ── Backup
  { dest: "nca-policy_backup_and_recovery_template_ar_v0.3.docx", lang: "ar", controlIds: ["2-9-1"], titleEn: "Backup and Recovery Policy (AR)", titleAr: "سياسة النسخ الاحتياطي والاسترجاع", category: "technical" },
  { dest: "nca-policy_backup_and_recovery_template_en.docx", lang: "en", controlIds: ["2-9-1"], titleEn: "Backup and Recovery Policy", titleAr: "سياسة النسخ الاحتياطي والاسترجاع (EN)", category: "technical" },
  // ── Vulnerabilities
  { dest: "nca-policy_vulnerabilities_management_template_ar_final.docx", lang: "ar", controlIds: ["2-10-1"], titleEn: "Vulnerabilities Management Policy (AR)", titleAr: "سياسة إدارة الثغرات", category: "technical" },
  { dest: "nca-policy_vulnerabilities_management_template_en-.docx", lang: "en", controlIds: ["2-10-1"], titleEn: "Vulnerabilities Management Policy", titleAr: "سياسة إدارة الثغرات (EN)", category: "technical" },
  { dest: "nca-standard_vulnerabilities_management_template_ar_v0.11.docx", lang: "ar", controlIds: ["2-10-1"], titleEn: "Vulnerabilities Management Standard (AR)", titleAr: "معيار إدارة الثغرات", category: "technical" },
  { dest: "nca-standard_vulnerabilities_management_template_en-.docx", lang: "en", controlIds: ["2-10-1"], titleEn: "Vulnerabilities Management Standard", titleAr: "معيار إدارة الثغرات (EN)", category: "technical" },
  // ── Penetration Testing
  { dest: "nca-policy_penetration_testing_template_ar_final.docx", lang: "ar", controlIds: ["2-11-1"], titleEn: "Penetration Testing Policy (AR)", titleAr: "سياسة اختبار الاختراق", category: "technical" },
  { dest: "nca-policy_penetration_testing_template_en-.docx", lang: "en", controlIds: ["2-11-1"], titleEn: "Penetration Testing Policy", titleAr: "سياسة اختبار الاختراق (EN)", category: "technical" },
  { dest: "nca-standard_penetration_testing_template_ar_final.docx", lang: "ar", controlIds: ["2-11-1"], titleEn: "Penetration Testing Standard (AR)", titleAr: "معيار اختبار الاختراق", category: "technical" },
  { dest: "nca-standard_penetration_testing_template_en.docx", lang: "en", controlIds: ["2-11-1"], titleEn: "Penetration Testing Standard", titleAr: "معيار اختبار الاختراق (EN)", category: "technical" },
  // ── Logging / SOC
  { dest: "nca-policy_cybersecurity_event_logs_and_monitoring_management_template_ar_final.docx", lang: "ar", controlIds: ["2-12-1","2-12-2","2-12-3"], titleEn: "Cybersecurity Event Logs and Monitoring Policy (AR)", titleAr: "سياسة سجلات الأحداث ومراقبة الأمن السيبراني", category: "technical" },
  { dest: "nca-policy_cybersecurity_event_logs_and_monitoring_management_template_en.docx", lang: "en", controlIds: ["2-12-1","2-12-2","2-12-3"], titleEn: "Cybersecurity Event Logs and Monitoring Policy", titleAr: "سياسة سجلات الأحداث ومراقبة الأمن السيبراني (EN)", category: "technical" },
  // ── Incidents
  { dest: "nca-policy_cybersecurity_incident_and_threat_management_template_ar_final.docx", lang: "ar", controlIds: ["2-13-1","2-13-2","2-13-3"], titleEn: "Cybersecurity Incident and Threat Management Policy (AR)", titleAr: "سياسة إدارة حوادث وتهديدات الأمن السيبراني", category: "technical" },
  { dest: "nca-policy_cybersecurity_incident_and_threat_management_template_en-.docx", lang: "en", controlIds: ["2-13-1","2-13-2","2-13-3"], titleEn: "Cybersecurity Incident and Threat Management Policy", titleAr: "سياسة إدارة حوادث وتهديدات الأمن السيبراني (EN)", category: "technical" },
  // ── Physical
  { dest: "nca-policy_physical_security_template_ar_final.docx", lang: "ar", controlIds: ["2-14-1"], titleEn: "Physical Security Policy (AR)", titleAr: "سياسة الأمن المادي", category: "technical" },
  { dest: "nca-policy_physical_security_template_en-.docx", lang: "en", controlIds: ["2-14-1"], titleEn: "Physical Security Policy", titleAr: "سياسة الأمن المادي (EN)", category: "technical" },
  { dest: "nca-standard_physical-security_template_ar_v0.3.docx", lang: "ar", controlIds: ["2-14-1"], titleEn: "Physical Security Standard (AR)", titleAr: "معيار الأمن المادي", category: "technical" },
  { dest: "nca-standard_physical-security_template_en.docx", lang: "en", controlIds: ["2-14-1"], titleEn: "Physical Security Standard", titleAr: "معيار الأمن المادي (EN)", category: "technical" },
  // ── Web Apps
  { dest: "nca-policy_web_applications_protection_template_ar_final.docx", lang: "ar", controlIds: ["2-15-1"], titleEn: "Web Applications Protection Policy (AR)", titleAr: "سياسة حماية تطبيقات الويب", category: "technical" },
  { dest: "nca-policy_web_applications_protection_template_en.docx", lang: "en", controlIds: ["2-15-1"], titleEn: "Web Applications Protection Policy", titleAr: "سياسة حماية تطبيقات الويب (EN)", category: "technical" },
  { dest: "nca-standard_web_applications_protection_template_ar_final.docx", lang: "ar", controlIds: ["2-15-1"], titleEn: "Web Applications Protection Standard (AR)", titleAr: "معيار حماية تطبيقات الويب", category: "technical" },
  { dest: "nca-standard_web_applications_protection_template_en.docx", lang: "en", controlIds: ["2-15-1"], titleEn: "Web Applications Protection Standard", titleAr: "معيار حماية تطبيقات الويب (EN)", category: "technical" },
  // ── Business Continuity
  { dest: "nca-policy_cybersecurity_business_continuity_template_ar_final-.docx", lang: "ar", controlIds: ["3-1-1","3-1-2"], titleEn: "Cybersecurity Business Continuity Policy (AR)", titleAr: "سياسة استمرارية الأعمال للأمن السيبراني", category: "technical" },
  { dest: "nca-policy_cybersecurity_business_continuity_template_en-.docx", lang: "en", controlIds: ["3-1-1","3-1-2"], titleEn: "Cybersecurity Business Continuity Policy", titleAr: "سياسة استمرارية الأعمال للأمن السيبراني (EN)", category: "technical" },
  // ── Third Party / Cloud
  { dest: "nca-policy_third_party_cybersecurity_template_ar_final.docx", lang: "ar", controlIds: ["4-1-1","4-1-2","4-1-3"], titleEn: "Third-Party Cybersecurity Policy (AR)", titleAr: "سياسة الأمن السيبراني للأطراف الخارجية", category: "governance" },
  { dest: "nca-policy_third_party_cybersecurity_template_en.docx", lang: "en", controlIds: ["4-1-1","4-1-2","4-1-3"], titleEn: "Third-Party Cybersecurity Policy", titleAr: "سياسة الأمن السيبراني للأطراف الخارجية (EN)", category: "governance" },
  { dest: "nca-policy_cloud_computing_and_hosting_cybersecurity_template_ar_final.docx", lang: "ar", controlIds: ["4-2-1","4-2-2"], titleEn: "Cloud Computing and Hosting Cybersecurity Policy (AR)", titleAr: "سياسة أمن الحوسبة السحابية والاستضافة", category: "technical" },
  { dest: "nca-policy_cloud_computing_and_hosting_cybersecurity_template_en-.docx", lang: "en", controlIds: ["4-2-1","4-2-2"], titleEn: "Cloud Computing and Hosting Cybersecurity Policy", titleAr: "سياسة أمن الحوسبة السحابية والاستضافة (EN)", category: "technical" },
  // ── OT/ICS
  { dest: "nca-policy_cybersecurity_industrial_controls_systems_template_ar_final.docx", lang: "ar", controlIds: ["OTCC"], titleEn: "Cybersecurity for Industrial Control Systems Policy (AR)", titleAr: "سياسة أمن أنظمة التحكم الصناعية", category: "technical" },
  { dest: "nca-policy_cybersecurity_industrial_controls_systems_template_en-.docx", lang: "en", controlIds: ["OTCC"], titleEn: "Cybersecurity for Industrial Control Systems Policy", titleAr: "سياسة أمن أنظمة التحكم الصناعية (EN)", category: "technical" },
  { dest: "nca-standard_ot_ics_security_template_ar_v0.4.docx", lang: "ar", controlIds: ["OTCC"], titleEn: "OT/ICS Security Standard (AR)", titleAr: "معيار أمن أنظمة OT/ICS", category: "technical" },
  { dest: "nca-standard_ot-ics-security-standard_template_en--.docx", lang: "en", controlIds: ["OTCC"], titleEn: "OT/ICS Security Standard", titleAr: "معيار أمن أنظمة OT/ICS (EN)", category: "technical" },
  // ── Secure Coding
  { dest: "nca-standard_secure_coding_template_ar_final.docx", lang: "ar", controlIds: ["1-6-3"], titleEn: "Secure Coding Standard (AR)", titleAr: "معيار التطوير الآمن", category: "technical" },
  { dest: "nca-standard_secure_coding_standrd-controls_template_en-.docx", lang: "en", controlIds: ["1-6-3"], titleEn: "Secure Coding Standard", titleAr: "معيار التطوير الآمن (EN)", category: "technical" },
];

let _ncaLibrarySeeded = false;

async function ensureNcaLibraryFiles() {
  if (_ncaLibrarySeeded) return;
  _ncaLibrarySeeded = true;

  const stats = { total: NCA_LIBRARY_FILES.length, inserted: 0, skipped: 0, missing: 0, duplicates: new Map<string, number>() };

  for (const entry of NCA_LIBRARY_FILES) {
    const filePath = path.join(UPLOADS_DIR, entry.dest);
    if (!fs.existsSync(filePath)) {
      stats.missing++;
      continue;
    }
    const fileUrl = `/api/uploads/${entry.dest}`;

    const [existing] = await db
      .select({ id: hubContentTable.id })
      .from(hubContentTable)
      .where(eq(hubContentTable.url, fileUrl))
      .limit(1);

    if (existing) {
      stats.skipped++;
      continue;
    }

    const [maxRow] = await db
      .select({ maxOrder: sql<number>`COALESCE(MAX(${hubContentTable.sortOrder}), 0)` })
      .from(hubContentTable);

    const tags = [...entry.controlIds, "NCA", "Template"];
    const tagsAr = [...entry.controlIds, "هيئة الأمن السيبراني", "نموذج"];

    await db.insert(hubContentTable).values({
      titleEn: entry.titleEn,
      titleAr: entry.titleAr,
      descEn: `NCA official template/policy document supporting control(s): ${entry.controlIds.join(", ")}`,
      descAr: `وثيقة نموذجية رسمية من هيئة الأمن السيبراني تدعم الضوابط: ${entry.controlIds.join("، ")}`,
      contentType: "word",
      sourceType: "upload",
      url: fileUrl,
      fileName: entry.dest,
      img: "",
      bodyEn: "",
      bodyAr: "",
      category: entry.category,
      tags,
      tagsAr,
      audience: "grc",
      framework: "nca",
      frameworks: ["nca"],
      language: entry.lang === "both" ? "both" : entry.lang === "ar" ? "ar" : "en",
      isFeatured: false,
      isPublished: true,
      sortOrder: Number(maxRow?.maxOrder ?? 0) + 1,
      readTime: "",
      duration: "",
      hubType: "library",
    });
    stats.inserted++;
  }

  console.log(`[NCA Library] Seeded: ${stats.inserted} inserted, ${stats.skipped} already exist, ${stats.missing} files missing on disk`);
}

// ══════════════════════════════════════════════════════════════════════════════
// Homepage Videos — Public
// ══════════════════════════════════════════════════════════════════════════════

router.get("/hub/videos", async (_req, res) => {
  try {
    await seedHomepageVideos();
    const rows = await db
      .select()
      .from(homepageVideosTable)
      .where(eq(homepageVideosTable.isPublished, true))
      .orderBy(asc(homepageVideosTable.sortOrder));
    res.json(rows);
  } catch (err) {
    console.error("GET /hub/videos error", err);
    res.status(500).json({ error: "Failed to fetch homepage videos" });
  }
});

// ── Admin: Homepage Videos CRUD ───────────────────────────────────────────────

router.get("/hub/admin/videos", requireAdmin, async (_req, res) => {
  try {
    await seedHomepageVideos();
    const rows = await db.select().from(homepageVideosTable).orderBy(asc(homepageVideosTable.sortOrder));
    res.json(rows);
  } catch (err) {
    console.error("GET /hub/admin/videos error", err);
    res.status(500).json({ error: "Failed to fetch homepage videos" });
  }
});

router.post("/hub/admin/videos", requireAdmin, async (req, res) => {
  try {
    const count = await db.$count(homepageVideosTable);
    const [created] = await db.insert(homepageVideosTable).values({
      ...req.body,
      sortOrder: req.body.sortOrder ?? count,
    }).returning();
    res.json(created);
  } catch (err) {
    console.error("POST /hub/admin/videos error", err);
    res.status(500).json({ error: "Failed to create video" });
  }
});

router.put("/hub/admin/videos/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [updated] = await db
      .update(homepageVideosTable)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(homepageVideosTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Video not found" });
    res.json(updated);
  } catch (err) {
    console.error("PUT /hub/admin/videos/:id error", err);
    res.status(500).json({ error: "Failed to update video" });
  }
});

router.delete("/hub/admin/videos/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(homepageVideosTable).where(eq(homepageVideosTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /hub/admin/videos/:id error", err);
    res.status(500).json({ error: "Failed to delete video" });
  }
});

router.patch("/hub/admin/videos/:id/reorder", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { sortOrder } = req.body as { sortOrder: number };
    const [updated] = await db
      .update(homepageVideosTable)
      .set({ sortOrder, updatedAt: new Date() })
      .where(eq(homepageVideosTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error("PATCH /hub/admin/videos/:id/reorder error", err);
    res.status(500).json({ error: "Failed to reorder video" });
  }
});

router.patch("/hub/admin/videos/:id/publish", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isPublished } = req.body as { isPublished: boolean };
    const [updated] = await db
      .update(homepageVideosTable)
      .set({ isPublished, updatedAt: new Date() })
      .where(eq(homepageVideosTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error("PATCH /hub/admin/videos/:id/publish error", err);
    res.status(500).json({ error: "Failed to update publish status" });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// NCA Files — public endpoint returning controlId_lang → fileUrl map
// ══════════════════════════════════════════════════════════════════════════════

router.get("/hub/nca-files", async (_req, res) => {
  try {
    await ensureNcaLibraryFiles();
    // Build map: "controlId_lang" -> { url, fileName }
    // One entry per (controlId, lang) pair — prefer the most specific file
    const map: Record<string, { url: string; fileName: string }> = {};
    for (const entry of NCA_LIBRARY_FILES) {
      const fileUrl = `/api/uploads/${entry.dest}`;
      for (const controlId of entry.controlIds) {
        const langs: Array<"ar" | "en"> = entry.lang === "both" ? ["ar", "en"] : [entry.lang];
        for (const l of langs) {
          const key = `${controlId}_${l}`;
          if (!map[key]) {
            map[key] = { url: fileUrl, fileName: entry.dest };
          }
        }
      }
    }
    res.json(map);
  } catch (err) {
    console.error("GET /hub/nca-files error", err);
    res.status(500).json({ error: "Failed to fetch NCA files" });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// Knowledge Hub Content — Public (with filters)
// ══════════════════════════════════════════════════════════════════════════════

router.get("/hub/content", async (req, res) => {
  try {
    await seedHubContent();
    await ensureNcaLibraryFiles();
    const { type, category, search, audience, framework, featured, hubType } = req.query as Record<string, string>;

    const conditions = [eq(hubContentTable.isPublished, true)];
    if (hubType) conditions.push(eq(hubContentTable.hubType, hubType));
    if (type) conditions.push(eq(hubContentTable.contentType, type));
    if (category) conditions.push(eq(hubContentTable.category, category));
    if (audience) conditions.push(eq(hubContentTable.audience, audience));
    if (framework) {
      // Support comma-separated multi-framework filter (e.g. "nca,sama")
      const fwList = framework.split(",").map((f: string) => f.trim()).filter(Boolean);
      if (fwList.length > 0) {
        const fwConds = fwList.map((fw: string) =>
          or(
            sql`${hubContentTable.frameworks} @> ${JSON.stringify([fw])}::jsonb`,
            eq(hubContentTable.framework, fw),
          )!
        );
        conditions.push(or(...fwConds)!);
      }
    }
    if (featured === "true") conditions.push(eq(hubContentTable.isFeatured, true));
    if (search) {
      conditions.push(
        or(
          ilike(hubContentTable.titleEn, `%${search}%`),
          ilike(hubContentTable.titleAr, `%${search}%`),
          ilike(hubContentTable.descEn, `%${search}%`),
        )!
      );
    }

    const rows = await db
      .select()
      .from(hubContentTable)
      .where(and(...conditions))
      .orderBy(asc(hubContentTable.sortOrder));
    res.json(rows.map(normalizeHubRow));
  } catch (err) {
    console.error("GET /hub/content error", err);
    res.status(500).json({ error: "Failed to fetch hub content" });
  }
});

// ── Admin: Hub Content CRUD ───────────────────────────────────────────────────

router.get("/hub/admin/content", requireAdmin, async (_req, res) => {
  try {
    await seedHubContent();
    const rows = await db.select().from(hubContentTable).orderBy(asc(hubContentTable.sortOrder));
    res.json(rows.map(normalizeHubRow));
  } catch (err) {
    console.error("GET /hub/admin/content error", err);
    res.status(500).json({ error: "Failed to fetch hub content" });
  }
});

router.post("/hub/admin/content", requireAdmin, async (req, res) => {
  try {
    const count = await db.$count(hubContentTable);
    const body = normalizeHubBody(req.body);
    const [created] = await db.insert(hubContentTable).values({
      ...body,
      sortOrder: body.sortOrder ?? count,
    } as InsertHubContent).returning();
    await syncHubLmsCourse(created).catch(e => console.error("LMS sync error:", e));
    res.json(created);
  } catch (err) {
    console.error("POST /hub/admin/content error", err);
    res.status(500).json({ error: "Failed to create hub content" });
  }
});

router.put("/hub/admin/content/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const adminId = (req as any).userId as string;
    const [current] = await db.select().from(hubContentTable).where(eq(hubContentTable.id, id));
    if (!current) return res.status(404).json({ error: "Content not found" });
    await saveVersion("hub", id, { ...current } as Record<string, unknown>, adminId).catch(() => {});
    const body = normalizeHubBody(req.body);
    const [updated] = await db
      .update(hubContentTable)
      .set({ ...body, updatedAt: new Date() } as Partial<typeof hubContentTable.$inferInsert>)
      .where(eq(hubContentTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Content not found" });
    await syncHubLmsCourse(updated).catch(e => console.error("LMS sync error:", e));
    res.json(updated);
  } catch (err) {
    console.error("PUT /hub/admin/content/:id error", err);
    res.status(500).json({ error: "Failed to update hub content" });
  }
});

// Returns the linked LMS course and learner count for a hub content item.
// Used by the admin UI to show an informative blocking dialog before refusing deletion.
router.get("/hub/admin/content/:id/lms-info", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [lmsCourse] = await db
      .select({
        id:      lmsCoursesTable.id,
        titleEn: lmsCoursesTable.titleEn,
        titleAr: lmsCoursesTable.titleAr,
      })
      .from(lmsCoursesTable)
      .where(eq(lmsCoursesTable.hubContentId, id))
      .limit(1);

    let learnerCount = 0;
    if (lmsCourse) {
      const [row] = await db
        .select({ n: sql<number>`count(distinct ${lmsUserProgressTable.userId})` })
        .from(lmsUserProgressTable)
        .where(eq(lmsUserProgressTable.courseId, lmsCourse.id));
      learnerCount = Number(row?.n ?? 0);
    }

    res.json({ lmsCourse: lmsCourse ?? null, learnerCount });
  } catch (err) {
    console.error("GET /hub/admin/content/:id/lms-info error", err);
    res.status(500).json({ error: "Failed to fetch LMS info" });
  }
});

router.delete("/hub/admin/content/:id", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    await db.delete(hubContentTable).where(eq(hubContentTable.id, id));
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /hub/admin/content/:id error", err);
    res.status(500).json({ error: "Failed to delete hub content" });
  }
});

router.patch("/hub/admin/content/:id/publish", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isPublished } = req.body as { isPublished: boolean };
    const [updated] = await db
      .update(hubContentTable)
      .set({ isPublished, updatedAt: new Date() })
      .where(eq(hubContentTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error("PATCH /hub/admin/content/:id/publish error", err);
    res.status(500).json({ error: "Failed to update publish status" });
  }
});

router.patch("/hub/admin/content/:id/featured", requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { isFeatured } = req.body as { isFeatured: boolean };
    const [updated] = await db
      .update(hubContentTable)
      .set({ isFeatured, updatedAt: new Date() })
      .where(eq(hubContentTable.id, id))
      .returning();
    res.json(updated);
  } catch (err) {
    console.error("PATCH /hub/admin/content/:id/featured error", err);
    res.status(500).json({ error: "Failed to update featured status" });
  }
});

export default router;
