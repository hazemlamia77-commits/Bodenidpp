import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Building2, Eye, EyeOff, LayoutDashboard, LoaderCircle, LockKeyhole, LogOut, Menu, ExternalLink, UsersRound, X } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import { api } from '../lib/api.js';
import { usePageTitle } from '../lib/hooks.js';
import { asset, isStaticPreview } from '../lib/runtime.js';
import StaticPreviewNotice from '../components/StaticPreviewNotice.jsx';

export function CrmLogin() {
  usePageTitle('دخول فريق CRM');
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState({ loading: false, error: '' });

  useEffect(() => {
    api.me().then(() => navigate('/crm/overview', { replace: true })).catch(() => {});
  }, [navigate]);

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: '' });
    try {
      await api.login(form);
      const destination = location.state?.from?.startsWith('/crm') ? location.state.from : '/crm/overview';
      navigate(destination, { replace: true });
    } catch (error) {
      setStatus({ loading: false, error: error.message });
    }
  };

  const fillDemo = () => setForm({ username: 'admin', password: 'BodenDip@2026' });

  return (
    <>
      <StaticPreviewNotice />
      <main className="crm-login">
      <section className="login-brand-panel">
        <div className="login-brand-top"><Logo light compact={false} animated /></div>
        <div className="login-city-art" aria-hidden="true"><div className="login-city-glow" />{[42, 68, 95, 58, 120, 78, 104, 50].map((height, index) => <i key={index} style={{ height, '--delay': `${index * 0.12}s` }} />)}<span className="login-city-base" /></div>
        <div className="login-brand-copy"><span className="eyebrow is-light"><i />BODENDIP PRIVATE WORKSPACE</span><h1>كل فرصة تبدأ<br />بفهم <em>أعمق.</em></h1><p>{isStaticPreview ? 'مساحة تجريبية لاستعراض لوحة BodenDip. البيانات محلية في متصفحك وليست مساحة عمل مشتركة.' : 'مساحة آمنة لفريق BodenDip لمتابعة العملاء والعقارات، وتحويل كل استفسار إلى خطوة واضحة.'}</p><div className="login-brand-foot"><LockKeyhole size={16} /><span>{isStaticPreview ? 'معاينة محلية · ليست مصادقة إنتاجية' : 'جلسة مشفرة · وصول خاص بالفريق'}</span></div></div>
      </section>
      <section className="login-form-panel">
        <Link to="/" className="login-back"><ArrowRight size={17} />العودة إلى الموقع</Link>
        <motion.div className="login-form-wrap" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}>
          <div className="login-mobile-logo"><Logo compact={false} animated={false} /></div>
          <span className="login-lock"><LockKeyhole size={24} /></span>
          <span className="eyebrow"><i />لوحة إدارة BodenDip</span>
          <h2>أهلًا بعودتك.</h2>
          <p>أدخل بيانات حساب الفريق للمتابعة.</p>
          <form onSubmit={submit} className="login-form">
            <label className="field"><span>اسم المستخدم</span><div className="input-with-icon"><UsersRound size={18} /><input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required autoComplete="username" placeholder="اسم المستخدم" dir="ltr" autoFocus /></div></label>
            <label className="field"><span>كلمة المرور</span><div className="input-with-icon"><LockKeyhole size={18} /><input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="current-password" placeholder="••••••••••••" dir="ltr" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            {status.error && <div className="form-error" role="alert">{status.error}</div>}
            <button className="button button-navy button-full login-submit" disabled={status.loading}>{status.loading ? <LoaderCircle className="spin" size={19} /> : <LockKeyhole size={18} />}{status.loading ? 'جارٍ التحقق...' : isStaticPreview ? 'دخول لوحة المعاينة' : 'تسجيل الدخول الآمن'}</button>
          </form>
          {(import.meta.env.DEV || isStaticPreview) && <div className="demo-credentials"><div><strong>{isStaticPreview ? 'بيانات دخول معاينة Pages' : 'بيانات دخول العرض المحلي'}</strong><span dir="ltr">admin&nbsp; / &nbsp;BodenDip@2026</span></div><button type="button" onClick={fillDemo}>تعبئة</button><small>{isStaticPreview ? 'للمعاينة فقط؛ لا تستخدم بيانات حقيقية.' : 'غيّرها عبر متغيرات البيئة قبل النشر.'}</small></div>}
          <p className="login-help">تواجه مشكلة في الدخول؟ تواصل مع مسؤول النظام.</p>
        </motion.div>
        <span className="login-copyright" dir="ltr">© {new Date().getFullYear()} BODENDIP PROPERTIES</span>
      </section>
    </main>
    </>
  );
}

const crmNavigation = [
  { to: '/crm/overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { to: '/crm/leads', label: 'العملاء والطلبات', icon: UsersRound },
  { to: '/crm/properties', label: 'إدارة العقارات', icon: Building2 },
];

export function CrmApp() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  usePageTitle('لوحة الفريق');

  useEffect(() => {
    let active = true;
    api.me().then((data) => { if (active) setUser(data.user); }).catch(() => {
      if (active) navigate('/crm/login', { replace: true, state: { from: `${location.pathname}${location.search}` } });
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [navigate]);

  useEffect(() => setSidebarOpen(false), [location.pathname]);

  const logout = async () => {
    try { await api.logout(); } finally { navigate('/crm/login', { replace: true }); }
  };

  if (loading) return <div className="crm-loading"><img src={asset('/images/logo-mark.png')} alt="BodenDip" /><LoaderCircle className="spin" /><span>جارٍ تجهيز مساحة العمل...</span></div>;
  if (!user) return <Navigate to="/crm/login" replace />;

  const current = crmNavigation.find((item) => location.pathname.startsWith(item.to));
  return (
    <div className="crm-shell">
      <AnimatePresence>{sidebarOpen && <motion.button className="crm-sidebar-backdrop" aria-label="إغلاق القائمة" onClick={() => setSidebarOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}</AnimatePresence>
      <aside className={`crm-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="crm-sidebar-head"><Logo light /><button onClick={() => setSidebarOpen(false)} aria-label="إغلاق"><X size={20} /></button></div>
        <div className="crm-workspace-label"><span>مساحة العمل</span><strong>BODENDIP PROPERTIES</strong></div>
        <nav className="crm-nav" aria-label="تنقل لوحة التحكم">{crmNavigation.map((item) => <NavLink key={item.to} to={item.to}><item.icon size={19} /><span>{item.label}</span><i /></NavLink>)}</nav>
        <div className="crm-sidebar-spacer" />
        <div className="crm-sidebar-card"><span>تحتاج مساحة أوسع؟</span><p>استعرض الموقع كما يراه عملاؤك.</p><Link to="/" target="_blank">عرض الموقع <ExternalLink size={15} /></Link></div>
        <div className="crm-sidebar-user"><span className="crm-avatar">BD</span><div><strong>{user.name}</strong><small dir="ltr">@{user.username}</small></div><button onClick={logout} title="تسجيل الخروج" aria-label="تسجيل الخروج"><LogOut size={18} /></button></div>
      </aside>
      <div className="crm-workspace">
        <StaticPreviewNotice />
        <header className="crm-topbar"><div><button className="crm-menu-button" onClick={() => setSidebarOpen(true)} aria-label="فتح القائمة"><Menu size={21} /></button><span className="crm-breadcrumb">BodenDip CRM <ArrowRight size={13} /></span><strong>{current?.label || 'لوحة الفريق'}</strong></div><div className="crm-topbar-left"><span className="crm-date">{new Intl.DateTimeFormat('ar-AE', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}</span><span className={`crm-status-dot ${isStaticPreview ? 'is-demo' : ''}`}><i />{isStaticPreview ? 'بيانات محلية للعرض' : 'النظام متصل'}</span><span className="crm-avatar small">BD</span></div></header>
        <main className="crm-content"><Outlet context={{ user }} /></main>
      </div>
    </div>
  );
}

export { CrmOverview, CrmLeads, CrmProperties } from './CrmPages.jsx';
