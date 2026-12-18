import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Instagram, LockKeyhole, MapPin, Menu, X } from 'lucide-react';
import Logo from './Logo.jsx';
import StaticPreviewNotice from './StaticPreviewNotice.jsx';

const navigation = [
  { to: '/', label: 'الرئيسية', end: true },
  { to: '/properties', label: 'العقارات' },
  { to: '/services', label: 'خدماتنا' },
  { to: '/about', label: 'من نحن' },
  { to: '/contact', label: 'تواصل معنا' },
];

export const instagramUrl = 'https://www.instagram.com/bodendip/';

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('menu-open');
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <div className="utility-bar">
        <div className="container utility-inner">
          <span><MapPin size={14} />دبي، الإمارات العربية المتحدة</span>
          <div>
            <a href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={14} />@bodendip</a>
            <i />
            <Link to="/crm/login"><LockKeyhole size={13} />دخول الفريق</Link>
          </div>
        </div>
      </div>
      <header className={`navbar ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container navbar-inner">
          <Logo />
          <nav className="desktop-nav" aria-label="التنقل الرئيسي">
            {navigation.map((item) => <NavLink key={item.to} to={item.to} end={item.end}>{item.label}</NavLink>)}
          </nav>
          <Link to="/contact" className="button button-navy nav-cta">ابدأ رحلتك <span>↖</span></Link>
          <button className="menu-toggle" onClick={() => setOpen(true)} aria-label="فتح القائمة" aria-expanded={open}><Menu /></button>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="mobile-menu-panel" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}>
              <div className="mobile-menu-head"><Logo /><button onClick={() => setOpen(false)} aria-label="إغلاق القائمة"><X /></button></div>
              <nav aria-label="قائمة الجوال">
                {navigation.map((item, index) => (
                  <motion.div key={item.to} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + index * 0.05 }}>
                    <NavLink to={item.to} end={item.end}><span>0{index + 1}</span>{item.label}</NavLink>
                  </motion.div>
                ))}
              </nav>
              <div className="mobile-menu-foot">
                <p>Luxury homes, prime locations,<br />trusted guidance.</p>
                <a href={instagramUrl} target="_blank" rel="noreferrer" className="button button-gold button-full"><Instagram size={18} />تابعنا على انستغرام</a>
                <Link to="/crm/login" className="crm-mobile-link"><LockKeyhole size={15} />دخول فريق BodenDip</Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-glow" />
      <div className="container footer-main">
        <div className="footer-brand">
          <Logo light compact={false} animated={false} />
          <p>منازل فاخرة في أروع مواقع دبي،<br />وإرشاد موثوق لكل قرار عقاري.</p>
          <a href={instagramUrl} target="_blank" rel="noreferrer" className="social-link"><Instagram size={18} /><span> @bodendip</span></a>
        </div>
        <div className="footer-column">
          <h3>استكشف</h3>
          <Link to="/properties">كل العقارات</Link>
          <Link to="/properties?purpose=sale">عقارات للبيع</Link>
          <Link to="/properties?purpose=rent">عقارات للإيجار</Link>
          <Link to="/about">قصة BodenDip</Link>
        </div>
        <div className="footer-column">
          <h3>خدماتنا</h3>
          <Link to="/services">الشراء في دبي</Link>
          <Link to="/services">بيع عقارك</Link>
          <Link to="/services">الاستثمار العقاري</Link>
          <Link to="/contact">استشارة خاصة</Link>
        </div>
        <div className="footer-column footer-contact">
          <h3>لنبدأ الحديث</h3>
          <p>أخبرنا ما تبحث عنه، وسنساعدك في الخطوة التالية بوضوح وخصوصية.</p>
          <Link to="/contact" className="button button-outline-light">احجز استشارتك <span>↖</span></Link>
          <span className="footer-location"><MapPin size={15} />دبي، الإمارات</span>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} BODENDIP PROPERTIES. جميع الحقوق محفوظة.</span>
        <span>المحتوى والصور الحالية لأغراض العرض وقابلة للتخصيص.</span>
        <Link to="/privacy">الخصوصية</Link>
      </div>
    </footer>
  );
}

function FloatingActions() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 650);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <div className="floating-actions">
      <a href={instagramUrl} target="_blank" rel="noreferrer" className="floating-instagram" aria-label="راسل BodenDip على انستغرام" data-tooltip="راسلنا على انستغرام"><Instagram size={21} /></a>
      <AnimatePresence>{visible && <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="العودة إلى الأعلى"><ArrowUp size={19} /></motion.button>}</AnimatePresence>
    </div>
  );
}

export default function SiteLayout() {
  return (
    <div className="site-shell">
      <a href="#main-content" className="skip-link">انتقل إلى المحتوى</a>
      <StaticPreviewNotice />
      <Header />
      <main id="main-content"><Outlet /></main>
      <Footer />
      <FloatingActions />
    </div>
  );
}
