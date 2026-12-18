import { useState } from 'react';
import { ArrowLeft, CheckCircle2, LoaderCircle } from 'lucide-react';
import { api } from '../lib/api.js';
import { isStaticPreview } from '../lib/runtime.js';

const initialForm = { name: '', phone: '', email: '', message: '', company: '' };

export default function InquiryForm({ property = null, source = 'website', title = 'لنتحدث عن العقار المناسب لك', compact = false }) {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: '', success: '' });
    try {
      const result = await api.submitLead({
        ...form,
        source,
        propertyId: property?.id || '',
        propertyTitle: property?.title || '',
        message: property && !form.message ? `أرغب بمعرفة المزيد عن ${property.title} (${property.reference}).` : form.message,
      });
      setStatus({ loading: false, error: '', success: result.message });
      setForm(initialForm);
    } catch (error) {
      setStatus({ loading: false, error: error.message, success: '' });
    }
  };

  if (status.success) {
    return (
      <div className="form-success" role="status">
        <span><CheckCircle2 size={34} /></span>
        <h3>{isStaticPreview ? 'تم حفظ الطلب في المعاينة' : 'شكرًا لثقتك بـ BodenDip'}</h3>
        <p>{status.success}</p>
        <button className="text-link" onClick={() => setStatus({ loading: false, error: '', success: '' })}>إرسال طلب آخر <ArrowLeft size={16} /></button>
      </div>
    );
  }

  return (
    <form className={`inquiry-form ${compact ? 'is-compact' : ''}`} onSubmit={submit}>
      <div className="form-heading">
        <span className="eyebrow"><i />خطوة واحدة أقرب</span>
        <h3>{title}</h3>
        {property && <p>استفسارك بخصوص <strong>{property.title}</strong></p>}
      </div>
      <div className="form-grid">
        <label className="field"><span>الاسم الكامل *</span><input name="name" value={form.name} onChange={update} required minLength={2} placeholder="كيف نناديك؟" autoComplete="name" /></label>
        <label className="field"><span>رقم الهاتف *</span><input name="phone" value={form.phone} onChange={update} required minLength={7} placeholder="+971 5X XXX XXXX" autoComplete="tel" dir="ltr" /></label>
        <label className="field field-full"><span>البريد الإلكتروني</span><input name="email" type="email" value={form.email} onChange={update} placeholder="name@example.com" autoComplete="email" dir="ltr" /></label>
        <label className="field field-full"><span>{property ? 'رسالتك' : 'كيف يمكننا مساعدتك؟'}</span><textarea name="message" value={form.message} onChange={update} rows={compact ? 3 : 5} placeholder={property ? 'اسأل عن المواعيد، خطة الدفع، أو أي تفصيل آخر...' : 'اكتب هدفك، المنطقة المفضلة، والميزانية التقريبية...'} /></label>
      </div>
      <label className="honeypot" aria-hidden="true">Company<input name="company" value={form.company} onChange={update} tabIndex={-1} autoComplete="off" /></label>
      {status.error && <div className="form-error" role="alert">{status.error}</div>}
      <button className="button button-gold button-full" disabled={status.loading}>
        {status.loading ? <LoaderCircle className="spin" size={19} /> : <ArrowLeft size={19} />}
        {status.loading ? 'جارٍ الإرسال...' : isStaticPreview ? 'حفظ الطلب في المعاينة' : 'أرسل الطلب الآن'}
      </button>
      <p className="form-privacy">{isStaticPreview ? 'نموذج تجريبي فقط: يُحفظ الطلب في localStorage داخل هذا المتصفح، ولا يصل إلى فريق BodenDip أو أي خادم. لا تُدخل بيانات حقيقية.' : 'بإرسالك الطلب، توافق على أن يتواصل معك فريق BodenDip بخصوص استفسارك. لا نشارك بياناتك مع أي طرف آخر.'}</p>
    </form>
  );
}
