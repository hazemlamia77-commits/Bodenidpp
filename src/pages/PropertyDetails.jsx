import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bath, BedDouble, Building2, Check, ChevronLeft, Heart, Instagram, MapPin, Maximize, Share2 } from 'lucide-react';
import PropertyCard from '../components/PropertyCard.jsx';
import InquiryForm from '../components/InquiryForm.jsx';
import { Reveal, SectionHeading } from '../components/Reveal.jsx';
import { api, formatPrice } from '../lib/api.js';
import { useFavorites, usePageTitle } from '../lib/hooks.js';
import { instagramUrl } from '../components/SiteLayout.jsx';
import { asset } from '../lib/runtime.js';

export default function PropertyDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [shared, setShared] = useState(false);
  const { favorites, toggleFavorite } = useFavorites();
  const property = data?.property;
  usePageTitle(property?.title || 'تفاصيل العقار');

  useEffect(() => {
    setLoading(true);
    setError('');
    setActiveImage(0);
    api.getProperty(id).then(setData).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [id]);

  const share = async () => {
    const shareData = { title: property.title, text: `${property.title} — BodenDip Properties`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else await navigator.clipboard.writeText(window.location.href);
      setShared(true);
      setTimeout(() => setShared(false), 2200);
    } catch { /* User cancelled the native share sheet. */ }
  };

  if (loading) return <div className="details-loading container"><span /><div><i /><i /><i /></div></div>;
  if (error || !property) return <div className="container empty-state details-error"><span><Building2 size={40} /></span><h1>لم نجد هذا العقار</h1><p>{error || 'ربما تغير الرابط أو لم يعد العقار متاحًا.'}</p><Link to="/properties" className="button button-navy">استكشف العقارات المتاحة <ArrowLeft size={18} /></Link></div>;

  const gallery = property.gallery?.length ? property.gallery : [property.image];
  const favorite = favorites.includes(property.id);

  return (
    <>
      <section className="property-details-head">
        <div className="container">
          <div className="breadcrumbs dark"><Link to="/">الرئيسية</Link><ChevronLeft size={14} /><Link to="/properties">العقارات</Link><ChevronLeft size={14} /><span>{property.title}</span></div>
          <div className="property-title-row">
            <div><div className="property-location"><MapPin size={16} />{property.location}<span className="badge badge-soft">{property.purpose === 'rent' ? 'للإيجار' : 'للبيع'}</span></div><h1>{property.title}</h1><p dir="ltr">{property.titleEn} · <span>{property.reference}</span></p></div>
            <div className="property-title-actions"><button className={favorite ? 'is-active' : ''} onClick={() => toggleFavorite(property.id)}><Heart size={19} fill={favorite ? 'currentColor' : 'none'} /><span>{favorite ? 'في المفضلة' : 'حفظ'}</span></button><button onClick={share}><Share2 size={18} /><span>{shared ? 'تم نسخ الرابط' : 'مشاركة'}</span></button></div>
          </div>
        </div>
      </section>

      <section className="property-gallery-section">
        <div className="container">
          <div className="property-gallery">
            <div className="gallery-main"><img src={asset(gallery[activeImage])} alt={`${property.title} — صورة ${activeImage + 1}`} /><span className="gallery-count" dir="ltr">0{activeImage + 1} / 0{gallery.length}</span>{property.featured && <span className="badge badge-gold gallery-badge">اختيار BodenDip</span>}</div>
            <div className="gallery-thumbs">{gallery.map((image, index) => <button key={`${image}-${index}`} className={activeImage === index ? 'is-active' : ''} onClick={() => setActiveImage(index)} aria-label={`عرض الصورة ${index + 1}`}><img src={asset(image)} alt="" /></button>)}</div>
          </div>
          <div className="property-quick-specs"><div><BedDouble /><span><strong>{property.beds}</strong>غرف نوم</span></div><div><Bath /><span><strong>{property.baths}</strong>حمامات</span></div><div><Maximize /><span><strong>{new Intl.NumberFormat('en-US').format(property.area)}</strong>قدم مربع</span></div><div><Building2 /><span><strong>{property.type}</strong>نوع العقار</span></div><strong className="quick-price">{formatPrice(property)}</strong></div>
        </div>
      </section>

      <section className="section property-description-section">
        <div className="container property-description-grid">
          <div className="property-description-main">
            <Reveal><span className="eyebrow"><i />عن العقار</span><h2>مساحة صُممت لتُعاش،<br /><em>وموقع يستحق الاكتشاف.</em></h2><p className="property-description-lead">{property.description}</p></Reveal>
            <Reveal className="property-facts"><h3>التفاصيل الأساسية</h3><dl><div><dt>المرجع</dt><dd dir="ltr">{property.reference}</dd></div><div><dt>المنطقة</dt><dd>{property.location}</dd></div><div><dt>نوع العقار</dt><dd>{property.type}</dd></div><div><dt>الحالة</dt><dd>{property.completion || 'يُحدد عند الاستفسار'}</dd></div><div><dt>الغرض</dt><dd>{property.purpose === 'rent' ? 'إيجار سنوي' : 'بيع'}</dd></div><div><dt>المساحة</dt><dd>{new Intl.NumberFormat('en-US').format(property.area)} قدم²</dd></div></dl></Reveal>
            {!!property.features?.length && <Reveal className="property-features"><h3>ما يميز هذه المساحة</h3><div>{property.features.map((feature) => <span key={feature}><Check size={16} />{feature}</span>)}</div></Reveal>}
            <Reveal className="property-note"><strong>ملاحظة مهمة</strong><p>الصور والبيانات المعروضة حاليًا توضيحية لأغراض عرض المنصة. يؤكد فريق BodenDip التوفر والسعر والتفاصيل النهائية عند التواصل.</p></Reveal>
          </div>
          <aside className="property-inquiry-aside" id="inquiry">
            <InquiryForm property={property} compact title="هل هذا العقار يناسبك؟" />
            <div className="advisor-card"><span className="advisor-icon"><Instagram size={22} /></span><div><strong>تفضّل حديثًا مباشرًا؟</strong><p>فريق BodenDip على انستغرام</p></div><a href={instagramUrl} target="_blank" rel="noreferrer" aria-label="انستغرام"><ArrowLeft size={18} /></a></div>
          </aside>
        </div>
      </section>

      {!!data.related?.length && <section className="section related-section"><div className="container"><SectionHeading eyebrow="قد يناسبك أيضًا" title={<>خيارات أخرى <em>تستحق النظر.</em></>} action={<Link to="/properties" className="text-link">كل العقارات <ArrowLeft size={17} /></Link>} /><div className="property-grid">{data.related.map((item, index) => <PropertyCard key={item.id} property={item} index={index} />)}</div></div></section>}
      <a href="#inquiry" className="mobile-inquiry-bar"><span><small>السعر المطلوب</small><strong>{formatPrice(property)}</strong></span><b>استفسر الآن <ArrowLeft size={17} /></b></a>
    </>
  );
}
