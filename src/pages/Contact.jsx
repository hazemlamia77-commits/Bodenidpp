import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, Clock3, Instagram, MapPin, MessageCircleMore, ShieldCheck } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';
import InquiryForm from '../components/InquiryForm.jsx';
import { Reveal } from '../components/Reveal.jsx';
import { usePageTitle } from '../lib/hooks.js';
import { instagramUrl } from '../components/SiteLayout.jsx';
import { isStaticPreview } from '../lib/runtime.js';

const serviceNames = { buy: 'الشراء في دبي', sell: 'بيع عقار', invest: 'استشارة استثمارية', guidance: 'إرشاد ومتابعة' };
const faqs = [
  ['كيف أبدأ البحث عن عقار في دبي؟', 'ابدأ بتحديد هدفك من السكن أو الاستثمار، والمناطق التي تهمك، ونطاق الميزانية. أرسل لنا هذه التفاصيل عبر النموذج أو انستغرام، وسنساعدك على ترتيب الخيارات والخطوة التالية.'],
  ['هل يمكنني طلب معاينة قبل اتخاذ قرار؟', 'نعم. بعد فهم العقار الذي يهمك، ينسق الفريق مواعيد المعاينة المتاحة ويزودك بالتفاصيل التي تحتاجها قبل الزيارة.'],
  ['هل تساعدون في بيع العقار أيضًا؟', 'نعم. نبدأ بفهم العقار والسوق ونطاق السعر الواقعي، ثم نجهز العرض وننسق تواصل المشترين والمتابعة حتى إتمام الخطوات.'],
  ['هل تقدمون استشارات استثمارية؟', 'نقدم إرشادًا عقاريًا مبنيًا على هدفك والموقع ونوع الطلب وأفق الاستثمار. القرار النهائي يبقى لك، ونحرص أن تفهم المعطيات والمخاطرة قبل التحرك.'],
  ['كيف تُحفظ بياناتي عند إرسال النموذج؟', 'تُستخدم بياناتك فقط للتواصل بشأن طلبك وإدارته داخل نظام BodenDip. لا نبيعها أو نشاركها لأغراض إعلانية. يمكنك طلب حذفها بالتواصل معنا.'],
];

export default function Contact() {
  usePageTitle('تواصل معنا');
  const [searchParams] = useSearchParams();
  const service = searchParams.get('service');
  const [openFaq, setOpenFaq] = useState(0);
  return (
    <>
      <PageHero eyebrow="تواصل معنا" title={<>كل قرار جيد<br />يبدأ <em>بحديث واضح.</em></>} description="احكِ لنا ما تبحث عنه. سنقرأ طلبك بعناية ونعاود التواصل معك بخصوص الخطوة الأنسب." image="/images/hero-dubai.jpg" />
      <section className="section contact-section">
        <div className="container contact-grid">
          <Reveal className="contact-aside"><span className="eyebrow"><i />نحن هنا لمساعدتك</span><h2>اختر الطريقة<br /><em>الأسهل لك.</em></h2><p>سواء كان لديك سؤال محدد أو فكرة عامة فقط، لا تحتاج إلى تجهيز عرض مثالي قبل أن تتواصل.</p><div className="contact-methods"><a href={instagramUrl} target="_blank" rel="noreferrer"><span><Instagram size={23} /></span><div><small>راسلنا مباشرة</small><strong dir="ltr">@bodendip</strong><p>DM to buy, sell or invest today</p></div></a><div><span><MapPin size={23} /></span><div><small>نطاق عملنا</small><strong>دبي، الإمارات</strong><p>مواعيد المعاينة تُنسق حسب طلبك</p></div></div><div><span><Clock3 size={23} /></span><div><small>ماذا بعد الإرسال؟</small><strong>نراجع طلبك بعناية</strong><p>ويتواصل معك الفريق لترتيب الخطوة التالية</p></div></div></div><div className="contact-privacy"><ShieldCheck size={20} /><p>{isStaticPreview ? 'معاينة ثابتة: بيانات النموذج تُحفظ محليًا في متصفحك فقط ولا تظهر لفريق الإدارة.' : 'خصوصيتك مهمة. بيانات النموذج تظهر فقط لفريق الإدارة داخل CRM.'}</p></div></Reveal>
          <Reveal delay={0.1} className="contact-form-wrap">{service && <div className="selected-service"><MessageCircleMore size={18} />استفسارك بشأن: <strong>{serviceNames[service] || 'استشارة عقارية'}</strong></div>}<InquiryForm key={service || 'general'} title={service ? `لنتحدث عن ${serviceNames[service] || 'استشارتك'}` : 'أخبرنا ما الذي تبحث عنه'} /></Reveal>
        </div>
      </section>
      <section className="section faq-section"><div className="container faq-grid"><Reveal><span className="eyebrow"><i />أسئلة شائعة</span><h2>ربما يدور في بالك<br /><em>أحد هذه الأسئلة.</em></h2><p>وإن لم تجد جوابك، أرسله لنا مباشرة—نفضل السؤال الواضح على الافتراض.</p><a href={instagramUrl} target="_blank" rel="noreferrer" className="text-link">اسأل فريق BodenDip <Instagram size={17} /></a></Reveal><Reveal className="faq-list" delay={0.1}>{faqs.map(([question, answer], index) => <div className={`faq-item ${openFaq === index ? 'is-open' : ''}`} key={question}><button onClick={() => setOpenFaq(openFaq === index ? -1 : index)} aria-expanded={openFaq === index}><span>0{index + 1}</span><strong>{question}</strong><ChevronDown size={19} /></button><div className="faq-answer"><p>{isStaticPreview && index === 4 ? 'في معاينة GitHub Pages يُحفظ النموذج في هذا المتصفح فقط ولا يُرسل إلى CRM. لاستقبال الطلبات فعلًا استخدم نسخة Node/Express.' : answer}</p></div></div>)}</Reveal></div></section>
    </>
  );
}
