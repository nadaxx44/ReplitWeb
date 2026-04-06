export interface ExamOption {
  en: string;
  ar: string;
}

export interface ExamQuestion {
  en: string;
  ar: string;
  options: ExamOption[];
  correctIndex: number;
  explanation: string;
  explanationAr: string;
}

export const examQuestions: ExamQuestion[] = [
  // Q1 — correct at index 2
  {
    en: "What is cybersecurity?",
    ar: "ما هو الأمن السيبراني؟",
    options: [
      { en: "Development and maintenance of software applications and databases", ar: "تطوير وصيانة تطبيقات البرمجيات وقواعد البيانات" },
      { en: "Monitoring and managing IT infrastructure and network performance", ar: "مراقبة وإدارة البنية التحتية لتقنية المعلومات وأداء الشبكات" },
      { en: "Protection of systems, networks, and data from cyber threats", ar: "حماية الأنظمة والشبكات والبيانات من التهديدات السيبرانية" },
      { en: "Managing user access rights and software licensing compliance", ar: "إدارة حقوق وصول المستخدمين والامتثال لتراخيص البرامج" },
    ],
    correctIndex: 2,
    explanation: "Cybersecurity focuses on protecting digital systems and data from attacks.",
    explanationAr: "يركز الأمن السيبراني على حماية الأنظمة الرقمية والبيانات من الهجمات والتهديدات.",
  },
  // Q2 — correct at index 3
  {
    en: "What does the CIA Triad represent?",
    ar: "ماذا يمثل مثلث CIA؟",
    options: [
      { en: "Compliance, Identification, and Authorization", ar: "الامتثال، التعريف، والتفويض" },
      { en: "Control, Inspection, and Authentication", ar: "التحكم، التفتيش، والمصادقة" },
      { en: "Cryptography, Identity, and Access", ar: "التشفير، الهوية، والوصول" },
      { en: "Confidentiality, Integrity, and Availability", ar: "السرية، سلامة البيانات، والتوافر" },
    ],
    correctIndex: 3,
    explanation: "The CIA Triad defines the three core pillars of information security.",
    explanationAr: "يعرّف مثلث CIA الأعمدة الثلاثة الأساسية لأمن المعلومات: السرية وسلامة البيانات والتوافر.",
  },
  // Q3 — correct at index 3
  {
    en: "What is confidentiality in cybersecurity?",
    ar: "ما هي السرية في الأمن السيبراني؟",
    options: [
      { en: "Ensuring services remain operational and accessible at all times", ar: "ضمان بقاء الخدمات تعمل وتكون متاحة في جميع الأوقات" },
      { en: "Ensuring data has not been tampered with or altered by unauthorized parties", ar: "ضمان عدم التلاعب بالبيانات أو تعديلها من قِبل أطراف غير مصرح لها" },
      { en: "Ensuring users prove their identity before gaining system access", ar: "ضمان إثبات المستخدمين لهويتهم قبل الوصول إلى النظام" },
      { en: "Ensuring information is accessible only to authorized users", ar: "ضمان وصول المعلومات للمصرح لهم فقط" },
    ],
    correctIndex: 3,
    explanation: "Confidentiality ensures only authorized users can access sensitive information.",
    explanationAr: "تضمن السرية وصول المعلومات الحساسة للمستخدمين المصرح لهم فقط دون غيرهم.",
  },
  // Q4 — correct at index 0
  {
    en: "What is integrity in cybersecurity?",
    ar: "ما هي سلامة البيانات في الأمن السيبراني؟",
    options: [
      { en: "Ensuring data is accurate and not altered", ar: "ضمان صحة البيانات وعدم تعديلها" },
      { en: "Ensuring only authorized individuals can view confidential information", ar: "ضمان أن الأفراد المصرح لهم فقط يمكنهم الاطلاع على المعلومات السرية" },
      { en: "Ensuring systems and services remain accessible when users need them", ar: "ضمان بقاء الأنظمة والخدمات متاحة عند حاجة المستخدمين إليها" },
      { en: "Ensuring users are verified before accessing protected resources", ar: "ضمان التحقق من المستخدمين قبل وصولهم إلى الموارد المحمية" },
    ],
    correctIndex: 0,
    explanation: "Integrity ensures data remains accurate and unchanged.",
    explanationAr: "تضمن سلامة البيانات بقاءها دقيقة وغير معدّلة من قِبل أطراف غير مصرح لها.",
  },
  // Q5 — correct at index 1
  {
    en: "What is availability in cybersecurity?",
    ar: "ما هو التوافر في الأمن السيبراني؟",
    options: [
      { en: "Applying cryptographic techniques to protect data from unauthorized reading", ar: "تطبيق تقنيات التشفير لحماية البيانات من القراءة غير المصرح بها" },
      { en: "Ensuring systems and data are accessible when needed", ar: "ضمان توفر الأنظمة والبيانات عند الحاجة" },
      { en: "Restricting system access to users with a demonstrated need to know", ar: "تقييد الوصول إلى الأنظمة للمستخدمين الذين لديهم حاجة مثبتة للمعرفة" },
      { en: "Verifying that data has not been modified since its original creation", ar: "التحقق من أن البيانات لم يتم تعديلها منذ إنشائها الأصلي" },
    ],
    correctIndex: 1,
    explanation: "Availability ensures systems and data are accessible to authorized users.",
    explanationAr: "يضمن التوافر إمكانية وصول المستخدمين المصرح لهم إلى الأنظمة والبيانات في الوقت المناسب.",
  },
  // Q6 — correct at index 2
  {
    en: "What is a cybersecurity threat?",
    ar: "ما هو التهديد السيبراني؟",
    options: [
      { en: "A flaw in a system that can be exploited to gain unauthorized access", ar: "خلل في نظام يمكن استغلاله للوصول غير المصرح به" },
      { en: "A deliberate action taken to exploit a known system weakness", ar: "إجراء متعمد يهدف إلى استغلال ضعف معروف في النظام" },
      { en: "A potential cause of an unwanted incident", ar: "سبب محتمل لحدوث حادث أمني" },
      { en: "An organization's documented process for handling security incidents", ar: "العملية الموثقة لدى المؤسسة للتعامل مع الحوادث الأمنية" },
    ],
    correctIndex: 2,
    explanation: "A threat is anything that can exploit a vulnerability.",
    explanationAr: "التهديد هو أي عامل أو حدث يمكنه استغلال ثغرة أمنية والتسبب في ضرر.",
  },
  // Q7 — correct at index 2
  {
    en: "What is a vulnerability?",
    ar: "ما هي الثغرة الأمنية؟",
    options: [
      { en: "An action that exploits a system flaw to cause unauthorized access", ar: "إجراء يستغل خللاً في النظام للحصول على وصول غير مصرح به" },
      { en: "A circumstance or event with potential to harm information systems", ar: "ظرف أو حدث له إمكانية الإضرار بأنظمة المعلومات" },
      { en: "A weakness that can be exploited by attackers", ar: "نقطة ضعف يمكن استغلالها من قِبل المهاجمين" },
      { en: "A risk that has materialized into an actual confirmed security incident", ar: "خطر تحوّل إلى حادث أمني فعلي مؤكد" },
    ],
    correctIndex: 2,
    explanation: "Vulnerabilities are weaknesses that attackers can exploit.",
    explanationAr: "الثغرات هي نقاط ضعف في الأنظمة أو البرامج يمكن للمهاجمين استغلالها للوصول غير المصرح به.",
  },
  // Q8 — correct at index 2
  {
    en: "What is malware?",
    ar: "ما هي البرمجيات الخبيثة؟",
    options: [
      { en: "A network protocol used to secure encrypted data transmission", ar: "بروتوكول شبكة يُستخدم لتأمين نقل البيانات المشفرة" },
      { en: "Software that monitors and records system activities for audit purposes", ar: "برنامج يراقب ويسجل أنشطة النظام لأغراض التدقيق" },
      { en: "Malicious software designed to damage or disrupt systems", ar: "برمجيات خبيثة مصممة لإلحاق الضرر بالأنظمة أو تعطيلها" },
      { en: "An automated program that scans networks for unpatched vulnerabilities", ar: "برنامج تلقائي يفحص الشبكات بحثاً عن ثغرات غير مُصحّحة" },
    ],
    correctIndex: 2,
    explanation: "Malware is harmful software created to damage or disrupt systems.",
    explanationAr: "البرمجيات الخبيثة هي برامج ضارة تُصمَّم خصيصاً لإتلاف الأنظمة أو سرقة البيانات أو تعطيل العمليات.",
  },
  // Q9 — correct at index 1
  {
    en: "What is phishing?",
    ar: "ما هو التصيد الاحتيالي؟",
    options: [
      { en: "A technique that floods a target with traffic to make it unavailable", ar: "تقنية تغمر الهدف بحركة مرور لجعله غير متاح" },
      { en: "A social engineering attack used to steal sensitive information", ar: "هجوم هندسة اجتماعية يُستخدم لسرقة المعلومات الحساسة" },
      { en: "A method of injecting malicious code into web application input fields", ar: "طريقة لحقن كود خبيث في حقول إدخال تطبيقات الويب" },
      { en: "An attack that intercepts and alters communications between two parties", ar: "هجوم يعترض الاتصالات بين طرفين ويعدّلها" },
    ],
    correctIndex: 1,
    explanation: "Phishing tricks users into revealing sensitive information.",
    explanationAr: "التصيد الاحتيالي هجوم يخدع المستخدمين للكشف عن بيانات حساسة ككلمات المرور أو معلومات بطاقات الائتمان.",
  },
  // Q10 — correct at index 0
  {
    en: "What is Multi-Factor Authentication (MFA)?",
    ar: "ما هو المصادقة متعددة العوامل (MFA)؟",
    options: [
      { en: "Using multiple verification methods to access systems", ar: "استخدام أكثر من طريقة تحقق للوصول إلى الأنظمة" },
      { en: "Enforcing strict password complexity and expiration requirements", ar: "فرض متطلبات صارمة لتعقيد كلمات المرور وانتهاء صلاحيتها" },
      { en: "Storing user credentials in an encrypted vault for centralized access", ar: "تخزين بيانات اعتماد المستخدمين في خزنة مشفرة للوصول المركزي" },
      { en: "Issuing digital certificates to authenticate users across services", ar: "إصدار شهادات رقمية لمصادقة المستخدمين عبر الخدمات" },
    ],
    correctIndex: 0,
    explanation: "MFA adds extra layers of identity verification.",
    explanationAr: "يضيف MFA طبقات إضافية من التحقق كالرمز المرسل عبر الهاتف أو البصمة، مما يجعل الاختراق أصعب.",
  },
  // Q11 — correct at index 3
  {
    en: "What is a firewall?",
    ar: "ما هو جدار الحماية؟",
    options: [
      { en: "A system that detects and eliminates malicious software from endpoints", ar: "نظام يكتشف ويُزيل البرمجيات الخبيثة من نقاط النهاية" },
      { en: "A tool that identifies and reports known vulnerabilities in software", ar: "أداة تحدد وترصد الثغرات المعروفة في البرامج" },
      { en: "A service that encrypts data transmitted between network endpoints", ar: "خدمة تشفّر البيانات المنقولة بين نقاط نهاية الشبكة" },
      { en: "A network security device that monitors and controls traffic", ar: "جهاز أمني يراقب ويتحكم في حركة الشبكة" },
    ],
    correctIndex: 3,
    explanation: "Firewalls filter and control network traffic.",
    explanationAr: "جدار الحماية هو جهاز أمني يراقب حركة الشبكة الواردة والصادرة ويتحكم فيها وفق قواعد محددة.",
  },
  // Q12 — correct at index 3
  {
    en: "What is ransomware?",
    ar: "ما هو برنامج الفدية؟",
    options: [
      { en: "A type of malware that replicates itself and spreads across network shares", ar: "نوع من البرمجيات الخبيثة يتكاثر ذاتياً وينتشر عبر مشاركات الشبكة" },
      { en: "Software that secretly records user keystrokes and forwards them to attackers", ar: "برنامج يسجل سراً نقرات المفاتيح ويرسلها إلى المهاجمين" },
      { en: "A remote access Trojan that gives attackers full control over infected systems", ar: "حصان طروادة للوصول عن بُعد يمنح المهاجمين تحكماً كاملاً في الأنظمة المصابة" },
      { en: "Malware that encrypts data and demands payment", ar: "برمجية خبيثة تشفّر البيانات وتطلب فدية" },
    ],
    correctIndex: 3,
    explanation: "Ransomware locks data and demands payment to restore access.",
    explanationAr: "برنامج الفدية يشفّر بيانات الضحية ويطلب دفع مبلغ مالي مقابل فك التشفير واستعادة الوصول.",
  },
  // Q13 — correct at index 2
  {
    en: "What is antivirus software?",
    ar: "ما هو برنامج مكافحة الفيروسات؟",
    options: [
      { en: "A system that monitors network traffic and blocks suspicious connections", ar: "نظام يراقب حركة الشبكة ويحظر الاتصالات المشبوهة" },
      { en: "A platform that centralizes and correlates security events across systems", ar: "منصة تجمع وتربط الأحداث الأمنية عبر الأنظمة" },
      { en: "Software designed to detect and remove malware", ar: "برنامج لاكتشاف وإزالة البرمجيات الخبيثة" },
      { en: "A tool that manages user passwords and enforces credential rotation policies", ar: "أداة تدير كلمات مرور المستخدمين وتفرض سياسات تدوير بيانات الاعتماد" },
    ],
    correctIndex: 2,
    explanation: "Antivirus tools detect and remove malicious software.",
    explanationAr: "تكتشف برامج مكافحة الفيروسات البرمجيات الخبيثة وتزيلها لحماية الجهاز والبيانات.",
  },
  // Q14 — correct at index 0
  {
    en: "What is a security policy?",
    ar: "ما هي السياسة الأمنية؟",
    options: [
      { en: "A document that defines security rules and requirements", ar: "وثيقة تحدد القواعد والمتطلبات الأمنية" },
      { en: "A technical control that enforces access restrictions on network segments", ar: "ضابط تقني يفرض قيود الوصول على أجزاء الشبكة" },
      { en: "A software tool that automatically scans and remediates vulnerabilities", ar: "أداة برمجية تفحص وتعالج الثغرات تلقائياً" },
      { en: "A formal agreement outlining data sharing responsibilities between parties", ar: "اتفاقية رسمية تحدد مسؤوليات تبادل البيانات بين الأطراف" },
    ],
    correctIndex: 0,
    explanation: "Security policies guide how organizations protect their assets.",
    explanationAr: "السياسات الأمنية وثائق رسمية توجّه كيفية حماية المؤسسات لأصولها ومعلوماتها.",
  },
  // Q15 — correct at index 3
  {
    en: "What is data encryption?",
    ar: "ما هو تشفير البيانات؟",
    options: [
      { en: "Organizing data into categories based on its sensitivity and business value", ar: "تنظيم البيانات في فئات بناءً على حساسيتها وقيمتها التجارية" },
      { en: "Removing all identifying information from datasets to preserve privacy", ar: "إزالة جميع المعلومات التعريفية من مجموعات البيانات لصون الخصوصية" },
      { en: "Backing up critical data to a geographically separate offsite location", ar: "نسخ البيانات الحيوية احتياطياً إلى موقع بعيد جغرافياً منفصل" },
      { en: "Converting data into a secure unreadable format", ar: "تحويل البيانات إلى صيغة آمنة غير مقروءة" },
    ],
    correctIndex: 3,
    explanation: "Encryption protects data by making it unreadable without a key.",
    explanationAr: "يحمي التشفير البيانات بتحويلها إلى صيغة مشفّرة غير مقروءة بدون مفتاح فك التشفير الصحيح.",
  },
  // Q16 — correct at index 0
  {
    en: "What is Defense in Depth?",
    ar: "ما هو الدفاع المتعمق؟",
    options: [
      { en: "Using multiple layers of security controls", ar: "استخدام عدة طبقات من الضوابط الأمنية" },
      { en: "Concentrating all security resources on a single strong perimeter", ar: "تركيز جميع موارد الأمن على محيط واحد قوي" },
      { en: "Encrypting all communications between internal network segments", ar: "تشفير جميع الاتصالات بين أجزاء الشبكة الداخلية" },
      { en: "Isolating critical systems from all external network connections", ar: "عزل الأنظمة الحيوية عن جميع اتصالات الشبكة الخارجية" },
    ],
    correctIndex: 0,
    explanation: "Defense in Depth uses layered security to reduce risk.",
    explanationAr: "يعتمد الدفاع المتعمق على طبقات أمنية متعددة بحيث إذا اخترق المهاجم طبقة واجه الطبقة التالية.",
  },
  // Q17 — correct at index 0
  {
    en: "What is network segmentation?",
    ar: "ما هو تقسيم الشبكة؟",
    options: [
      { en: "Dividing a network into smaller secure segments", ar: "تقسيم الشبكة إلى أجزاء أصغر أكثر أماناً" },
      { en: "Routing all internet traffic through a centralized security inspection proxy", ar: "توجيه حركة الإنترنت كلها عبر وكيل فحص أمني مركزي" },
      { en: "Encrypting data exchanges between geographically distributed network nodes", ar: "تشفير تبادل البيانات بين عقد الشبكة الموزعة جغرافياً" },
      { en: "Applying traffic shaping and rate limiting to prevent bandwidth saturation", ar: "تطبيق تشكيل حركة المرور والحد من معدلها لمنع تشبع النطاق الترددي" },
    ],
    correctIndex: 0,
    explanation: "Segmentation limits attacker movement inside networks.",
    explanationAr: "يُقيّد تقسيم الشبكة حركة المهاجمين داخلها، مما يحدّ من انتشار الاختراق.",
  },
  // Q18 — correct at index 1
  {
    en: "What is the principle of least privilege?",
    ar: "ما هو مبدأ الحد الأدنى من الصلاحيات؟",
    options: [
      { en: "All users authenticate using two or more independent verification factors", ar: "يصادق جميع المستخدمون باستخدام عاملين أو أكثر من عوامل التحقق المستقلة" },
      { en: "Users receive only the access necessary for their role", ar: "منح المستخدمين الحد الأدنى من الصلاحيات اللازمة لدورهم فقط" },
      { en: "Access rights are reviewed and recertified at regular intervals", ar: "تُراجع حقوق الوصول وتُجدَّد شهاداتها على فترات منتظمة" },
      { en: "Privileged accounts are separated from standard user accounts at all times", ar: "تُفصل الحسابات ذات الامتيازات عن حسابات المستخدمين القياسيين في جميع الأوقات" },
    ],
    correctIndex: 1,
    explanation: "Least privilege minimizes risk by limiting access rights.",
    explanationAr: "يقلل مبدأ الحد الأدنى من المخاطر بمنح كل مستخدم الصلاحيات الضرورية لعمله فقط.",
  },
  // Q19 — correct at index 0
  {
    en: "What is authentication?",
    ar: "ما هي المصادقة؟",
    options: [
      { en: "Verifying a user's identity", ar: "التحقق من هوية المستخدم" },
      { en: "Determining which resources a verified user is permitted to access", ar: "تحديد الموارد التي يُسمح للمستخدم المُتحقق منه بالوصول إليها" },
      { en: "Recording all user activities for security audit and compliance reviews", ar: "تسجيل جميع أنشطة المستخدمين لمراجعات التدقيق والامتثال" },
      { en: "Assigning roles and permissions based on job function and seniority", ar: "تعيين الأدوار والأذونات بناءً على الوظيفة والأقدمية" },
    ],
    correctIndex: 0,
    explanation: "Authentication confirms a user's identity.",
    explanationAr: "المصادقة هي عملية التحقق من هوية المستخدم قبل السماح له بالوصول إلى النظام.",
  },
  // Q20 — correct at index 3
  {
    en: "What is authorization?",
    ar: "ما هو التفويض؟",
    options: [
      { en: "Confirming the identity of a user through credentials or biometrics", ar: "تأكيد هوية المستخدم من خلال بيانات الاعتماد أو القياسات البيومترية" },
      { en: "Recording all access attempts for audit and incident investigation purposes", ar: "تسجيل جميع محاولات الوصول لأغراض التدقيق والتحقيق في الحوادث" },
      { en: "Encrypting sensitive resources to prevent unauthorized reading", ar: "تشفير الموارد الحساسة لمنع القراءة غير المصرح بها" },
      { en: "Granting permissions to access resources", ar: "منح الصلاحيات للوصول إلى الموارد" },
    ],
    correctIndex: 3,
    explanation: "Authorization determines what a user is allowed to access.",
    explanationAr: "التفويض يحدد ما يُسمح لكل مستخدم بالوصول إليه أو القيام به بعد إثبات هويته.",
  },
  // Q21 — correct at index 2
  {
    en: "What is security hardening?",
    ar: "ما هو تصليب الأمان؟",
    options: [
      { en: "Deploying intrusion detection systems across all critical network segments", ar: "نشر أنظمة كشف التسلل عبر جميع أجزاء الشبكة الحيوية" },
      { en: "Applying encryption to all data stored on production servers and databases", ar: "تطبيق التشفير على جميع البيانات المخزنة في خوادم الإنتاج وقواعد البيانات" },
      { en: "Reducing system vulnerabilities through configuration", ar: "تقليل الثغرات الأمنية عبر ضبط إعدادات النظام" },
      { en: "Implementing centralized log aggregation for security event correlation", ar: "تطبيق جمع مركزي للسجلات لربط الأحداث الأمنية" },
    ],
    correctIndex: 2,
    explanation: "Hardening strengthens systems by reducing attack surfaces.",
    explanationAr: "تصليب الأمان يعزّز الأنظمة بتقليل نقاط الضعف عبر ضبط الإعدادات وإزالة الخدمات غير الضرورية.",
  },
  // Q22 — correct at index 1
  {
    en: "What is patch management?",
    ar: "ما هي إدارة التحديثات الأمنية؟",
    options: [
      { en: "Scanning systems to identify known vulnerabilities and security misconfigurations", ar: "فحص الأنظمة لتحديد الثغرات المعروفة وإساءة الإعدادات الأمنية" },
      { en: "Updating software to fix vulnerabilities", ar: "تحديث البرامج لإصلاح الثغرات الأمنية" },
      { en: "Testing applications for security weaknesses before production deployment", ar: "اختبار التطبيقات للكشف عن نقاط الضعف قبل النشر في بيئة الإنتاج" },
      { en: "Monitoring software inventory to detect unauthorized or unlicensed applications", ar: "مراقبة مخزون البرامج للكشف عن التطبيقات غير المصرح بها أو غير المرخصة" },
    ],
    correctIndex: 1,
    explanation: "Patch management fixes security flaws in software.",
    explanationAr: "تعالج إدارة التحديثات الثغرات الأمنية في البرامج عبر تطبيق التصحيحات والتحديثات بانتظام.",
  },
  // Q23 — correct at index 0
  {
    en: "What is endpoint security?",
    ar: "ما هو أمان نقاط النهاية؟",
    options: [
      { en: "Protecting devices connected to a network", ar: "حماية الأجهزة المتصلة بالشبكة" },
      { en: "Monitoring all inbound and outbound traffic at the network perimeter", ar: "مراقبة جميع حركة المرور الواردة والصادرة عند محيط الشبكة" },
      { en: "Securing cloud-based applications and data from unauthorized access", ar: "تأمين التطبيقات والبيانات السحابية من الوصول غير المصرح به" },
      { en: "Encrypting email communications to prevent interception in transit", ar: "تشفير الاتصالات البريدية لمنع اعتراضها أثناء النقل" },
    ],
    correctIndex: 0,
    explanation: "Endpoint security protects laptops, phones, and other devices.",
    explanationAr: "يحمي أمان نقاط النهاية الأجهزة المتصلة بالشبكة كالحواسيب المحمولة والهواتف من التهديدات.",
  },
  // Q24 — correct at index 3
  {
    en: "What is Identity and Access Management (IAM)?",
    ar: "ما هي إدارة الهوية والوصول (IAM)؟",
    options: [
      { en: "Encrypting user credentials and storing them in a hardware security module", ar: "تشفير بيانات اعتماد المستخدمين وتخزينها في وحدة أمان الأجهزة" },
      { en: "Monitoring and recording all privileged user sessions for audit purposes", ar: "مراقبة وتسجيل جميع جلسات المستخدمين المميزين لأغراض التدقيق" },
      { en: "Conducting periodic reviews to verify user access rights are appropriate", ar: "إجراء مراجعات دورية للتحقق من أن حقوق وصول المستخدمين ملائمة" },
      { en: "Managing digital identities and access rights", ar: "إدارة الهويات الرقمية وصلاحيات الوصول" },
    ],
    correctIndex: 3,
    explanation: "IAM ensures the right users have the right access.",
    explanationAr: "تضمن إدارة الهوية والوصول حصول المستخدمين الصحيحين على الصلاحيات المناسبة للموارد الصحيحة.",
  },
  // Q25 — correct at index 1
  {
    en: "What is data classification?",
    ar: "ما هو تصنيف البيانات؟",
    options: [
      { en: "Encrypting all organizational data regardless of its sensitivity level", ar: "تشفير جميع بيانات المؤسسة بغض النظر عن مستوى حساسيتها" },
      { en: "Categorizing data based on sensitivity", ar: "تصنيف البيانات حسب حساسيتها" },
      { en: "Monitoring data transfers to detect and prevent unauthorized exfiltration", ar: "مراقبة عمليات نقل البيانات للكشف عن التسرب غير المصرح به ومنعه" },
      { en: "Defining retention periods and disposal rules for organizational records", ar: "تحديد فترات الاحتفاظ وقواعد التخلص من سجلات المؤسسة" },
    ],
    correctIndex: 1,
    explanation: "Classification helps apply proper security controls.",
    explanationAr: "يساعد تصنيف البيانات في تطبيق الضوابط الأمنية المناسبة لكل فئة بحسب درجة حساسيتها.",
  },
  // Q26 — correct at index 2
  {
    en: "What is security awareness?",
    ar: "ما هي التوعية الأمنية؟",
    options: [
      { en: "Deploying technical controls to automatically filter and block phishing emails", ar: "نشر ضوابط تقنية لتصفية رسائل التصيد وحجبها تلقائياً" },
      { en: "Scanning employee workstations for unauthorized software installations", ar: "فحص محطات عمل الموظفين بحثاً عن برامج غير مصرح بتثبيتها" },
      { en: "Training users about cybersecurity risks", ar: "توعية المستخدمين بالمخاطر السيبرانية" },
      { en: "Monitoring user behavior to detect insider threats and behavioral anomalies", ar: "مراقبة سلوك المستخدمين للكشف عن التهديدات الداخلية والشذوذات السلوكية" },
    ],
    correctIndex: 2,
    explanation: "Awareness training reduces human-related security incidents.",
    explanationAr: "تقلل التوعية الأمنية من الحوادث المرتبطة بالخطأ البشري من خلال تدريب المستخدمين على التعرف على التهديدات.",
  },
  // Q27 — correct at index 3
  {
    en: "What is a brute-force attack?",
    ar: "ما هو هجوم القوة الغاشمة؟",
    options: [
      { en: "Using a stolen valid session token to impersonate an authenticated user", ar: "استخدام رمز جلسة صالح مسروق لانتحال هوية مستخدم مصادَق عليه" },
      { en: "Submitting large volumes of previously leaked credentials against login pages", ar: "إرسال كميات كبيرة من بيانات الاعتماد المسرّبة سابقاً ضد صفحات تسجيل الدخول" },
      { en: "Tricking a server into executing unintended commands via crafted input", ar: "خداع الخادم لتنفيذ أوامر غير مقصودة عبر إدخال مُصمَّم خصيصاً" },
      { en: "Attempting many password combinations", ar: "محاولة تخمين كلمات المرور عبر تجربة تركيبات عديدة" },
    ],
    correctIndex: 3,
    explanation: "Brute-force attacks try many password combinations to gain access.",
    explanationAr: "يجرب هجوم القوة الغاشمة تركيبات كثيرة من كلمات المرور تلقائياً حتى الوصول إلى الصحيحة.",
  },
  // Q28 — correct at index 1
  {
    en: "What is a security control?",
    ar: "ما هو الضابط الأمني؟",
    options: [
      { en: "A documented plan detailing steps to recover operations after a security incident", ar: "خطة موثقة تفصّل خطوات استعادة العمليات بعد حادث أمني" },
      { en: "A safeguard used to reduce risk", ar: "إجراء أمني يُستخدم لتقليل المخاطر" },
      { en: "A framework used to evaluate an organization's security maturity level", ar: "إطار يُستخدم لتقييم مستوى نضج الأمن في المؤسسة" },
      { en: "A formal record of all security incidents and remediation actions taken", ar: "سجل رسمي لجميع الحوادث الأمنية وإجراءات المعالجة المتخذة" },
    ],
    correctIndex: 1,
    explanation: "Security controls protect systems from threats.",
    explanationAr: "الضوابط الأمنية هي إجراءات أو تقنيات أو سياسات تُطبَّق للحماية من التهديدات وتقليل المخاطر.",
  },
  // Q29 — correct at index 2
  {
    en: "What is a digital certificate?",
    ar: "ما هي الشهادة الرقمية؟",
    options: [
      { en: "A symmetric encryption key used to secure data stored on disk", ar: "مفتاح تشفير متماثل يُستخدم لتأمين البيانات المخزنة على القرص" },
      { en: "A hash value representing a password stored in an authentication database", ar: "قيمة تجزئة تمثّل كلمة مرور مخزنة في قاعدة بيانات المصادقة" },
      { en: "A credential used to verify identity online", ar: "بيانات اعتماد تُستخدم للتحقق من الهوية عبر الإنترنت" },
      { en: "A time-limited token issued after successful multi-factor authentication", ar: "رمز محدد المدة يُصدَر بعد نجاح المصادقة متعددة العوامل" },
    ],
    correctIndex: 2,
    explanation: "Digital certificates authenticate users and systems online.",
    explanationAr: "الشهادات الرقمية وثائق إلكترونية تصادق على هوية المستخدمين والأنظمة عبر الإنترنت.",
  },
  // Q30 — correct at index 1
  {
    en: "What is a security baseline?",
    ar: "ما هو خط الأساس الأمني؟",
    options: [
      { en: "A log of all configuration changes made to systems over a defined period", ar: "سجل بجميع تغييرات الإعداد التي أُجريت على الأنظمة خلال فترة محددة" },
      { en: "Minimum security configuration standards", ar: "الحد الأدنى من معايير إعدادات الأمان" },
      { en: "A risk assessment identifying all threats and their likelihood of occurrence", ar: "تقييم مخاطر يحدد جميع التهديدات واحتمالية وقوعها" },
      { en: "A set of metrics used to measure security operations center performance", ar: "مجموعة من المقاييس تُستخدم لقياس أداء مركز عمليات الأمن" },
    ],
    correctIndex: 1,
    explanation: "Baselines define the minimum acceptable security level.",
    explanationAr: "خط الأساس الأمني يحدد الحد الأدنى المقبول من إعدادات الأمان التي يجب أن تلتزم بها الأنظمة.",
  },
  // Q31 — correct at index 0
  {
    en: "What is Zero Trust Architecture?",
    ar: "ما هي بنية الثقة الصفرية؟",
    options: [
      { en: "A security model that verifies every access request", ar: "نموذج أمني يتحقق من كل طلب وصول بغض النظر عن موقع المستخدم" },
      { en: "A strategy that isolates all systems from external internet access", ar: "استراتيجية تعزل جميع الأنظمة عن الوصول الخارجي للإنترنت" },
      { en: "A design placing all resources behind a single hardened firewall", ar: "تصميم يضع جميع الموارد خلف جدار ناري واحد مُقوَّى" },
      { en: "A framework granting access based on network location and IP address", ar: "إطار يمنح الوصول بناءً على موقع الشبكة وعنوان IP" },
    ],
    correctIndex: 0,
    explanation: "Zero Trust assumes no user or device is trusted by default.",
    explanationAr: "تفترض الثقة الصفرية أن لا مستخدم أو جهاز موثوق به افتراضياً، وتتحقق من كل طلب وصول.",
  },
  // Q32 — correct at index 1
  {
    en: "What is threat modeling?",
    ar: "ما هو نمذجة التهديدات؟",
    options: [
      { en: "Analyzing historical incidents to predict and prioritize future attack trends", ar: "تحليل الحوادث التاريخية للتنبؤ باتجاهات الهجمات المستقبلية وترتيب أولوياتها" },
      { en: "Identifying potential threats during system design", ar: "تحديد التهديدات المحتملة أثناء تصميم النظام" },
      { en: "Simulating real-world attacks to evaluate security defenses and response", ar: "محاكاة هجمات واقعية لتقييم دفاعات الأمن والاستجابة" },
      { en: "Reviewing code changes to identify security flaws prior to release", ar: "مراجعة تغييرات الكود لتحديد عيوب الأمن قبل الإصدار" },
    ],
    correctIndex: 1,
    explanation: "Threat modeling identifies risks early in system development.",
    explanationAr: "نمذجة التهديدات تحدد المخاطر مبكراً في مرحلة التصميم لمعالجتها قبل بناء النظام.",
  },
  // Q33 — correct at index 2
  {
    en: "What is attack surface?",
    ar: "ما هي سطح الهجوم؟",
    options: [
      { en: "The potential damage and business impact of a successful cyberattack", ar: "الضرر المحتمل والأثر التجاري لهجوم سيبراني ناجح" },
      { en: "The collection of active exploits targeting a specific system type", ar: "مجموعة الاستغلالات النشطة التي تستهدف نوعاً معيناً من الأنظمة" },
      { en: "Total number of possible entry points for attackers", ar: "إجمالي عدد نقاط الدخول المحتملة للمهاجمين" },
      { en: "The inventory of known software vulnerabilities in a given environment", ar: "جرد الثغرات البرمجية المعروفة في بيئة معينة" },
    ],
    correctIndex: 2,
    explanation: "A larger attack surface increases risk.",
    explanationAr: "سطح الهجوم يشمل جميع نقاط الدخول المحتملة للمهاجمين؛ كلما كبر زادت المخاطر.",
  },
  // Q34 — correct at index 3
  {
    en: "What is security architecture?",
    ar: "ما هي بنية الأمان؟",
    options: [
      { en: "The process of identifying, analyzing, and prioritizing security risks", ar: "عملية تحديد المخاطر الأمنية وتحليلها وترتيب أولوياتها" },
      { en: "A documented plan for restoring operations following a cyberattack", ar: "خطة موثقة لاستعادة العمليات في أعقاب هجوم سيبراني" },
      { en: "A set of security requirements derived from regulatory compliance obligations", ar: "مجموعة من متطلبات الأمان المستمدة من التزامات الامتثال التنظيمي" },
      { en: "Design of security controls in IT systems", ar: "تصميم الضوابط الأمنية في أنظمة تقنية المعلومات" },
    ],
    correctIndex: 3,
    explanation: "Security architecture defines how controls are structured.",
    explanationAr: "بنية الأمان تحدد كيفية هيكلة وتنظيم الضوابط الأمنية داخل الأنظمة والبنية التحتية.",
  },
  // Q35 — correct at index 0
  {
    en: "What is cryptographic key management?",
    ar: "ما هي إدارة المفاتيح التشفيرية؟",
    options: [
      { en: "Managing encryption keys securely", ar: "إدارة مفاتيح التشفير بشكل آمن طوال دورة حياتها" },
      { en: "Generating digital signatures to authenticate software and user documents", ar: "توليد التوقيعات الرقمية لمصادقة البرامج ووثائق المستخدمين" },
      { en: "Implementing public key infrastructure to issue and revoke certificates", ar: "تطبيق بنية تحتية للمفاتيح العامة لإصدار الشهادات وإلغائها" },
      { en: "Enforcing approved cipher suite policies across all network channels", ar: "فرض سياسات مجموعة التشفير المعتمدة عبر جميع قنوات الشبكة" },
    ],
    correctIndex: 0,
    explanation: "Key management ensures encryption keys remain protected.",
    explanationAr: "إدارة المفاتيح تضمن حماية مفاتيح التشفير طوال دورة حياتها لمنع الوصول غير المصرح به.",
  },
  // Q36 — correct at index 1
  {
    en: "What is DevSecOps?",
    ar: "ما هو DevSecOps؟",
    options: [
      { en: "Running automated security assessments on production systems post-deployment", ar: "تشغيل تقييمات أمنية آلية على أنظمة الإنتاج بعد النشر" },
      { en: "Integrating security into DevOps processes", ar: "دمج الأمن في عمليات التطوير والتشغيل" },
      { en: "Separating security responsibilities across development, testing, and production teams", ar: "فصل مسؤوليات الأمن بين فرق التطوير والاختبار والإنتاج" },
      { en: "Applying security patches automatically within the CI/CD pipeline", ar: "تطبيق تصحيحات الأمان تلقائياً ضمن سير عمل CI/CD" },
    ],
    correctIndex: 1,
    explanation: "DevSecOps embeds security throughout the development lifecycle.",
    explanationAr: "يدمج DevSecOps الأمن في جميع مراحل دورة تطوير البرامج بدلاً من إضافته في النهاية.",
  },
  // Q37 — correct at index 2
  {
    en: "What is a risk-based security approach?",
    ar: "ما هو النهج الأمني القائم على المخاطر؟",
    options: [
      { en: "Applying identical security controls uniformly across all organizational assets", ar: "تطبيق ضوابط أمنية متطابقة بشكل موحد على جميع أصول المؤسسة" },
      { en: "Focusing security investments exclusively on regulatory compliance requirements", ar: "تركيز الاستثمارات الأمنية حصرياً على متطلبات الامتثال التنظيمي" },
      { en: "Prioritizing security based on risk impact", ar: "ترتيب أولويات الأمن بناءً على تأثير المخاطر" },
      { en: "Implementing the maximum available security controls on every system", ar: "تطبيق الحد الأقصى من الضوابط الأمنية المتاحة على كل نظام" },
    ],
    correctIndex: 2,
    explanation: "Risk-based approaches focus resources on the highest risks.",
    explanationAr: "يركز النهج القائم على المخاطر الموارد الأمنية على التهديدات الأعلى احتمالاً وتأثيراً.",
  },
  // Q38 — correct at index 3
  {
    en: "What is a security maturity model?",
    ar: "ما هو نموذج نضج الأمن السيبراني؟",
    options: [
      { en: "A regulatory standard defining minimum security requirements for an industry", ar: "معيار تنظيمي يحدد الحد الأدنى من متطلبات الأمان لصناعة معينة" },
      { en: "A classification scheme for rating the severity of discovered vulnerabilities", ar: "مخطط تصنيف لتقييم خطورة الثغرات المكتشفة" },
      { en: "A technical checklist of controls required for passing compliance audits", ar: "قائمة تحقق تقنية من الضوابط المطلوبة لاجتياز عمليات التدقيق الامتثالي" },
      { en: "A framework to measure security capability", ar: "إطار لقياس مستوى نضج ومقدرة الأمن السيبراني" },
    ],
    correctIndex: 3,
    explanation: "Maturity models assess how advanced an organization's security is.",
    explanationAr: "نماذج النضج تقيّم مستوى تطور الأمن في المؤسسة وتحدد مسار التحسين المستمر.",
  },
  // Q39 — correct at index 0
  {
    en: "What is attack detection?",
    ar: "ما هو اكتشاف الهجمات؟",
    options: [
      { en: "Identifying malicious activity in systems", ar: "اكتشاف الأنشطة الخبيثة في الأنظمة" },
      { en: "Blocking attackers from reaching systems through access control enforcement", ar: "منع المهاجمين من الوصول إلى الأنظمة عبر تطبيق ضوابط الوصول" },
      { en: "Recovering compromised systems to a known-good state after an incident", ar: "استعادة الأنظمة المخترقة إلى حالتها الجيدة المعروفة بعد وقوع حادث" },
      { en: "Simulating attacks to evaluate the effectiveness of existing defenses", ar: "محاكاة الهجمات لتقييم فاعلية الدفاعات الأمنية القائمة" },
    ],
    correctIndex: 0,
    explanation: "Attack detection identifies suspicious or harmful activity.",
    explanationAr: "اكتشاف الهجمات يحدد الأنشطة المشبوهة أو الضارة داخل الأنظمة لاتخاذ الإجراء المناسب.",
  },
  // Q40 — correct at index 1
  {
    en: "What is security monitoring?",
    ar: "ما هي مراقبة الأمن؟",
    options: [
      { en: "Reviewing and updating security policies and procedures on a scheduled basis", ar: "مراجعة وتحديث السياسات والإجراءات الأمنية وفق جدول زمني محدد" },
      { en: "Continuous observation of systems to detect threats", ar: "المراقبة المستمرة للأنظمة بهدف اكتشاف التهديدات" },
      { en: "Testing the incident response plan through structured tabletop exercises", ar: "اختبار خطة الاستجابة للحوادث من خلال تمارين محاكاة منظمة" },
      { en: "Auditing user permissions to verify access rights remain current and appropriate", ar: "تدقيق أذونات المستخدمين للتحقق من أن حقوق الوصول لا تزال حالية وملائمة" },
    ],
    correctIndex: 1,
    explanation: "Security monitoring helps detect threats early.",
    explanationAr: "مراقبة الأمن تراقب الأنظمة باستمرار للكشف المبكر عن التهديدات قبل أن تتسبب في أضرار.",
  },
];
