import { Info } from 'lucide-react';
import { isStaticPreview } from '../lib/runtime.js';

export default function StaticPreviewNotice() {
  if (!isStaticPreview) return null;
  return (
    <div className="static-preview-notice" role="note">
      <Info size={14} />
      <span><strong>معاينة GitHub Pages</strong><i />البيانات تجريبية ومحفوظة في هذا المتصفح فقط — لا تُدخل بيانات حقيقية.</span>
    </div>
  );
}
