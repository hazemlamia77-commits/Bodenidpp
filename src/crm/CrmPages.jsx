import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowUpLeft, Building2, Check, CheckCircle2, CircleAlert, Download, Edit3, ExternalLink, FileText, Filter, Image, LoaderCircle, Mail, MapPin, Phone, Plus, Search, Star, Trash2, TrendingUp, UserPlus, UsersRound, X } from 'lucide-react';
import { api, formatDate, formatPrice, leadSources, leadStatus } from '../lib/api.js';
import { usePageTitle } from '../lib/hooks.js';
import { asset, isStaticPreview } from '../lib/runtime.js';

const statusColors = { new: '#d5a84d', contacted: '#6d8fc4', qualified: '#7a9b7b', closed: '#9a7ab8' };

function PageHeader({ eyebrow, title, description, children }) {
  return <div className="crm-page-header"><div><span>{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{children && <div className="crm-page-actions">{children}</div>}</div>;
}

function Modal({ title, subtitle, onClose, children, wide = false, footer = null }) {
  useEffect(() => {
    document.body.classList.add('crm-modal-open');
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => { document.body.classList.remove('crm-modal-open'); window.removeEventListener('keydown', onKey); };
  }, [onClose]);
  return (
    <motion.div className="crm-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <motion.section className={`crm-modal ${wide ? 'is-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }} transition={{ duration: 0.25 }}>
        <header><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button onClick={onClose} aria-label="إغلاق"><X size={20} /></button></header>
        <div className="crm-modal-body">{children}</div>
        {footer && <footer className="crm-modal-footer">{footer}</footer>}
      </motion.section>
    </motion.div>
  );
}

function useNotifier() {
  const [toast, setToast] = useState(null);
  const notify = useCallback((message, type = 'success') => setToast({ message, type, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  return [toast, notify];
}

function Toast({ toast }) {
  return <AnimatePresence>{toast && <motion.div key={toast.id} className={`crm-toast ${toast.type}`} initial={{ opacity: 0, y: 20, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 12, x: '-50%' }} role="status">{toast.type === 'error' ? <CircleAlert size={19} /> : <CheckCircle2 size={19} />}<span>{toast.message}</span></motion.div>}</AnimatePresence>;
}

function StatusBadge({ status }) {
  const item = leadStatus[status] || leadStatus.new;
  return <span className={`crm-status-badge ${item.className}`}><i />{item.label}</span>;
}

function LoadingRows() {
  return <div className="crm-loading-rows">{Array.from({ length: 5 }, (_, index) => <div key={index}><span /><span /><span /><span /></div>)}</div>;
}

function ErrorState({ message, retry }) {
  return <div className="crm-error-state"><CircleAlert size={28} /><h3>تعذّر تحميل البيانات</h3><p>{message}</p><button className="button button-navy" onClick={retry}>إعادة المحاولة</button></div>;
}

function ConfirmModal({ title, message, confirmLabel = 'تأكيد الحذف', onClose, onConfirm }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const confirm = async () => {
    setBusy(true); setError('');
    try { await onConfirm(); } catch (err) { setError(err.message); setBusy(false); }
  };
  return <Modal title={title} onClose={onClose}><div className="confirm-modal"><span className="confirm-icon"><Trash2 size={25} /></span><p>{message}</p><div className="confirm-warning">لا يمكن التراجع عن هذا الإجراء.</div>{error && <div className="form-error">{error}</div>}<div className="modal-actions"><button className="button button-light" onClick={onClose}>إلغاء</button><button className="button button-danger" onClick={confirm} disabled={busy}>{busy && <LoaderCircle className="spin" size={17} />}{confirmLabel}</button></div></div></Modal>;
}

export function CrmOverview() {
  usePageTitle('نظرة عامة | CRM');
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = useCallback(() => {
    setError('');
    api.crm.overview().then(setData).catch((err) => setError(err.message));
  }, []);
  useEffect(() => { load(); }, [load]);

  if (error) return <ErrorState message={error} retry={load} />;
  if (!data) return <><PageHeader eyebrow="مساحة العمل" title="نظرة عامة" /><LoadingRows /></>;
  const { stats, pipeline, monthly, recentLeads } = data;
  const maxMonthly = Math.max(...monthly.map((item) => item.count), 1);
  const totalPipeline = pipeline.reduce((sum, item) => sum + item.count, 0);
  let cursor = 0;
  const gradient = totalPipeline ? pipeline.map((item) => {
    const start = cursor;
    cursor += (item.count / totalPipeline) * 100;
    return `${statusColors[item.status]} ${start}% ${cursor}%`;
  }).join(',') : '#e8e5de 0 100%';
  const cards = [
    { label: 'إجمالي الطلبات', value: stats.totalLeads, icon: UsersRound, note: 'كل قنوات التواصل', className: 'navy' },
    { label: 'طلبات جديدة', value: stats.newLeads, icon: UserPlus, note: 'تحتاج إلى متابعة', className: 'gold' },
    { label: 'عقارات نشطة', value: stats.activeProperties, icon: Building2, note: 'ظاهرة على الموقع', className: 'blue' },
    { label: 'فرص مغلقة', value: stats.closedLeads, icon: CheckCircle2, note: 'تم إنهاء متابعتها', className: 'green' },
  ];

  return (
    <>
      <PageHeader eyebrow="صباح الخير، فريق BodenDip" title="نظرة عامة" description="إليك ما يحدث في مساحة العمل اليوم."><Link to="/crm/leads?new=1" className="button button-navy"><Plus size={18} />إضافة طلب</Link><Link to="/crm/properties?new=1" className="button button-light"><Building2 size={18} />إضافة عقار</Link></PageHeader>
      <div className="crm-demo-note"><CircleAlert size={17} /><span>{isStaticPreview ? 'وضع GitHub Pages: التعديلات محفوظة في هذا المتصفح فقط وليست مشتركة مع أي مستخدم آخر.' : 'البيانات الحالية تجريبية لتجربة اللوحة. يمكنك تعديلها أو حذفها قبل الاستخدام الفعلي.'}</span></div>
      <div className="crm-stat-grid">{cards.map((card) => <div className={`crm-stat-card ${card.className}`} key={card.label}><div className="crm-stat-top"><span>{card.label}</span><i><card.icon size={21} /></i></div><strong>{card.value}</strong><p>{card.note}</p></div>)}</div>
      <div className="crm-overview-grid">
        <section className="crm-panel crm-chart-panel"><header><div><h2>حركة الطلبات</h2><p>الطلبات المستلمة خلال آخر ٦ أشهر</p></div><span className="panel-icon"><TrendingUp size={19} /></span></header><div className="crm-bar-chart">{monthly.map((item) => <div className="bar-column" key={item.label}><span className="bar-value">{item.count}</span><div className="bar-track"><motion.i initial={{ height: 0 }} animate={{ height: `${Math.max(5, (item.count / maxMonthly) * 100)}%` }} transition={{ duration: 0.7 }} /></div><small>{item.label}</small></div>)}</div></section>
        <section className="crm-panel crm-pipeline-panel"><header><div><h2>مسار العملاء</h2><p>توزيع الطلبات حسب المرحلة</p></div></header><div className="pipeline-content"><div className="pipeline-donut" style={{ background: `conic-gradient(${gradient})` }}><div><strong>{totalPipeline}</strong><span>طلبًا</span></div></div><div className="pipeline-legend">{pipeline.map((item) => <div key={item.status}><span><i style={{ background: statusColors[item.status] }} />{leadStatus[item.status]?.label}</span><strong>{item.count}</strong></div>)}</div></div></section>
      </div>
      <div className="crm-overview-bottom">
        <section className="crm-panel crm-recent-panel"><header><div><h2>أحدث الطلبات</h2><p>آخر الاستفسارات الواردة</p></div><Link to="/crm/leads">عرض الكل <ArrowLeft size={15} /></Link></header>{recentLeads.length ? <div className="crm-table-wrap"><table className="crm-table"><thead><tr><th>العميل</th><th>الاهتمام</th><th>المصدر</th><th>الحالة</th><th>التاريخ</th></tr></thead><tbody>{recentLeads.map((lead) => <tr key={lead.id}><td><div className="crm-person"><span>{lead.name.charAt(0)}</span><div><strong>{lead.name}</strong><small dir="ltr">{lead.phone}</small></div></div></td><td>{lead.propertyTitle || 'استشارة عامة'}</td><td>{leadSources[lead.source] || lead.source}</td><td><StatusBadge status={lead.status} /></td><td>{formatDate(lead.createdAt)}</td></tr>)}</tbody></table></div> : <div className="crm-empty-small">لا توجد طلبات بعد.</div>}</section>
        <aside className="crm-quick-panel"><span className="eyebrow is-light"><i />اختصارات</span><h2>إدارة أسرع،<br />متابعة أوضح.</h2><Link to="/crm/leads?new=1"><UserPlus size={19} /><span>تسجيل عميل جديد</span><ArrowUpLeft size={17} /></Link><Link to="/crm/properties?new=1"><Building2 size={19} /><span>نشر عقار جديد</span><ArrowUpLeft size={17} /></Link><button type="button" onClick={() => api.crm.exportLeads()}><Download size={19} /><span>تصدير بيانات العملاء</span><ArrowUpLeft size={17} /></button><Link to="/" target="_blank"><ExternalLink size={19} /><span>معاينة الموقع</span><ArrowUpLeft size={17} /></Link></aside>
      </div>
    </>
  );
}

const blankLead = { name: '', phone: '', email: '', source: 'manual', status: 'new', propertyTitle: '', message: '', notes: '' };

function LeadFormModal({ lead, onClose, onSaved }) {
  const [form, setForm] = useState(lead ? { ...blankLead, ...lead } : blankLead);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = lead ? await api.crm.updateLead(lead.id, form) : await api.crm.createLead(form);
      onSaved(result.lead, Boolean(lead));
    } catch (err) { setError(err.message); setBusy(false); }
  };
  return <Modal title={lead ? 'تعديل بيانات الطلب' : 'إضافة طلب جديد'} subtitle="اجمع معلومات التواصل والمتابعة في مكان واحد." onClose={onClose} wide><form className="crm-form" onSubmit={submit}><div className="crm-form-grid"><label className="field"><span>اسم العميل *</span><input name="name" value={form.name} onChange={update} required minLength={2} /></label><label className="field"><span>رقم الهاتف *</span><input name="phone" value={form.phone} onChange={update} required minLength={7} dir="ltr" /></label><label className="field"><span>البريد الإلكتروني</span><input type="email" name="email" value={form.email || ''} onChange={update} dir="ltr" /></label><label className="field"><span>المصدر</span><select name="source" value={form.source} onChange={update}>{Object.entries(leadSources).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label><label className="field"><span>المرحلة</span><select name="status" value={form.status} onChange={update}>{Object.entries(leadStatus).map(([value, item]) => <option value={value} key={value}>{item.label}</option>)}</select></label><label className="field"><span>العقار محل الاهتمام</span><input name="propertyTitle" value={form.propertyTitle || ''} onChange={update} placeholder="أو اكتب: استشارة عامة" /></label><label className="field field-full"><span>رسالة العميل</span><textarea name="message" value={form.message || ''} onChange={update} rows={3} /></label><label className="field field-full"><span>ملاحظات الفريق الداخلية</span><textarea name="notes" value={form.notes || ''} onChange={update} rows={3} placeholder="لا تظهر هذه الملاحظات للعميل" /></label></div>{error && <div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="button button-light" onClick={onClose}>إلغاء</button><button className="button button-navy" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />}{lead ? 'حفظ التعديلات' : 'إضافة الطلب'}</button></div></form></Modal>;
}

export function CrmLeads() {
  usePageTitle('العملاء والطلبات | CRM');
  const [searchParams, setSearchParams] = useSearchParams();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [appliedQuery, setAppliedQuery] = useState('');
  const [status, setStatus] = useState('');
  const [modal, setModal] = useState(searchParams.get('new') === '1' ? { type: 'create', lead: null } : null);
  const [savingId, setSavingId] = useState(null);
  const [toast, notify] = useNotifier();

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const data = await api.crm.leads({ q: appliedQuery, status }); setLeads(data.leads); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [appliedQuery, status]);
  useEffect(() => { load(); }, [load]);

  const closeModal = () => { setModal(null); if (searchParams.has('new')) setSearchParams({}); };
  const saved = async (lead, edited) => { closeModal(); await load(); notify(edited ? 'تم حفظ تعديلات الطلب.' : 'تمت إضافة الطلب بنجاح.'); };
  const updateStatus = async (id, value) => {
    setSavingId(id);
    try { const result = await api.crm.updateLead(id, { status: value }); setLeads((current) => current.map((lead) => lead.id === id ? result.lead : lead)); notify('تم تحديث مرحلة الطلب.'); }
    catch (err) { notify(err.message, 'error'); }
    finally { setSavingId(null); }
  };
  const remove = async () => {
    await api.crm.deleteLead(modal.lead.id);
    closeModal(); await load(); notify('تم حذف الطلب.');
  };

  return <>
    <PageHeader eyebrow="إدارة العلاقات" title="العملاء والطلبات" description="تابع كل استفسار من أول رسالة حتى إغلاق الفرصة."><button type="button" onClick={() => api.crm.exportLeads()} className="button button-light"><Download size={17} />تصدير CSV</button><button className="button button-navy" onClick={() => setModal({ type: 'create', lead: null })}><Plus size={18} />طلب جديد</button></PageHeader>
    <section className="crm-panel crm-list-panel">
      <div className="crm-list-toolbar"><form onSubmit={(event) => { event.preventDefault(); setAppliedQuery(query); }} className="crm-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث بالاسم، الهاتف، أو العقار..." /><button>بحث</button></form><label className="crm-filter"><Filter size={17} /><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">كل المراحل</option>{Object.entries(leadStatus).map(([value, item]) => <option value={value} key={value}>{item.label}</option>)}</select></label><span className="crm-result-count">{leads.length} نتيجة</span></div>
      {error ? <ErrorState message={error} retry={load} /> : loading ? <LoadingRows /> : leads.length ? <div className="crm-table-wrap"><table className="crm-table crm-leads-table"><thead><tr><th>العميل</th><th>المصدر</th><th>الاهتمام والرسالة</th><th>المرحلة</th><th>تاريخ الاستلام</th><th>إجراءات</th></tr></thead><tbody>{leads.map((lead) => <tr key={lead.id}><td><div className="crm-person"><span>{lead.name.charAt(0)}</span><div><strong>{lead.name}</strong><small dir="ltr">{lead.phone}</small>{lead.email && <small dir="ltr">{lead.email}</small>}</div></div></td><td><span className="source-label">{leadSources[lead.source] || lead.source}</span></td><td><div className="lead-interest"><strong>{lead.propertyTitle || 'استشارة عامة'}</strong><p>{lead.message || 'لا توجد رسالة مرفقة.'}</p>{lead.notes && <small><FileText size={12} />توجد ملاحظات داخلية</small>}</div></td><td><div className="status-select-wrap">{savingId === lead.id && <LoaderCircle size={13} className="spin" />}<select value={lead.status} onChange={(event) => updateStatus(lead.id, event.target.value)} disabled={savingId === lead.id} aria-label={`مرحلة ${lead.name}`}>{Object.entries(leadStatus).map(([value, item]) => <option value={value} key={value}>{item.label}</option>)}</select></div></td><td><span className="table-date">{formatDate(lead.createdAt)}</span></td><td><div className="table-actions"><button onClick={() => setModal({ type: 'edit', lead })} title="تعديل" aria-label={`تعديل ${lead.name}`}><Edit3 size={16} /></button><button className="danger" onClick={() => setModal({ type: 'delete', lead })} title="حذف" aria-label={`حذف ${lead.name}`}><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div> : <div className="crm-empty"><UsersRound size={35} /><h3>لا توجد طلبات مطابقة</h3><p>جرّب تغيير البحث أو أضف طلبًا جديدًا.</p><button className="button button-navy" onClick={() => setModal({ type: 'create', lead: null })}>إضافة طلب</button></div>}
    </section>
    <AnimatePresence>{modal?.type === 'create' && <LeadFormModal key="new" onClose={closeModal} onSaved={saved} />}{modal?.type === 'edit' && <LeadFormModal key={modal.lead.id} lead={modal.lead} onClose={closeModal} onSaved={saved} />}{modal?.type === 'delete' && <ConfirmModal title="حذف الطلب؟" message={`سيتم حذف طلب «${modal.lead.name}» وجميع ملاحظاته نهائيًا.`} onClose={closeModal} onConfirm={remove} />}</AnimatePresence>
    <Toast toast={toast} />
  </>;
}

const imageOptions = ['/images/property-marina.jpg', '/images/property-villa.jpg', '/images/property-penthouse.jpg', '/images/property-palm.jpg', '/images/property-downtown.jpg', '/images/property-golf.jpg', '/images/hero-dubai.jpg'];
const blankProperty = { title: '', titleEn: '', location: '', locationEn: '', type: 'شقة', purpose: 'sale', price: '', beds: 1, baths: 1, area: '', status: 'draft', featured: false, image: imageOptions[0], completion: '', description: '', features: '' };

function PropertyFormModal({ property, onClose, onSaved }) {
  const [form, setForm] = useState(property ? { ...blankProperty, ...property, features: Array.isArray(property.features) ? property.features.join('\n') : property.features || '' } : blankProperty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.type === 'checkbox' ? event.target.checked : event.target.value });
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const payload = { ...form, price: Number(form.price), beds: Number(form.beds), baths: Number(form.baths), area: Number(form.area) };
      const result = property ? await api.crm.updateProperty(property.id, payload) : await api.crm.createProperty(payload);
      onSaved(result.property, Boolean(property));
    } catch (err) { setError(err.message); setBusy(false); }
  };
  const actions = <div className="modal-actions"><button type="button" className="button button-light" onClick={onClose}>إلغاء</button><button type="submit" form="property-form" className="button button-navy" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17} /> : <Check size={17} />}{property ? 'حفظ التعديلات' : 'إضافة العقار'}</button></div>;
  return <Modal title={property ? 'تعديل العقار' : 'إضافة عقار جديد'} subtitle="العقارات المحفوظة كمسودة لا تظهر على الموقع العام." onClose={onClose} wide footer={actions}><form id="property-form" className="crm-form" onSubmit={submit}><div className="property-form-layout"><div className="crm-form-grid"><label className="field field-full"><span>اسم العقار بالعربية *</span><input name="title" value={form.title} onChange={update} required minLength={2} /></label><label className="field"><span>الاسم بالإنجليزية</span><input name="titleEn" value={form.titleEn || ''} onChange={update} dir="ltr" /></label><label className="field"><span>المرجع</span><input name="reference" value={form.reference || ''} onChange={update} dir="ltr" placeholder="يُنشأ تلقائيًا عند تركه فارغًا" /></label><label className="field"><span>المنطقة بالعربية *</span><input name="location" value={form.location} onChange={update} required /></label><label className="field"><span>المنطقة بالإنجليزية</span><input name="locationEn" value={form.locationEn || ''} onChange={update} dir="ltr" /></label><label className="field"><span>نوع العقار</span><select name="type" value={form.type} onChange={update}><option>شقة</option><option>فيلا</option><option>بنتهاوس</option><option>تاون هاوس</option><option>مكتب</option></select></label><label className="field"><span>الغرض</span><select name="purpose" value={form.purpose} onChange={update}><option value="sale">للبيع</option><option value="rent">للإيجار</option></select></label><label className="field"><span>السعر (درهم) *</span><input type="number" min="1" name="price" value={form.price} onChange={update} required dir="ltr" /></label><label className="field"><span>المساحة (قدم²)</span><input type="number" min="0" name="area" value={form.area} onChange={update} dir="ltr" /></label><label className="field"><span>غرف النوم</span><input type="number" min="0" name="beds" value={form.beds} onChange={update} dir="ltr" /></label><label className="field"><span>الحمامات</span><input type="number" min="0" name="baths" value={form.baths} onChange={update} dir="ltr" /></label><label className="field"><span>حالة النشر</span><select name="status" value={form.status} onChange={update}><option value="draft">مسودة</option><option value="active">منشور</option><option value="archived">مؤرشف</option></select></label><label className="field"><span>حالة العقار</span><input name="completion" value={form.completion || ''} onChange={update} placeholder="جاهز / مفروش / على الخريطة" /></label><label className="field field-full"><span>وصف العقار</span><textarea name="description" value={form.description || ''} onChange={update} rows={4} /></label><label className="field field-full"><span>المميزات — كل ميزة في سطر</span><textarea name="features" value={form.features} onChange={update} rows={4} placeholder={'إطلالة بحرية\nمسبح خاص\nمواقف مغطاة'} /></label><label className="checkbox-field field-full"><input type="checkbox" name="featured" checked={Boolean(form.featured)} onChange={update} /><span><Star size={16} />إبراز ضمن اختيارات BodenDip</span></label></div><div className="property-image-field"><span>صورة العقار</span><div className="property-image-preview"><img src={asset(form.image)} alt="معاينة العقار" onError={(event) => { event.currentTarget.src = asset(imageOptions[0]); }} /><Image size={20} /></div><label className="field"><span>اختر صورة جاهزة</span><select value={imageOptions.includes(form.image) ? form.image : ''} onChange={(event) => event.target.value && setForm({ ...form, image: event.target.value })}><option value="">اختر من المعرض...</option>{imageOptions.map((image) => <option value={image} key={image}>{image.split('/').pop()}</option>)}</select></label><label className="field"><span>أو مسار / رابط صورة</span><input value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} dir="ltr" /></label><small>للاستخدام الفعلي، استبدل الصور التجريبية بصور مرخصة للعقارات الحقيقية.</small></div></div>{error && <div className="form-error">{error}</div>}</form></Modal>;
}

export function CrmProperties() {
  usePageTitle('إدارة العقارات | CRM');
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [modal, setModal] = useState(searchParams.get('new') === '1' ? { type: 'create', property: null } : null);
  const [toast, notify] = useNotifier();
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const data = await api.crm.properties(); setProperties(data.properties); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const visible = useMemo(() => properties.filter((property) => {
    const matchesQuery = [property.title, property.titleEn, property.location, property.reference].join(' ').toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (!status || property.status === status);
  }), [properties, query, status]);
  const closeModal = () => { setModal(null); if (searchParams.has('new')) setSearchParams({}); };
  const saved = async (property, edited) => { closeModal(); await load(); notify(edited ? 'تم حفظ تعديلات العقار.' : 'تمت إضافة العقار بنجاح.'); };
  const updateStatus = async (id, value) => {
    try { const result = await api.crm.updateProperty(id, { status: value }); setProperties((current) => current.map((property) => property.id === id ? result.property : property)); notify(value === 'active' ? 'العقار منشور الآن على الموقع.' : 'تم تحديث حالة العقار.'); }
    catch (err) { notify(err.message, 'error'); }
  };
  const remove = async () => { await api.crm.deleteProperty(modal.property.id); closeModal(); await load(); notify('تم حذف العقار.'); };
  const propertyStatus = { active: ['منشور', 'active'], draft: ['مسودة', 'draft'], archived: ['مؤرشف', 'archived'] };

  return <>
    <PageHeader eyebrow="محتوى الموقع" title="إدارة العقارات" description="أضف العقارات وحدّث تفاصيلها وتحكم في ظهورها على الموقع."><button className="button button-navy" onClick={() => setModal({ type: 'create', property: null })}><Plus size={18} />عقار جديد</button></PageHeader>
    <section className="crm-panel crm-list-panel"><div className="crm-list-toolbar"><label className="crm-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث بالاسم، المنطقة، أو المرجع..." /></label><label className="crm-filter"><Filter size={17} /><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">كل الحالات</option><option value="active">منشور</option><option value="draft">مسودة</option><option value="archived">مؤرشف</option></select></label><span className="crm-result-count">{visible.length} عقار</span></div>
      {error ? <ErrorState message={error} retry={load} /> : loading ? <LoadingRows /> : visible.length ? <div className="crm-property-grid">{visible.map((property) => <article className="crm-property-card" key={property.id}><div className="crm-property-image"><img src={asset(property.image)} alt={property.title} /><span className={`property-publish-status ${propertyStatus[property.status]?.[1] || 'draft'}`}>{propertyStatus[property.status]?.[0] || property.status}</span>{property.featured && <span className="crm-featured"><Star size={13} fill="currentColor" />مميز</span>}</div><div className="crm-property-body"><span className="crm-property-ref" dir="ltr">{property.reference}</span><h3>{property.title}</h3><p><MapPin size={14} />{property.location}</p><strong>{formatPrice(property)}</strong><div className="crm-property-specs"><span>{property.beds} غرف</span><i /><span>{property.baths} حمامات</span><i /><span>{property.area} قدم²</span></div><div className="crm-property-actions"><select value={property.status} onChange={(event) => updateStatus(property.id, event.target.value)} aria-label={`حالة ${property.title}`}><option value="draft">مسودة</option><option value="active">منشور</option><option value="archived">مؤرشف</option></select><div>{property.status === 'active' && <Link to={`/properties/${property.id}`} target="_blank" title="معاينة" aria-label="معاينة العقار"><ExternalLink size={16} /></Link>}<button onClick={() => setModal({ type: 'edit', property })} title="تعديل" aria-label="تعديل العقار"><Edit3 size={16} /></button><button className="danger" onClick={() => setModal({ type: 'delete', property })} title="حذف" aria-label="حذف العقار"><Trash2 size={16} /></button></div></div></div></article>)}</div> : <div className="crm-empty"><Building2 size={35} /><h3>لا توجد عقارات مطابقة</h3><p>أضف عقارًا جديدًا أو غيّر عوامل البحث.</p><button className="button button-navy" onClick={() => setModal({ type: 'create', property: null })}>إضافة عقار</button></div>}
    </section>
    <AnimatePresence>{modal?.type === 'create' && <PropertyFormModal key="new" onClose={closeModal} onSaved={saved} />}{modal?.type === 'edit' && <PropertyFormModal key={modal.property.id} property={modal.property} onClose={closeModal} onSaved={saved} />}{modal?.type === 'delete' && <ConfirmModal title="حذف العقار؟" message={`سيتم حذف «${modal.property.title}» من الموقع ولوحة التحكم نهائيًا.`} onClose={closeModal} onConfirm={remove} />}</AnimatePresence><Toast toast={toast} />
  </>;
}
