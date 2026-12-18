import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpLeft, Building2, ChartNoAxesCombined, Check, Handshake, KeyRound, MessageSquareText, SearchCheck, FileCheck2, KeySquare } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';
import { Reveal, SectionHeading } from '../components/Reveal.jsx';
import { usePageTitle } from '../lib/hooks.js';
import { asset } from '../lib/runtime.js';

const services = [
  { id: 'buy', icon: KeyRound, number: '01', title: 'الشراء في دبي', subtitle: 'ابحث بتركيز. وامتلك بثقة.', description: 'نساعدك على تحويل قائمة طويلة من الاحتمالات إلى خيارات قليلة وواضحة. نفهم أسلوب حياتك وميزانيتك، ثم نرافقك في المقارنة والمعاينة والتفاصيل حتى الاستلام.', image: '/images/property-marina.jpg', points: ['تحديد الاحتياج والميزانية بدقة', 'ترشيح عقارات تناسب هدفك فعلًا', 'تنسيق المعاينات ومقارنة الخيارات', 'متابعة الإجراءات حتى استلام المفتاح'] },
  { id: 'sell', icon: Handshake, number: '02', title: 'بيع عقارك', subtitle: 'قيمته واضحة. وعرضه يستحق.', description: 'لا يبدأ البيع الجيد من السعر فقط، بل من فهم العقار والجمهور المناسب. نساعدك على تقديم عقارك بصورة احترافية والوصول إلى مشترٍ يقدّر ما يميزه.', image: '/images/property-villa.jpg', points: ['قراءة السوق وتحديد نطاق سعر واقعي', 'إعداد عرض بصري ونصي احترافي', 'تنسيق اهتمام المشترين والمواعيد', 'متابعة التفاوض والخطوات حتى الإتمام'] },
  { id: 'invest', icon: ChartNoAxesCombined, number: '03', title: 'الاستثمار العقاري', subtitle: 'الفرصة الجيدة تبدأ بفهم أعمق.', description: 'نساعدك على النظر إلى ما وراء الصورة والسعر: الموقع، نوع الطلب، طبيعة العقار، وأفق هدفك. لتكون المقارنة أوضح والقرار أقرب إلى خطتك.', image: '/images/property-downtown.jpg', points: ['تحديد هدف الاستثمار والأفق الزمني', 'مقارنة المواقع وأنماط الطلب', 'مناقشة التكاليف والعائد بشكل واقعي', 'متابعة الفرصة بعد اختيارها'] },
  { id: 'guidance', icon: MessageSquareText, number: '04', title: 'إرشاد ومتابعة', subtitle: 'جواب واضح، في الوقت الذي تحتاجه.', description: 'لكل قرار عقاري أسئلة لا تظهر في الإعلان. نقدم لك مساحة مباشرة لطرحها وفهم الخطوة التالية، مع متابعة شخصية تحترم وقتك وخصوصيتك.', image: '/images/property-penthouse.jpg', points: ['استشارة مخصصة حسب هدفك', 'شرح خطوات الشراء أو البيع بوضوح', 'تنسيق التواصل والمواعيد', 'متابعة ما بعد الصفقة'] },
];

export default function Services() {
  usePageTitle('خدماتنا');
  const [searchParams] = useSearchParams();
  const requested = searchParams.get('service');
  const [active, setActive] = useState(services.some((service) => service.id === requested) ? requested : 'buy');
  const service = services.find((item) => item.id === active);

  return (
    <>
      <PageHero eyebrow="خدماتنا" title={<>خبرة حولك.<br /><em>ووضوح في كل خطوة.</em></>} description="سواء كنت تشتري أو تبيع أو تستثمر، نبني الطريق حول هدفك—لا حول صفقة سريعة." image="/images/property-penthouse.jpg" />
      <section className="section services-tabs-section">
        <div className="container">
          <div className="service-tabs" role="tablist" aria-label="خدمات BodenDip">{services.map((item) => <button key={item.id} role="tab" aria-selected={active === item.id} className={active === item.id ? 'is-active' : ''} onClick={() => setActive(item.id)}><item.icon size={21} /><span><small>{item.number}</small>{item.title}</span></button>)}</div>
          <div className="service-detail" role="tabpanel" key={service.id}>
            <Reveal className="service-detail-visual"><img src={asset(service.image)} alt={service.title} /><span dir="ltr">BODENDIP / SERVICE {service.number}</span></Reveal>
            <Reveal className="service-detail-copy" delay={0.08}><span className="eyebrow"><i />{service.subtitle}</span><h2>{service.title}</h2><p>{service.description}</p><ul className="check-list">{service.points.map((point) => <li key={point}><Check size={17} />{point}</li>)}</ul><Link to={`/contact?service=${service.id}`} className="button button-navy">لنتحدث عن احتياجك <ArrowLeft size={18} /></Link></Reveal>
          </div>
        </div>
      </section>
      <section className="section service-process">
        <div className="container"><SectionHeading align="center" eyebrow="ما يمكنك توقعه" title={<>واضح من البداية،<br /><em>ومتابعة حتى النهاية.</em></>} /><div className="process-grid">{[[MessageSquareText, '01', 'حديث أولي', 'نفهم هدفك وأسئلتك.'], [SearchCheck, '02', 'خطة وخيارات', 'نرتب الخطوات ونرشح الأنسب.'], [FileCheck2, '03', 'تنفيذ ومتابعة', 'ننسق التفاصيل ونبقيك مطلعًا.'], [KeySquare, '04', 'إتمام واستلام', 'نغلق الحلقة ونبقى على تواصل.']].map(([Icon, number, title, text], index) => <Reveal className="process-step" delay={index * 0.08} key={number}><span>{number}</span><div><Icon size={23} /><h3>{title}</h3><p>{text}</p></div>{index < 3 && <i />}</Reveal>)}</div></div>
      </section>
      <section className="simple-cta"><div className="container"><Reveal><Building2 size={30} /><div><h2>لست متأكدًا من الخدمة التي تحتاجها؟</h2><p>هذا طبيعي. ابدأ بالحديث عن هدفك، وسنساعدك على تحديد الخطوة.</p></div><Link to="/contact" className="button button-gold">احجز حديثًا تعريفيًا <ArrowUpLeft size={18} /></Link></Reveal></div></section>
    </>
  );
}
