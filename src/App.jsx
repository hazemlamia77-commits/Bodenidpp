import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  CircleCheck,
  ClipboardList,
  Clock3,
  Eye,
  EyeOff,
  Hammer,
  Instagram,
  KeyRound,
  Layers3,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  MoreHorizontal,
  Phone,
  Plus,
  Ruler,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

const translations = {
  en: {
    language: 'العربية',
    nav: { services: 'What we do', work: 'Selected work', approach: 'Our approach', contact: 'Contact', crm: 'CRM access' },
    eyebrow: 'THOUGHTFUL DESIGN. EXCEPTIONAL BUILD.',
    heroTitleA: 'A better way',
    heroTitleB: 'to build your',
    heroTitleC: 'next chapter.',
    heroBody: 'From the first conversation to the final detail, we bring considered design and careful craftsmanship together to make your home feel unmistakably yours.',
    ctaPrimary: 'Start a conversation',
    ctaSecondary: 'Explore our work',
    imageTag: 'A home, made around you',
    imageSub: 'DESIGN · BUILD · FINISH',
    scroll: 'SCROLL TO DISCOVER',
    ribbon: ['Good design listens', 'Craftsmanship matters', 'Built for real life', 'Details make the difference'],
    introLabel: 'A MORE CONSIDERED WAY TO BUILD',
    introTitleA: 'The best projects',
    introTitleB: 'start with a conversation.',
    introBody: 'A renovation is more than a building project. It is a chance to make everyday life work better. We bring clear communication, thoughtful planning and one considered team to every step.',
    introLink: 'Get to know our approach',
    principles: [
      { title: 'One team, start to finish', text: 'A clear point of contact keeps every decision moving and every detail connected.' },
      { title: 'Craft over shortcuts', text: 'Careful preparation and quality materials create work that feels right for years.' },
      { title: 'Your home, your way', text: 'We listen first, then shape a plan around the way you want to live.' },
    ],
    serviceLabel: 'WHAT WE DO',
    serviceTitleA: 'Room to imagine.',
    serviceTitleB: 'A team to make it real.',
    serviceBody: 'From one beautifully resolved room to a complete transformation, we bring clarity and care to the whole journey.',
    services: [
      { title: 'Extensions', text: 'Thoughtful new space that feels as though it has always belonged.' },
      { title: 'Loft conversions', text: 'Make more of your home with light-filled, beautifully planned space.' },
      { title: 'Home renovations', text: 'A considered refresh or a complete reworking, made to feel like you.' },
      { title: 'Kitchens & bathrooms', text: 'Everyday rooms, shaped around the details you will love living with.' },
    ],
    workLabel: 'A FEEL FOR THE FINISH',
    workTitleA: 'Spaces with',
    workTitleB: 'a little more meaning.',
    workBody: 'A glimpse of the spaces, materials and details that inspire the way we build. Project photography shown as concept imagery.',
    workMore: 'Discuss a project like this',
    workTag1: 'CITY HOME · RENOVATION',
    workName1: 'A calmer kind of home',
    workTag2: 'REAR EXTENSION · KITCHEN',
    workName2: 'Room to gather',
    conceptLabel: 'CONCEPT IMAGERY',
    processLabel: 'OUR APPROACH',
    processTitleA: 'Good work comes',
    processTitleB: 'from getting the details right.',
    processBody: 'A well-run project should feel as considered as the finished space. Here is how we bring an idea to life.',
    steps: [
      { title: 'Listen & understand', text: 'We start with your ideas, your home and what matters most to you.' },
      { title: 'Plan with purpose', text: 'We shape a clear scope, realistic next steps and the right team for the work.' },
      { title: 'Build with care', text: 'We keep communication open and quality in focus from first fix to final finish.' },
    ],
    quoteLabel: 'LET’S MAKE SOMETHING LAST',
    quoteTitleA: 'Your next chapter',
    quoteTitleB: 'starts with a hello.',
    quoteBody: 'Tell us a little about what you have in mind. We will be in touch to understand your project and talk through a sensible next step.',
    formName: 'Your name',
    formEmail: 'Email address',
    formPhone: 'Phone (optional)',
    formService: 'What are you considering?',
    formBudget: 'Approximate budget (optional)',
    formMessage: 'A little about your project',
    formNamePlaceholder: 'e.g. Alex Morgan',
    formEmailPlaceholder: 'you@example.com',
    formPhonePlaceholder: '+44 ...',
    formMessagePlaceholder: 'What would you love to change about your home?',
    chooseService: 'Choose a project type',
    chooseBudget: 'Choose a range',
    budgetOptions: ['Under £25,000', '£25,000–£50,000', '£50,000–£100,000', '£100,000+', 'Still exploring'],
    sendRequest: 'Send an enquiry',
    sending: 'Sending…',
    privacyNote: 'Your details are only used to respond to your enquiry.',
    successTitle: 'Thank you — we have your enquiry.',
    successBody: 'A member of the team will be in touch soon.',
    sendAnother: 'Send another enquiry',
    formError: 'Something went wrong. Please try again in a moment.',
    footerLine: 'Thoughtful spaces. Carefully made.',
    footerLegal: 'Yeni Hayat Contracting · Built around the way you live.',
    footerInstagram: 'Follow along',
    loginTitle: 'Your project, in good hands.',
    loginBody: 'A considered space for keeping conversations, enquiries and next steps together.',
    loginLabel: 'TEAM SIGN IN',
    username: 'Username',
    password: 'Password',
    usernamePlaceholder: 'Enter your username',
    passwordPlaceholder: 'Enter your password',
    signIn: 'Sign in to CRM',
    signingIn: 'Signing in…',
    loginError: 'The username or password is incorrect.',
    demoHint: 'Preview access',
    demoCredentials: 'Username: admin  ·  Password: YeniHayat!2026',
    protectedNote: 'Protected workspace · Your session is private',
    backToSite: 'Back to website',
    dashboard: 'Overview',
    leads: 'Enquiries',
    workspace: 'WORKSPACE',
    manager: 'Workspace manager',
    adminRole: 'Administrator',
    signOut: 'Sign out',
    overviewTitle: 'Good morning',
    overviewSub: 'Here’s what is happening with your enquiries.',
    allLeads: 'All enquiries',
    activeLeads: 'Active enquiries',
    quotesInProgress: 'Quotes in progress',
    projectsWon: 'Projects won',
    fromLastMonth: 'across all stages',
    pipelineTitle: 'Enquiry pipeline',
    pipelineSub: 'A clear view of every conversation',
    recentTitle: 'Recent enquiries',
    recentSub: 'The latest people to get in touch',
    viewAll: 'View all',
    addLead: 'New enquiry',
    searchPlaceholder: 'Search enquiries…',
    filterAll: 'All stages',
    contact: 'Contact',
    project: 'Project',
    stage: 'Stage',
    received: 'Received',
    source: 'Source',
    budget: 'Budget',
    message: 'Project notes',
    noLeads: 'No enquiries match your search.',
    noLeadsTitle: 'Your enquiries will appear here',
    noLeadsBody: 'When someone reaches out through the website, their details will be added to this workspace.',
    loading: 'Loading your workspace…',
    stageNames: { new: 'New', contacted: 'Contacted', survey: 'Survey booked', quoted: 'Quote sent', won: 'Won', lost: 'Closed' },
    newLeadTitle: 'Add an enquiry',
    newLeadSub: 'Keep a new conversation in one place.',
    saveLead: 'Save enquiry',
    saving: 'Saving…',
    cancel: 'Cancel',
    leadCreated: 'Enquiry added to your workspace.',
    stageUpdated: 'Pipeline stage updated.',
    updateError: 'Unable to save that change. Please try again.',
    sampleBadge: 'PREVIEW WORKSPACE · FICTIONAL SAMPLE RECORDS',
    today: 'Today',
    day: 'day ago',
    days: 'days ago',
    thisWeek: 'This week',
    thisMonth: 'This month',
    totalPipeline: 'LEAD COUNT',
    pipelineEmpty: 'New enquiries appear here as they come in.',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    serviceOptions: ['Rear extension', 'Loft conversion', 'Full home renovation', 'Kitchen & bathroom', 'Other'],
    crmLanguage: 'Switch language',
    mobileMenu: 'Open menu',
  },
  ar: {
    language: 'English',
    nav: { services: 'خدماتنا', work: 'أعمال مختارة', approach: 'منهجيتنا', contact: 'تواصل معنا', crm: 'دخول النظام' },
    eyebrow: 'تصميم مدروس. تنفيذ متقن.',
    heroTitleA: 'بداية أجمل',
    heroTitleB: 'لمساحة تصنع',
    heroTitleC: 'فصلك القادم.',
    heroBody: 'من أول حوار إلى أدق التفاصيل، نجمع بين التصميم المدروس والحرفية المتقنة لنصنع منزلاً يعكس أسلوبك بكل وضوح.',
    ctaPrimary: 'لنتحدث عن مشروعك',
    ctaSecondary: 'اكتشف أعمالنا',
    imageTag: 'منزل صُمم من أجلك',
    imageSub: 'تصميم · تنفيذ · تشطيب',
    scroll: 'اكتشف المزيد',
    ribbon: ['التصميم الجيد ينصت', 'الحرفية تصنع الفرق', 'مساحات تناسب الحياة', 'التفاصيل هي الأساس'],
    introLabel: 'طريقة أكثر عناية في البناء',
    introTitleA: 'المشاريع الرائعة',
    introTitleB: 'تبدأ بحوار صادق.',
    introBody: 'التجديد أكثر من مجرد أعمال بناء؛ إنه فرصة لجعل تفاصيل الحياة اليومية أفضل. نرافق كل خطوة بتواصل واضح وتخطيط مدروس وفريق واحد متكامل.',
    introLink: 'اكتشف منهجيتنا',
    principles: [
      { title: 'فريق واحد من البداية للنهاية', text: 'نقطة تواصل واضحة تربط القرارات والتفاصيل وتمضي بالمشروع بثبات.' },
      { title: 'إتقان بلا اختصارات', text: 'تخطيط دقيق ومواد مختارة بعناية لنتيجة تدوم وتزداد جمالاً.' },
      { title: 'منزلك على طريقتك', text: 'نبدأ بالإنصات، ثم نرسم خطة تناسب أسلوب حياتك.' },
    ],
    serviceLabel: 'خدماتنا',
    serviceTitleA: 'مساحة للخيال.',
    serviceTitleB: 'وفريق يحولها إلى واقع.',
    serviceBody: 'من تجديد غرفة واحدة إلى تحويل المنزل بالكامل، نرافق رحلتك بكل وضوح واهتمام.',
    services: [
      { title: 'التوسعات', text: 'مساحات جديدة مدروسة تبدو وكأنها كانت جزءاً من المنزل دائماً.' },
      { title: 'تحويل العلية', text: 'استفد من مساحة منزلك مع غرف مضيئة ومخطط لها بعناية.' },
      { title: 'تجديد المنازل', text: 'تجديد هادئ أو إعادة تصميم متكاملة تعبر عنك.' },
      { title: 'المطابخ والحمامات', text: 'مساحات يومية بتفاصيل ستحب العيش معها.' },
    ],
    workLabel: 'لمحة عن اللمسات النهائية',
    workTitleA: 'مساحات تحمل',
    workTitleB: 'معنى أكبر.',
    workBody: 'لمحة عن المساحات والخامات والتفاصيل التي تلهم طريقة تنفيذنا. الصور المعروضة تصورية للموقع.',
    workMore: 'ناقشنا مشروعاً مماثلاً',
    workTag1: 'منزل حضري · تجديد',
    workName1: 'هدوء يسكن المكان',
    workTag2: 'توسعة خلفية · مطبخ',
    workName2: 'مساحة تجمعنا',
    conceptLabel: 'صورة تصورية',
    processLabel: 'منهجيتنا',
    processTitleA: 'العمل المتقن',
    processTitleB: 'يبدأ بالتفاصيل الصحيحة.',
    processBody: 'يستحق المشروع المنظم عناية مماثلة للمساحة بعد اكتمالها. إليك كيف نحول الفكرة إلى واقع.',
    steps: [
      { title: 'نستمع ونفهم', text: 'نبدأ بأفكارك ومنزلك وما يعنيه لك أكثر من غيره.' },
      { title: 'نخطط بوضوح', text: 'نحدد نطاقاً واضحاً وخطوات واقعية والفريق المناسب للتنفيذ.' },
      { title: 'ننّفذ بعناية', text: 'نبقي التواصل مفتوحاً والجودة في مقدمة الاهتمام حتى آخر تفصيل.' },
    ],
    quoteLabel: 'لنبنِ شيئاً يدوم',
    quoteTitleA: 'فصلك القادم',
    quoteTitleB: 'يبدأ بكلمة مرحباً.',
    quoteBody: 'أخبرنا قليلاً عما تفكر فيه. سنتواصل معك لفهم مشروعك والحديث عن الخطوة التالية المناسبة.',
    formName: 'الاسم',
    formEmail: 'البريد الإلكتروني',
    formPhone: 'رقم الهاتف (اختياري)',
    formService: 'ما نوع المشروع؟',
    formBudget: 'الميزانية التقريبية (اختياري)',
    formMessage: 'أخبرنا عن مشروعك',
    formNamePlaceholder: 'مثال: أحمد محمد',
    formEmailPlaceholder: 'you@example.com',
    formPhonePlaceholder: '+44 ...',
    formMessagePlaceholder: 'ما الذي ترغب في تغييره في منزلك؟',
    chooseService: 'اختر نوع المشروع',
    chooseBudget: 'اختر نطاقاً',
    budgetOptions: ['أقل من £25,000', '£25,000–£50,000', '£50,000–£100,000', 'أكثر من £100,000', 'ما زلت أستكشف الخيارات'],
    sendRequest: 'إرسال الاستفسار',
    sending: 'جارٍ الإرسال…',
    privacyNote: 'سنستخدم بياناتك للرد على استفسارك فقط.',
    successTitle: 'شكراً لك — وصلنا استفسارك.',
    successBody: 'سيتواصل معك أحد أفراد الفريق قريباً.',
    sendAnother: 'إرسال استفسار آخر',
    formError: 'حدث خطأ ما. يرجى المحاولة مرة أخرى بعد قليل.',
    footerLine: 'مساحات مدروسة. وتنفيذ متقن.',
    footerLegal: 'يني حياة للمقاولات · مساحة تناسب أسلوب حياتك.',
    footerInstagram: 'تابعنا',
    loginTitle: 'مشروعك في أيدٍ أمينة.',
    loginBody: 'مساحة منظمة تجمع محادثاتك واستفساراتك والخطوات القادمة.',
    loginLabel: 'دخول الفريق',
    username: 'اسم المستخدم',
    password: 'كلمة المرور',
    usernamePlaceholder: 'أدخل اسم المستخدم',
    passwordPlaceholder: 'أدخل كلمة المرور',
    signIn: 'الدخول إلى النظام',
    signingIn: 'جارٍ الدخول…',
    loginError: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
    demoHint: 'دخول المعاينة',
    demoCredentials: 'المستخدم: admin  ·  كلمة المرور: YeniHayat!2026',
    protectedNote: 'مساحة محمية · جلستك خاصة',
    backToSite: 'العودة إلى الموقع',
    dashboard: 'نظرة عامة',
    leads: 'الاستفسارات',
    workspace: 'مساحة العمل',
    manager: 'مدير مساحة العمل',
    adminRole: 'مسؤول النظام',
    signOut: 'تسجيل الخروج',
    overviewTitle: 'صباح الخير',
    overviewSub: 'إليك لمحة عمّا يجري في استفساراتك.',
    allLeads: 'كل الاستفسارات',
    activeLeads: 'الاستفسارات النشطة',
    quotesInProgress: 'عروض الأسعار',
    projectsWon: 'مشاريع مؤكدة',
    fromLastMonth: 'ضمن جميع المراحل',
    pipelineTitle: 'مسار الاستفسارات',
    pipelineSub: 'رؤية واضحة لكل محادثة',
    recentTitle: 'أحدث الاستفسارات',
    recentSub: 'آخر من تواصل معنا',
    viewAll: 'عرض الكل',
    addLead: 'استفسار جديد',
    searchPlaceholder: 'ابحث في الاستفسارات…',
    filterAll: 'كل المراحل',
    contact: 'التواصل',
    project: 'المشروع',
    stage: 'المرحلة',
    received: 'تاريخ الوصول',
    source: 'المصدر',
    budget: 'الميزانية',
    message: 'ملاحظات المشروع',
    noLeads: 'لا توجد استفسارات تطابق بحثك.',
    noLeadsTitle: 'ستظهر استفساراتك هنا',
    noLeadsBody: 'عندما يتواصل أحد عبر الموقع، ستضاف بياناته إلى مساحة العمل هذه.',
    loading: 'جارٍ تحميل مساحة العمل…',
    stageNames: { new: 'جديد', contacted: 'تم التواصل', survey: 'موعد معاينة', quoted: 'تم إرسال عرض', won: 'تم الاتفاق', lost: 'مغلق' },
    newLeadTitle: 'إضافة استفسار',
    newLeadSub: 'احتفظ بالمحادثات الجديدة في مكان واحد.',
    saveLead: 'حفظ الاستفسار',
    saving: 'جارٍ الحفظ…',
    cancel: 'إلغاء',
    leadCreated: 'تمت إضافة الاستفسار إلى مساحة العمل.',
    stageUpdated: 'تم تحديث مرحلة الاستفسار.',
    updateError: 'تعذر حفظ التغيير. يرجى المحاولة مرة أخرى.',
    sampleBadge: 'مساحة معاينة · سجلات تجريبية وهمية',
    today: 'اليوم',
    day: 'منذ يوم',
    days: 'منذ أيام',
    thisWeek: 'هذا الأسبوع',
    thisMonth: 'هذا الشهر',
    totalPipeline: 'عدد الاستفسارات',
    pipelineEmpty: 'ستظهر الاستفسارات الجديدة هنا عند وصولها.',
    showPassword: 'إظهار كلمة المرور',
    hidePassword: 'إخفاء كلمة المرور',
    serviceOptions: ['توسعة خلفية', 'تحويل العلية', 'تجديد المنزل بالكامل', 'المطبخ والحمام', 'أخرى'],
    crmLanguage: 'تغيير اللغة',
    mobileMenu: 'فتح القائمة',
  },
};

const serviceIcons = [Layers3, Building2, Hammer, Sparkles];
const pipelineStages = ['new', 'contacted', 'survey', 'quoted', 'won', 'lost'];

function useLanguage() {
  const [language, setLanguage] = useState(() => window.localStorage.getItem('yh-language') || 'en');
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem('yh-language', language);
  }, [language]);
  return { language, setLanguage, t: translations[language] };
}

function Brand({ dark = false, compact = false }) {
  return (
    <a className={`brand ${dark ? 'brand-light' : ''} ${compact ? 'brand-compact' : ''}`} href="/" aria-label="Yeni Hayat Contracting home">
      <span className="brand-monogram">Y<span>H</span></span>
      {!compact && <span className="brand-wordmark"><strong>YENI HAYAT</strong><small>CONTRACTING</small></span>}
    </a>
  );
}

function LanguageToggle({ language, setLanguage, t, light = false }) {
  return (
    <button className={`language-toggle ${light ? 'language-toggle-light' : ''}`} type="button" onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')} aria-label={t.crmLanguage}>
      <span className="language-globe">文</span>{t.language}
    </button>
  );
}

function tiltOnMove(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  event.currentTarget.style.setProperty('--tilt-x', `${(x - 0.5) * 5}deg`);
  event.currentTarget.style.setProperty('--tilt-y', `${(0.5 - y) * 4}deg`);
}

function resetTilt(event) {
  event.currentTarget.style.setProperty('--tilt-x', '0deg');
  event.currentTarget.style.setProperty('--tilt-y', '0deg');
}

function MarketingSite() {
  const { language, setLanguage, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');
  const formRef = useRef(null);

  useEffect(() => {
    const nodes = document.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const jumpToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  async function submitEnquiry(event) {
    event.preventDefault();
    setSubmitting(true);
    setFormError('');
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    const serviceNames = t.serviceOptions;
    const serviceIndex = serviceNames.indexOf(payload.service);
    const serviceEnglish = translations.en.serviceOptions?.[serviceIndex];
    const serviceMap = {
      [t.serviceOptions[0]]: 'Rear extension',
      [t.serviceOptions[1]]: 'Loft conversion',
      [t.serviceOptions[2]]: 'Full home renovation',
      [t.serviceOptions[3]]: 'Kitchen & bathroom',
      [t.serviceOptions[4]]: 'Other',
    };
    const selectedBudget = payload.budget;
    const budgetIndex = t.budgetOptions.indexOf(selectedBudget);
    const budgetEnglish = translations.en.budgetOptions[budgetIndex] || '';
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, service: serviceMap[payload.service] || serviceEnglish, budget: budgetEnglish }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || t.formError);
      setSent(true);
      formRef.current?.reset();
    } catch (error) {
      setFormError(error.message || t.formError);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={`marketing-site ${language === 'ar' ? 'site-arabic' : ''}`}>
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className={`main-nav ${mobileOpen ? 'main-nav-open' : ''}`} aria-label="Main navigation">
            <a href="#services" onClick={() => setMobileOpen(false)}>{t.nav.services}</a>
            <a href="#work" onClick={() => setMobileOpen(false)}>{t.nav.work}</a>
            <a href="#approach" onClick={() => setMobileOpen(false)}>{t.nav.approach}</a>
            <a className="mobile-contact-link" href="#contact" onClick={() => setMobileOpen(false)}>{t.nav.contact}</a>
          </nav>
          <div className="header-actions">
            <LanguageToggle language={language} setLanguage={setLanguage} t={t} />
            <a className="header-cta" href="#contact">{t.nav.contact}<ArrowUpRight size={15} strokeWidth={1.7} /></a>
            <a className="crm-link" href="/crm" aria-label={t.nav.crm}><LockKeyhole size={15} />{t.nav.crm}</a>
          </div>
          <button className="mobile-menu-toggle" type="button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={t.mobileMenu} aria-expanded={mobileOpen}>
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main>
        <section className="hero-section" id="top">
          <div className="hero-grid site-container">
            <div className="hero-copy">
              <div className="eyebrow hero-eyebrow"><span className="eyebrow-mark" />{t.eyebrow}</div>
              <h1>{t.heroTitleA}<br />{t.heroTitleB}<br /><em>{t.heroTitleC}</em></h1>
              <p className="hero-description">{t.heroBody}</p>
              <div className="hero-buttons">
                <button className="button button-dark" type="button" onClick={jumpToContact}>{t.ctaPrimary}<ArrowRight size={17} /></button>
                <a className="text-link" href="#work">{t.ctaSecondary}<ArrowDownRight size={17} /></a>
              </div>
              <div className="hero-signoff"><span className="signoff-line" /><span>{t.imageSub}</span></div>
            </div>
            <div className="hero-visual-wrap" data-reveal>
              <div className="hero-orbit orbit-one" />
              <div className="hero-orbit orbit-two" />
              <div className="hero-image-card" onPointerMove={tiltOnMove} onPointerLeave={resetTilt}>
                <img src="/images/hero-architecture.jpg" alt="Contemporary London home with warm interior light" />
                <div className="hero-image-shade" />
                <div className="photo-label"><span className="photo-label-mark"><Sparkles size={14} /></span><span><strong>{t.imageTag}</strong><small>{t.imageSub}</small></span></div>
                <div className="photo-corner">YH<span> / 01</span></div>
                <div className="hero-stamp"><span>MADE</span><span>WITH</span><span>CARE</span><i /></div>
              </div>
              <div className="hero-visual-note"><span>01</span><span className="note-rule" /><span>THOUGHTFULLY BUILT</span></div>
              <div className="hero-bottom-note"><span className="note-dot" />{t.scroll}</div>
            </div>
          </div>
          <div className="hero-bottom-border" />
        </section>

        <section className="manifesto-ribbon" aria-label="Our values">
          <div className="ribbon-track">
            {[...t.ribbon, ...t.ribbon].map((item, index) => <span className="ribbon-item" key={`${item}-${index}`}><i />{item}</span>)}
          </div>
        </section>

        <section className="intro-section section-pad" id="approach">
          <div className="site-container intro-layout">
            <div className="section-kicker" data-reveal><span>01</span>{t.introLabel}</div>
            <div className="intro-main" data-reveal>
              <h2>{t.introTitleA}<br /><em>{t.introTitleB}</em></h2>
              <div className="intro-copy-row">
                <p>{t.introBody}</p>
                <a href="#process" className="round-link" aria-label={t.introLink}><ArrowDownRight size={23} /><span>{t.introLink}</span></a>
              </div>
            </div>
          </div>
          <div className="site-container principle-grid" data-reveal>
            {t.principles.map((principle, index) => (
              <article className="principle-card" key={principle.title}>
                <span className="principle-index">0{index + 1}</span>
                <div className="principle-icon">{index === 0 ? <Users size={19} /> : index === 1 ? <BadgeCheck size={19} /> : <Sparkles size={19} />}</div>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="services-section section-pad" id="services">
          <div className="site-container">
            <div className="section-heading-row" data-reveal>
              <div><div className="section-kicker"><span>02</span>{t.serviceLabel}</div><h2>{t.serviceTitleA}<br /><em>{t.serviceTitleB}</em></h2></div>
              <p className="section-heading-copy">{t.serviceBody}</p>
            </div>
            <div className="services-grid">
              {t.services.map((service, index) => {
                const Icon = serviceIcons[index];
                return (
                  <article className="service-card" key={service.title} data-reveal onPointerMove={tiltOnMove} onPointerLeave={resetTilt}>
                    <div className="service-card-top"><span className="service-number">0{index + 1}</span><span className="service-icon"><Icon size={21} strokeWidth={1.5} /></span></div>
                    <div className="service-card-content"><h3>{service.title}</h3><p>{service.text}</p></div>
                    <a href="#contact" className="service-arrow" aria-label={service.title}><ArrowUpRight size={18} /></a>
                    <div className="service-card-glow" />
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="work-section section-pad" id="work">
          <div className="site-container">
            <div className="section-heading-row work-heading" data-reveal>
              <div><div className="section-kicker"><span>03</span>{t.workLabel}</div><h2>{t.workTitleA}<br /><em>{t.workTitleB}</em></h2></div>
              <p className="section-heading-copy">{t.workBody}</p>
            </div>
            <div className="project-grid">
              <article className="project-card project-card-large" data-reveal onPointerMove={tiltOnMove} onPointerLeave={resetTilt}>
                <div className="project-image"><img src="/images/interior-renovation.jpg" alt="Calm living room inside a renovated townhouse" loading="lazy" /><span className="concept-chip">{t.conceptLabel}</span><span className="project-open"><ArrowUpRight size={18} /></span></div>
                <div className="project-caption"><span>{t.workTag1}</span><h3>{t.workName1}</h3></div>
              </article>
              <article className="project-card project-card-offset" data-reveal onPointerMove={tiltOnMove} onPointerLeave={resetTilt}>
                <div className="project-image"><img src="/images/kitchen-extension.jpg" alt="Warm bespoke kitchen opening onto a garden" loading="lazy" /><span className="concept-chip">{t.conceptLabel}</span><span className="project-open"><ArrowUpRight size={18} /></span></div>
                <div className="project-caption"><span>{t.workTag2}</span><h3>{t.workName2}</h3></div>
              </article>
            </div>
            <a className="work-bottom-link" href="#contact"><span>{t.workMore}</span><ArrowRight size={17} /></a>
          </div>
        </section>

        <section className="process-section section-pad" id="process">
          <div className="site-container process-layout">
            <div className="process-intro" data-reveal>
              <div className="section-kicker"><span>04</span>{t.processLabel}</div>
              <h2>{t.processTitleA}<br /><em>{t.processTitleB}</em></h2>
              <p>{t.processBody}</p>
              <div className="process-mark"><span>YH</span><i /></div>
            </div>
            <div className="process-steps">
              {t.steps.map((step, index) => (
                <article className="process-step" key={step.title} data-reveal>
                  <div className="step-number"><span>0{index + 1}</span><i /></div>
                  <div><h3>{step.title}</h3><p>{step.text}</p></div>
                  <div className="step-check"><Check size={16} /></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="contact-section section-pad" id="contact">
          <div className="site-container contact-layout">
            <div className="contact-copy" data-reveal>
              <div className="section-kicker"><span>05</span>{t.quoteLabel}</div>
              <h2>{t.quoteTitleA}<br /><em>{t.quoteTitleB}</em></h2>
              <p>{t.quoteBody}</p>
              <div className="contact-note"><span className="contact-note-icon"><Mail size={18} /></span><span>{t.privacyNote}</span></div>
              <div className="contact-ornament"><span /><span /><span /></div>
            </div>
            <div className="contact-form-wrap" data-reveal>
              {sent ? (
                <div className="form-success" role="status">
                  <div className="success-icon"><CircleCheck size={27} /></div>
                  <h3>{t.successTitle}</h3><p>{t.successBody}</p>
                  <button className="text-link success-again" type="button" onClick={() => { setSent(false); setFormError(''); }}>{t.sendAnother}<ArrowRight size={16} /></button>
                </div>
              ) : (
                <form className="enquiry-form" ref={formRef} onSubmit={submitEnquiry}>
                  <div className="form-row">
                    <label>{t.formName}<input name="name" required minLength="2" maxLength="100" placeholder={t.formNamePlaceholder} autoComplete="name" /></label>
                    <label>{t.formEmail}<input name="email" type="email" required maxLength="160" placeholder={t.formEmailPlaceholder} autoComplete="email" /></label>
                  </div>
                  <div className="form-row">
                    <label>{t.formPhone}<input name="phone" type="tel" maxLength="40" placeholder={t.formPhonePlaceholder} autoComplete="tel" /></label>
                    <label>{t.formService}<span className="select-wrap"><select name="service" defaultValue="" required><option value="" disabled>{t.chooseService}</option>{t.serviceOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select><ChevronDown size={15} /></span></label>
                  </div>
                  <label>{t.formBudget}<span className="select-wrap"><select name="budget" defaultValue=""><option value="">{t.chooseBudget}</option>{t.budgetOptions.map((option) => <option key={option} value={option}>{option}</option>)}</select><ChevronDown size={15} /></span></label>
                  <label>{t.formMessage}<textarea name="message" rows="3" maxLength="1200" placeholder={t.formMessagePlaceholder} /></label>
                  {formError && <p className="form-error" role="alert">{formError}</p>}
                  <div className="form-submit-row"><button className="button button-dark form-submit" type="submit" disabled={submitting}>{submitting ? t.sending : t.sendRequest}<Send size={16} /></button><span>{t.privacyNote}</span></div>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-container footer-top"><Brand dark /><p>{t.footerLine}</p><a href="https://www.instagram.com/yenihayatcontracting?cnvx=YmJjaHlhem5keXV2" target="_blank" rel="noreferrer"><Instagram size={16} />{t.footerInstagram}<ArrowUpRight size={14} /></a></div>
        <div className="site-container footer-bottom"><span>© {new Date().getFullYear()} YENI HAYAT CONTRACTING</span><span>{t.footerLegal}</span><a href="#top">BACK TO TOP ↑</a></div>
      </footer>
    </div>
  );
}

function CRMLogin({ language, setLanguage, t, onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onLogin(username, password);
    } catch (failure) {
      setError(failure.message || t.loginError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="crm-login-page">
      <section className="login-story-panel">
        <div className="login-story-top"><Brand dark /><span className="login-edition">YH / WORKSPACE</span></div>
        <div className="login-architecture-art" aria-hidden="true">
          <div className="login-art-orbit login-art-orbit-one" /><div className="login-art-orbit login-art-orbit-two" />
          <div className="login-art-block block-back" /><div className="login-art-block block-mid" /><div className="login-art-block block-front" />
          <div className="login-art-line line-one" /><div className="login-art-line line-two" />
          <span className="login-art-mark">01<span> / 03</span></span>
        </div>
        <div className="login-story-copy"><span className="login-mini-label">A MORE CONSIDERED WAY TO BUILD</span><h1>{t.loginTitle}</h1><p>{t.loginBody}</p></div>
        <div className="login-story-bottom"><ShieldCheck size={15} /><span>{t.protectedNote}</span></div>
      </section>
      <section className="login-form-panel">
        <div className="login-form-top"><a className="back-link" href="/"><ArrowRight className="back-link-arrow" size={16} />{t.backToSite}</a><LanguageToggle language={language} setLanguage={setLanguage} t={t} /></div>
        <div className="login-form-content">
          <div className="login-form-icon"><KeyRound size={21} /></div>
          <span className="login-label">{t.loginLabel}</span>
          <h2>{t.nav.crm}</h2>
          <p className="login-form-intro">{t.protectedNote}</p>
          <form onSubmit={submit} className="login-form">
            <label>{t.username}<span className="login-input-wrap"><Users size={16} /><input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" placeholder={t.usernamePlaceholder} required /></span></label>
            <label>{t.password}<span className="login-input-wrap"><LockKeyhole size={16} /><input value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder={t.passwordPlaceholder} type={showPassword ? 'text' : 'password'} required /><button className="password-toggle" type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t.hidePassword : t.showPassword}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>
            {error && <p className="form-error login-error" role="alert">{error}</p>}
            <button className="button button-dark login-submit" type="submit" disabled={busy}>{busy ? t.signingIn : t.signIn}<ArrowRight size={16} /></button>
          </form>
          {import.meta.env.DEV && <div className="demo-credentials"><div className="demo-credentials-icon"><Sparkles size={15} /></div><div><strong>{t.demoHint}</strong><span>{t.demoCredentials}</span></div></div>}
          <div className="login-secure-note"><LockKeyhole size={13} />{t.protectedNote}</div>
        </div>
        <div className="login-panel-footer"><span>YENI HAYAT CONTRACTING</span><span>PRIVATE WORKSPACE · 01</span></div>
      </section>
    </main>
  );
}

function CrmPortal() {
  const { language, setLanguage, t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [leads, setLeads] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/auth/session')
      .then((response) => response.json())
      .then((data) => {
        if (cancelled) return;
        if (data.authenticated) {
          setAuthenticated(true);
          setUsername(data.username);
          return fetch('/api/leads');
        }
        return null;
      })
      .then((response) => response?.json())
      .then((data) => { if (!cancelled && data?.leads) setLeads(data.leads); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function showToast(message) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3200);
  }

  async function login(user, pass) {
    const response = await fetch('/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: user, password: pass }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || t.loginError);
    setAuthenticated(true);
    setUsername(data.username);
    await loadLeads();
  }

  async function loadLeads() {
    const response = await fetch('/api/leads');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || t.updateError);
    setLeads(data.leads || []);
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthenticated(false);
    setLeads([]);
    setUsername('');
    setActiveTab('overview');
  }

  async function updateStage(id, stage) {
    const previous = leads;
    setLeads((current) => current.map((lead) => lead.id === id ? { ...lead, stage } : lead));
    try {
      const response = await fetch(`/api/leads/${encodeURIComponent(id)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stage }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t.updateError);
      setLeads((current) => current.map((lead) => lead.id === id ? data.lead : lead));
      showToast(t.stageUpdated);
    } catch {
      setLeads(previous);
      showToast(t.updateError);
    }
  }

  async function addLead(payload) {
    const response = await fetch('/api/crm/leads', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || t.updateError);
    setLeads((current) => [data.lead, ...current]);
    setShowLeadModal(false);
    showToast(t.leadCreated);
  }

  if (loading) return <div className="crm-loading"><div className="loading-mark">YH</div><span>{t.loading}</span></div>;
  if (!authenticated) return <CRMLogin language={language} setLanguage={setLanguage} t={t} onLogin={login} />;

  return (
    <main className={`crm-shell ${language === 'ar' ? 'crm-arabic' : ''}`}>
      <aside className="crm-sidebar">
        <div className="crm-sidebar-brand"><Brand dark /><span className="crm-workspace-caption">{t.workspace}</span></div>
        <div className="crm-sidebar-section-label">{t.workspace}</div>
        <nav className="crm-sidebar-nav" aria-label="CRM navigation">
          <button className={activeTab === 'overview' ? 'active' : ''} type="button" onClick={() => setActiveTab('overview')}><LayoutDashboard size={17} />{t.dashboard}</button>
          <button className={activeTab === 'leads' ? 'active' : ''} type="button" onClick={() => setActiveTab('leads')}><ClipboardList size={17} />{t.leads}<span className="nav-count">{leads.length}</span></button>
        </nav>
        <div className="crm-sidebar-spacer" />
        <div className="crm-sidebar-help"><div className="help-orbit"><Sparkles size={17} /></div><strong>{t.loginTitle}</strong><span>{t.loginBody}</span><a href="/#contact">{t.nav.contact}<ArrowUpRight size={14} /></a></div>
        <div className="crm-user-card"><span className="user-avatar">{username.slice(0, 1).toUpperCase() || 'A'}</span><span className="user-card-text"><strong>{username}</strong><small>{t.adminRole}</small></span><button type="button" onClick={logout} aria-label={t.signOut}><LogOut size={16} /></button></div>
      </aside>

      <section className="crm-main">
        <header className="crm-topbar">
          <div className="crm-breadcrumb"><span>YH /</span><strong>{activeTab === 'overview' ? t.dashboard : t.leads}</strong></div>
          <div className="crm-topbar-actions"><span className="crm-today"><CalendarDays size={15} />{new Intl.DateTimeFormat(language === 'ar' ? 'ar' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date())}</span><LanguageToggle language={language} setLanguage={setLanguage} t={t} light /><span className="topbar-avatar">{username.slice(0, 1).toUpperCase() || 'A'}</span></div>
        </header>
        <div className="crm-content">
          <div className="crm-welcome-row"><div><span className="crm-welcome-kicker">YENI HAYAT · CRM</span><h1>{activeTab === 'overview' ? t.overviewTitle : t.leads}<span className="welcome-period">.</span></h1><p>{activeTab === 'overview' ? t.overviewSub : t.recentSub}</p></div><button className="button button-dark crm-add-button" type="button" onClick={() => setShowLeadModal(true)}><Plus size={17} />{t.addLead}</button></div>
          {leads.some((lead) => lead.demo) && <div className="sample-banner"><Sparkles size={15} /><span>{t.sampleBadge}</span></div>}
          {activeTab === 'overview' ? <CrmOverview leads={leads} t={t} language={language} onViewAll={() => { setActiveTab('leads'); setSearch(''); setStageFilter('all'); }} onUpdateStage={updateStage} /> : <CrmLeadList leads={leads} t={t} language={language} search={search} setSearch={setSearch} stageFilter={stageFilter} setStageFilter={setStageFilter} onUpdateStage={updateStage} />}
        </div>
        <footer className="crm-footer"><span>YENI HAYAT CONTRACTING · PRIVATE WORKSPACE</span><button type="button" onClick={logout}><LogOut size={14} />{t.signOut}</button></footer>
      </section>
      {toast && <div className="crm-toast" role="status"><CircleCheck size={17} />{toast}</div>}
      {showLeadModal && <NewLeadModal t={t} onClose={() => setShowLeadModal(false)} onSave={addLead} />}
    </main>
  );
}

function CrmOverview({ leads, t, language, onViewAll, onUpdateStage }) {
  const active = leads.filter((lead) => !['won', 'lost'].includes(lead.stage)).length;
  const quotes = leads.filter((lead) => lead.stage === 'quoted').length;
  const won = leads.filter((lead) => lead.stage === 'won').length;
  const stats = [
    { label: t.allLeads, value: leads.length, icon: ClipboardList, className: 'stat-ink' },
    { label: t.activeLeads, value: active, icon: Users, className: 'stat-sage' },
    { label: t.quotesInProgress, value: quotes, icon: Ruler, className: 'stat-sand' },
    { label: t.projectsWon, value: won, icon: CircleCheck, className: 'stat-olive' },
  ];
  const counts = pipelineStages.map((stage) => ({ stage, count: leads.filter((lead) => lead.stage === stage).length }));
  const maxCount = Math.max(1, ...counts.map((item) => item.count));
  const recentLeads = leads.slice(0, 4);
  return (
    <>
      <div className="crm-stats-grid">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return <article className={`crm-stat-card ${stat.className}`} key={stat.label} style={{ '--card-delay': `${index * 70}ms` }}><div className="stat-card-top"><span>{stat.label}</span><Icon size={17} /></div><strong>{stat.value.toLocaleString(language === 'ar' ? 'ar' : 'en-GB')}</strong><small>{t.fromLastMonth}</small><div className="stat-card-decoration" /></article>;
        })}
      </div>
      <div className="crm-dashboard-grid">
        <section className="crm-panel pipeline-panel">
          <div className="panel-heading"><div><h2>{t.pipelineTitle}</h2><p>{t.pipelineSub}</p></div><span className="panel-icon"><Layers3 size={17} /></span></div>
          <div className="pipeline-total"><strong>{leads.length.toLocaleString(language === 'ar' ? 'ar' : 'en-GB')}</strong><span>{t.totalPipeline}</span></div>
          <div className="pipeline-bars">{counts.map(({ stage, count }, index) => <div className="pipeline-row" key={stage}><span className={`stage-dot stage-dot-${stage}`} /><span className="pipeline-stage-label">{t.stageNames[stage]}</span><div className="pipeline-bar-track"><span className={`pipeline-bar-fill fill-${stage}`} style={{ width: `${Math.max(count ? 10 : 0, (count / maxCount) * 100)}%`, animationDelay: `${index * 100}ms` }} /></div><strong>{count}</strong></div>)}</div>
          <div className="pipeline-legend"><span><i />{t.activeLeads}</span><span>{t.thisMonth}</span></div>
        </section>
        <section className="crm-panel recent-panel">
          <div className="panel-heading"><div><h2>{t.recentTitle}</h2><p>{t.recentSub}</p></div><button className="icon-plain" type="button" aria-label="More options"><MoreHorizontal size={20} /></button></div>
          {recentLeads.length ? <div className="recent-list">{recentLeads.map((lead) => <div className="recent-lead" key={lead.id}><span className="lead-initials">{initials(lead.name)}</span><span className="recent-lead-copy"><strong>{lead.name}</strong><small>{lead.service}</small></span><span className={`stage-badge stage-${lead.stage}`}>{t.stageNames[lead.stage]}</span></div>)}</div> : <div className="crm-empty-small"><span className="empty-mini-icon"><ClipboardList size={20} /></span><p>{t.noLeadsBody}</p></div>}
          <button className="panel-footer-link" type="button" onClick={onViewAll}>{t.viewAll}<ArrowRight size={15} /></button>
        </section>
      </div>
      <section className="crm-panel overview-table-panel"><div className="panel-heading"><div><h2>{t.recentTitle}</h2><p>{t.recentSub}</p></div><button className="panel-text-link" type="button" onClick={onViewAll}>{t.viewAll}<ArrowRight size={15} /></button></div><LeadTable leads={recentLeads.slice(0, 3)} t={t} language={language} onUpdateStage={onUpdateStage} compact /></section>
    </>
  );
}

function CrmLeadList({ leads, t, language, search, setSearch, stageFilter, setStageFilter, onUpdateStage }) {
  const filtered = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    return leads.filter((lead) => {
      const matchesStage = stageFilter === 'all' || lead.stage === stageFilter;
      const searchable = `${lead.name} ${lead.email} ${lead.service} ${lead.source}`.toLowerCase();
      return matchesStage && (!normalized || searchable.includes(normalized));
    });
  }, [leads, search, stageFilter]);
  return (
    <section className="crm-panel lead-list-panel">
      <div className="lead-list-toolbar"><div className="crm-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder} /><kbd>⌘ K</kbd></div><label className="stage-filter-label"><span>{t.stage}</span><span className="select-wrap crm-select-wrap"><select value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}><option value="all">{t.filterAll}</option>{pipelineStages.map((stage) => <option value={stage} key={stage}>{t.stageNames[stage]}</option>)}</select><ChevronDown size={14} /></span></label></div>
      {filtered.length ? <LeadTable leads={filtered} t={t} language={language} onUpdateStage={onUpdateStage} /> : <div className="crm-empty"><div className="crm-empty-icon"><Search size={24} /></div><h3>{leads.length ? t.noLeads : t.noLeadsTitle}</h3><p>{leads.length ? t.noLeads : t.noLeadsBody}</p></div>}
      <div className="lead-list-footer"><span>{filtered.length} {t.leads.toLowerCase()}</span><span>{t.thisMonth}</span></div>
    </section>
  );
}

function LeadTable({ leads, t, language, onUpdateStage, compact = false }) {
  if (!leads.length) return <div className="crm-empty"><div className="crm-empty-icon"><ClipboardList size={24} /></div><h3>{t.noLeadsTitle}</h3><p>{t.noLeadsBody}</p></div>;
  return (
    <div className={`leads-table-wrap ${compact ? 'leads-table-compact' : ''}`}>
      <table className="leads-table">
        <thead><tr><th>{t.contact}</th><th>{t.project}</th><th>{t.budget}</th><th>{t.stage}</th><th>{t.received}</th><th aria-label="Actions" /></tr></thead>
        <tbody>{leads.map((lead) => <tr key={lead.id}>
          <td><div className="contact-cell"><span className="lead-initials">{initials(lead.name)}</span><span><strong>{lead.name}</strong><small>{lead.email}</small></span></div></td>
          <td><div className="project-cell"><strong>{lead.service}</strong><small>{lead.source}</small></div></td>
          <td><span className="budget-cell">{lead.budget || '—'}</span></td>
          <td><span className="select-wrap table-stage-select"><select className={`stage-select-value stage-${lead.stage}`} value={lead.stage} onChange={(event) => onUpdateStage(lead.id, event.target.value)} aria-label={`${t.stage}: ${lead.name}`}>{pipelineStages.map((stage) => <option value={stage} key={stage}>{t.stageNames[stage]}</option>)}</select><ChevronDown size={12} /></span></td>
          <td><span className="date-cell">{formatDate(lead.createdAt, language)}</span></td>
          <td><button className="icon-plain row-more" type="button" title={lead.message || lead.service} aria-label={t.message}><MoreHorizontal size={18} /></button></td>
        </tr>)}</tbody>
      </table>
    </div>
  );
}

function NewLeadModal({ t, onClose, onSave }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      await onSave(Object.fromEntries(form.entries()));
    } catch (failure) {
      setError(failure.message || t.updateError);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="lead-modal" role="dialog" aria-modal="true" aria-labelledby="lead-modal-title">
        <div className="modal-heading"><div><span className="modal-kicker">YH · CRM</span><h2 id="lead-modal-title">{t.newLeadTitle}</h2><p>{t.newLeadSub}</p></div><button className="modal-close" type="button" onClick={onClose} aria-label={t.cancel}><X size={18} /></button></div>
        <form className="modal-form" onSubmit={submit}>
          <div className="form-row"><label>{t.formName}<input name="name" required minLength="2" maxLength="100" autoFocus placeholder={t.formNamePlaceholder} /></label><label>{t.formEmail}<input name="email" type="email" required maxLength="160" placeholder={t.formEmailPlaceholder} /></label></div>
          <div className="form-row"><label>{t.formPhone}<input name="phone" type="tel" maxLength="40" placeholder={t.formPhonePlaceholder} /></label><label>{t.formService}<span className="select-wrap"><select name="service" defaultValue="" required><option value="" disabled>{t.chooseService}</option>{translations.en.serviceOptions.map((option, index) => <option value={option} key={option}>{t.serviceOptions[index]}</option>)}</select><ChevronDown size={15} /></span></label></div>
          <div className="form-row"><label>{t.formBudget}<input name="budget" maxLength="60" placeholder={t.chooseBudget} /></label><label>{t.stage}<span className="select-wrap"><select name="stage" defaultValue="new">{pipelineStages.map((stage) => <option value={stage} key={stage}>{t.stageNames[stage]}</option>)}</select><ChevronDown size={15} /></span></label></div>
          <label>{t.message}<textarea name="message" rows="3" maxLength="1200" placeholder={t.formMessagePlaceholder} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions"><button className="button button-quiet" type="button" onClick={onClose}>{t.cancel}</button><button className="button button-dark" type="submit" disabled={busy}>{busy ? t.saving : t.saveLead}<ArrowRight size={16} /></button></div>
        </form>
      </section>
    </div>
  );
}

function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

function formatDate(value, language) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(language === 'ar' ? 'ar' : 'en-GB', { day: 'numeric', month: 'short' }).format(date);
}

export default function App() {
  const location = useLocation();
  return location.pathname.startsWith('/crm') ? <CrmPortal /> : <MarketingSite />;
}
