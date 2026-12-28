/* مداخل الاحتياج، وقائمة الأدوات، وأدوات الاستوديو الخارجية. */
window.AFAQ = window.AFAQ || {};
AFAQ.toolList = [
  { id: "objective", title: "مصمم الأهداف التعليمية", brief: "صياغة هدف قابل للملاحظة والقياس من بنك أفعال مصنف.", skill: "التخطيط" },
  { id: "planner", title: "مخطط الحصة الذكي", brief: "توزيع زمن الحصة على مراحلها بحيث يطابق المجموع مدتها.", skill: "التخطيط" },
  { id: "differentiation", title: "مصمم التدريس المتمايز", brief: "هدف مشترك بثلاثة مسارات: دعم وأساسي وإثراء.", skill: "التدريس المتمايز" },
  { id: "analyzer", title: "محلل نواتج التعلم", brief: "المتوسط ونسبة الإتقان وتوزيع الدرجات من قائمة مجهلة.", skill: "التقويم" },
  { id: "rubric", title: "مصمم سلالم التقدير", brief: "معايير موزونة بأوصاف سلوكية في أربعة مستويات.", skill: "التقويم" },
  { id: "exit", title: "مصمم بطاقات الخروج", brief: "بطاقات فهم وتطبيق وتأمل جاهزة للطباعة.", skill: "التقويم" },
  { id: "remedial", title: "مصمم الخطط العلاجية", brief: "خطة أسبوعية لمعالجة فجوة محددة ومتابعتها.", skill: "التدريس المتمايز" },
  { id: "priorities", title: "منظم الأولويات المهنية", brief: "ترتيب المهام في مصفوفة الأهمية والاستعجال.", skill: "التنظيم المهني" }
];
AFAQ.needs = [
  { id: "plan", title: "التخطيط", ask: "أريد درسًا واضح الهدف ومضبوط الزمن",
    tool: { title: "مخطط الحصة الذكي", href: "tools.html#planner" },
    ref: { title: "دليل المعلم في التعليم الإلكتروني", href: "library.html#l19" },
    learn: { title: "برنامج التخطيط للتدريس", href: "https://niepd.futurex.sa/courses/course-v1:NIEPD+prg7-1+2025/about" } },
  { id: "diff", title: "التدريس المتمايز", ask: "أريد نشاطًا واحدًا يناسب مستويات متعددة",
    tool: { title: "مصمم التدريس المتمايز", href: "tools.html#differentiation" },
    ref: { title: "أمر: نشاط متمايز", href: "studio.html#prompt-3" },
    learn: { title: "برنامج مهارات التعامل مع الفروق الفردية", href: "https://niepd.futurex.sa/courses/course-v1:NIEPD+prg5-2+2025/about" } },
  { id: "assess", title: "التقويم", ask: "أريد أن أعرف ماذا تعلمت طالباتي",
    tool: { title: "محلل نواتج التعلم", href: "tools.html#analyzer" },
    ref: { title: "ندوة تقويم التعلم في عصر الذكاء الاصطناعي", href: "videos.html#hzj56yIpXm8" },
    learn: { title: "برنامج مهارات واستراتيجيات تطبيق التقويم", href: "https://niepd.futurex.sa/courses/course-v1:NIEPD+prg9-2+2025/about" } },
  { id: "design", title: "التصميم", ask: "أريد مادة تعليمية جيدة البناء والشكل",
    tool: { title: "مصمم الأوامر في الاستوديو", href: "studio.html#builder" },
    ref: { title: "معايير تطوير المحتوى الرقمي التعليمي", href: "https://nelc.gov.sa/regulations-and-standards/elearning-content-standards" },
    learn: { title: "برنامج التصميم التعليمي", href: "https://niepd.futurex.sa/courses/course-v1:NIEPD+W060+2025/about" } },
  { id: "digital", title: "التمكين الرقمي", ask: "أريد توظيف التقنية والذكاء الاصطناعي بثقة",
    tool: { title: "مصمم الأوامر في الاستوديو", href: "studio.html#builder" },
    ref: { title: "دليل هندسة الأوامر في التعليم", href: "https://sdaia.gov.sa/ar/MediaCenter/KnowledgeCenter/ResearchLibrary/PromptEngineeringGuideEducation-ar.pdf" },
    learn: { title: "برنامج الذكاء الاصطناعي التوليدي في التعليم", href: "https://niepd.futurex.sa/courses/course-v1:NIEPD+W087+2026/about" } },
  { id: "organize", title: "التنظيم المهني", ask: "أريد ترتيب مهامي وحماية وقتي",
    tool: { title: "منظم الأولويات المهنية", href: "tools.html#priorities" },
    ref: { title: "دليل أنشطة التطوير المهني التعليمي", href: "https://niepd.gov.sa/pd-guide" },
    learn: { title: "برنامج مجتمعات التعلم المهنية", href: "https://niepd.futurex.sa/courses/course-v1:NIEPD+prg3-1+2025/about" } }
];
/* group: "account" خدمات بالحساب التعليمي، و "support" أدوات مساندة. */
AFAQ.aiTools = [
  { name: "Microsoft Teams", group: "account", use: "الفصول الافتراضية والواجبات والتواصل الصفي.", access: "الدخول بالحساب التعليمي.", url: "https://teams.microsoft.com/" },
  { name: "Microsoft Forms", group: "account", use: "اختبارات قصيرة وبطاقات خروج واستطلاع فهم سريع.", access: "الدخول بالحساب التعليمي.", url: "https://forms.office.com/" },
  { name: "Microsoft PowerPoint", group: "account", use: "عروض الدرس وبطاقات الأنشطة والقصص المصورة.", access: "من بوابة Microsoft 365 بالحساب التعليمي.", url: "https://www.microsoft365.com/" },
  { name: "Microsoft Excel", group: "account", use: "تنظيم درجات دون أسماء ورسم توزيعها.", access: "من بوابة Microsoft 365 بالحساب التعليمي.", url: "https://www.microsoft365.com/" },
  { name: "Microsoft OneNote", group: "account", use: "دفتر ملاحظات الصف والتغذية الراجعة الفردية.", access: "الدخول بالحساب التعليمي.", url: "https://www.onenote.com/" },
  { name: "Microsoft Sway", group: "account", use: "صفحة درس تفاعلية قصيرة تُشارك برابط.", access: "عبر المتصفح بالحساب التعليمي.", url: "https://sway.cloud.microsoft/" },
  { name: "Microsoft Copilot", group: "support", use: "مسودات الدروس والأسئلة وتبسيط النصوص.", access: "تختلف المزايا بحسب نوع الحساب. يتناوله برنامج المعهد الوطني في الذكاء التوليدي.", url: "https://copilot.microsoft.com/" },
  { name: "Microsoft Designer", group: "support", use: "صور وبطاقات بصرية للدرس.", access: "يعمل بحساب Microsoft شخصي، وقد لا يقبل الحساب التعليمي. لا تستخدميه مع بيانات الطالبات.", url: "https://designer.microsoft.com/" },
  { name: "Canva for Education", group: "support", use: "أوراق عمل وملصقات وعروض تعليمية.", access: "يتطلب تحقق Canva من أهلية المعلمة، وموافقة المدرسة قبل استخدامه مع الطالبات.", url: "https://www.canva.com/education/" }
];
