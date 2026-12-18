import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { asset } from '../lib/runtime.js';

export default function PageHero({ eyebrow, title, description, image = '/images/hero-dubai.jpg', children }) {
  return (
    <section className="page-hero" style={{ '--page-hero-image': `url("${asset(image)}")` }}>
      <div className="page-hero-overlay" />
      <div className="container page-hero-content">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="breadcrumbs"><Link to="/">الرئيسية</Link><ChevronLeft size={14} /><span>{eyebrow}</span></div>
          <span className="eyebrow is-light"><i />{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
          {children}
        </motion.div>
      </div>
      <span className="page-hero-index" dir="ltr">BODENDIP / DUBAI</span>
    </section>
  );
}
