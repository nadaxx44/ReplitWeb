import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Home, Shield, Eye, BarChart3, Cloud, Code2, Globe,
  BookOpen, Award, Briefcase, CheckCircle, Layers, Lock,
  Terminal, Monitor, Cpu, Network, FileText, Zap,
  Target, Map, ChevronRight, GraduationCap, FlaskConical,
  Bug, Database, ShieldAlert, TrendingUp,
  Play, ExternalLink, Crosshair, X, CalendarDays, ArrowRight, RefreshCw,
} from "lucide-react";

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: "easeOut" } } };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

/* ── CERTIFICATION LINKS ───────────────────────────────────────────────────── */
const CERT_LINKS: Record<string, string> = {
  "ISC2 CC": "https://www.isc2.org/certifications/cc",
  "CompTIA Security+": "https://www.comptia.org/certifications/security",
  "CompTIA CySA+": "https://www.comptia.org/certifications/cybersecurity-analyst",
  "GSEC": "https://www.giac.org/certifications/security-essentials-gsec/",
  "GCIH": "https://www.giac.org/certifications/certified-incident-handler-gcih/",
  "Specialized SIEM / DFIR / Threat Hunting": "https://www.sans.org/cyber-security-certifications/",
  "eJPT": "https://security.ine.com/certifications/ejpt-certification/",
  "PNPT": "https://certifications.tcm-sec.com/pnpt/",
  "GPEN": "https://www.giac.org/certifications/penetration-tester-gpen/",
  "OSCP": "https://www.offsec.com/courses/pen-200/",
  "OSCE or equivalent advanced certifications": "https://www.offsec.com/",
  "ISO 27001 Foundation": "https://www.pecb.com/en-page/iso-27001-foundation",
  "CISA": "https://www.isaca.org/credentialing/cisa",
  "ISO 27001 Lead Implementer": "https://www.pecb.com/en-page/iso-27001-lead-implementer",
  "ISO 27001 Lead Auditor": "https://www.pecb.com/en-page/iso-27001-lead-auditor",
  "CISM": "https://www.isaca.org/credentialing/cism",
  "CRISC": "https://www.isaca.org/credentialing/crisc",
  "AWS Security Specialty": "https://aws.amazon.com/certification/certified-security-specialty/",
  "Azure Security Engineer Associate": "https://learn.microsoft.com/en-us/credentials/certifications/azure-security-engineer/",
  "CCSP (Advanced)": "https://www.isc2.org/certifications/ccsp",
  "CCSP": "https://www.isc2.org/certifications/ccsp",
  "CSSLP (Advanced)": "https://www.isc2.org/certifications/csslp",
  "CSSLP": "https://www.isc2.org/certifications/csslp",
  "Practical DevSecOps": "https://www.practical-devsecops.com/",
  "OWASP Testing Guide": "https://owasp.org/www-project-web-security-testing-guide/",
  "SSCP": "https://www.isc2.org/certifications/sscp",
  "GCIA": "https://www.giac.org/certifications/certified-intrusion-analyst-gcia/",
  "GCFA": "https://www.giac.org/certifications/certified-forensic-analyst-gcfa/",
  "GREM": "https://www.giac.org/certifications/reverse-engineering-malware-grem/",
  "CND": "https://www.eccouncil.org/train-certify/certified-network-defender-cnd/",
  "ECIH": "https://www.eccouncil.org/train-certify/ec-council-certified-incident-handler-ecih/",
  "CHFI": "https://www.eccouncil.org/train-certify/computer-hacking-forensic-investigator-chfi/",
  "PCNSA": "https://www.paloaltonetworks.com/services/education/palo-alto-networks-certified-network-security-administrator",
  "PCNSE": "https://www.paloaltonetworks.com/services/education/palo-alto-networks-certified-network-security-engineer",
  "NSE 4/5/6": "https://training.fortinet.com/",
  "CRT (CREST)": "https://www.crest-approved.org/professional-qualifications/crest-crt/",
  "CCT (CREST)": "https://www.crest-approved.org/professional-qualifications/",
  "PenTest+": "https://www.comptia.org/certifications/pentest",
  "OSWE": "https://www.offsec.com/courses/web-300/",
  "OSEP": "https://www.offsec.com/courses/pen-300/",
  "OSED": "https://www.offsec.com/courses/exp-301/",
  "OSCE3": "https://www.offsec.com/courses/osce3/",
  "GWAPT": "https://www.giac.org/certifications/web-application-penetration-tester-gwapt/",
  "GPXN": "https://www.giac.org/certifications/penetration-testing-extreme-gpxn/",
  "CEH": "https://www.eccouncil.org/train-certify/certified-ethical-hacker-ceh/",
  "CPENT": "https://www.eccouncil.org/train-certify/cpent/",
  "CPSA (CREST)": "https://www.crest-approved.org/professional-qualifications/crest-cpsa/",
  "CGEIT": "https://www.isaca.org/credentialing/cgeit",
  "CGRC": "https://www.isc2.org/certifications/cgrc",
  "CISSP": "https://www.isc2.org/certifications/cissp",
  "ISSAP": "https://www.isc2.org/certifications/issap",
  "ISSEP": "https://www.isc2.org/certifications/issep",
  "ISSMP": "https://www.isc2.org/certifications/issmp",
  "CCISO": "https://www.eccouncil.org/train-certify/cciso/",
  "SABSA SCF/SCP/SCM": "https://sabsa.org/sabsa-qualification-levels/",
  "GSE": "https://www.giac.org/certifications/security-expert-gse/",
};

/* ── ROLE TOOLTIPS ─────────────────────────────────────────────────────────── */
const EN_ROLE_TOOLTIPS: Record<string, string> = {
  "SOC Analyst": "Monitors security alerts, investigates suspicious activity, and supports incident handling in a Security Operations Center.",
  "Security Analyst": "Analyzes security events, assesses vulnerabilities, and evaluates the effectiveness of security controls.",
  "Incident Responder": "Investigates, contains, and remediates security incidents to minimize organizational impact.",
  "Threat Hunter": "Proactively searches for hidden threats and adversarial activity not caught by automated defenses.",
  "DFIR Analyst": "Performs digital forensics and incident investigation to uncover evidence and determine breach scope.",
  "Penetration Tester": "Simulates real-world attacks to identify exploitable vulnerabilities in systems, networks, and applications.",
  "Ethical Hacker": "Uses authorized hacking techniques to improve an organization's security posture.",
  "Red Team Operator": "Plans and executes sophisticated adversary simulations to test detection and response capabilities.",
  "Vulnerability Assessor": "Identifies and documents system vulnerabilities, then recommends remediation priorities.",
  "Adversary Simulation Specialist": "Designs advanced scenarios that mimic specific threat actors to challenge security defenses.",
  "GRC Analyst": "Manages governance frameworks, risk assessments, and compliance requirements across the organization.",
  "Compliance Officer": "Ensures the organization adheres to regulations, standards, and internal policies.",
  "Information Security Auditor": "Conducts audits to assess whether security controls are implemented and effective.",
  "Cyber Risk Specialist": "Identifies, quantifies, and manages cybersecurity risks aligned to business objectives.",
  "Information Security Manager": "Leads the information security program, strategy, and team within an organization.",
  "Purple Team Engineer": "Bridges offensive and defensive teams by validating attack simulations against security controls to improve detection and response.",
  "Detection Engineer": "Designs, develops, and maintains detection logic in SIEM and EDR platforms to surface real-world threats effectively.",
  "Threat Validation Specialist": "Validates that security controls accurately detect and respond to known adversary techniques and attack patterns.",
};

const AR_ROLE_TOOLTIPS: Record<string, string> = {
  "محلل SOC": "يراقب التنبيهات الأمنية ويحقق في النشاط المشبوه ويدعم التعامل مع الحوادث في مركز العمليات الأمنية.",
  "محلل أمني": "يحلل الأحداث الأمنية والثغرات ويقيّم فاعلية الضوابط الأمنية.",
  "مستجيب للحوادث": "يحقق في الحوادث الأمنية ويحتوي الأضرار ويعالجها للحد من الأثر.",
  "صائد التهديدات": "يبحث بشكل استباقي عن التهديدات المخفية وأنشطة المهاجمين في البيئة.",
  "محلل DFIR": "يجري التحليل الجنائي الرقمي ويحقق في الحوادث للكشف عن الأدلة وتحديد نطاق الاختراق.",
  "مختبر اختراق": "يحاكي هجمات واقعية لتحديد الثغرات القابلة للاستغلال في الأنظمة والشبكات والتطبيقات.",
  "هاكر أخلاقي": "يستخدم تقنيات الاختراق بإذن رسمي لتحسين الوضع الأمني للمنظمة.",
  "مشغل Red Team": "يخطط وينفذ محاكاة متقدمة للخصوم لاختبار قدرات الاكتشاف والاستجابة.",
  "مقيّم ثغرات": "يحدد ويوثق الثغرات في الأنظمة ويوصي بأولويات المعالجة.",
  "متخصص محاكاة الخصم": "يصمم وينفذ سيناريوهات متقدمة تحاكي مجموعات تهديد محددة.",
  "محلل GRC": "يدير أطر الحوكمة وتقييمات المخاطر ومتطلبات الامتثال في المنظمة.",
  "مسؤول الامتثال": "يضمن التزام المنظمة باللوائح والمعايير والسياسات الداخلية.",
  "مدقق أمن المعلومات": "يجري عمليات تدقيق لتقييم مدى تطبيق وفاعلية الضوابط الأمنية.",
  "متخصص مخاطر سيبرانية": "يحدد ويقيس ويدير مخاطر الأمن السيبراني بما يتوافق مع أهداف الأعمال.",
  "مدير أمن المعلومات": "يقود برنامج وإستراتيجية وفريق أمن المعلومات في المنظمة.",
  "مهندس Purple Team": "يجسر الفجوة بين الفرق الهجومية والدفاعية من خلال التحقق من سيناريوهات الهجوم مقابل الضوابط الأمنية لتحسين الاكتشاف والاستجابة.",
  "مهندس الاكتشاف": "يصمم ويطور ويصون منطق الاكتشاف في منصات SIEM وEDR للكشف عن التهديدات الواقعية بفاعلية.",
  "متخصص التحقق من التهديدات": "يتحقق من أن الضوابط الأمنية تكتشف وتستجيب بدقة لتقنيات الخصم المعروفة وأنماط الهجوم.",
};

/* ── ROLE DETAIL DATA (for modal) ──────────────────────────────────────────── */
interface RoleDetail {
  desc: string;
  responsibilities: string[];
  tools: string[];
  career: string;
}

const ROLE_DETAILS: Record<string, RoleDetail> = {
  "SOC Analyst": {
    desc: "Monitors security alerts, investigates suspicious activity, and supports incident handling in a Security Operations Center.",
    responsibilities: ["Monitor SIEM dashboards and triage incoming alerts", "Investigate security events and escalate confirmed incidents", "Document findings and remediation actions thoroughly", "Analyze network traffic and log data for anomalies"],
    tools: ["Splunk", "QRadar", "Microsoft Sentinel", "EDR / XDR", "Wireshark"],
    career: "SOC Analyst (L1) → SOC Analyst (L2) → Threat Hunter → Incident Responder → SOC Lead",
  },
  "Security Analyst": {
    desc: "Analyzes security events, assesses vulnerabilities, and evaluates the effectiveness of security controls.",
    responsibilities: ["Perform security event analysis and correlation", "Assess and prioritize vulnerabilities across systems", "Evaluate effectiveness of existing security controls", "Prepare security reports for management and stakeholders"],
    tools: ["Nessus", "Qualys", "Rapid7", "SIEM platforms", "Threat intel feeds"],
    career: "Security Analyst → Senior Security Analyst → Security Architect → CISO",
  },
  "Incident Responder": {
    desc: "Investigates, contains, and remediates security incidents to minimize organizational impact.",
    responsibilities: ["Lead incident investigation and root cause analysis", "Contain active threats and prevent further damage", "Coordinate with stakeholders during live incidents", "Produce post-incident reports and lessons-learned documentation"],
    tools: ["EDR platforms", "Volatility", "Wireshark", "Autopsy", "KAPE"],
    career: "Incident Responder → DFIR Analyst → Threat Hunter → IR Team Lead",
  },
  "Threat Hunter": {
    desc: "Proactively searches for hidden threats and adversarial activity not caught by automated defenses.",
    responsibilities: ["Develop threat hunting hypotheses based on intelligence", "Analyze large datasets to identify malicious patterns", "Improve detection coverage and SIEM use cases", "Collaborate with blue and red teams on detection gaps"],
    tools: ["Splunk", "MITRE ATT&CK", "Threat Intel Portals", "EDR platforms"],
    career: "SOC Analyst → Threat Hunter → Detection Engineer → Purple Team Lead",
  },
  "DFIR Analyst": {
    desc: "Performs digital forensics and incident investigation to uncover evidence and determine breach scope.",
    responsibilities: ["Acquire and preserve digital evidence for analysis", "Analyze disk images, memory dumps, and network captures", "Reconstruct attack timelines and determine breach scope", "Produce legally defensible forensic reports"],
    tools: ["Autopsy", "FTK Imager", "Volatility", "KAPE", "Wireshark"],
    career: "DFIR Analyst → Senior DFIR Analyst → IR Team Lead → Forensics Expert",
  },
  "Penetration Tester": {
    desc: "Simulates real-world attacks to identify exploitable vulnerabilities in systems, networks, and applications.",
    responsibilities: ["Conduct structured penetration tests within agreed scope", "Identify and exploit vulnerabilities ethically", "Document findings with evidence and remediation guidance", "Present technical and executive summary reports"],
    tools: ["Kali Linux", "Burp Suite", "Metasploit", "Nmap", "BloodHound"],
    career: "Penetration Tester → Senior Pentester → Red Team Lead → Principal Security Consultant",
  },
  "Ethical Hacker": {
    desc: "Uses authorized hacking techniques to improve an organization's security posture.",
    responsibilities: ["Conduct authorized vulnerability assessments and pentests", "Identify attack paths across network and application layers", "Advise on remediation and risk reduction strategies", "Stay current on attack techniques and CVEs"],
    tools: ["Kali Linux", "Burp Suite", "Nmap", "OWASP ZAP", "Hashcat"],
    career: "Ethical Hacker → Penetration Tester → Red Team Operator → Security Consultant",
  },
  "Red Team Operator": {
    desc: "Plans and executes sophisticated adversary simulations to test detection and response capabilities.",
    responsibilities: ["Design and execute full adversary simulation campaigns", "Develop custom attack tooling and TTPs", "Operate stealthily to evade detection controls", "Deliver detailed Red Team reports with strategic recommendations"],
    tools: ["Cobalt Strike", "BloodHound", "Metasploit", "Custom tooling", "MITRE ATT&CK"],
    career: "Penetration Tester → Red Team Operator → Red Team Lead → Principal Security Researcher",
  },
  "Vulnerability Assessor": {
    desc: "Identifies and documents system vulnerabilities, then recommends remediation priorities.",
    responsibilities: ["Run authenticated and unauthenticated vulnerability scans", "Analyze and validate scan results to remove false positives", "Prioritize vulnerabilities based on risk and exploitability", "Track remediation progress and validate fixes"],
    tools: ["Nessus", "Qualys", "OpenVAS", "Rapid7", "Nmap"],
    career: "Vulnerability Assessor → Security Analyst → Penetration Tester → VM Program Manager",
  },
  "Adversary Simulation Specialist": {
    desc: "Designs advanced scenarios that mimic specific threat actors to challenge security defenses.",
    responsibilities: ["Research and emulate real-world threat actor TTPs", "Design multi-stage attack simulations using MITRE ATT&CK", "Test and validate security controls under realistic conditions", "Collaborate with blue team to improve detection rules"],
    tools: ["MITRE ATT&CK", "Cobalt Strike", "CALDERA", "BloodHound"],
    career: "Red Team Operator → Adversary Simulation Specialist → Threat Research Lead",
  },
  "GRC Analyst": {
    desc: "Manages governance frameworks, risk assessments, and compliance requirements across the organization.",
    responsibilities: ["Conduct risk assessments and maintain the risk register", "Map controls to regulatory frameworks (NCA, SAMA, ISO)", "Track compliance gaps and coordinate remediation efforts", "Prepare reports for management and regulatory bodies"],
    tools: ["Excel / Risk Register", "GRC Platforms", "Policy Libraries", "Compliance Dashboards"],
    career: "GRC Analyst → Senior GRC Analyst → Compliance Manager → CISO",
  },
  "Compliance Officer": {
    desc: "Ensures the organization adheres to regulations, standards, and internal policies.",
    responsibilities: ["Monitor adherence to cybersecurity regulations and policies", "Conduct compliance reviews and internal audits", "Develop and maintain compliance documentation", "Liaise with regulators and external auditors"],
    tools: ["GRC Platforms", "Policy management tools", "Audit working papers"],
    career: "Compliance Officer → Senior Compliance Officer → GRC Manager → Chief Compliance Officer",
  },
  "Information Security Auditor": {
    desc: "Conducts audits to assess whether security controls are implemented and effective.",
    responsibilities: ["Plan and execute internal or external security audits", "Test control design and operational effectiveness", "Document audit findings and remediation recommendations", "Follow up on audit findings to verify closure"],
    tools: ["Audit working papers", "GRC platforms", "Vulnerability scanners", "Compliance checklists"],
    career: "IS Auditor → Senior Auditor → Audit Lead → Chief Audit Executive",
  },
  "Cyber Risk Specialist": {
    desc: "Identifies, quantifies, and manages cybersecurity risks aligned to business objectives.",
    responsibilities: ["Identify and analyze cyber risks across the organization", "Quantify risks in financial and operational terms", "Develop risk treatment plans and track residual risk", "Present cyber risk reports to executive leadership"],
    tools: ["Risk quantification tools", "Excel", "GRC Platforms", "Threat intel feeds"],
    career: "Cyber Risk Specialist → Risk Manager → CISO → Board Advisor",
  },
  "Information Security Manager": {
    desc: "Leads the information security program, strategy, and team within an organization.",
    responsibilities: ["Develop and maintain the information security strategy", "Manage security team performance and development", "Oversee budgets, vendors, and security investments", "Report to executive leadership on security posture"],
    tools: ["GRC Platforms", "Security dashboards", "Policy libraries", "SIEM"],
    career: "IS Manager → Director of Security → VP of Security → CISO",
  },
  "Purple Team Engineer": {
    desc: "Bridges offensive and defensive teams by validating attack simulations against security controls to improve detection and response.",
    responsibilities: ["Design and execute purple team exercises", "Validate detection coverage against known attack techniques", "Improve SIEM rules and alert fidelity based on findings", "Facilitate collaboration between Red and Blue teams"],
    tools: ["MITRE ATT&CK", "Atomic Red Team", "Splunk", "EDR platforms", "CALDERA"],
    career: "SOC Analyst or Pentester → Purple Team Engineer → Detection Engineering Lead → Security Architecture",
  },
  "Detection Engineer": {
    desc: "Designs, develops, and maintains detection logic in SIEM and EDR platforms to surface real-world threats effectively.",
    responsibilities: ["Develop SIEM detection rules and correlation use cases", "Tune alert logic to minimize false positives", "Map detections to MITRE ATT&CK techniques", "Test and validate detection coverage regularly"],
    tools: ["Splunk", "Microsoft Sentinel", "Elastic SIEM", "MITRE ATT&CK", "EDR platforms"],
    career: "SOC Analyst → Detection Engineer → Senior Detection Engineer → Purple Team Lead",
  },
  "Threat Validation Specialist": {
    desc: "Validates that security controls accurately detect and respond to known adversary techniques and attack patterns.",
    responsibilities: ["Execute threat simulations using emulation frameworks", "Assess detection and response capabilities against ATT&CK TTPs", "Provide remediation guidance to improve control coverage", "Maintain a threat emulation library for continuous validation"],
    tools: ["Atomic Red Team", "MITRE ATT&CK", "CALDERA", "Splunk", "EDR platforms"],
    career: "Penetration Tester → Threat Validation Specialist → Purple Team Engineer → Red Team Lead",
  },
};

/* ── TOOL VIDEO LINKS ──────────────────────────────────────────────────────── */
const TOOL_VIDEOS: Record<string, string> = {
  "Splunk": "https://www.youtube.com/watch?v=xtyH_6zxqBs",
  "QRadar": "https://www.youtube.com/watch?v=I1HBhHMeFz8",
  "EDR / XDR": "https://www.youtube.com/watch?v=lkFz3RRiJQ0",
  "Wireshark": "https://www.youtube.com/watch?v=lb1Dw0elw0Q",
  "IDS / IPS": "https://www.youtube.com/watch?v=hEgWPWIuq_s",
  "Firewall": "https://www.youtube.com/watch?v=kDEX1HXybrU",
  "Threat Intel Portals": "https://www.youtube.com/watch?v=8FgMOqDqmCk",
  "Kali Linux": "https://www.youtube.com/watch?v=lZAoFs75_cs",
  "Burp Suite": "https://www.youtube.com/watch?v=G3hpAeoZ4ek",
  "Metasploit": "https://www.youtube.com/watch?v=TzFIzHIGqMM",
  "Nmap": "https://www.youtube.com/watch?v=4t4kBkMsDbQ",
  "OWASP ZAP": "https://www.youtube.com/watch?v=KxMGR4wmfmg",
  "BloodHound": "https://www.youtube.com/watch?v=0r8FzbOg2YU",
  "Hashcat": "https://www.youtube.com/watch?v=aZNs4VF6FAU",
  "Excel / Risk Register": "https://www.youtube.com/watch?v=JkO_kF6_KCE",
  "GRC Platforms": "https://www.youtube.com/watch?v=zGwMCBIDqGk",
  "Power BI": "https://www.youtube.com/watch?v=TmhQCQr_0aA",
  "Audit Working Papers": "https://www.youtube.com/watch?v=HbDmP3NNfME",
  "Autopsy": "https://www.youtube.com/watch?v=fEqx0MeCCHg",
  "FTK Imager": "https://www.youtube.com/watch?v=DmHIceSnqCU",
  "Volatility": "https://www.youtube.com/watch?v=1PAGcPJFwbE",
  "KAPE": "https://www.youtube.com/watch?v=iYyWZSNBNcw",
  "Atomic Red Team": "https://www.youtube.com/watch?v=GdLBtBsE0i0",
  "CALDERA": "https://www.youtube.com/watch?v=wAXfIWGw8A4",
  "MITRE ATT&CK": "https://www.youtube.com/watch?v=KMCaA3UNLeY",
};

/* ── PLATFORM LINKS ────────────────────────────────────────────────────────── */
const PLATFORM_LINKS: Record<string, string> = {
  "TryHackMe": "https://tryhackme.com",
  "Hack The Box": "https://www.hackthebox.com",
  "Blue Team Labs Online": "https://blueteamlabs.online",
  "picoCTF": "https://picoctf.org",
  "DVWA": "https://dvwa.co.uk",
  "OWASP": "https://owasp.org",
  "MITRE ATT&CK": "https://attack.mitre.org",
  "HackerOne": "https://www.hackerone.com",
  "Bugcrowd": "https://www.bugcrowd.com",
  "NCA": "https://nca.gov.sa",
  "SAMA": "https://www.sama.gov.sa",
  "SAMA CSF": "https://www.sama.gov.sa",
  "SCyWF": "https://nca.gov.sa/en/pages/careers",
};

/* ── HELPER COMPONENTS ─────────────────────────────────────────────────────── */
function SmartText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let pos = 0;
  let key = 0;
  const platforms = Object.entries(PLATFORM_LINKS).sort((a, b) => b[0].length - a[0].length);
  while (pos < text.length) {
    let best: { idx: number; name: string; url: string } | null = null;
    for (const [name, url] of platforms) {
      const idx = text.indexOf(name, pos);
      if (idx !== -1 && (!best || idx < best.idx || (idx === best.idx && name.length > best.name.length))) {
        best = { idx, name, url };
      }
    }
    if (!best) { parts.push(<span key={key++}>{text.slice(pos)}</span>); break; }
    if (pos < best.idx) parts.push(<span key={key++}>{text.slice(pos, best.idx)}</span>);
    parts.push(
      <a key={key++} href={best.url} target="_blank" rel="noopener noreferrer"
        className="font-semibold text-primary hover:underline">
        {best.name}
      </a>
    );
    pos = best.idx + best.name.length;
  }
  return <>{parts}</>;
}

function CertLink({ name }: { name: string }) {
  const url = CERT_LINKS[name];
  if (!url) return <span>{name}</span>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      title="View official certification details"
      className="inline-flex items-center gap-0.5 hover:underline hover:text-primary transition-colors cursor-pointer">
      {name}
      <ExternalLink className="w-2.5 h-2.5 opacity-40 shrink-0" />
    </a>
  );
}

function RoleModal({ name, details, onClose }: { name: string; details: RoleDetail; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
      onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-7 relative max-h-[85vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <button onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition-colors">
          <X className="w-4 h-4 text-slate-600" />
        </button>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-base">{name}</h3>
            <p className="text-xs text-muted-foreground">Cybersecurity Role</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed mb-5">{details.desc}</p>
        <div className="space-y-4">
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2">Key Responsibilities</h4>
            <ul className="space-y-1.5">
              {details.responsibilities.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                  <ChevronRight className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2">Key Tools</h4>
            <div className="flex flex-wrap gap-1.5">
              {details.tools.map((t, i) => (
                <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium border border-primary/20">{t}</span>
              ))}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
            <h4 className="text-xs font-black uppercase tracking-wider text-blue-700 mb-1.5">Career Path Insight</h4>
            <p className="text-xs text-blue-800 leading-relaxed">{details.career}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function RoleItem({ name, language }: { name: string; language: string }) {
  const [showModal, setShowModal] = useState(false);
  const tips = language === "ar" ? AR_ROLE_TOOLTIPS : EN_ROLE_TOOLTIPS;
  const tip = tips[name];
  const details = ROLE_DETAILS[name];
  const isAr = language === "ar";
  if (!tip) return <span>{name}</span>;
  return (
    <>
      <span className="relative group/role cursor-pointer" onClick={() => setShowModal(true)}>
        <span className="border-b border-dotted border-slate-400/60 hover:border-primary hover:text-primary transition-colors">{name}</span>
        <span className={`pointer-events-none absolute bottom-full mb-2 ${isAr ? "right-0" : "left-0"} w-60 bg-slate-800 text-white text-xs rounded-xl px-3 py-2.5 shadow-xl z-50 leading-relaxed opacity-0 group-hover/role:opacity-100 transition-opacity duration-150 font-normal`}>
          {tip}
          <span className="text-[10px] font-semibold text-slate-400 block mt-1">Click for full details</span>
          <span className={`absolute top-full ${isAr ? "right-4" : "left-4"} border-4 border-transparent border-t-slate-800`} />
        </span>
      </span>
      {showModal && details && (
        <RoleModal name={name} details={details} onClose={() => setShowModal(false)} />
      )}
    </>
  );
}

function ToolBadge({ name, className }: { name: string; className?: string }) {
  const url = TOOL_VIDEOS[name];
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full bg-white border border-slate-200 text-foreground font-medium shadow-sm inline-flex items-center gap-1.5 ${className ?? ""}`}>
      {name}
      {url && (
        <a href={url} target="_blank" rel="noopener noreferrer"
          className="text-red-500 hover:text-red-600 transition-colors shrink-0"
          title={`Watch ${name} tutorial`}
          onClick={e => e.stopPropagation()}>
          <Play className="w-2.5 h-2.5 fill-current" />
        </a>
      )}
    </span>
  );
}

function SectionBadge({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary font-semibold text-sm mb-5">
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </div>
  );
}

function PhaseCard({ title, items, icon: Icon, color, learnUrl }: {
  title: string; items: string[]; icon: React.ElementType; color: string; learnUrl?: string;
}) {
  return (
    <Card className={`border ${color} shadow-sm hover:shadow-md transition-shadow`}>
      <CardContent className="p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-white shadow-sm border flex items-center justify-center shrink-0">
            <Icon className="w-4.5 h-4.5 text-primary" />
          </div>
          <h4 className="font-bold text-foreground text-sm">{title}</h4>
        </div>
        <ul className="space-y-1.5 mb-3">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
              <CheckCircle className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
              {item}
            </li>
          ))}
        </ul>
        {learnUrl && (
          <div className="pt-3 border-t border-slate-100 flex gap-3">
            <a href={learnUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              <Play className="w-2.5 h-2.5 fill-current" />
              Start Learning
              <ExternalLink className="w-2.5 h-2.5 opacity-50" />
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TrackCard({
  track, color, bg, border, icon: Icon, description, learn, tools, certs, roles, projects, note
}: {
  track: string; color: string; bg: string; border: string; icon: React.ElementType;
  description: string; learn: string[]; tools: string[]; certs: { level: string; items: string[] }[];
  roles: string[]; projects: string[]; note?: string;
}) {
  const { language, isRtl } = useLanguage();
  const [, setLocation] = useLocation();
  const isAr = language === "ar";
  const [completedProjects, setCompletedProjects] = useState<Set<number>>(new Set());

  const toggleProject = (idx: number) => {
    setCompletedProjects(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx); else next.add(idx);
      return next;
    });
  };

  return (
    <motion.div variants={fadeUp}>
      <Card className={`border ${border} ${bg} shadow-sm hover:shadow-lg transition-all duration-300`}>
        <CardContent className="p-8">
          <div className="flex items-center gap-4 mb-5">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm border ${border} bg-white`}>
              <Icon className={`w-7 h-7 ${color}`} />
            </div>
            <div>
              <h3 className={`text-xl font-bold font-display ${color}`}>{track}</h3>
            </div>
          </div>
          <p className="text-muted-foreground leading-relaxed mb-6 text-sm">{description}</p>

          <div className="grid md:grid-cols-2 gap-6">
            {/* What you'll learn */}
            <div>
              <h5 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2">What You'll Learn</h5>
              <ul className="space-y-1.5">
                {learn.map((l, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                    <ChevronRight className={`w-3.5 h-3.5 ${color} shrink-0`} />
                    {l}
                  </li>
                ))}
              </ul>
            </div>

            {/* Tools */}
            <div>
              <h5 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2">Common Tools</h5>
              <div className="flex flex-wrap gap-1.5">
                {tools.map((t, i) => (
                  <ToolBadge key={i} name={t} />
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div>
              <h5 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2">Certifications</h5>
              <div className="space-y-2">
                {certs.map((c, i) => (
                  <div key={i}>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${color}`}>{c.level}</span>
                    <ul className="mt-0.5 space-y-0.5">
                      {c.items.map((ci, j) => (
                        <li key={j} className="text-xs text-muted-foreground flex items-center gap-1.5">
                          <Award className={`w-3 h-3 ${color} shrink-0`} />
                          <CertLink name={ci} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Roles */}
            <div>
              <h5 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2">Example Roles</h5>
              <ul className="space-y-1.5">
                {roles.map((r, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                    <Briefcase className={`w-3.5 h-3.5 ${color} shrink-0`} />
                    <RoleItem name={r} language={language} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Projects */}
          <div className="mt-5 pt-5 border-t border-white/60">
            <h5 className="text-xs font-black uppercase tracking-wider text-muted-foreground mb-2">
              Suggested Projects
              {completedProjects.size > 0 && (
                <span className={`ml-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200`}>
                  {completedProjects.size}/{projects.length} done
                </span>
              )}
            </h5>
            <ul className="grid sm:grid-cols-2 gap-1.5">
              {projects.map((p, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                  <button onClick={() => toggleProject(i)} className="shrink-0 mt-0.5 hover:scale-110 transition-transform" title={completedProjects.has(i) ? "Mark incomplete" : "Mark complete"}>
                    {completedProjects.has(i)
                      ? <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                      : <FlaskConical className={`w-3 h-3 ${color} opacity-60`} />
                    }
                  </button>
                  <span className={completedProjects.has(i) ? "line-through opacity-40" : ""}>
                    <SmartText text={p} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {note && (
            <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <span className="font-bold">Note: </span>{note}
            </div>
          )}

          {/* Track CTAs */}
          <div className="mt-5 pt-5 border-t border-white/60 flex flex-wrap gap-2">
            <Button size="sm"
              className="rounded-xl gap-1.5 text-xs font-bold bg-gradient-to-r from-[#0F4C81] to-indigo-600 text-white hover:opacity-90 shadow-sm"
              onClick={() => setLocation("/question-bank")}>
              <Play className="w-3 h-3" />
              {isAr ? "ابدأ هذا المسار" : "Start This Path"}
            </Button>
            <Button size="sm" variant="outline"
              className="rounded-xl gap-1.5 text-xs font-semibold border-slate-300 hover:bg-slate-50"
              onClick={() => setLocation("/question-bank")}>
              <Target className="w-3 h-3" />
              {isAr ? "اختبر مهاراتك" : "Take Skill Assessment"}
            </Button>
            <Button size="sm" variant="outline"
              className="rounded-xl gap-1.5 text-xs font-semibold border-slate-300 hover:bg-slate-50"
              onClick={() => setLocation("/book-a-session")}>
              <CalendarDays className="w-3 h-3" />
              {isAr ? "احجز جلسة توجيه" : "Book Guidance Session"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function JourneyStep({ step, title, description }: { step: number; title: string; description: string }) {
  return (
    <motion.div variants={fadeUp} className="flex gap-5">
      <div className="flex flex-col items-center">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0F4C81] to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shrink-0">
          {step}
        </div>
        {step < 8 && <div className="w-0.5 flex-1 bg-gradient-to-b from-[#0F4C81]/40 to-transparent mt-2 min-h-[40px]" />}
      </div>
      <div className="pb-8">
        <h4 className="font-bold text-foreground text-base mb-1">{title}</h4>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
}

/* ── PAGE ──────────────────────────────────────────────────────────────────── */
export default function RoadmapPage() {
  const [, setLocation] = useLocation();
  const { language, isRtl } = useLanguage();
  const isAr = language === "ar";

  return (
    <Layout>
      <div className={isRtl ? "rtl" : "ltr"}>

        {/* ── HERO ─────────────────────────────────────────────────── */}
        <section className="relative bg-gradient-to-br from-[#0F4C81] via-[#1a3a6b] to-indigo-900 text-white py-24 overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none"
            style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeUp}>
                <Button variant="ghost" onClick={() => setLocation("/")}
                  className="text-white/70 hover:text-white hover:bg-white/10 rounded-full mb-8 gap-2">
                  <Home className="w-4 h-4" />
                  {isAr ? "الرئيسية" : "Back to Home"}
                </Button>
              </motion.div>
              <motion.div variants={fadeUp}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 border border-white/30 text-white/90 font-semibold text-sm mb-6">
                <Map className="w-4 h-4" />
                {isAr ? "خارطة الطريق المهنية" : "Cybersecurity Career Path"}
              </motion.div>
              <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold font-display mb-5 leading-tight">
                {isAr ? "خارطة طريقك المهنية في الأمن السيبراني" : "Your Cybersecurity Career Roadmap"}
              </motion.h1>
              <motion.p variants={fadeUp} className="text-white/80 text-lg md:text-xl max-w-3xl leading-relaxed mb-4">
                {isAr
                  ? "خارطة طريق منظمة مصممة لمساعدتك على بناء مهارات أمن سيبراني حقيقية، واختيار تخصصك، والنمو نحو دور احترافي."
                  : "A structured roadmap designed to help you build real cybersecurity skills, choose your specialization, and grow into a professional role."}
              </motion.p>
              <motion.p variants={fadeUp} className="text-white/60 text-sm max-w-3xl leading-relaxed mb-10">
                {isAr
                  ? "الأمن السيبراني ليس مجرد اختراق أو أدوات — إنه منظومة متكاملة من المهارات والأطر والشهادات والخبرة العملية، متوافقة مع إطار القوى العاملة السيبرانية السعودية (SCyWF)."
                  : "Cybersecurity is not just about hacking or tools. It is a complete ecosystem that combines skills, frameworks, certifications, and practical experience — aligned with the Saudi Cybersecurity Workforce Framework (SCyWF)."}
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 flex-wrap">
                <Button onClick={() => setLocation("/question-bank")}
                  className="bg-white text-[#0F4C81] hover:bg-blue-50 rounded-full px-7 h-12 font-bold shadow-lg gap-2">
                  <Play className="w-4 h-4" />
                  {isAr ? "ابدأ رحلتك" : "Start Your Journey"}
                </Button>
                <Button onClick={() => setLocation("/question-bank")}
                  className="bg-white/10 hover:bg-white/20 border border-white/30 text-white rounded-full px-7 h-12 font-semibold gap-2 backdrop-blur-sm">
                  <Target className="w-4 h-4" />
                  {isAr ? "اختبر مهاراتك" : "Take Skill Assessment"}
                </Button>
                <Button onClick={() => setLocation("/book-a-session")}
                  className="bg-white/10 hover:bg-white/20 border border-white/30 text-white rounded-full px-7 h-12 font-semibold gap-2 backdrop-blur-sm">
                  <CalendarDays className="w-4 h-4" />
                  {isAr ? "احجز جلسة توجيه" : "Book a Guidance Session"}
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── PHASE 0: Digital Foundation ──────────────────────────── */}
        <section className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="mb-12 text-center">
              <motion.div variants={fadeUp}><SectionBadge icon={Layers} label={isAr ? "المرحلة 0" : "Phase 0"} /></motion.div>
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold font-display mb-3">
                {isAr ? "المرحلة 0: الأساس الرقمي (أساسيات تقنية المعلومات)" : "Phase 0: Digital Foundation"}
              </motion.h2>
              <motion.div variants={fadeUp} className="w-24 h-1 bg-primary mx-auto rounded-full mb-4" />
              <motion.p variants={fadeUp} className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                {isAr
                  ? "قبل التخصص في الأمن السيبراني، يجب أن تفهم البيئة التي تحميها. المبدأ الأساسي: لا يمكنك حماية ما لا تفهمه."
                  : "Before specializing in cybersecurity, you must understand the environment you are protecting. The core principle: you cannot protect what you do not understand."}
              </motion.p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
              className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              <motion.div variants={fadeUp}>
                <PhaseCard icon={Network} title={isAr ? "الشبكات" : "Networking"} color="border-blue-100 bg-blue-50/50"
                  learnUrl="https://tryhackme.com/module/networking-fundamentals"
                  items={isAr
                    ? ["TCP/IP، DNS، DHCP، HTTP/HTTPS", "الـ Subnetting والمنافذ والبروتوكولات", "Wireshark وNmap للمبتدئين"]
                    : ["TCP/IP, DNS, DHCP, HTTP/HTTPS", "Subnetting, Ports & Protocols", "Beginner tools: Wireshark, Nmap"]} />
              </motion.div>
              <motion.div variants={fadeUp}>
                <PhaseCard icon={Monitor} title={isAr ? "أنظمة التشغيل" : "Operating Systems"} color="border-violet-100 bg-violet-50/50"
                  learnUrl="https://tryhackme.com/module/linux-fundamentals"
                  items={isAr
                    ? ["Linux: الملفات، الصلاحيات، الخدمات، الـ Terminal", "Windows: الإدارة، Active Directory، المستخدمون والمجموعات، السياسات"]
                    : ["Linux: files, permissions, services, terminal", "Windows: administration, Active Directory, users & policies"]} />
              </motion.div>
              <motion.div variants={fadeUp}>
                <PhaseCard icon={Terminal} title={isAr ? "البرمجة والأتمتة" : "Programming & Automation"} color="border-emerald-100 bg-emerald-50/50"
                  learnUrl="https://tryhackme.com/module/scripting-for-pentesters"
                  items={isAr
                    ? ["Python — تحليل البيانات وبناء الأدوات", "Bash — أتمتة المهام اليومية", "PowerShell — إدارة Windows والتحقيقات"]
                    : ["Python — data analysis & custom tools", "Bash — daily task automation", "PowerShell — Windows admin & investigations"]} />
              </motion.div>
              <motion.div variants={fadeUp}>
                <PhaseCard icon={Cpu} title={isAr ? "الافتراضية والمختبرات" : "Virtualization & Labs"} color="border-orange-100 bg-orange-50/50"
                  learnUrl="https://tryhackme.com"
                  items={isAr
                    ? ["VMware Workstation / Player", "VirtualBox — مجاني ومفتوح المصدر", "بناء بيئات معزولة للتجربة"]
                    : ["VMware Workstation / Player", "VirtualBox — free and open source", "Build isolated lab environments"]} />
              </motion.div>
              <motion.div variants={fadeUp}>
                <PhaseCard icon={Lock} title={isAr ? "مبادئ أمن المعلومات" : "Info Security Fundamentals"} color="border-red-100 bg-red-50/50"
                  learnUrl="https://tryhackme.com/module/intro-to-cybersecurity"
                  items={isAr
                    ? ["ثالوث CIA (السرية، التكاملية، التوافرية)", "المصادقة مقابل التفويض", "المخاطر والتهديدات والثغرات", "الدفاع العمقي (Defense in Depth)", "مبدأ أقل الصلاحيات"]
                    : ["CIA Triad (Confidentiality, Integrity, Availability)", "Authentication vs Authorization", "Risk vs Threat vs Vulnerability", "Defense in Depth", "Principle of Least Privilege"]} />
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── CORE TRACKS ──────────────────────────────────────────── */}
        <section className="py-20 bg-slate-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="mb-12 text-center">
              <motion.div variants={fadeUp}><SectionBadge icon={Target} label={isAr ? "المسارات الأساسية" : "Core Tracks"} /></motion.div>
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold font-display mb-3">
                {isAr ? "المسارات الأساسية في الأمن السيبراني" : "Core Cybersecurity Tracks"}
              </motion.h2>
              <motion.div variants={fadeUp} className="w-24 h-1 bg-primary mx-auto rounded-full mb-4" />
              <motion.p variants={fadeUp} className="text-muted-foreground max-w-2xl mx-auto">
                {isAr
                  ? "اختر المسار الذي يناسب شخصيتك ومهاراتك وطموحاتك المهنية."
                  : "Choose the track that suits your personality, skills, and career ambitions."}
              </motion.p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="space-y-8">
              <TrackCard
                track={isAr ? "الفريق الأزرق (Blue Team)" : "Blue Team"}
                color="text-blue-700" bg="bg-blue-50/60" border="border-blue-200" icon={Shield}
                description={isAr
                  ? "يركز على حماية الأنظمة، مراقبة الأحداث، اكتشاف التهديدات، والاستجابة للحوادث. أحد أفضل نقاط الدخول للمبتدئين لأنه يجمع بين الفهم العملي وعمليات الأمن اليومية."
                  : "Focuses on protecting systems, monitoring events, detecting threats, and responding to incidents. One of the best entry points for beginners because it combines practical understanding with daily security operations."}
                learn={isAr
                  ? ["مركز عمليات الأمن (SOC) — مراقبة التنبيهات ومعالجة الحوادث الأمنية", "تحليل السجلات — قراءة وتفسير سجلات الأنظمة والشبكات", "اكتشاف التهديدات — رصد الأنماط الخبيثة والسلوك الشاذ", "الاستجابة للحوادث — الاحتواء والاستئصال والاسترداد", "إدارة الثغرات — تحديد الأولويات ومعالجة ثغرات الأنظمة", "فرز التنبيهات — تصنيف التنبيهات وترتيبها حسب الخطورة", "هندسة الاكتشاف — بناء قواعد SIEM وحالات استخدام الكشف"]
                  : ["SOC Operations — monitor alerts and handle security incidents", "Log Analysis — parse and interpret system and network logs", "Threat Detection — identify malicious patterns and anomalies", "Incident Response — contain, eradicate, and recover from incidents", "Vulnerability Management — identify and remediate system weaknesses", "Alert Triage — filter and prioritize security alerts by severity", "Detection Engineering — build SIEM rules and detection use cases"]}
                tools={["Splunk", "QRadar", "EDR / XDR", "Wireshark", "IDS / IPS", "Firewall", "Threat Intel Portals"]}
                certs={[
                  { level: isAr ? "مبتدئ" : "Beginner", items: ["ISC2 CC", "CompTIA Security+"] },
                  { level: isAr ? "متوسط" : "Intermediate", items: ["CompTIA CySA+", "GSEC", "SSCP", "CND", "PCNSA", "NSE 4/5/6"] },
                  { level: isAr ? "متقدم" : "Advanced", items: ["GCIH", "GCIA", "GCFA", "GREM", "ECIH", "CHFI", "PCNSE", "CRT (CREST)", "CCT (CREST)", "Specialized SIEM / DFIR / Threat Hunting"] },
                ]}
                roles={isAr
                  ? ["محلل SOC", "محلل أمني", "مستجيب للحوادث", "صائد التهديدات", "محلل DFIR"]
                  : ["SOC Analyst", "Security Analyst", "Incident Responder", "Threat Hunter", "DFIR Analyst"]}
                projects={isAr
                  ? ["تحليل سجلات من حادثة محاكاة باستخدام Splunk أو SIEM", "إكمال مسار محلل SOC على TryHackMe", "بناء مختبر منزلي: Windows + Linux + Sysmon + Wazuh", "إنشاء قواعد كشف SIEM وتقليل التنبيهات الخاطئة", "كتابة تقرير حادثة متكامل مع الجدول الزمني والتوصيات", "إجراء مراجعة ثغرات وإعداد خطة المعالجة"]
                  : ["Analyze logs from a simulated incident using Splunk or a SIEM", "Complete the TryHackMe SOC Analyst learning path", "Build a home lab with Windows + Linux + Sysmon + Wazuh", "Create SIEM detection rules and reduce false positives", "Write a full incident report with timeline and recommendations", "Perform a vulnerability review and write a remediation plan"]}
              />

              <TrackCard
                track={isAr ? "الفريق الأحمر (Red Team)" : "Red Team"}
                color="text-red-700" bg="bg-red-50/60" border="border-red-200" icon={Bug}
                description={isAr
                  ? "يركز على محاكاة المهاجمين وتحديد الثغرات قبل استغلالها. مناسب لمن يستمتعون بالتحدي والإبداع والتحليل العميق للأنظمة."
                  : "Focuses on simulating attackers and identifying vulnerabilities before they are exploited. Suitable for people who enjoy challenge, creativity, and deep system analysis."}
                learn={isAr
                  ? ["اختبار الاختراق — تقييمات أمنية منهجية للأنظمة والشبكات", "أمن تطبيقات الويب — اختبار التطبيقات وفق منهجية OWASP", "تقنيات الاستغلال — اكتشاف الثغرات واستغلالها بطريقة أخلاقية", "تصعيد الصلاحيات — الانتقال من صلاحيات محدودة إلى إدارية", "هجمات Active Directory — استغلال الإعدادات الخاطئة وعلاقات الثقة", "الهندسة الاجتماعية — محاكاة هجمات التصيد والاستهداف البشري", "Red Teaming — تنفيذ تمارين محاكاة خصم متكاملة", "كتابة التقارير — توثيق النتائج للجمهور التقني والإداري"]
                  : ["Penetration Testing — structured security assessments of systems and networks", "Web Application Security — test apps using the OWASP methodology", "Exploitation Techniques — identify and exploit vulnerabilities ethically", "Privilege Escalation — move from limited to administrative access", "Active Directory Attacks — exploit AD misconfigurations and trust relationships", "Social Engineering — simulate phishing and human-based attack scenarios", "Red Teaming — execute full adversary simulation exercises", "Report Writing — document findings clearly for technical and executive audiences"]}
                tools={["Kali Linux", "Burp Suite", "Metasploit", "Nmap", "OWASP ZAP", "BloodHound", "Hashcat"]}
                certs={[
                  { level: isAr ? "مبتدئ" : "Beginner", items: ["eJPT", "PenTest+"] },
                  { level: isAr ? "متوسط" : "Intermediate", items: ["PNPT", "GPEN", "GWAPT", "CEH", "CPENT", "CPSA (CREST)", "CRT (CREST)"] },
                  { level: isAr ? "متقدم" : "Advanced", items: ["OSCP", "OSWE", "OSEP", "OSED", "OSCE3", "GPXN", "OSCE or equivalent advanced certifications"] },
                ]}
                roles={isAr
                  ? ["مختبر اختراق", "هاكر أخلاقي", "مشغل Red Team", "مقيّم ثغرات", "متخصص محاكاة الخصم"]
                  : ["Penetration Tester", "Ethical Hacker", "Red Team Operator", "Vulnerability Assessor", "Adversary Simulation Specialist"]}
                projects={isAr
                  ? ["إكمال مسار اختبار الاختراق المبتدئ على TryHackMe", "حل 10 آلات على Hack The Box وتوثيق منهجيتك", "اختبار تطبيق ويب ضد OWASP Top 10 باستخدام DVWA", "كتابة تقرير اختراق احترافي مع ملخص تنفيذي", "بناء مختبر Active Directory والتدرب على تقنيات الهجوم", "المشاركة في مسابقة CTF على picoCTF أو منصة مماثلة"]
                  : ["Complete the TryHackMe Jr. Penetration Tester learning path", "Solve 10 Hack The Box machines and document your methodology", "Test a web application against OWASP Top 10 on DVWA", "Write a professional pentest report with executive summary", "Build an Active Directory lab and practice attack techniques", "Participate in a CTF competition on picoCTF or similar platform"]}
                note={isAr
                  ? "شهادة CEH قد تكون مطلوبة من قِبل HR أو الامتثال في بعض الجهات، لكنها ليست الأقوى من الناحية العملية مقارنةً بمسارات مثل eJPT أو OSCP."
                  : "CEH may help when required by HR or compliance, but it is not always the strongest option in practical depth compared to paths like eJPT or OSCP."}
              />

              <TrackCard
                track={isAr ? "الحوكمة والمخاطر والامتثال (GRC)" : "GRC — Governance, Risk & Compliance"}
                color="text-indigo-700" bg="bg-indigo-50/60" border="border-indigo-200" icon={BarChart3}
                description={isAr
                  ? "يمثل الجانب الإداري والتنظيمي للأمن السيبراني. يركز على المخاطر والسياسات والامتثال والحوكمة والتدقيق. بالغ الأهمية في المملكة العربية السعودية نظراً للتركيز التنظيمي القوي."
                  : "Represents the governance and management side of cybersecurity. Focuses on risk, policies, compliance, governance, and audit. Especially important in Saudi Arabia due to strong regulatory focus."}
                learn={isAr
                  ? ["حوكمة الأمن السيبراني — تحديد الاتجاه والمسؤوليات والسياسات الأمنية", "تقييم المخاطر — تحديد مخاطر أمن المعلومات وتحليلها وترتيب أولوياتها", "تطوير السياسات — صياغة سياسات وإجراءات أمنية واضحة وقابلة للتطبيق", "إدارة الامتثال — ربط الضوابط بمتطلبات NCA وSAMA وISO", "التدقيق واختبار الضوابط — تقييم تطبيق الضوابط وفاعليتها", "تقييم النضج — قياس الوضع الأمني مقارنةً بالأطر المعتمدة", "ربط الضوابط — محاذاة معايير متعددة للقضاء على الثغرات والتداخل"]
                  : ["Cybersecurity Governance — establish direction, accountability, and security policies", "Risk Assessment — identify, analyze, and prioritize information security risks", "Policy Development — write enforceable security policies and procedures", "Compliance Management — map controls to NCA, SAMA, and ISO requirements", "Audit & Control Testing — assess whether controls are implemented and effective", "Maturity Assessment — benchmark security posture against recognized frameworks", "Control Mapping — align multiple standards to eliminate gaps and overlaps"]}
                tools={["Excel / Risk Register", "GRC Platforms", "Power BI", "Policy Libraries", "Audit Working Papers", "Compliance Dashboards"]}
                certs={[
                  { level: isAr ? "مبتدئ / انتقالي" : "Beginner / Transition", items: ["ISO 27001 Foundation"] },
                  { level: isAr ? "متوسط" : "Intermediate", items: ["CISA", "CGRC", "AAIA", "ISO 27001 Lead Implementer", "ISO 27001 Lead Auditor"] },
                  { level: isAr ? "متقدم" : "Advanced", items: ["CISM", "CRISC", "CGEIT", "CISSP", "ISSAP", "ISSEP", "ISSMP", "CCISO", "SABSA SCF/SCP/SCM"] },
                ]}
                roles={isAr
                  ? ["محلل GRC", "مسؤول الامتثال", "مدقق أمن المعلومات", "متخصص مخاطر سيبرانية", "مدير أمن المعلومات"]
                  : ["GRC Analyst", "Compliance Officer", "Information Security Auditor", "Cyber Risk Specialist", "Information Security Manager"]}
                projects={isAr
                  ? ["بناء سجل مخاطر في Excel مع أعمدة الاحتمالية والأثر والمعالجة", "إجراء تقييم فجوات مقابل ضوابط ISO 27001 أو NCA ECC", "كتابة سياسة أمن معلومات شاملة لمنظمة افتراضية", "بناء مصفوفة امتثال تربط ISO 27001 وNCA وSAMA", "ربط ضوابط ISO وNCA ECC وSAMA CSF لتحديد الثغرات", "إعداد ملخص مخاطر أمني للقيادة العليا"]
                  : ["Build a Risk Register in Excel with likelihood, impact, and treatment columns", "Conduct a Gap Assessment against ISO 27001 or NCA ECC controls", "Write a complete Information Security Policy for a fictional organization", "Build a Compliance Matrix mapping ISO 27001, NCA, and SAMA controls", "Map ISO 27001, NCA ECC, and SAMA CSF controls to identify shared gaps", "Prepare a board-level security risk summary presentation"]}
              />

              {/* ── Purple Team ── */}
              <TrackCard
                track={isAr ? "Purple Team – التحقق الأمني والتحسين المستمر" : "Purple Team – Security Validation & Continuous Improvement"}
                color="text-purple-700" bg="bg-purple-50/60" border="border-purple-200" icon={Crosshair}
                description={isAr
                  ? "Purple Team ليس فريقاً مستقلاً، بل هو نموذج تشغيلي يدمج قدرات الفريق الأحمر (الهجومي) والفريق الأزرق (الدفاعي) في حلقة تغذية راجعة مستمرة. يركز على التحقق من فاعلية الضوابط الأمنية، وتحسين قدرات الاكتشاف والاستجابة، وقياس مدى صمود الدفاعات عبر دورة حياة الهجوم الكاملة."
                  : "Purple Team is not a standalone team, but an operational model that integrates Red Team (offensive) and Blue Team (defensive) capabilities into a continuous feedback loop. It focuses on validating security controls, improving detection and response capabilities, and measuring the effectiveness of cybersecurity defenses across the full attack lifecycle."}
                learn={isAr
                  ? [
                      "تيسير التعاون الفوري بين الفريقين الأحمر والأزرق خلال محاكاة الهجوم",
                      "رصد ثغرات الاكتشاف عبر Cyber Kill Chain وفق إطار MITRE ATT&CK",
                      "تحويل تقنيات الهجوم (TTPs) إلى قواعد كشف قابلة للتنفيذ في SIEM وEDR",
                      "التحقق المستمر من الضوابط الأمنية وتحسينها عبر اختبارات دورية",
                      "دعم عمليات صيد التهديدات باستخدام سيناريوهات مبنية على سلوك المهاجمين",
                      "قياس فاعلية الأمن بمؤشرات أداء: MTTD وMTTR ونسبة تغطية الاكتشاف",
                    ]
                  : [
                      "Facilitate real-time collaboration between Red Team and Blue Team during attack simulations",
                      "Identify detection gaps across the Cyber Kill Chain (MITRE ATT&CK aligned)",
                      "Translate attack techniques (TTPs) into actionable detection rules (SIEM / EDR)",
                      "Continuously validate and improve security controls through iterative testing",
                      "Support threat hunting activities using adversary-informed scenarios",
                      "Measure security effectiveness using KPIs: MTTD, MTTR, and detection coverage",
                    ]}
                tools={["Microsoft Sentinel", "Splunk", "CrowdStrike", "Defender for Endpoint", "Atomic Red Team", "MITRE ATT&CK"]}
                certs={[
                  { level: isAr ? "مبتدئ" : "Beginner", items: ["ISC2 CC", "CompTIA Security+"] },
                  { level: isAr ? "متوسط" : "Intermediate", items: ["CompTIA CySA+", "GSEC", "GPEN"] },
                  { level: isAr ? "متقدم" : "Advanced", items: ["GCIH", "OSCP", "GCIA", "Specialized SIEM / DFIR / Threat Hunting"] },
                ]}
                roles={isAr
                  ? ["محلل أمن سيبراني", "صائد التهديدات", "متخصص عمليات أمنية", "مهندس الاكتشاف", "مختبر اختراق (Purple-aligned)", "مهندس أمن سيبراني", "معماري أمن", "متخصص مخاطر سيبرانية"]
                  : ["Cybersecurity Analyst", "Threat Hunter", "Security Operations Specialist", "Detection Engineer", "Penetration Tester (Purple-aligned)", "Cybersecurity Engineer", "Security Architect", "Cybersecurity Risk Specialist"]}
                projects={isAr
                  ? ["تنفيذ محاكاة هجوم باستخدام Atomic Red Team وقياس نسبة اكتشافها بالـ SIEM", "تعديل قواعد كشف Splunk استناداً إلى نتائج تمرين Red Team", "بناء لوحة تغطية اكتشاف مرتبطة بتكتيكات MITRE ATT&CK", "توثيق تمرين Purple Team متكامل مع التوصيات المشتركة"]
                  : ["Run an Atomic Red Team simulation and measure SIEM detection coverage", "Tune Splunk detection rules based on Red Team exercise findings", "Build a detection coverage dashboard mapped to MITRE ATT&CK tactics", "Document a full Purple Team exercise with joint Red/Blue recommendations"]}
              />

              {/* ── Purple Team: Validation Loop + Capabilities + Insight ── */}
              <motion.div variants={fadeUp}>
                <Card className="border border-purple-200 bg-white shadow-sm">
                  <CardContent className="p-8">
                    <div className="grid md:grid-cols-2 gap-8">

                      {/* Continuous Security Validation Loop */}
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-wider text-purple-700 mb-4 flex items-center gap-2">
                          <RefreshCw className="w-4 h-4" />
                          {isAr ? "حلقة التحقق الأمني المستمر" : "Continuous Security Validation Loop"}
                        </h4>
                        <ol className="space-y-2.5">
                          {(isAr
                            ? [
                                "الفريق الأحمر ينفّذ محاكاة الهجوم",
                                "الفريق الأزرق يراقب ويكتشف في الوقت الفعلي",
                                "رصد ثغرات الاكتشاف والاستجابة",
                                "تحسين قواعد الكشف في SIEM / EDR",
                                "إعادة اختبار نفس السيناريو",
                                "قياس مستوى التحسين",
                              ]
                            : [
                                "Red Team executes attack simulation",
                                "Blue Team monitors and detects in real-time",
                                "Identify detection and response gaps",
                                "Improve SIEM / EDR detection rules",
                                "Re-test the same scenario",
                                "Measure improvement",
                              ]
                          ).map((step, i) => (
                            <li key={i} className="flex items-start gap-3">
                              <span className="w-6 h-6 rounded-full bg-purple-100 border border-purple-300 text-purple-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {i + 1}
                              </span>
                              <span className="text-sm text-foreground">{step}</span>
                              {i < 5 && (
                                <div className="absolute" />
                              )}
                            </li>
                          ))}
                        </ol>
                      </div>

                      {/* Core Capabilities */}
                      <div>
                        <h4 className="text-sm font-black uppercase tracking-wider text-purple-700 mb-4 flex items-center gap-2">
                          <Crosshair className="w-4 h-4" />
                          {isAr ? "القدرات الأساسية" : "Core Capabilities"}
                        </h4>
                        <ul className="space-y-2 mb-6">
                          {(isAr
                            ? ["هندسة الاكتشاف", "محاكاة الخصم والتحقق منها", "تمكين صيد التهديدات", "تحسين الضوابط الأمنية", "الاختبار الأمني المستمر"]
                            : ["Detection Engineering", "Adversary Simulation & Validation", "Threat Hunting Enablement", "Security Control Optimization", "Continuous Security Testing"]
                          ).map((cap, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                              <CheckCircle className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                              {cap}
                            </li>
                          ))}
                        </ul>

                        <h4 className="text-sm font-black uppercase tracking-wider text-purple-700 mb-3 flex items-center gap-2">
                          <Terminal className="w-4 h-4" />
                          {isAr ? "الأدوات الرئيسية" : "Key Tools"}
                        </h4>
                        <div className="space-y-1.5 text-xs text-muted-foreground">
                          <div className="flex gap-2">
                            <span className="font-bold text-purple-700 w-28 shrink-0">SIEM:</span>
                            <span>Microsoft Sentinel, Splunk</span>
                          </div>
                          <div className="flex gap-2">
                            <span className="font-bold text-purple-700 w-28 shrink-0">EDR:</span>
                            <span>CrowdStrike, Defender</span>
                          </div>
                          <div className="flex gap-2">
                            <span className="font-bold text-purple-700 w-28 shrink-0">{isAr ? "المحاكاة:" : "BAS / Simulation:"}</span>
                            <span>Atomic Red Team</span>
                          </div>
                          <div className="flex gap-2">
                            <span className="font-bold text-purple-700 w-28 shrink-0">{isAr ? "الإطار:" : "Framework:"}</span>
                            <span>MITRE ATT&CK</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Key Insight */}
                    <div className="mt-6 p-4 rounded-2xl bg-purple-50 border border-purple-200">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-purple-100 border border-purple-300 flex items-center justify-center shrink-0 mt-0.5">
                          <Crosshair className="w-4 h-4 text-purple-700" />
                        </div>
                        <div>
                          <p className="text-xs font-black uppercase tracking-wider text-purple-700 mb-1">
                            {isAr ? "المبدأ الأساسي" : "Key Insight"}
                          </p>
                          <p className="text-sm text-purple-900 leading-relaxed">
                            {isAr
                              ? "يبلغ الأمن أعلى مستوياته حين تعمل محاكاة الهجوم (الفريق الأحمر) والتحقق الدفاعي (الفريق الأزرق) معاً في إطار تعاون مستمر."
                              : "Security is strongest when attack simulation (Red Team) and defense validation (Blue Team) operate together through continuous collaboration."}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── COMPLEMENTARY TRACKS ─────────────────────────────────── */}
        <section className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="mb-12 text-center">
              <motion.div variants={fadeUp}><SectionBadge icon={TrendingUp} label={isAr ? "مسارات متقدمة" : "Advanced Tracks"} /></motion.div>
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold font-display mb-3">
                {isAr ? "المسارات التكميلية والمتقدمة" : "Complementary & Advanced Tracks"}
              </motion.h2>
              <motion.div variants={fadeUp} className="w-24 h-1 bg-primary mx-auto rounded-full mb-4" />
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
              className="grid md:grid-cols-3 gap-6">
              <motion.div variants={fadeUp}>
                <Card className="border border-cyan-200 bg-cyan-50/40 hover:shadow-lg transition-all duration-300 h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-white border border-cyan-200 flex items-center justify-center shadow-sm">
                        <Cloud className="w-5 h-5 text-cyan-600" />
                      </div>
                      <h3 className="font-bold text-cyan-700 font-display">{isAr ? "أمن السحابة" : "Cloud Security"}</h3>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "المنصات" : "Platforms"}</p>
                        <div className="flex gap-1.5 flex-wrap">
                          {["AWS", "Azure", "GCP"].map(p => (
                            <span key={p} className="text-xs px-2 py-0.5 rounded-full bg-white border border-cyan-200 text-cyan-700 font-medium">{p}</span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "المواضيع" : "Topics"}</p>
                        <ul className="space-y-1">
                          {(isAr ? ["IAM والهوية", "التسجيل والمراقبة", "التكوينات الخاطئة", "نموذج المسؤولية المشتركة", "أمن الحاويات وKubernetes"] : ["IAM & Identity", "Logging & Monitoring", "Cloud Misconfigurations", "Shared Responsibility Model", "Container & Kubernetes Security"]).map((t, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <CheckCircle className="w-3 h-3 text-cyan-500 shrink-0" />{t}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "الشهادات" : "Certifications"}</p>
                        <ul className="space-y-0.5">
                          {["AWS Security Specialty", "Azure Security Engineer Associate", "CCSP (Advanced)"].map((c, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <Award className="w-3 h-3 text-cyan-500 shrink-0" /><CertLink name={c} />
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "مشاريع مقترحة" : "Suggested Projects"}</p>
                        <ul className="space-y-1">
                          {(isAr
                            ? ["إعداد AWS IAM Roles وسياسات الحد الأدنى من الصلاحيات", "الكشف عن التكوينات الخاطئة في S3 وتأمينها", "بناء لوحة مراقبة CloudTrail وتنبيهات الأمان", "فحص حاوية Docker بحثاً عن ثغرات باستخدام Trivy"]
                            : ["Configure AWS IAM roles with least-privilege policies", "Detect and remediate S3 bucket misconfigurations", "Build a CloudTrail monitoring dashboard with security alerts", "Scan a Docker container for vulnerabilities using Trivy"]
                          ).map((proj, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                              <FlaskConical className="w-3 h-3 text-cyan-500 shrink-0 mt-0.5" /><SmartText text={proj} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card className="border border-violet-200 bg-violet-50/40 hover:shadow-lg transition-all duration-300 h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-white border border-violet-200 flex items-center justify-center shadow-sm">
                        <Code2 className="w-5 h-5 text-violet-600" />
                      </div>
                      <h3 className="font-bold text-violet-700 font-display">{isAr ? "أمن التطبيقات" : "Application Security"}</h3>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "المواضيع" : "Focus Areas"}</p>
                        <ul className="space-y-1">
                          {(isAr ? ["OWASP Top 10", "دورة SDLC الآمنة", "مراجعة الكود", "DevSecOps", "أمن APIs"] : ["OWASP Top 10", "Secure SDLC", "Code Review", "DevSecOps", "API Security"]).map((t, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <CheckCircle className="w-3 h-3 text-violet-500 shrink-0" />{t}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "المسارات" : "Suggested Paths"}</p>
                        <ul className="space-y-0.5">
                          {["CSSLP (Advanced)", "OSWE", "GWAPT", "Practical DevSecOps", "OWASP Testing Guide"].map((c, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <BookOpen className="w-3 h-3 text-violet-500 shrink-0" /><CertLink name={c} />
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "مشاريع مقترحة" : "Suggested Projects"}</p>
                        <ul className="space-y-1">
                          {(isAr
                            ? ["اختبار تطبيق DVWA ضد OWASP Top 10", "أجرِ مراجعة كود لتطبيق مفتوح المصدر", "ابنِ سيناريو CI/CD آمن مع فحص تلقائي للثغرات", "وثّق نتائج اختبار API باستخدام Burp Suite"]
                            : ["Test DVWA against the OWASP Top 10 vulnerabilities", "Perform a code review on an open-source application", "Build a secure CI/CD pipeline with automated SAST scanning", "Document API security test findings using Burp Suite"]
                          ).map((proj, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                              <FlaskConical className="w-3 h-3 text-violet-500 shrink-0 mt-0.5" /><SmartText text={proj} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={fadeUp}>
                <Card className="border border-orange-200 bg-orange-50/40 hover:shadow-lg transition-all duration-300 h-full">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-white border border-orange-200 flex items-center justify-center shadow-sm">
                        <Globe className="w-5 h-5 text-orange-600" />
                      </div>
                      <h3 className="font-bold text-orange-700 font-display">{isAr ? "الأمن السيبراني للشبكات" : "Network Security"}</h3>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "المواضيع" : "Focus Areas"}</p>
                        <ul className="space-y-1">
                          {(isAr ? ["جدران الحماية والـ IDS/IPS", "بنية الشبكات الآمنة", "الـ VPN والوصول عن بُعد الآمن", "تجزئة الشبكات (Segmentation)", "مراقبة حركة الشبكة"] : ["Firewalls & IDS/IPS", "Secure Network Architecture", "VPN & Secure Remote Access", "Network Segmentation", "Traffic Analysis & Monitoring"]).map((t, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <CheckCircle className="w-3 h-3 text-orange-500 shrink-0" />{t}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "الشهادات" : "Certifications"}</p>
                        <ul className="space-y-0.5">
                          {["PCNSA", "PCNSE", "NSE 4/5/6", "CND"].map((c, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <Award className="w-3 h-3 text-orange-500 shrink-0" /><CertLink name={c} />
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{isAr ? "مشاريع مقترحة" : "Suggested Projects"}</p>
                        <ul className="space-y-1">
                          {(isAr
                            ? ["تصميم بنية شبكة مجزأة ومؤمنة في GNS3 أو Packet Tracer", "تكوين قواعد Firewall وقوائم التحكم بالوصول", "تحليل حركة الشبكة باستخدام Wireshark وتحديد الشذوذ", "إعداد VPN آمن واختبار اتصاله عن بعد"]
                            : ["Design a segmented and secured network architecture in GNS3 or Packet Tracer", "Configure Firewall rules and access control lists", "Analyze network traffic using Wireshark and identify anomalies", "Set up a secure VPN and test remote connectivity"]
                          ).map((proj, i) => (
                            <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                              <FlaskConical className="w-3 h-3 text-orange-500 shrink-0 mt-0.5" /><SmartText text={proj} />
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── ESSENTIAL CONCEPTS (link to Knowledge Hub) ───────────── */}
        <section className="py-14 bg-gradient-to-br from-slate-50 to-blue-50/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                {isAr ? "أطر ومفاهيم الأمن السيبراني" : "Cybersecurity Frameworks & Concepts"}
              </p>
              <div className="inline-flex items-center gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                onClick={() => window.location.href = "/knowledge-hub"}>
                <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <div className={`text-${isRtl ? "right" : "left"}`}>
                  <p className="font-bold text-foreground">
                    {isAr ? "تعلم المفاهيم والأطر الأساسية" : "Learn Essential Concepts & Frameworks"}
                    <ArrowRight className={`inline w-4 h-4 ml-1.5 text-primary group-hover:translate-x-1 transition-transform ${isRtl ? "rotate-180 mr-1.5 ml-0" : ""}`} />
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {isAr ? "استكشف MITRE ATT&CK، Zero Trust، Kill Chain، وأطر الأمن الأساسية في مركز المعرفة" : "Explore MITRE ATT&CK, Zero Trust, Kill Chain, and core security frameworks in the Knowledge Hub"}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── LEARNING RESOURCES ───────────────────────────────────── */}
        <section className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="mb-12 text-center">
              <motion.div variants={fadeUp}><SectionBadge icon={Globe} label={isAr ? "موارد التعلم" : "Learning Resources"} /></motion.div>
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold font-display mb-3">
                {isAr ? "موارد التعلم والممارسة" : "Learning & Practice Resources"}
              </motion.h2>
              <motion.div variants={fadeUp} className="w-24 h-1 bg-primary mx-auto rounded-full mb-4" />
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
              className="grid md:grid-cols-3 gap-6">
              {/* Hands-on Platforms */}
              <motion.div variants={fadeUp}>
                <Card className="border border-slate-100 h-full shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-green-100 border border-green-200 flex items-center justify-center">
                        <FlaskConical className="w-5 h-5 text-green-600" />
                      </div>
                      <h3 className="font-bold text-foreground">{isAr ? "المنصات التطبيقية" : "Hands-on Platforms"}</h3>
                    </div>
                    <ul className="space-y-3">
                      {[
                        { name: "TryHackMe", desc: isAr ? "مثالي للمبتدئين — مسارات تعليمية موجهة" : "Great for beginners — guided learning paths" },
                        { name: "Hack The Box", desc: isAr ? "مناسب للمتوسط والمتقدم — آلات واقعية" : "Intermediate & advanced — real-world machines" },
                        { name: "Blue Team Labs Online", desc: isAr ? "مسار الفريق الأزرق وتحليل الجنائيات" : "Blue Team and forensics challenges" },
                        { name: "picoCTF", desc: isAr ? "نقطة بداية تعليمية ممتازة للطلاب" : "Excellent educational starting point for students" },
                      ].map((p, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-foreground flex items-center gap-1.5 flex-wrap">
                              {PLATFORM_LINKS[p.name]
                                ? <a href={PLATFORM_LINKS[p.name]} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-primary transition-colors">{p.name}</a>
                                : p.name}
                              <span className="text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded-full">
                                {isAr ? "منصة خارجية" : "External Platform"}
                              </span>
                            </p>
                            <p className="text-xs text-muted-foreground">{p.desc}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>

              {/* References */}
              <motion.div variants={fadeUp}>
                <Card className="border border-slate-100 h-full shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 border border-blue-200 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <h3 className="font-bold text-foreground">{isAr ? "المراجع والمنهجيات" : "References & Methodology"}</h3>
                    </div>
                    <ul className="space-y-2.5">
                      {[
                        { name: "SCyWF", desc: isAr ? "متطلبات القوى العاملة السيبرانية في السعودية" : "Cybersecurity job requirements in Saudi Arabia", url: "https://nca.gov.sa/en/pages/careers" },
                        { name: "NCA", desc: isAr ? "الهيئة الوطنية للأمن السيبراني — وثائق تنظيمية" : "National Cybersecurity Authority — regulatory documents", url: "https://nca.gov.sa" },
                        { name: "SAMA CSF", desc: isAr ? "إطار الأمن السيبراني للقطاع المالي" : "Cyber Security Framework for the financial sector", url: "https://www.sama.gov.sa" },
                        { name: "OWASP", desc: isAr ? "مرجع أمن التطبيقات العالمي" : "Global application security reference & testing guide", url: "https://owasp.org" },
                        { name: "MITRE ATT&CK", desc: isAr ? "تكتيكات وتقنيات الهجوم الموثقة" : "Documented attacker tactics, techniques, and procedures", url: "https://attack.mitre.org" },
                      ].map((p, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <BookOpen className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-foreground flex items-center gap-1.5 flex-wrap">
                              <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-primary transition-colors">{p.name}</a>
                              <span className="text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded-full">
                                {isAr ? "مرجع خارجي" : "External Reference"}
                              </span>
                            </p>
                            <p className="text-xs text-muted-foreground">{p.desc}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Bug Bounty */}
              <motion.div variants={fadeUp}>
                <Card className="border border-slate-100 h-full shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center">
                        <Award className="w-5 h-5 text-amber-600" />
                      </div>
                      <h3 className="font-bold text-foreground">{isAr ? "مكافأة الأخطاء (Bug Bounty)" : "Bug Bounty"}</h3>
                    </div>
                    <ul className="space-y-3 mb-4">
                      {[
                        { name: "HackerOne", desc: isAr ? "منصة رائدة لمكافآت الأخطاء والإفصاح المسؤول" : "Leading bug bounty and responsible disclosure platform", url: "https://www.hackerone.com" },
                        { name: "Bugcrowd", desc: isAr ? "مجتمع نشط للباحثين الأمنيين ومكافآت الأخطاء" : "Active security researcher community and bug bounty programs", url: "https://www.bugcrowd.com" },
                      ].map((p, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <CheckCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-semibold text-foreground flex items-center gap-1.5 flex-wrap">
                              <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:underline hover:text-primary transition-colors">{p.name}</a>
                              <span className="text-[10px] font-medium text-slate-400 bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded-full">
                                {isAr ? "منصة خارجية" : "External Platform"}
                              </span>
                            </p>
                            <p className="text-xs text-muted-foreground">{p.desc}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 leading-relaxed">
                      <span className="font-bold">{isAr ? "تنبيه: " : "Note: "}</span>
                      {isAr
                        ? "لا تبدأ بـ Bug Bounty كنقطة انطلاق — ادخل إليه فقط بعد بناء أساس قوي في أمن الويب والتقارير ومبادئ الإفصاح المسؤول."
                        : "Do not start with Bug Bounty from day one. Enter only after building a strong foundation in web security, reporting, and responsible disclosure principles."}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── LEARNING JOURNEY ─────────────────────────────────────── */}
        <section className="py-20 bg-gradient-to-br from-[#0F4C81]/5 to-indigo-50/40">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="mb-12 text-center">
              <motion.div variants={fadeUp}><SectionBadge icon={GraduationCap} label={isAr ? "رحلة التعلم" : "Learning Journey"} /></motion.div>
              <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold font-display mb-3">
                {isAr ? "خارطة الرحلة المقترحة" : "Suggested Learning Journey"}
              </motion.h2>
              <motion.div variants={fadeUp} className="w-24 h-1 bg-primary mx-auto rounded-full mb-4" />
              <motion.p variants={fadeUp} className="text-muted-foreground max-w-xl mx-auto">
                {isAr
                  ? "اتبع هذه الخطوات لبناء مسيرة سيبرانية متكاملة ومنظمة."
                  : "Follow these steps to build a comprehensive and structured cybersecurity career."}
              </motion.p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="relative">
              {[
                { title: isAr ? "تعلم أساسيات تقنية المعلومات" : "Learn IT Fundamentals", desc: isAr ? "البنية التحتية التقنية، أنظمة التشغيل، والأجهزة." : "Technical infrastructure, operating systems, and hardware basics." },
                { title: isAr ? "فهم الشبكات وأنظمة التشغيل" : "Understand Networking & Operating Systems", desc: isAr ? "TCP/IP، DNS، الـ subnetting، Linux وWindows على المستوى التشغيلي." : "TCP/IP, DNS, subnetting, Linux and Windows at an operational level." },
                { title: isAr ? "تعلم أساسيات الأمن السيبراني" : "Learn Cybersecurity Fundamentals", desc: isAr ? "ثالوث CIA، التشفير، إدارة المخاطر، والمفاهيم الأساسية." : "CIA Triad, cryptography, risk management, and core security concepts." },
                { title: isAr ? "اختر مسار التخصص" : "Choose a Specialization Track", desc: isAr ? "قرر بين Blue Team أو Red Team أو GRC أو Purple Team بناءً على اهتماماتك ومهاراتك." : "Decide between Blue Team, Red Team, GRC, or Purple Team based on your interests and strengths." },
                { title: isAr ? "ابنِ مختبرات ومشاريع عملية" : "Build Hands-on Labs & Projects", desc: isAr ? "TryHackMe وHack The Box والمختبرات المحلية لتطبيق ما تعلمته." : "TryHackMe, Hack The Box, and local labs to apply what you've learned." },
                { title: isAr ? "ادرس الأطر والأدوات الواقعية" : "Study Frameworks & Real-world Tools", desc: isAr ? "MITRE ATT&CK وNCA وSAMA وSIEM وأدوات أمنية احترافية." : "MITRE ATT&CK, NCA, SAMA frameworks, SIEM, and professional security tools." },
                { title: isAr ? "احصل على الشهادات المهنية" : "Earn Certifications", desc: isAr ? "ابدأ بالشهادات المناسبة لمستواك وطريقتك ثم تقدم نحو الشهادات المتقدمة." : "Start with certifications appropriate for your level and path, then advance toward higher-level credentials." },
                { title: isAr ? "ابنِ ملفك المهني وخبرتك العملية" : "Build Portfolio & Practical Experience", desc: isAr ? "وثّق مشاريعك، اكتب تقارير، شارك في مجتمعات الأمن السيبراني." : "Document your projects, write reports, participate in cybersecurity communities." },
              ].map((step, i) => (
                <JourneyStep key={i} step={i + 1} title={step.title} description={step.desc} />
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── FOOTER CTA ───────────────────────────────────────────── */}
        <section className="py-16 bg-gradient-to-r from-[#0F4C81] to-indigo-700 text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeUp}>
                <Map className="w-12 h-12 mx-auto mb-5 text-white/60" />
              </motion.div>
              <motion.h2 variants={fadeUp} className="text-3xl font-bold font-display mb-3">
                {isAr ? "هل أنت مستعد لبدء مسيرتك في الأمن السيبراني؟" : "Ready to Start Your Cybersecurity Career?"}
              </motion.h2>
              <motion.p variants={fadeUp} className="text-white/70 mb-8 max-w-xl mx-auto">
                {isAr
                  ? "اتخذ الخطوة التالية في رحلتك السيبرانية — سواء كنت في البداية أو تسعى لتطوير خبرتك."
                  : "Take the next step in your cybersecurity journey — whether you're just starting or advancing your expertise."}
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center flex-wrap">
                <Button onClick={() => setLocation("/book-a-session")}
                  className="bg-white text-[#0F4C81] hover:bg-blue-50 rounded-full px-8 h-12 font-bold shadow-lg gap-2">
                  <CalendarDays className="w-4 h-4" />
                  {isAr ? "احجز جلسة" : "Book a Session"}
                </Button>
                <Button onClick={() => setLocation("/question-bank")}
                  className="bg-white/15 hover:bg-white/25 border border-white/30 text-white rounded-full px-8 h-12 font-semibold gap-2 backdrop-blur-sm">
                  <Target className="w-4 h-4" />
                  {isAr ? "ابدأ التقييم" : "Take Assessment"}
                </Button>
                <Button variant="outline" onClick={() => setLocation("/")}
                  className="border-white/40 text-white hover:bg-white/10 rounded-full px-8 h-12 font-semibold gap-2">
                  <Home className="w-4 h-4" />
                  {isAr ? "العودة للرئيسية" : "Back to Home"}
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

      </div>
    </Layout>
  );
}
