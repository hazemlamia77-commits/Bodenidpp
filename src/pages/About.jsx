import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpLeft, Compass, Eye, Handshake, Home, ShieldCheck, Sparkles } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';
import { Reveal, SectionHeading } from '../components/Reveal.jsx';
import { usePageTitle } from '../lib/hooks.js';
import { instagramUrl } from '../components/SiteLayout.jsx';
import { asset } from '../lib/runtime.js';

export default function About() {
  usePageTitle('من نحن');
  return (
    <>
      <PageHero eyebrow="من نحن" title={<>العقار قرار شخصي.<br /><em>ونتعامل معه كذلك.</em></>} description="BodenDip Properties—منازل فاخرة، مواقع مميزة، وإرشاد موثوق في دبي." image="/images/property-villa.jpg" />
      <section className="section about-story">
        <div className="container about-story-grid">
          <Reveal className="about-story-visual"><img src={asset('/images/property-penthouse.jpg')} alt="مساحة معيشة فاخرة بإطلالة على دبي" /><div><span dir="ltr">BODENDIP PROPERTIES</span><strong>Dubai, UAE</strong></div></Reveal>
          <Reveal className="about-story-copy" delay={0.1}><span className="eyebrow"><i />قصة نهجنا</span><h2>نبيع العقار،<br />لكننا نهتم <em>بالقرار.</em></h2><p className="lead">مو هدفنا نبيع لكل الناس… هدفنا نبيع الشي الصح للشخص الصح.</p><p>من هذه الفكرة تبدأ طريقة عملنا في BodenDip. قد يأتيك عميل يبحث عن عقار بمواصفات أو منطقة أو ميزانية معينة، وقد يكون الأنسب له خيار مختلف لم يفكر فيه. دورنا أن نستمع بصدق، نوضح الصورة، ونساعد على اختيار ما يناسب حياته وهدفه.</p><p>نؤمن أن الثقة تُبنى بالتفاصيل الصغيرة: إجابة واضحة، عدم إخفاء ملاحظة، ومتابعة حقيقية بعد أول حديث.</p><Link to="/contact" className="text-link">لنتعرف على بعض <ArrowLeft size={17} /></Link></Reveal>
        </div>
      </section>
      <section className="about-quote"><div className="container"><Reveal><Sparkles size={28} /><blockquote>«مو كل صفقة لازم تتم…<br />أحيانًا الصح هو أن نوجهك نحو <em>القرار الصح.</em>»</blockquote><span>BODENDIP PHILOSOPHY</span></Reveal></div></section>
      <section className="section values-section">
        <div className="container"><SectionHeading align="center" eyebrow="ما يوجهنا" title={<>قيم نظهرها <em>في العمل.</em></>} description="ليست شعارات على الجدار؛ هذه هي المعايير التي نعود إليها في كل ترشيح ونصيحة." /><div className="values-grid">{[[Eye, 'وضوح', 'نشرح ما نعرفه وما لا نعرفه، ونوضح الفروق بين الخيارات بدل دفعك نحو أسرع جواب.'], [ShieldCheck, 'ثقة', 'نحترم ميزانيتك وخصوصيتك ووقتك، ونضع مصلحتك في مركز الحديث قبل عمولة الصفقة.'], [Compass, 'بصيرة', 'نقرأ الموقع والعقار وهدفك معًا، لأن الفرصة الجيدة هي التي تناسب سياقك أنت.'], [Handshake, 'متابعة', 'لا ينتهي دورنا عند إرسال رابط عقار؛ نبقى معك في المعاينة والتساؤلات والخطوة التالية.']].map(([Icon, title, text], index) => <Reveal className="value-card" delay={index * 0.08} key={title}><span><Icon size={26} /></span><small>0{index + 1}</small><h3>{title}</h3><p>{text}</p></Reveal>)}</div></div>
      </section>
      <section className="section about-promise">
        <div className="container about-promise-grid"><Reveal><span className="eyebrow is-light"><i />وعدنا لك</span><h2>معلومة أصدق.<br />خيار أنسب.<br /><em>وحديث يحترمك.</em></h2></Reveal><Reveal delay={0.1} className="promise-list">{[[Home, 'نرشح ما يناسبك', 'وليس كل ما هو متاح.'], [Eye, 'نوضح الصورة', 'بما لها وما عليها.'], [Handshake, 'نبقى على تواصل', 'قبل الصفقة وبعدها.']].map(([Icon, title, text]) => <div key={title}><Icon size={24} /><span><strong>{title}</strong><p>{text}</p></span></div>)}</Reveal></div>
      </section>
      <section className="simple-cta"><div className="container"><Reveal><div><h2>خلنا نبدأ من هدفك أنت.</h2><p>حديث واحد قد يوضح عليك طريقًا كاملًا.</p></div><div className="simple-cta-actions"><Link to="/contact" className="button button-navy">تواصل معنا <ArrowLeft size={18} /></Link><a href={instagramUrl} target="_blank" rel="noreferrer" className="button button-outline-dark">انستغرام <ArrowUpLeft size={18} /></a></div></Reveal></div></section>
    </>
  );
}
