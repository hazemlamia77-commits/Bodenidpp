import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { asset } from '../lib/runtime.js';

export default function Logo({ light = false, compact = true, className = '', animated = true }) {
  const reduceMotion = useReducedMotion();
  const content = compact ? (
    <>
      <motion.img
        src={asset('/images/logo-mark.png')}
        alt=""
        className="logo-mark"
        initial={animated && !reduceMotion ? { opacity: 0, rotateY: -75, y: -14 } : false}
        animate={{ opacity: 1, rotateY: 0, y: 0 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        whileHover={animated && !reduceMotion ? { rotateY: 12, scale: 1.06 } : undefined}
      />
      <span className="logo-type" aria-hidden="true">
        <span className="logo-name">BODENDIP</span>
        <span className="logo-properties"><i />PROPERTIES<i /></span>
      </span>
    </>
  ) : (
    <motion.img
      src={asset(light ? '/images/logo-light.png' : '/images/logo.png')}
      alt="BodenDip Properties"
      className="logo-full"
      initial={animated && !reduceMotion ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9 }}
    />
  );

  return (
    <Link to="/" className={`brand-logo ${light ? 'is-light' : ''} ${compact ? 'is-compact' : 'is-full'} ${className}`} aria-label="BodenDip Properties — الرئيسية">
      {content}
      <span className="sr-only">BodenDip Properties</span>
    </Link>
  );
}
