import { Link } from 'react-router-dom';
import { ArrowLeft, Bath, BedDouble, Heart, MapPin, Maximize } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatPrice } from '../lib/api.js';
import { useFavorites } from '../lib/hooks.js';
import { asset } from '../lib/runtime.js';

export default function PropertyCard({ property, index = 0, layout = 'grid' }) {
  const { favorites, toggleFavorite } = useFavorites();
  const favorite = favorites.includes(property.id);
  return (
    <motion.article
      className={`property-card property-card-${layout}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay: Math.min(index * 0.08, 0.24) }}
      layout
    >
      <div className="property-card-media">
        <Link to={`/properties/${property.id}`} aria-label={`عرض تفاصيل ${property.title}`}>
          <img src={asset(property.image)} alt={property.title} loading="lazy" />
        </Link>
        <div className="property-badges">
          <span className="badge badge-gold">{property.purpose === 'rent' ? 'للإيجار' : 'للبيع'}</span>
          {property.featured && <span className="badge badge-dark">مختار بعناية</span>}
        </div>
        <button
          className={`favorite-button ${favorite ? 'is-active' : ''}`}
          onClick={() => toggleFavorite(property.id)}
          aria-label={favorite ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}
          aria-pressed={favorite}
        >
          <Heart size={19} fill={favorite ? 'currentColor' : 'none'} />
        </button>
        <span className="property-reference" dir="ltr">{property.reference}</span>
      </div>
      <div className="property-card-body">
        <div className="property-location"><MapPin size={15} />{property.location}</div>
        <h3><Link to={`/properties/${property.id}`}>{property.title}</Link></h3>
        <p className="property-title-en" dir="ltr">{property.titleEn}</p>
        <div className="property-specs">
          <span><BedDouble size={17} />{property.beds} غرف</span>
          <span><Bath size={17} />{property.baths} حمامات</span>
          <span><Maximize size={16} />{new Intl.NumberFormat('en-US').format(property.area)} قدم²</span>
        </div>
        <div className="property-card-footer">
          <strong>{formatPrice(property)}</strong>
          <Link to={`/properties/${property.id}`} className="round-arrow" aria-label="التفاصيل"><ArrowLeft size={19} /></Link>
        </div>
      </div>
    </motion.article>
  );
}
