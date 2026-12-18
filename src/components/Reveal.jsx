import { motion, useReducedMotion } from 'framer-motion';

export function Reveal({ children, className = '', delay = 0, y = 28, ...props }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, description, align = 'start', light = false, action }) {
  return (
    <Reveal className={`section-heading align-${align} ${light ? 'is-light' : ''}`}>
      <div className="section-heading-copy">
        {eyebrow && <span className="eyebrow"><i />{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="section-heading-action">{action}</div>}
    </Reveal>
  );
}
