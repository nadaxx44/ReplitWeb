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
      all: "All",
      viewPoster: "View Poster",
      readArticle: "Read Article",
      watchVideo: "Watch Video",
      download: "Download",
      minutes: "min",
      close: "Close",
      posters: [
        {
          title: "Think Before You Click",
          desc: "Recognize phishing emails and suspicious links before taking action. This poster highlights the top warning signs of phishing attempts.",
          tags: ["Phishing", "Email Security"],
          img: "poster-phishing.png",
          content: "Phishing attacks account for over 36% of all data breaches. Attackers craft convincing emails that mimic trusted brands — banks, government agencies, even your IT department.\n\nKey warning signs:\n• Urgent language demanding immediate action\n• Sender email address doesn't match the domain\n• Generic greetings like 'Dear Customer'\n• Links that hover to reveal unexpected URLs\n• Requests for passwords or sensitive information\n\nGolden Rule: When in doubt, pick up the phone and verify directly with the sender before clicking anything.",
        },
        {
          title: "Strong Password = Strong Shield",
          desc: "Your password is the first line of defense. Learn how to create passwords that are both memorable and virtually uncrackable.",
          tags: ["Passwords", "Access Control"],
          img: "poster-password.png",
          content: "A strong password is your most basic — and most critical — defense. Yet studies show that '123456' and 'password' remain the most common passwords worldwide.\n\nWhat makes a strong password:\n• At least 12 characters long\n• Mix of uppercase, lowercase, numbers, and symbols\n• No personal information (name, birthday, pet's name)\n• Unique for every account — never reuse passwords\n\nBest Practice: Use a reputable password manager to generate and store unique passwords for every account. Enable multi-factor authentication (MFA) wherever available — it stops 99.9% of automated attacks even if your password is compromised.",
        },
        {
          title: "Lock Your Device",
          desc: "An unlocked device is an open door. Securing your screen when stepping away takes seconds and prevents serious breaches.",
          tags: ["Device Security", "Physical Security"],
          img: "poster-device.png",
          content: "Physical security is often the most overlooked aspect of cybersecurity. An unattended, unlocked device — even for five minutes — is all an attacker needs.\n\nSimple habits that make a big difference:\n• Lock your screen when stepping away (Windows: Win+L, Mac: Ctrl+Cmd+Q)\n• Enable automatic screen lock after 2–5 minutes of inactivity\n• Never leave devices unattended in public spaces\n• Use biometric authentication (fingerprint or face ID) for fast, secure unlocking\n• Encrypt your device storage so data is protected if the device is lost or stolen\n\nRemember: Most internal security incidents are opportunistic. A locked screen removes the opportunity.",
        },
        {
          title: "Beware Social Engineering",
          desc: "Attackers exploit human trust, not just technology. Learn to recognize manipulation tactics used to extract sensitive information.",
          tags: ["Social Engineering", "Human Risk"],
          img: "poster-social.png",
          content: "Social engineering is the art of manipulating people into revealing confidential information or performing actions that compromise security. Unlike technical hacking, it exploits human psychology.\n\nCommon social engineering tactics:\n• Pretexting: An attacker poses as a colleague, IT support, or vendor to extract information\n• Baiting: Leaving USB drives or devices in public hoping someone will plug them in\n• Vishing: Phone calls impersonating IT departments or executives\n• Tailgating: Following authorized personnel through secure doors\n\nHow to protect yourself:\n• Always verify identity before sharing sensitive information — through an official channel, not the one the requester provides\n• Be suspicious of unsolicited requests, especially urgent ones\n• Report suspicious interactions to your security team immediately",
        },
      ],
      articles: [
        {
          title: "10 Signs Your Account May Be Compromised",
          excerpt: "Strange login activity, unexpected password resets, unfamiliar devices — here are the tell-tale signs that someone else may have access to your account.",
          readTime: "4",
          tags: ["Account Security", "Incident Response"],
          content: "Account compromise often goes undetected for weeks. Attackers typically move quietly — gathering data, setting up persistence, or staging for a larger attack.\n\nWarning signs to watch for:\n\n1. Unexpected password reset emails you didn't request\n2. Login notifications from unfamiliar locations or devices\n3. Contacts reporting strange messages from your account\n4. Files you don't recognize in your cloud storage\n5. Unfamiliar applications in your account's connected apps list\n6. Security settings that have been changed without your knowledge\n7. Billing charges or transactions you didn't authorize\n8. Your account is locked and you're not sure why\n9. Emails marked as read that you haven't opened\n10. Two-factor authentication codes arriving that you didn't request\n\nImmediate steps if you suspect compromise:\n• Change your password immediately from a trusted device\n• Revoke all active sessions\n• Enable MFA if not already active\n• Review and remove unauthorized connected apps\n• Notify your IT security team",
        },
        {
          title: "Understanding Multi-Factor Authentication",
          excerpt: "A password alone is no longer enough. MFA adds a critical second layer of security — and it's easier to set up than you think.",
          readTime: "5",
          tags: ["MFA", "Identity Security"],
          content: "Multi-Factor Authentication (MFA) requires users to verify their identity using two or more independent factors before gaining access. Even if an attacker steals your password, MFA blocks them from proceeding without the second factor.\n\nThe three categories of authentication factors:\n\n1. Something you KNOW — Password, PIN, security question\n2. Something you HAVE — Authenticator app, SMS code, hardware token (YubiKey)\n3. Something you ARE — Fingerprint, face recognition, retina scan\n\nMFA types ranked by security:\n• Authenticator apps (Google Authenticator, Microsoft Authenticator) — Very Secure\n• SMS codes — Moderate (vulnerable to SIM swapping)\n• Hardware tokens — Most Secure for high-risk accounts\n• Email codes — Least Secure (if email itself is compromised)\n\nImplementation tip: Enable MFA first on your highest-risk accounts — email, cloud storage, banking, and VPN — then expand from there. Most platforms make it a 3-minute setup.",
        },
        {
          title: "The Human Firewall: Your Role in Cybersecurity",
          excerpt: "Technology can only go so far. Discover how every individual in an organization is a critical line of defense against cyber threats.",
          readTime: "6",
          tags: ["Awareness", "Culture"],
          content: "Firewalls, antivirus software, and intrusion detection systems are powerful tools — but they all have blind spots. The human element remains the most targeted attack surface, and the most valuable line of defense.\n\nWhat the human firewall means in practice:\n\nEvery employee who:\n• Pauses before clicking a suspicious link\n• Challenges an unusual request for access or information\n• Reports a strange email rather than ignoring it\n• Uses a strong, unique password\n• Locks their screen when stepping away\n\n...is actively stopping potential breaches.\n\nBuilding your human firewall:\n\n• Stay informed: Security threats evolve rapidly. Regular awareness training keeps you ahead.\n• Trust your instincts: If something feels wrong, it probably is. Report it.\n• Create a reporting culture: Encourage colleagues to report incidents without fear of blame.\n• Practice safe habits consistently: Security is not a one-time event — it's a daily discipline.\n\nRemember: Attackers study organizational behavior. Your consistent, security-conscious actions make their job significantly harder.",
        },
        {
          title: "Remote Work Security: Protecting the Home Office",
          excerpt: "Working from home introduces unique security challenges. Here's a practical guide to securing your remote work environment.",
          readTime: "5",
          tags: ["Remote Work", "Endpoint Security"],
          content: "The rise of remote work has dramatically expanded the organizational attack surface. Home networks, personal devices, and relaxed environments create opportunities that attackers actively exploit.\n\nCore remote work security principles:\n\n1. Network Security\n• Use your organization's VPN for all work activity\n• Secure your home Wi-Fi with WPA3 encryption and a strong, unique password\n• Change the default admin credentials on your router\n• Consider a separate network for work devices\n\n2. Device Security\n• Keep operating systems and software updated — updates patch known vulnerabilities\n• Use organization-managed devices when possible\n• Enable full-disk encryption\n• Use a webcam cover when not in video calls\n\n3. Physical Environment\n• Position your screen so it's not visible to others\n• Use a privacy screen filter in shared spaces\n• Secure physical documents containing sensitive information\n• Shred confidential papers rather than discarding them\n\n4. Behavioral Habits\n• Separate personal and work activities on distinct devices or profiles\n• Log out of work systems when finished\n• Be cautious on public Wi-Fi — use VPN or mobile hotspot instead",
        },
      ],
      videos: [
        {
          title: "Introduction to Cybersecurity Awareness",
          duration: "3:24",
          desc: "A beginner-friendly overview of why cybersecurity awareness matters and what every employee should know to stay protected.",
          tags: ["Beginner", "Awareness"],
          img: "video-thumb-1.png",
          embed: null,
        },
        {
          title: "How Phishing Attacks Work",
          duration: "4:10",
          desc: "A visual walkthrough of a real phishing attack — from the attacker's perspective. Understand how they craft convincing lures and how you can spot them.",
          tags: ["Phishing", "Email Threats"],
          img: "video-thumb-2.png",
          embed: null,
        },
        {
          title: "Password Security & MFA",
          duration: "5:05",
          desc: "Everything you need to know about creating strong passwords and enabling multi-factor authentication on your most critical accounts.",
          tags: ["Passwords", "MFA"],
          img: "poster-password.png",
          embed: null,
        },
        {
          title: "Secure Remote Work Practices",
          duration: "6:20",
          desc: "Practical guidance for maintaining security while working from home — covering VPN usage, secure Wi-Fi, and protecting sensitive data outside the office.",
          tags: ["Remote Work", "Best Practices"],
          img: "poster-device.png",
          embed: null,
        },
      ],
      compliance: [
        {
          title: "NCA Essential Cybersecurity Controls (ECC)",
          excerpt: "An overview of Saudi Arabia's National Cybersecurity Authority ECC framework — what it covers, who it applies to, and how to achieve compliance.",
          tags: ["NCA", "Saudi Arabia", "Framework"],
          img: "compliance-nca.png",
          content: "The National Cybersecurity Authority (NCA) Essential Cybersecurity Controls (ECC-1:2018) is the primary cybersecurity regulatory framework for government entities and critical infrastructure in the Kingdom of Saudi Arabia.\n\nScope and applicability:\nThe ECC applies to all government agencies, semi-government entities, and critical national infrastructure organizations operating in Saudi Arabia.\n\nFive control domains:\n1. Cybersecurity Governance — Policies, roles, responsibilities, and oversight\n2. Cybersecurity Defense — Technical and procedural controls to protect systems\n3. Cybersecurity Resilience — Business continuity and disaster recovery capabilities\n4. Third-Party Cybersecurity — Managing supplier and vendor risk\n5. Industrial Control Systems — Protection for OT and SCADA environments\n\nCompliance approach:\n• Conduct a gap assessment against the 114 main controls\n• Prioritize controls based on risk level and operational impact\n• Document policies, procedures, and evidence of implementation\n• Prepare for NCA audits with comprehensive compliance records\n\nFor tailored guidance on achieving ECC compliance, contact our GRC advisory team.",
        },
        {
          title: "ISO 27001: Information Security Management",
          excerpt: "ISO 27001 is the international gold standard for information security management systems (ISMS). Learn the essentials and what certification means for your organization.",
          tags: ["ISO 27001", "ISMS", "International"],
          img: "compliance-iso.png",
          content: "ISO/IEC 27001 is the internationally recognized standard for establishing, implementing, maintaining, and continually improving an Information Security Management System (ISMS).\n\nWhy ISO 27001 matters:\n• Demonstrates to clients and partners that you take information security seriously\n• Provides a systematic framework for managing sensitive information\n• Required or preferred by many enterprise procurement processes\n• Reduces the risk and cost of data breaches through proactive controls\n\nKey components of ISO 27001:\n\n1. Context of the organization — Understanding internal/external issues and interested parties\n2. Leadership — Management commitment and security policy\n3. Planning — Risk assessment, risk treatment, and security objectives\n4. Support — Resources, competence, awareness, communication\n5. Operation — Implementing risk treatment plans and security controls (Annex A)\n6. Performance evaluation — Monitoring, measurement, internal audit\n7. Improvement — Continual improvement, nonconformity management\n\nAnnex A Controls (2022 revision):\nISO 27001:2022 includes 93 controls across 4 themes: Organizational, People, Physical, and Technological.\n\nPath to certification:\n• Implement the ISMS across your organization\n• Conduct an internal audit\n• Stage 1 audit: Documentation review by certification body\n• Stage 2 audit: On-site implementation assessment\n• Receive certification (valid 3 years, with annual surveillance audits)",
        },
        {
          title: "Personal Data Protection Law (PDPL) Guide",
          excerpt: "Saudi Arabia's PDPL governs how personal data is collected, processed, and stored. This guide explains the key obligations for organizations.",
          tags: ["PDPL", "Data Privacy", "Saudi Arabia"],
          img: "compliance-nca.png",
          content: "The Saudi Personal Data Protection Law (PDPL), issued by Royal Decree M/19 and effective from September 2023, establishes comprehensive requirements for the processing of personal data of Saudi residents.\n\nCore principles:\n• Lawfulness: Personal data may only be processed with a legitimate basis\n• Purpose limitation: Data collected for one purpose cannot be used for another\n• Data minimization: Only collect data that is necessary\n• Accuracy: Ensure data is kept up to date\n• Storage limitation: Retain data only as long as necessary\n• Security: Implement appropriate technical and organizational measures\n\nKey obligations for organizations:\n1. Establish a legal basis for processing (consent, contract, legal obligation, or legitimate interest)\n2. Provide clear privacy notices to data subjects\n3. Respond to data subject rights requests (access, correction, deletion, portability)\n4. Implement a data breach notification process\n5. Conduct Privacy Impact Assessments for high-risk processing\n6. Appoint a Data Protection Officer (DPO) if required\n\nSanctions:\nNon-compliance can result in fines up to SAR 5 million, and up to SAR 10 million for repeated violations.\n\nFor PDPL compliance support and gap assessments, reach out to our advisory team.",
        },
        {
          title: "Cyber Risk Assessment Fundamentals",
          excerpt: "A practical guide to conducting your first cyber risk assessment — identifying assets, threats, vulnerabilities, and implementing proportionate controls.",
          tags: ["Risk Management", "GRC"],
          img: "compliance-iso.png",
          content: "A cyber risk assessment is the foundation of any effective cybersecurity program. It identifies what you have (assets), what could go wrong (threats and vulnerabilities), how bad it could be (impact), and how likely it is (likelihood).\n\nThe risk assessment process:\n\nStep 1: Asset Inventory\n• Identify all information assets — systems, data, processes, personnel\n• Classify assets by criticality and sensitivity\n• Document asset owners and custodians\n\nStep 2: Threat Identification\n• Identify relevant threat actors (external attackers, insiders, natural events)\n• Use threat intelligence sources to understand current threat landscape\n• Map threats to specific assets\n\nStep 3: Vulnerability Assessment\n• Technical scanning: Automated tools identify software vulnerabilities\n• Process review: Interview stakeholders to find procedural gaps\n• Physical inspection: Assess physical security controls\n\nStep 4: Risk Calculation\nRisk = Likelihood × Impact\n• Rate each combination of threat + vulnerability on a scale (e.g., 1–5)\n• Multiply to get a risk score\n• Prioritize by score for treatment\n\nStep 5: Risk Treatment\n• Mitigate: Implement controls to reduce likelihood or impact\n• Transfer: Cyber insurance, outsourcing\n• Accept: Formally acknowledge and document residual risk\n• Avoid: Discontinue the activity generating the risk\n\nStep 6: Review and Update\nRisk assessments are not one-time exercises. Review annually and after significant changes to systems, threats, or business operations.",
        },
      ],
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
      close: "Close",
      minRead: "min read",
      articles: [
        {
          tag: "Compliance",
          readTime: "7",
          excerpt: "Many organizations confuse compliance with security. Reaching true cyber maturity means going beyond checkboxes — building resilient, adaptive defenses while keeping regulatory alignment intact.",
          intro: "In the evolving cybersecurity landscape, organizations often find themselves caught between two competing pressures: the urgency to mature their security capabilities, and the obligation to maintain regulatory compliance. While these goals are complementary, they frequently feel at odds — especially when resources are limited and timelines are tight.",
          sections: [
            {
              heading: "Compliance Is the Floor, Not the Ceiling",
              body: "Regulatory frameworks such as the National Cybersecurity Authority's Essential Cybersecurity Controls (ECC), ISO 27001, and NIST CSF establish a critical baseline. However, compliance alone does not mean your organization is secure. A business can pass every audit and still be breached the following morning if it has no threat detection capability, no incident response plan, and no security culture.\n\nThe mindset shift required is simple but profound: treat compliance as the minimum acceptable standard, not the ultimate destination.",
            },
            {
              heading: "Understanding Cyber Maturity Models",
              body: "Cyber maturity frameworks — such as the Cybersecurity Maturity Model Certification (CMMC), C2M2, or Saudi Arabia's own NCSC maturity scales — help organizations benchmark their current capabilities across domains like identity management, threat detection, response, and recovery.\n\nMoving from Level 1 (Initial/Ad Hoc) to Level 3 (Defined and Managed) requires intentional investment in people, processes, and technology. Organizations at higher maturity levels don't just react to threats — they anticipate and contain them before damage occurs.",
            },
            {
              heading: "How to Advance Without Losing Compliance Alignment",
              body: "The key is to map maturity improvements directly to compliance requirements, so each capability investment simultaneously advances both goals. For example:\n\n• Implementing a Security Operations Center (SOC) satisfies logging and monitoring controls in most frameworks while dramatically improving your detection posture.\n\n• Running regular security awareness training fulfills human factor controls and builds a culture of vigilance.\n\n• Conducting annual penetration testing exceeds the minimum audit requirement while revealing real gaps that compliance checklists miss.\n\nWhen maturity investments are framed as compliance evidence, they become easier to justify to leadership and auditors alike.",
            },
            {
              heading: "Practical Steps to Get Started",
              body: "1. Conduct a gap assessment against your primary compliance framework.\n2. Score your current maturity level across each domain using an established model.\n3. Identify high-impact, low-effort improvements that close both maturity and compliance gaps.\n4. Build a 12–24 month roadmap with measurable milestones.\n5. Revisit and recalibrate every six months — the threat landscape changes, and so should your plan.",
            },
            {
              heading: "The Risk of Compliance Theater",
              body: "Organizations that focus exclusively on passing audits often engage in what security professionals call 'compliance theater' — activities that look good on paper but do little to reduce actual risk. This creates a false sense of security, leaving organizations exposed to modern threats that compliance frameworks were not designed to catch in real time.\n\nTrue cyber maturity means your defenses work on a Tuesday afternoon when no auditor is watching. Building that kind of security posture requires vision, leadership commitment, and a culture that values protection over paperwork.",
            },
          ],
          conclusion: "Raising cyber maturity and maintaining compliance are not competing priorities — they are two sides of the same coin. Organizations that understand this build defenses that satisfy regulators and resist real attackers. Start with your compliance baseline, then build upward with intent.",
        },
        {
          tag: "Culture",
          readTime: "6",
          excerpt: "Digital transformation is reshaping how organizations operate — but speed without security awareness can introduce serious vulnerabilities. Building a digitally aware culture is the cornerstone of safe transformation.",
          intro: "Digital transformation — the adoption of cloud services, remote work, AI-powered tools, and connected systems — has accelerated across every sector. But transformation at speed, without a corresponding investment in cybersecurity culture, opens doors that attackers are eager to walk through.",
          sections: [
            {
              heading: "Why Culture Is the Root Cause of Most Breaches",
              body: "Industry studies consistently show that over 80% of successful cyberattacks involve a human element — phishing emails clicked, weak passwords reused, USB drives inserted, or sensitive files shared carelessly. Technology can reduce the attack surface, but it cannot eliminate human error.\n\nA digitally aware culture — where every employee understands their role in protecting the organization — is the most durable line of defense. It doesn't expire with a software update. It scales with your workforce.",
            },
            {
              heading: "Transformation Introduces New Risk Vectors",
              body: "Each new digital tool, platform, or workflow creates potential entry points for attackers. Common risks introduced during transformation include:\n\n• Shadow IT: employees using unauthorized apps that bypass security controls.\n\n• Cloud misconfigurations: poorly configured storage buckets or access permissions exposing sensitive data.\n\n• Third-party integrations: vendors and partners with insufficient security standards connecting to your systems.\n\n• Remote work sprawl: home networks, personal devices, and VPN fatigue increasing endpoint risk.\n\nNone of these risks can be fully addressed by technology alone. They require people who understand what safe behavior looks like in each context.",
            },
            {
              heading: "Building Security into the Transformation Journey",
              body: "Security must be embedded into transformation projects from day one — not bolted on at the end. This means:\n\n• Including security requirements in every new system procurement.\n\n• Assigning a security champion within each transformation workstream.\n\n• Conducting security impact assessments before deploying new tools.\n\n• Training users on new platforms before rollout, covering both functionality and security best practices.\n\nWhen security is part of the design, it is far less disruptive and far more effective.",
            },
            {
              heading: "What a Digitally Aware Culture Looks Like",
              body: "A digitally aware culture is characterized by behaviors, not policies:\n\n• Employees pause before clicking links or opening attachments.\n\n• Staff report suspicious activity without fear of blame.\n\n• Leaders model good security hygiene — using MFA, locking screens, and speaking about security openly.\n\n• Security awareness is ongoing, not a once-a-year checkbox exercise.\n\nOrganizations that reach this level of cultural maturity experience fewer incidents, faster response times, and lower breach costs.",
            },
            {
              heading: "Measuring Cultural Maturity",
              body: "Culture is difficult to quantify, but not impossible to measure. Useful indicators include:\n\n• Phishing simulation click rates over time (they should decrease).\n\n• Number of security incidents voluntarily reported by employees.\n\n• Results of quarterly security awareness assessments.\n\n• Feedback from security training — are employees engaged, or just complying?\n\nTracking these metrics over a 12–18 month period reveals whether your culture is genuinely improving or merely going through the motions.",
            },
          ],
          conclusion: "Safe digital transformation is not about slowing down — it is about ensuring that every step forward is taken with awareness. Invest in your people as much as your technology, and you will build an organization that can grow confidently in the digital age.",
        },
      ],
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
      all: "الكل",
      viewPoster: "عرض البوستر",
      readArticle: "اقرأ المقال",
      watchVideo: "شاهد الفيديو",
      download: "تحميل",
      minutes: "د",
      close: "إغلاق",
      posters: [
        {
          title: "فكّر قبل أن تنقر",
          desc: "تعرّف على رسائل التصيّد الاحتيالي والروابط المشبوهة قبل اتخاذ أي إجراء. يسلّط هذا البوستر الضوء على أبرز علامات محاولات التصيّد.",
          tags: ["تصيّد احتيالي", "أمن البريد الإلكتروني"],
          img: "poster-phishing.png",
          content: "تمثّل هجمات التصيّد الاحتيالي أكثر من 36٪ من جميع انتهاكات البيانات. يصمّم المهاجمون رسائل بريد إلكتروني مقنعة تحاكي العلامات التجارية الموثوقة — البنوك والجهات الحكومية وحتى قسم تقنية المعلومات لديك.\n\nعلامات التحذير الرئيسية:\n• لغة استعجالية تطلب اتخاذ إجراء فوري\n• عنوان بريد المرسل لا يتطابق مع النطاق الرسمي\n• تحيات عامة مثل 'عميلنا العزيز'\n• روابط تكشف عند التمرير عليها عن عناوين URL غير متوقعة\n• طلبات بكلمات المرور أو المعلومات الحساسة\n\nالقاعدة الذهبية: عند الشك، اتصل هاتفيًا وتحقق مباشرةً من المرسل قبل النقر على أي شيء.",
        },
        {
          title: "كلمة مرور قوية = درع قوي",
          desc: "كلمة مرورك هي خط دفاعك الأول. تعلّم كيف تُنشئ كلمات مرور لا تُنسى وشبه مستحيلة الاختراق.",
          tags: ["كلمات المرور", "التحكم في الوصول"],
          img: "poster-password.png",
          content: "كلمة المرور القوية هي دفاعك الأساسي — والأكثر أهمية. ومع ذلك تُظهر الدراسات أن '123456' و'password' لا تزالان من أكثر كلمات المرور شيوعًا في العالم.\n\nما يجعل كلمة المرور قوية:\n• 12 حرفًا على الأقل\n• مزيج من الأحرف الكبيرة والصغيرة والأرقام والرموز\n• لا معلومات شخصية (الاسم، تاريخ الميلاد، اسم الحيوان الأليف)\n• فريدة لكل حساب — لا تُعيد استخدام كلمات المرور\n\nأفضل ممارسة: استخدم مدير كلمات مرور موثوق لتوليد كلمات مرور فريدة لكل حساب وتخزينها. فعّل المصادقة متعددة العوامل (MFA) في كل مكان متاح — فهي تمنع 99.9٪ من الهجمات الآلية حتى إذا اختُرقت كلمة مرورك.",
        },
        {
          title: "أغلق جهازك",
          desc: "الجهاز غير المقفل هو باب مفتوح. تأمين شاشتك عند الابتعاد يستغرق ثوانٍ ويمنع انتهاكات خطيرة.",
          tags: ["أمن الأجهزة", "الأمن المادي"],
          img: "poster-device.png",
          content: "الأمن المادي هو الجانب الأكثر إغفالًا في الأمن السيبراني. جهاز غير مراقب وغير مقفل — حتى لخمس دقائق — هو كل ما يحتاجه المهاجم.\n\nعادات بسيطة تُحدث فرقًا كبيرًا:\n• اقفل شاشتك عند الابتعاد (ويندوز: Win+L، ماك: Ctrl+Cmd+Q)\n• فعّل قفل الشاشة التلقائي بعد 2-5 دقائق من عدم النشاط\n• لا تترك أجهزتك دون مراقبة في الأماكن العامة\n• استخدم المصادقة البيومترية (بصمة الإصبع أو التعرف على الوجه) للقفل الآمن السريع\n• شفّر تخزين جهازك لحماية البيانات إذا فُقد الجهاز أو سُرق\n\nتذكر: معظم الحوادث الأمنية الداخلية تكون انتهازية. الشاشة المقفلة تزيل الفرصة.",
        },
        {
          title: "احذر الهندسة الاجتماعية",
          desc: "يستغل المهاجمون ثقة الإنسان لا التقنية فحسب. تعلّم كيف تتعرف على أساليب التلاعب المستخدمة لاستخراج المعلومات الحساسة.",
          tags: ["الهندسة الاجتماعية", "المخاطر البشرية"],
          img: "poster-social.png",
          content: "الهندسة الاجتماعية هي فن التلاعب بالناس لإفصاحهم عن معلومات سرية أو تنفيذ إجراءات تُضرّ بالأمن. على عكس الاختراق التقني، تستغل علم النفس البشري.\n\nأساليب الهندسة الاجتماعية الشائعة:\n• التمثيل بحجة: ينتحل المهاجم صفة زميل أو دعم تقني أو مورد لاستخراج معلومات\n• الإغراء: ترك وحدات USB أو أجهزة في الأماكن العامة أملًا في أن يوصلها أحد\n• التصيّد الصوتي: مكالمات هاتفية تنتحل صفة أقسام تقنية المعلومات أو المدراء\n• التبعية: اتباع موظفين مصرح لهم عبر أبواب آمنة\n\nكيف تحمي نفسك:\n• تحقق دائمًا من الهوية قبل مشاركة المعلومات الحساسة — عبر قناة رسمية، وليس تلك التي يوفرها الطالب\n• كن حذرًا من الطلبات غير المرغوب فيها، خاصة الاستعجالية\n• بلّغ فريق أمنك فورًا عن أي تفاعلات مشبوهة",
        },
      ],
      articles: [
        {
          title: "10 علامات تدل على أن حسابك قد يكون مخترقًا",
          excerpt: "نشاط دخول غريب، وإعادة تعيين كلمات مرور غير متوقعة، وأجهزة غير مألوفة — إليك العلامات الواضحة التي قد تدل على وصول شخص آخر إلى حسابك.",
          readTime: "4",
          tags: ["أمن الحسابات", "الاستجابة للحوادث"],
          content: "غالبًا ما يمر اختراق الحسابات دون أن يُلاحَظ لأسابيع. يتحرك المهاجمون بهدوء في العادة — يجمعون البيانات ويُثبّتون وجودهم أو يهيّئون لهجوم أكبر.\n\nعلامات تحذيرية يجب مراقبتها:\n\n1. رسائل إعادة تعيين كلمة مرور لم تطلبها\n2. إشعارات دخول من مواقع أو أجهزة غير مألوفة\n3. جهات اتصال تبلّغ عن رسائل غريبة من حسابك\n4. ملفات لا تتعرف عليها في مساحة التخزين السحابي\n5. تطبيقات غير مألوفة في قائمة التطبيقات المتصلة بحسابك\n6. إعدادات أمان تغيّرت دون علمك\n7. مدفوعات أو معاملات لم تأذن بها\n8. حسابك مقفل ولا تعرف السبب\n9. رسائل بريد إلكتروني مُعلَّمة كمقروءة لم تفتحها\n10. رموز المصادقة الثنائية تصل دون أن تطلبها\n\nخطوات فورية إذا اشتبهت بالاختراق:\n• غيّر كلمة مرورك فورًا من جهاز موثوق\n• ألغِ جميع الجلسات النشطة\n• فعّل المصادقة متعددة العوامل إن لم تكن مفعّلة\n• راجع التطبيقات المتصلة وأزل غير المصرح بها\n• أبلغ فريق أمن المعلومات لديك",
        },
        {
          title: "فهم المصادقة متعددة العوامل",
          excerpt: "كلمة المرور وحدها لم تعد كافية. تُضيف MFA طبقة ثانية حيوية من الأمان — وهي أسهل في الإعداد مما تتوقع.",
          readTime: "5",
          tags: ["المصادقة", "أمن الهوية"],
          content: "تتطلب المصادقة متعددة العوامل (MFA) من المستخدمين التحقق من هويتهم باستخدام عاملين مستقلين أو أكثر قبل الوصول. حتى إذا سرق مهاجم كلمة مرورك، تمنعه MFA من المضي قدمًا دون العامل الثاني.\n\nفئات عوامل المصادقة الثلاث:\n\n1. شيء تعرفه — كلمة المرور، الرقم السري، سؤال الأمان\n2. شيء تملكه — تطبيق المصادقة، رمز SMS، مفتاح مادي (YubiKey)\n3. شيء أنت عليه — بصمة الإصبع، التعرف على الوجه، مسح الشبكية\n\nأنواع MFA مصنّفة حسب الأمان:\n• تطبيقات المصادقة (Google Authenticator, Microsoft Authenticator) — آمنة جدًا\n• رموز SMS — متوسطة (عرضة لاختطاف شريحة SIM)\n• مفاتيح المادية — الأكثر أمانًا للحسابات عالية المخاطر\n• رموز البريد الإلكتروني — الأقل أمانًا (إذا اختُرق البريد نفسه)\n\nnصيحة تطبيقية: فعّل MFA أولًا على حساباتك الأعلى خطورة — البريد الإلكتروني والتخزين السحابي والخدمات البنكية والشبكة الافتراضية الخاصة — ثم وسّع نطاق التطبيق. معظم المنصات تجعل الإعداد يستغرق 3 دقائق.",
        },
        {
          title: "جدار الحماية البشري: دورك في الأمن السيبراني",
          excerpt: "التقنية وحدها لها حدودها. اكتشف كيف يُمثّل كل فرد في المنظمة خطًا دفاعيًا حيويًا ضد التهديدات السيبرانية.",
          readTime: "6",
          tags: ["التوعية", "الثقافة"],
          content: "جدران الحماية وبرامج مكافحة الفيروسات وأنظمة كشف التسلل أدوات قوية — لكنها جميعًا لها نقاط عمياء. يظل العنصر البشري سطح الهجوم الأكثر استهدافًا، والأكثر قيمةً كخط دفاع.\n\nما يعنيه جدار الحماية البشري عمليًا:\n\nكل موظف يتوقف قبل النقر على رابط مشبوه، أو يتحدى طلبًا غير عادي للوصول أو المعلومات، أو يُبلّغ عن بريد إلكتروني غريب بدلًا من تجاهله، أو يستخدم كلمة مرور قوية وفريدة، أو يقفل شاشته عند الابتعاد — يوقف بشكل فعّال انتهاكات محتملة.\n\nبناء جدار الحماية البشري لديك:\n\n• ابقَ مطّلعًا: التهديدات الأمنية تتطور بسرعة. التدريب المنتظم على التوعية يُبقيك في الصدارة.\n• ثق بحدسك: إذا بدا شيء خاطئًا، فغالبًا ما يكون كذلك. بلّغ عنه.\n• أنشئ ثقافة الإبلاغ: شجّع الزملاء على الإبلاغ عن الحوادث دون خوف من اللوم.\n• مارس العادات الآمنة باستمرار: الأمن ليس حدثًا مرة واحدة — إنه انضباط يومي.\n\nتذكر: يدرس المهاجمون السلوك المؤسسي. أفعالك المتسقة والواعية أمنيًا تجعل عملهم أصعب بكثير.",
        },
        {
          title: "أمن العمل عن بُعد: حماية مكتب المنزل",
          excerpt: "يُدخل العمل من المنزل تحديات أمنية فريدة. دليل عملي لتأمين بيئة عملك عن بُعد.",
          readTime: "5",
          tags: ["العمل عن بُعد", "أمن نقاط النهاية"],
          content: "أدى انتشار العمل عن بُعد إلى توسيع سطح الهجوم المؤسسي بشكل كبير. الشبكات المنزلية والأجهزة الشخصية والبيئات المريحة تخلق فرصًا يستغلها المهاجمون بنشاط.\n\nمبادئ أمن العمل عن بُعد الأساسية:\n\n1. أمن الشبكة\n• استخدم الشبكة الافتراضية الخاصة (VPN) لمؤسستك في جميع أنشطة العمل\n• أمّن شبكة Wi-Fi المنزلية بتشفير WPA3 وكلمة مرور قوية وفريدة\n• غيّر بيانات اعتماد المشرف الافتراضية على جهاز التوجيه\n• فكّر في شبكة منفصلة لأجهزة العمل\n\n2. أمن الجهاز\n• حافظ على تحديث أنظمة التشغيل والبرامج — التحديثات تُصحّح الثغرات المعروفة\n• استخدم الأجهزة التي تديرها المنظمة عند الإمكان\n• فعّل تشفير القرص الكامل\n• استخدم غطاء كاميرا الويب عند عدم الاتصال بمكالمات الفيديو\n\n3. البيئة المادية\n• ضع شاشتك بحيث لا يراها الآخرون\n• استخدم فلتر شاشة الخصوصية في المساحات المشتركة\n• أمّن المستندات المادية التي تحتوي على معلومات حساسة\n• مزّق الأوراق السرية بدلًا من التخلص منها\n\n4. العادات السلوكية\n• افصل بين الأنشطة الشخصية ومهام العمل على أجهزة أو ملفات تعريف مختلفة\n• سجّل الخروج من أنظمة العمل عند الانتهاء\n• كن حذرًا على شبكات Wi-Fi العامة — استخدم VPN أو نقطة الاتصال المحمولة بدلًا منها",
        },
      ],
      videos: [
        {
          title: "مقدمة في التوعية بالأمن السيبراني",
          duration: "3:24",
          desc: "نظرة عامة للمبتدئين حول أهمية التوعية بالأمن السيبراني وما يجب على كل موظف معرفته للبقاء محميًا.",
          tags: ["للمبتدئين", "توعية"],
          img: "video-thumb-1.png",
          embed: null,
        },
        {
          title: "كيف تعمل هجمات التصيّد الاحتيالي",
          duration: "4:10",
          desc: "جولة مرئية في هجوم تصيّد احتيالي حقيقي — من منظور المهاجم. افهم كيف يصنعون الطُّعم المقنع وكيف يمكنك اكتشافه.",
          tags: ["تصيّد احتيالي", "تهديدات البريد"],
          img: "video-thumb-2.png",
          embed: null,
        },
        {
          title: "أمن كلمات المرور والمصادقة متعددة العوامل",
          duration: "5:05",
          desc: "كل ما تحتاج معرفته حول إنشاء كلمات مرور قوية وتفعيل المصادقة متعددة العوامل على أهم حساباتك.",
          tags: ["كلمات المرور", "المصادقة"],
          img: "poster-password.png",
          embed: null,
        },
        {
          title: "ممارسات العمل عن بُعد الآمن",
          duration: "6:20",
          desc: "إرشادات عملية للحفاظ على الأمن أثناء العمل من المنزل — تشمل استخدام VPN وتأمين Wi-Fi وحماية البيانات الحساسة.",
          tags: ["العمل عن بُعد", "أفضل الممارسات"],
          img: "poster-device.png",
          embed: null,
        },
      ],
      compliance: [
        {
          title: "الضوابط الأساسية للأمن السيبراني (ECC)",
          excerpt: "نظرة عامة على إطار هيئة الأمن السيبراني الوطنية (NCA) ECC — ما الذي يشمله، ومن ينطبق عليه، وكيفية تحقيق الامتثال.",
          tags: ["هيئة الأمن السيبراني", "المملكة العربية السعودية", "الإطار التنظيمي"],
          img: "compliance-nca.png",
          content: "الضوابط الأساسية للأمن السيبراني (ECC-1:2018) الصادرة عن هيئة الأمن السيبراني الوطنية هي الإطار التنظيمي الأساسي للأمن السيبراني للجهات الحكومية والبنية التحتية الحيوية في المملكة العربية السعودية.\n\nالنطاق والتطبيق:\nتنطبق ECC على جميع الجهات الحكومية والجهات شبه الحكومية ومنظمات البنية التحتية الحيوية الوطنية العاملة في المملكة.\n\nخمسة مجالات تحكّم:\n1. حوكمة الأمن السيبراني — السياسات والأدوار والمسؤوليات والإشراف\n2. الدفاع السيبراني — الضوابط التقنية والإجرائية لحماية الأنظمة\n3. المرونة السيبرانية — قدرات استمرارية الأعمال والتعافي من الكوارث\n4. أمن الأطراف الثالثة — إدارة مخاطر الموردين والشركاء\n5. أنظمة التحكم الصناعي — حماية بيئات OT وSCADA\n\nنهج الامتثال:\n• إجراء تقييم الفجوات مقابل 114 ضابطًا رئيسيًا\n• ترتيب الضوابط حسب مستوى المخاطرة والأثر التشغيلي\n• توثيق السياسات والإجراءات وأدلة التطبيق\n• الاستعداد لتدقيق هيئة الأمن السيبراني بسجلات امتثال شاملة",
        },
        {
          title: "إيزو 27001: إدارة أمن المعلومات",
          excerpt: "إيزو 27001 هو المعيار الدولي الذهبي لأنظمة إدارة أمن المعلومات (ISMS). تعرّف على الأساسيات وما تعنيه الشهادة لمؤسستك.",
          tags: ["إيزو 27001", "ISMS", "دولي"],
          img: "compliance-iso.png",
          content: "ISO/IEC 27001 هو المعيار المعترف به دوليًا لإنشاء نظام إدارة أمن المعلومات (ISMS) وتنفيذه والحفاظ عليه وتحسينه باستمرار.\n\nلماذا يهم إيزو 27001:\n• يُثبت للعملاء والشركاء أنك تأخذ أمن المعلومات بجدية\n• يوفر إطارًا منهجيًا لإدارة المعلومات الحساسة\n• مطلوب أو مُفضَّل في كثير من عمليات المشتريات المؤسسية\n• يُقلّل مخاطر وتكاليف انتهاكات البيانات من خلال الضوابط الاستباقية\n\nمكوّنات إيزو 27001 الرئيسية:\n1. سياق المنظمة — فهم القضايا الداخلية والخارجية والأطراف المعنية\n2. القيادة — التزام الإدارة وسياسة الأمن\n3. التخطيط — تقييم المخاطر ومعالجتها وأهداف الأمن\n4. الدعم — الموارد والكفاءة والتوعية والتواصل\n5. التشغيل — تنفيذ خطط معالجة المخاطر وضوابط الأمن (الملحق A)\n6. تقييم الأداء — المراقبة والقياس والتدقيق الداخلي\n7. التحسين — التحسين المستمر وإدارة عدم المطابقة",
        },
        {
          title: "دليل نظام حماية البيانات الشخصية (PDPL)",
          excerpt: "يُنظّم نظام PDPL السعودي كيفية جمع البيانات الشخصية ومعالجتها وتخزينها. يشرح هذا الدليل الالتزامات الرئيسية للمنظمات.",
          tags: ["PDPL", "خصوصية البيانات", "المملكة العربية السعودية"],
          img: "compliance-nca.png",
          content: "نظام حماية البيانات الشخصية السعودي (PDPL)، الصادر بالمرسوم الملكي م/19 والنافذ من سبتمبر 2023، يُرسي متطلبات شاملة لمعالجة البيانات الشخصية للمقيمين في المملكة.\n\nالمبادئ الأساسية:\n• المشروعية: لا يجوز معالجة البيانات الشخصية إلا بأساس مشروع\n• تحديد الغرض: البيانات المجمّعة لغرض ما لا يمكن استخدامها لغرض آخر\n• تقليل البيانات: جمع البيانات الضرورية فحسب\n• الدقة: ضمان تحديث البيانات باستمرار\n• تحديد مدة الاحتفاظ: الاحتفاظ بالبيانات فقط بالقدر الضروري\n• الأمن: تطبيق التدابير التقنية والتنظيمية الملائمة\n\nالالتزامات الرئيسية للمنظمات:\n1. وضع أساس قانوني للمعالجة (موافقة، عقد، التزام قانوني، أو مصلحة مشروعة)\n2. تقديم إشعارات خصوصية واضحة لأصحاب البيانات\n3. الاستجابة لطلبات حقوق أصحاب البيانات (الوصول، التصحيح، الحذف، النقل)\n4. تطبيق عملية إخطار بانتهاكات البيانات\n5. إجراء تقييمات أثر الخصوصية للمعالجة عالية المخاطر\n6. تعيين مسؤول حماية البيانات (DPO) عند الاقتضاء\n\nالعقوبات:\nيمكن أن يؤدي عدم الامتثال إلى غرامات تصل إلى 5 ملايين ريال، وحتى 10 ملايين ريال للمخالفات المتكررة.",
        },
        {
          title: "أساسيات تقييم مخاطر الأمن السيبراني",
          excerpt: "دليل عملي لإجراء أول تقييم للمخاطر السيبرانية — تحديد الأصول والتهديدات والثغرات وتطبيق ضوابط متناسبة.",
          tags: ["إدارة المخاطر", "الحوكمة"],
          img: "compliance-iso.png",
          content: "تقييم المخاطر السيبرانية هو أساس أي برنامج فعّال للأمن السيبراني. يُحدد ما لديك (الأصول) وما قد يسوء (التهديدات والثغرات) ومدى خطورته (التأثير) واحتماليته (الاحتمالية).\n\nعملية تقييم المخاطر:\n\nالخطوة الأولى: جرد الأصول\n• تحديد جميع أصول المعلومات — الأنظمة والبيانات والعمليات والأفراد\n• تصنيف الأصول حسب الأهمية والحساسية\n• توثيق أصحاب الأصول وحُرّاسها\n\nالخطوة الثانية: تحديد التهديدات\n• تحديد الجهات المُهدِّدة ذات الصلة (مهاجمون خارجيون، مطلعون، أحداث طبيعية)\n• استخدام مصادر استخبارات التهديدات لفهم المشهد الحالي\n• ربط التهديدات بالأصول المحددة\n\nالخطوة الثالثة: تقييم الثغرات\n• الفحص التقني: أدوات آلية تكشف ثغرات البرمجيات\n• مراجعة العمليات: مقابلة أصحاب المصلحة لاكتشاف الفجوات الإجرائية\n• الفحص المادي: تقييم ضوابط الأمن المادي\n\nالخطوة الرابعة: حساب المخاطر\nالمخاطرة = الاحتمالية × التأثير\n• قيّم كل مزيج من التهديد والثغرة على مقياس (مثلًا 1-5)\n• اضرب للحصول على درجة المخاطرة\n• رتّب حسب الدرجة للمعالجة\n\nالخطوة الخامسة: معالجة المخاطر\n• التخفيف: تطبيق الضوابط لتقليل الاحتمالية أو التأثير\n• النقل: التأمين السيبراني، الاستعانة بمصادر خارجية\n• القبول: الإقرار الرسمي بالمخاطرة المتبقية وتوثيقها\n• التجنب: وقف النشاط الذي يُولّد المخاطرة",
        },
      ],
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
      close: "إغلاق",
      minRead: "دقائق قراءة",
      articles: [
        {
          tag: "الامتثال",
          readTime: "٧",
          excerpt: "كثير من المنظمات تخلط بين الامتثال والأمن الفعلي. الوصول إلى النضج السيبراني الحقيقي يعني تجاوز مربعات الاختيار — بناء دفاعات متينة ومتكيفة مع الحفاظ على التوافق التنظيمي.",
          intro: "في المشهد السيبراني المتطور، تجد المنظمات نفسها كثيرًا بين ضغطين متنافسين: الحاجة الملحة لتطوير قدراتها الأمنية، والالتزام بالامتثال التنظيمي. وبينما يكمل هذان الهدفان بعضهما، كثيرًا ما يبدوان متعارضين — خاصة حين تكون الموارد محدودة والجداول الزمنية ضيقة.",
          sections: [
            {
              heading: "الامتثال هو الحد الأدنى، وليس السقف",
              body: "تُرسي الأطر التنظيمية مثل الضوابط الأساسية للأمن السيبراني (ECC) الصادرة عن هيئة الأمن السيبراني الوطني، وإيزو 27001، وإطار NIST CSF خطًا أساسيًا حيويًا. غير أن الامتثال وحده لا يعني أن مؤسستك آمنة. يمكن لشركة أن تجتاز كل عمليات التدقيق وتتعرض للاختراق في اليوم التالي إذا لم يكن لديها قدرة على كشف التهديدات، أو خطة للاستجابة للحوادث، أو ثقافة أمنية.\n\nالتحول الفكري المطلوب بسيط لكنه عميق: تعامل مع الامتثال باعتباره الحد الأدنى المقبول، لا الوجهة النهائية.",
            },
            {
              heading: "فهم نماذج النضج السيبراني",
              body: "تساعد أطر نضج الأمن السيبراني — مثل شهادة نموذج نضج الأمن السيبراني (CMMC)، ونموذج C2M2، ومقاييس النضج الخاصة بالمركز الوطني للأمن السيبراني — المنظماتِ على قياس قدراتها الحالية عبر مجالات مثل إدارة الهوية، وكشف التهديدات، والاستجابة، والتعافي.\n\nالانتقال من المستوى الأول (البدائي/المخصص) إلى المستوى الثالث (المحدد والمُدار) يتطلب استثمارًا مقصودًا في الأفراد والعمليات والتقنية. المنظمات في مستويات النضج الأعلى لا تكتفي بالتفاعل مع التهديدات — بل تستبقها وتحتويها قبل وقوع الضرر.",
            },
            {
              heading: "كيفية التقدم دون فقدان التوافق مع الامتثال",
              body: "المفتاح هو ربط تحسينات النضج بمتطلبات الامتثال مباشرةً، بحيث يُحقق كل استثمار في القدرات هدفَيه في آنٍ واحد. على سبيل المثال:\n\n• إنشاء مركز عمليات الأمن (SOC) يستوفي ضوابط التسجيل والمراقبة في معظم الأطر، ويُحسّن بشكل كبير قدرة الكشف.\n\n• إجراء تدريب منتظم على التوعية الأمنية يُلبي ضوابط العوامل البشرية ويبني ثقافة اليقظة.\n\n• إجراء اختبارات اختراق سنوية يتجاوز الحد الأدنى للتدقيق ويكشف الثغرات الفعلية التي تفوتها قوائم الامتثال.\n\nعندما تُصاغ استثمارات النضج باعتبارها أدلةً على الامتثال، يصبح تبريرها للقيادة والمدققين أيسر بكثير.",
            },
            {
              heading: "خطوات عملية للبدء",
              body: "١. أجرِ تقييم الفجوات مقارنةً بإطار الامتثال الرئيسي لمؤسستك.\n٢. قيّم مستوى نضجك الحالي عبر كل نطاق باستخدام نموذج راسخ.\n٣. حدّد التحسينات عالية التأثير وقليلة الجهد التي تسد فجوات النضج والامتثال معًا.\n٤. ضع خارطة طريق تمتد من ١٢ إلى ٢٤ شهرًا مع مراحل قابلة للقياس.\n٥. راجع وأعد المعايرة كل ستة أشهر — المشهد التهديدي يتغير، وخطتك ينبغي أن تتغير معه.",
            },
            {
              heading: "خطر المسرح الامتثالي",
              body: "المنظمات التي تركز حصريًا على اجتياز عمليات التدقيق كثيرًا ما تنخرط فيما يُسميه متخصصو الأمن 'المسرح الامتثالي' — أنشطة تبدو جيدة على الورق لكنها لا تُقلص المخاطر الفعلية. يخلق هذا إحساسًا زائفًا بالأمان، ويترك المنظمات مكشوفةً أمام التهديدات الحديثة التي لم تُصمَّم أطر الامتثال لرصدها في الوقت الفعلي.\n\nالنضج السيبراني الحقيقي يعني أن دفاعاتك تعمل يوم الثلاثاء بعد الظهر حين لا يكون أي مدقق موجودًا. بناء هذا المستوى من الوضعية الأمنية يتطلب رؤية، والتزامًا من القيادة، وثقافة تُقدّر الحماية على الأوراق.",
            },
          ],
          conclusion: "رفع النضج السيبراني والحفاظ على الامتثال ليسا أولويتين متعارضتين — بل هما وجهان لعملة واحدة. المنظمات التي تدرك ذلك تبني دفاعات ترضي المنظمين وتصمد أمام المهاجمين الحقيقيين. ابدأ بخط الامتثال الأساسي، ثم ابنِ فوقه بنيةً وقصدًا.",
        },
        {
          tag: "الثقافة",
          readTime: "٦",
          excerpt: "يُعيد التحول الرقمي تشكيل طريقة عمل المنظمات — لكن السرعة بلا وعي أمني قد تُفضي إلى ثغرات خطيرة. بناء ثقافة رقمية واعية هو حجر الأساس للتحول الآمن.",
          intro: "اتسّع نطاق التحول الرقمي — اعتماد الخدمات السحابية، والعمل عن بُعد، وأدوات الذكاء الاصطناعي، والأنظمة المترابطة — عبر كل القطاعات. غير أن التحول بسرعة، دون استثمار موازٍ في ثقافة الأمن السيبراني، يفتح أبوابًا يتحرق المهاجمون للدخول منها.",
          sections: [
            {
              heading: "لماذا تكون الثقافة السبب الجذري لمعظم الاختراقات",
              body: "تُظهر دراسات الصناعة باستمرار أن أكثر من ٨٠٪ من الهجمات السيبرانية الناجحة تتضمن عنصرًا بشريًا — رسائل تصيّد احتيالي نُقر عليها، أو كلمات مرور ضعيفة مُعادة الاستخدام، أو وحدات USB مُدرجة، أو ملفات حساسة مُشاركة باستهتار. يمكن للتكنولوجيا تقليص سطح الهجوم، لكنها لا تستطيع القضاء على الخطأ البشري.\n\nالثقافة الرقمية الواعية — حيث يفهم كل موظف دوره في حماية المنظمة — هي خط الدفاع الأكثر متانةً. لا تنتهي صلاحيتها مع تحديث برمجي. وتتوسع مع نمو قوتك العاملة.",
            },
            {
              heading: "التحول يُدخل متجهات مخاطر جديدة",
              body: "كل أداة أو منصة أو سير عمل رقمي جديد يُنشئ نقاط دخول محتملة للمهاجمين. تشمل المخاطر الشائعة التي تظهر خلال التحول:\n\n• تقنية الظل: الموظفون يستخدمون تطبيقات غير مصرح بها تتجاوز ضوابط الأمن.\n\n• أخطاء تهيئة السحابة: وحدات تخزين أو صلاحيات وصول مُهيَّأة بشكل سيء تُعرّض البيانات الحساسة للخطر.\n\n• تكاملات الطرف الثالث: موردون وشركاء بمعايير أمنية غير كافية يتصلون بأنظمتك.\n\n• الانتشار عن بُعد: الشبكات المنزلية والأجهزة الشخصية وإرهاق VPN يزيد مخاطر نقاط النهاية.\n\nلا يمكن معالجة أيٍّ من هذه المخاطر بالتكنولوجيا وحدها. إنها تتطلب أشخاصًا يفهمون السلوك الآمن في كل سياق.",
            },
            {
              heading: "دمج الأمن في رحلة التحول",
              body: "يجب أن يُدمج الأمن في مشاريع التحول من اليوم الأول — لا أن يُضاف لاحقًا. يعني ذلك:\n\n• تضمين متطلبات الأمن في كل عملية شراء لنظام جديد.\n\n• تعيين بطل للأمن داخل كل محور في مشروع التحول.\n\n• إجراء تقييمات الأثر الأمني قبل نشر أدوات جديدة.\n\n• تدريب المستخدمين على المنصات الجديدة قبل الإطلاق، مع تغطية أفضل الممارسات الأمنية جنبًا إلى جنب مع الوظائف.",
            },
            {
              heading: "كيف تبدو الثقافة الرقمية الواعية",
              body: "تتميز الثقافة الرقمية الواعية بالسلوكيات لا السياسات:\n\n• يتوقف الموظفون قبل النقر على الروابط أو فتح المرفقات.\n\n• يُبلّغ الموظفون عن النشاط المشبوه دون خوف من الإلقاء باللوم.\n\n• يُجسّد القادة النظافة الأمنية الجيدة — استخدام المصادقة متعددة العوامل، وقفل الشاشات، والحديث عن الأمن بصراحة.\n\n• التوعية الأمنية مستمرة، لا تمريناً سنوياً للاختيار من متعدد.\n\nالمنظمات التي تصل إلى هذا المستوى من النضج الثقافي تشهد حوادث أقل، وأوقات استجابة أسرع، وتكاليف اختراق أدنى.",
            },
            {
              heading: "قياس النضج الثقافي",
              body: "الثقافة يصعب قياسها كمياً، لكنها ليست مستحيلة. تشمل المؤشرات المفيدة:\n\n• معدلات النقر على محاكاة التصيد الاحتيالي بمرور الوقت (يجب أن تنخفض).\n\n• عدد حوادث الأمن التي يُبلّغ عنها الموظفون طوعيًا.\n\n• نتائج تقييمات التوعية الأمنية الربع سنوية.\n\n• ردود الفعل على تدريب الأمن — هل الموظفون منخرطون، أم أنهم يمتثلون فحسب؟\n\nتتبع هذه المؤشرات على مدى ١٢-١٨ شهرًا يكشف ما إذا كانت ثقافتك تتحسن بصدق، أم أنها تمر بالإيماءات فحسب.",
            },
          ],
          conclusion: "التحول الرقمي الآمن لا يعني التباطؤ — بل يعني ضمان أن كل خطوة للأمام تُتخذ بوعي. استثمر في أفرادك بقدر استثمارك في التكنولوجيا، وستبني مؤسسة قادرة على النمو بثقة في العصر الرقمي.",
        },
      ],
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
