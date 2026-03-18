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
