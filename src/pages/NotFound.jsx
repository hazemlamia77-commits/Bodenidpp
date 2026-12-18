import { Link } from 'react-router-dom';
import { ArrowLeft, Building2 } from 'lucide-react';
import { usePageTitle } from '../lib/hooks.js';

export default function NotFound() {
  usePageTitle('الصفحة غير موجودة');
  return <section className="not-found"><div><span><Building2 size={48} /></span><small dir="ltr">ERROR / 404</small><h1>يبدو أن هذا العنوان<br />ليس على الخريطة.</h1><p>الصفحة التي تبحث عنها غير موجودة أو تغير رابطها.</p><Link to="/" className="button button-gold">العودة إلى الرئيسية <ArrowLeft size={18} /></Link><Link to="/properties" className="text-link">استكشف العقارات</Link></div></section>;
}
