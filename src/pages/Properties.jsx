import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, Grid2X2, Heart, List, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { api } from '../lib/api.js';
import { useFavorites, usePageTitle } from '../lib/hooks.js';

const emptyFilters = { q: '', purpose: '', location: '', type: '', sort: 'newest' };
const locations = ['دبي مارينا', 'نخلة جميرا', 'داون تاون دبي', 'دبي هيلز استيت', 'تلال الإمارات'];

export default function Properties() {
  usePageTitle('العقارات');
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = { ...emptyFilters };
  ['q', 'purpose', 'location', 'type', 'sort'].forEach((key) => { if (searchParams.get(key)) initial[key] = searchParams.get(key); });
  const [filters, setFilters] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [layout, setLayout] = useState('grid');
  const [showFavorites, setShowFavorites] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { favorites } = useFavorites();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getProperties(applied);
      setProperties(data.properties);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applied]);

  useEffect(() => { load(); }, [load]);

  const applyFilters = (event) => {
    event?.preventDefault();
    setApplied({ ...filters });
    const params = {};
    Object.entries(filters).forEach(([key, value]) => { if (value && !(key === 'sort' && value === 'newest')) params[key] = value; });
    setSearchParams(params);
    setFiltersOpen(false);
  };

  const reset = () => {
    setFilters(emptyFilters);
    setApplied(emptyFilters);
    setSearchParams({});
    setShowFavorites(false);
  };

  const visibleProperties = showFavorites ? properties.filter((property) => favorites.includes(property.id)) : properties;
  const updateSort = (value) => {
    const next = { ...filters, sort: value };
    setFilters(next);
    setApplied(next);
  };

  return (
    <>
      <PageHero eyebrow="العقارات" title={<>مساحات مختارة.<br /><em>احتمالات أوسع.</em></>} description="استكشف خيارات BodenDip في أبرز مواقع دبي، وابدأ بحثك بالشكل الذي يناسبك." />
      <section className="properties-section section-sm">
        <div className="container">
          <button className="mobile-filter-toggle button button-navy button-full" onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={18} />البحث والفلترة</button>
          <form className={`property-filters ${filtersOpen ? 'is-open' : ''}`} onSubmit={applyFilters}>
            <label className="filter-search"><span>ابحث</span><div><Search size={17} /><input value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} placeholder="اسم العقار أو المنطقة..." /></div></label>
            <label><span>الغرض</span><select value={filters.purpose} onChange={(e) => setFilters({ ...filters, purpose: e.target.value })}><option value="">الكل</option><option value="sale">للبيع</option><option value="rent">للإيجار</option></select></label>
            <label><span>المنطقة</span><select value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })}><option value="">كل المناطق</option>{locations.map((location) => <option key={location}>{location}</option>)}</select></label>
            <label><span>النوع</span><select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}><option value="">كل الأنواع</option><option>شقة</option><option>فيلا</option><option>بنتهاوس</option><option>تاون هاوس</option></select></label>
            <div className="filter-actions"><button className="button button-gold" type="submit">تطبيق البحث</button><button className="icon-button" type="button" onClick={reset} title="إعادة التعيين" aria-label="إعادة تعيين الفلاتر"><RotateCcw size={18} /></button></div>
          </form>

          <div className="results-toolbar">
            <div><strong>{loading ? '...' : visibleProperties.length}</strong><span>{showFavorites ? 'عقار في المفضلة' : 'عقار متاح حاليًا'}</span></div>
            <div className="results-actions">
              <button className={showFavorites ? 'is-active' : ''} onClick={() => setShowFavorites(!showFavorites)} aria-pressed={showFavorites}><Heart size={17} fill={showFavorites ? 'currentColor' : 'none'} /><span>المفضلة</span>{favorites.length > 0 && <b>{favorites.length}</b>}</button>
              <label className="sort-select"><span>ترتيب:</span><select value={filters.sort} onChange={(e) => updateSort(e.target.value)}><option value="newest">الأحدث</option><option value="price-asc">السعر: الأقل أولًا</option><option value="price-desc">السعر: الأعلى أولًا</option><option value="area-desc">المساحة: الأكبر أولًا</option></select></label>
              <div className="layout-toggle"><button className={layout === 'grid' ? 'is-active' : ''} onClick={() => setLayout('grid')} aria-label="عرض شبكي"><Grid2X2 size={17} /></button><button className={layout === 'list' ? 'is-active' : ''} onClick={() => setLayout('list')} aria-label="عرض قائمة"><List size={18} /></button></div>
            </div>
          </div>

          {error && <div className="inline-error"><p>{error}</p><button className="button button-navy" onClick={load}>إعادة المحاولة</button></div>}
          {loading ? <div className="property-grid">{Array.from({ length: 6 }, (_, index) => <div className="property-skeleton" key={index}><span /><div /><div /></div>)}</div> : visibleProperties.length ? (
            <div className={`property-grid ${layout === 'list' ? 'is-list' : ''}`}>{visibleProperties.map((property, index) => <PropertyCard key={property.id} property={property} index={index} layout={layout} />)}</div>
          ) : !error && (
            <div className="empty-state"><span><Building2 size={38} /></span><h2>{showFavorites ? 'قائمة مفضلتك بانتظار أول اختيار' : 'لم نجد مطابقة لهذا البحث'}</h2><p>{showFavorites ? 'اضغط على رمز القلب في أي عقار ليظهر هنا.' : 'جرّب توسيع المناطق أو إزالة بعض الفلاتر، أو دع فريقنا يقترح عليك الأنسب.'}</p><button className="button button-navy" onClick={reset}>عرض كل العقارات</button></div>
          )}
        </div>
      </section>
    </>
  );
}
