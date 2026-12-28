/* الفرص الخارجية. logo اختياري: شعار الجهة المقدمة، ويظهر اسم المنصة وحده إذا غاب.
   direct: true إذا كان الرابط لصفحة البرنامج نفسها، و false إذا كان لصفحة المنصة العامة. */
window.AFAQ = window.AFAQ || {};
AFAQ.providers = {
  niepdNamaa: { name: "المعهد الوطني للتطوير المهني التعليمي", platform: "منصة نمو", logo: "assets/img/niepd-logo.webp", url: "https://niepd.gov.sa/growth",
    note: "برامج مهنية تخصصية لشاغلي الوظائف التعليمية." },
  niepdValues: { name: "المعهد الوطني للتطوير المهني التعليمي", platform: "بوابة برامج المعهد", logo: "assets/img/niepd-logo.webp", url: "https://niepd.futurex.sa/p/general_pedagogical_track/",
    note: "برامج القيم والهوية والمسؤولية المهنية ضمن المسار التربوي العام." },
  abaad: { name: "وزارة التعليم", platform: "منصة أبعاد", logo: "assets/img/moe-logo.webp", url: "https://moe.futurex.sa/",
    note: "برامج السلامة والالتزام المؤسسي لمنسوبي التعليم." }
};
AFAQ.external = [
  { id: "x1", group: "niepdNamaa", title: "الاستراتيجيات ومهارات تدريس نماذج التعلم الإلكتروني", hours: 10, skill: "التدريس الرقمي",
    note: "تأكدي من المدة الحالية في منصة نمو.", brief: "اختيار استراتيجية التدريس المناسبة لنموذج التعلم الإلكتروني المستخدم.", url: "https://niepd.gov.sa/growth", direct: false },
  { id: "x2", group: "niepdNamaa", title: "الذكاء الاصطناعي التوليدي في التعليم", hours: 6, skill: "الذكاء الاصطناعي",
    brief: "أساسيات الذكاء التوليدي وهندسة الأوامر وتصميم أدوات التقويم باستخدام Microsoft Copilot.", url: "https://niepd.futurex.sa/courses/course-v1:NIEPD+W087+2026/about", direct: true },
  { id: "x3", group: "niepdNamaa", title: "التصميم التعليمي", hours: 12, skill: "التصميم التعليمي",
    brief: "مراحل التصميم التعليمي وتطبيقها في تخطيط الدروس وتنفيذها وتقويمها.", url: "https://niepd.futurex.sa/courses/course-v1:NIEPD+W060+2025/about", direct: true },
  { id: "x4", group: "niepdValues", title: "تعزيز القيم الإسلامية والوسطية", hours: 6, skill: "القيم التربوية",
    brief: "مبادئ الوسطية والاعتدال والتسامح وتطبيقها في البيئة المدرسية.", url: "https://niepd.futurex.sa/courses/course-v1:NIEPD+prg1-1+2025/about", direct: true },
  { id: "x5", group: "niepdValues", title: "تعزيز الهوية الوطنية والتنوع الثقافي", hours: 6, skill: "الهوية الوطنية",
    note: "تذكر صفحة البرنامج 9 ساعات؛ اعتمدي ما يظهر عند التسجيل.", brief: "ترسيخ الانتماء والتفاعل الإيجابي مع التنوع الثقافي داخل المدرسة.", url: "https://niepd.futurex.sa/courses/course-v1:NIEPD+prg1-2+2025/about", direct: true },
  { id: "x6", group: "niepdValues", title: "الأخلاقيات والمسؤوليات المهنية", hours: 6, skill: "أخلاقيات المهنة",
    brief: "أخلاقيات مهنة التعليم والأدلة واللوائح ذات الصلة بعمل المعلمة.", url: "https://niepd.futurex.sa/courses/course-v1:NIEPD+prg1-3+2025/about", direct: true },
  { id: "x7", group: "abaad", title: "برنامج الثمان الأولى للإسعافات الأولية", hours: 2, skill: "السلامة المدرسية",
    brief: "الإنعاش القلبي الرئوي، وجهاز إزالة الرجفان، والتعامل مع الاختناق والنزيف.", url: "https://moe.futurex.sa/courses/course-v1:moe+MOE88+moe4-2026/about", direct: true },
  { id: "x8", group: "abaad", title: "برنامج الالتزام", hours: 2, skill: "الالتزام المؤسسي",
    note: "تأكدي من المدة الحالية في منصة أبعاد.", brief: "معارف أساسية في الالتزام المؤسسي والحوكمة.", url: "https://moe.futurex.sa/courses/course-v1:moe+MOE87+moe5-2026/about", direct: true }
];
