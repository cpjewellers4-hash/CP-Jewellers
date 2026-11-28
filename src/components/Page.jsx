import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { pageVariants } from '../animations/pageTransitions';
import { STORE, areasLabel } from '../data/store';

/** Route wrapper: document metadata + enter/exit transition. */
export default function Page({ title, description, children, className = '' }) {
  const full = title ? `${title} — ${STORE.name}` : `${STORE.name} — Jewellery Store in ${areasLabel()}`;
  return (
    <motion.main id="main" variants={pageVariants} initial="initial" animate="enter" exit="exit" className={className}>
      <Helmet>
        <title>{full}</title>
        {description && <meta name="description" content={description} />}
        <meta property="og:title" content={full} />
        {description && <meta property="og:description" content={description} />}
      </Helmet>
      {children}
    </motion.main>
  );
}
