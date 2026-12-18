import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowUpLeft, Building2, ChartNoAxesCombined, Check, Handshake, KeyRound, MapPin, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { api } from '../lib/api.js';
import { usePageTitle } from '../lib/hooks.js';
import PropertyCard from '../components/PropertyCard.jsx';
import { Reveal, SectionHeading } from '../components/Reveal.jsx';
import { instagramUrl } from '../components/SiteLayout.jsx';
import { asset } from '../lib/runtime.js';

const Scene3D = lazy(() => import('../components/Scene3D.jsx'));

const services = [
  { icon: KeyRound, number: '01', title: 'ابحث وامتلك', text: 'من أول تحديد للاحتياج إلى لحظة استلام المفتاح، نختصر عليك الخيارات ونوضح كل تفاصيل القرار.', link: '/contact?service=buy' },
  { icon: Handshake, number: '02', title: 'بع بأفضل صورة', text: 'تقييم واقعي، عرض احترافي، ووصول إلى المشتري المناسب—دون ضجيج أو تنازلات غير مدروسة.', link: '/contact?service=sell' },
  { icon: ChartNoAxesCombined, number: '03', title: 'استثمر ببصيرة', text: 'نقرأ الموقع والطلب وأفق العائد معًا، لتتحرك بقرار مبني على فهمك لهدفك لا على الحماس وحده.', link: '/contact?service=invest' },
];

const neighborhoods = [
  { name: 'دبي مارينا', en: 'DUBAI MARINA', image: '/images/property-marina.jpg', note: 'حياة على إيقاع الماء' },
  { name: 'نخلة جميرا', en: 'PALM JUMEIRAH', image: '/images/property-palm.jpg', note: 'خصوصية استثنائية على الشاطئ' },
  { name: 'داون تاون دبي', en: 'DOWNTOWN DUBAI', image: '/images/property-downtown.jpg', note: 'في قلب نبض المدينة' },
];

export default function Home() {
  usePageTitle('');
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({ purpose: 'sale', location: '', type: '' });

  useEffect(() => {
    api.getProperties().then((data) => {
      const featured = data.properties.filter((property) => property.featured);
      setProperties((featured.length ? featured : data.properties).slice(0, 3));
    }).catch(() => setProperties([])).finally(() => setLoading(false));
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    Object.entries(search).forEach(([key, value]) => value && params.set(key, value));
    navigate(`/properties?${params.toString()}`);
  };

  return (
    <>
      <section className="home-hero">
        <motion.img className="home-hero-bg" src={asset('/images/hero-dubai.jpg')} alt="أفق دبي مارينا عند الغسق" fetchPriority="high" initial={reduceMotion ? false : { scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: 'easeOut' }} />
        <div className="home-hero-overlay" />
        <div className="hero-grid-lines" />
        <div className="home-hero-content">
          <motion.div initial={reduceMotion ? false : { opacity: 0, y: 35 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15 }}>
            <span className="eyebrow is-light"><i />BODENDIP PROPERTIES · DUBAI</span>
            <h1>في دبي،<br /><em>الاستثناء</em> هو العنوان.</h1>
            <p>منازل فاخرة، مواقع مميزة، وإرشاد موثوق.<br />نساعدك على الشراء والبيع والاستثمار—بقرار يشبهك.</p>
            <div className="hero-actions">
              <Link to="/properties" className="button button-gold">استكشف العقارات <ArrowLeft size={18} /></Link>
              <Link to="/contact" className="button button-ghost-light">تحدث مع مستشار <ArrowUpLeft size={18} /></Link>
            </div>
          </motion.div>
        </div>
        <div className="hero-side-note" dir="ltr"><span />EXTRAORDINARY LIVING, CURATED IN DUBAI</div>
        <motion.form className="hero-search container" onSubmit={submitSearch} initial={reduceMotion ? false : { opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.7 }}>
          <div className="hero-search-title"><Search size={20} /><span>ابحث عن مكانك القادم</span></div>
          <label><span>أبحث عن</span><select value={search.purpose} onChange={(e) => setSearch({ ...search, purpose: e.target.value })}><option value="sale">عقار للبيع</option><option value="rent">عقار للإيجار</option></select></label>
          <label><span>المنطقة</span><select value={search.location} onChange={(e) => setSearch({ ...search, location: e.target.value })}><option value="">كل المناطق</option><option>دبي مارينا</option><option>نخلة جميرا</option><option>داون تاون دبي</option><option>دبي هيلز استيت</option><option>تلال الإمارات</option></select></label>
          <label><span>نوع العقار</span><select value={search.type} onChange={(e) => setSearch({ ...search, type: e.target.value })}><option value="">كل الأنواع</option><option>شقة</option><option>فيلا</option><option>بنتهاوس</option><option>تاون هاوس</option></select></label>
          <button className="button button-navy" aria-label="بحث"><Search size={19} /><span>ابحث الآن</span></button>
        </motion.form>
      </section>

      <div className="identity-marquee" dir="ltr" aria-hidden="true"><div>BODENDIP PROPERTIES <i>◆</i> LUXURY HOMES <i>◆</i> PRIME LOCATIONS <i>◆</i> TRUSTED GUIDANCE <i>◆</i> BODENDIP PROPERTIES <i>◆</i> LUXURY HOMES <i>◆</i> PRIME LOCATIONS <i>◆</i> TRUSTED GUIDANCE <i>◆</i>&nbsp;</div></div>

      <section className="section intro-section">
        <div className="container intro-grid">
          <Reveal className="intro-aside"><span className="eyebrow"><i />فلسفتنا</span><span className="intro-en" dir="ltr">NOT JUST A BROKER.<br />A PARTNER IN THE DECISION.</span></Reveal>
          <Reveal className="intro-statement" delay={0.1}><h2>لسنا مجرد وسيط عقاري.<br />نحن <em>شريكك في القرار.</em></h2><p>لأن العقار المناسب لا يُقاس بمساحته فقط، بل بما يضيفه لحياتك وخطتك ومستقبلك. نستمع أولًا، ثم نقترح—بوضوح وصدق.</p><Link to="/about" className="text-link">تعرّف على نهج BodenDip <ArrowLeft size={17} /></Link></Reveal>
        </div>
      </section>

      <section className="section featured-section">
        <div className="container">
          <SectionHeading eyebrow="اختيارات BodenDip" title={<>عقارات تستحق <em>التوقف عندها.</em></>} description="مساحات مختارة بعناية، في مواقع تصنع فرقًا—لكل من يبحث عن أكثر من مجرد عنوان." action={<Link to="/properties" className="text-link">عرض جميع العقارات <ArrowLeft size={17} /></Link>} />
          <div className="property-grid">
            {loading ? Array.from({ length: 3 }, (_, index) => <div className="property-skeleton" key={index}><span /><div /><div /></div>) : properties.map((property, index) => <PropertyCard key={property.id} property={property} index={index} />)}
          </div>
        </div>
      </section>

      <section className="section services-preview">
        <div className="services-orb" />
        <div className="container">
          <SectionHeading light eyebrow="كيف نساعدك" title={<>خبرة تسير <em>معك.</em></>} description="ثلاث طرق نتحرك بها معك، وهدف واحد: قرار عقاري أوضح وأكثر اطمئنانًا." />
          <div className="services-preview-grid">
            {services.map((service, index) => <Reveal key={service.number} delay={index * 0.1} className="service-preview-card"><div className="service-card-top"><service.icon size={28} /><span>{service.number}</span></div><h3>{service.title}</h3><p>{service.text}</p><Link to={service.link} aria-label={service.title}><ArrowUpLeft /></Link></Reveal>)}
          </div>
          <Reveal className="services-bottom-link"><Link to="/services" className="button button-outline-light">اكتشف كل خدماتنا <ArrowLeft size={18} /></Link></Reveal>
        </div>
      </section>

      <section className="section district-section">
        <div className="container district-grid">
          <Reveal className="district-visual">
            <div className="district-visual-head"><span dir="ltr">INTERACTIVE DISTRICT</span><span><i />LIVE 3D</span></div>
            <Suspense fallback={<div className="scene-loading"><Building2 size={48} /><span>جارٍ تجهيز المجسم...</span></div>}><Scene3D /></Suspense>
          </Reveal>
          <Reveal className="district-copy" delay={0.12}>
            <span className="eyebrow"><i />استكشف بصورة مختلفة</span>
            <h2>دبي تُفهم بالعين،<br />وتُشترى <em>بالبصيرة.</em></h2>
            <p>لا نكتفي بعرض صورة جميلة. نساعدك على قراءة الموقع، ومقارنة الخيارات، وفهم ما يناسب هدفك فعليًا.</p>
            <ul className="check-list"><li><Check size={17} />مواقع مختارة وليس خيارات عشوائية</li><li><Check size={17} />مقارنة واضحة تناسب ميزانيتك وهدفك</li><li><Check size={17} />متابعة شخصية حتى ما بعد الصفقة</li></ul>
            <Link to="/properties" className="button button-navy">استكشف مواقع دبي <ArrowLeft size={18} /></Link>
          </Reveal>
        </div>
      </section>

      <section className="section about-preview">
        <div className="container about-preview-grid">
          <Reveal className="about-preview-visual">
            <img src={asset('/images/property-villa.jpg')} alt="فيلا عصرية فاخرة في دبي" loading="lazy" />
            <div className="about-experience-card"><Sparkles size={23} /><strong>BODENDIP</strong><span>Luxury homes. Prime locations.<br />Trusted guidance.</span></div>
            <span className="image-corner" />
          </Reveal>
          <Reveal className="about-preview-copy" delay={0.1}>
            <span className="eyebrow"><i />من نحن</span>
            <h2>الثقة ليست وعدًا.<br /><em>إنها طريقة عمل.</em></h2>
            <p className="lead">في BodenDip Properties، نؤمن أن الوسيط العقاري الحقيقي لا يبيع لكل الناس—بل يساعد الشخص المناسب على اتخاذ القرار المناسب.</p>
            <p>نبدأ بفهمك، ونبقى إلى جانبك بالمعلومة الصادقة والمتابعة الدقيقة، من أول سؤال حتى ما بعد إتمام الصفقة.</p>
            <div className="about-values-inline"><span><ShieldCheck size={20} />وضوح</span><span><Handshake size={20} />ثقة</span><span><MapPin size={20} />معرفة بالموقع</span></div>
            <Link to="/about" className="text-link">اقرأ قصة BodenDip <ArrowLeft size={17} /></Link>
          </Reveal>
        </div>
      </section>

      <section className="section neighborhoods-section">
        <div className="container">
          <SectionHeading eyebrow="مواقع تصنع الفرق" title={<>لكل إيقاع حياة، <em>عنوان في دبي.</em></>} action={<Link to="/properties" className="text-link">استكشف كل المناطق <ArrowLeft size={17} /></Link>} />
          <div className="neighborhood-grid">
            {neighborhoods.map((item, index) => <Reveal key={item.name} delay={index * 0.08}><Link className="neighborhood-card" to={`/properties?location=${encodeURIComponent(item.name)}`}><img src={asset(item.image)} alt={item.name} loading="lazy" /><div className="neighborhood-overlay" /><div className="neighborhood-content"><span dir="ltr">{item.en}</span><h3>{item.name}</h3><p>{item.note}</p></div><span className="neighborhood-arrow"><ArrowUpLeft /></span></Link></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section process-section">
        <div className="container">
          <SectionHeading align="center" eyebrow="رحلة واضحة" title={<>من الفكرة إلى <em>المفتاح.</em></>} description="أربع خطوات، وتواصل مستمر—لأنك تستحق أن تعرف ما يحدث في كل مرحلة." />
          <div className="process-grid">
            {[['01', 'نستمع', 'نفهم هدفك وميزانيتك وما يهمك فعلًا.'], ['02', 'نختار', 'نرشّح الخيارات الأنسب ونوضح الفروق بينها.'], ['03', 'نعاين', 'نرتب الجولات ونجيب عن أسئلتك بصراحة.'], ['04', 'ننجز', 'ننسق التفاصيل ونبقى معك حتى الاستلام.']].map(([number, title, text], index) => <Reveal key={number} delay={index * 0.08} className="process-step"><span>{number}</span><div><h3>{title}</h3><p>{text}</p></div>{index < 3 && <i />}</Reveal>)}
          </div>
        </div>
      </section>

      <section className="home-cta">
        <img src={asset('/images/hero-dubai.jpg')} alt="" loading="lazy" />
        <div className="home-cta-overlay" />
        <Reveal className="container home-cta-content"><span className="eyebrow is-light"><i />خطوتك القادمة تبدأ بحديث</span><h2>خلّي عقارك الجاي<br />يبدأ <em>بقرار صح.</em></h2><p>احكِ لنا ما تبحث عنه، ودع الباقي يبدأ بوضوح.</p><div><Link to="/contact" className="button button-gold">احجز استشارتك <ArrowLeft size={18} /></Link><a href={instagramUrl} target="_blank" rel="noreferrer" className="button button-ghost-light">راسلنا على انستغرام <ArrowUpLeft size={18} /></a></div></Reveal>
      </section>
    </>
  );
}
