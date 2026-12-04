import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { getAvailableProducts } from '../../data/products';
import { ClayProductCard } from '../products/ClayProductCard';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function ProductsSection() {
  const prefersReduced = useReducedMotion();
  const products = getAvailableProducts();

  return (
    <section aria-labelledby="products-heading" className="mt-10 sm:mt-14">
      <div className="mb-4 flex items-center justify-between gap-4 sm:mb-6">
        <h2
          id="products-heading"
          className="text-lg font-bold tracking-tight text-[#263832] sm:text-xl"
        >
          Products
        </h2>
        <Link
          to="/products"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[#279B65] transition-colors hover:text-[#145C49]"
        >
          <span>View all</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Dedicated Mobile Horizontal List Layout */}
      <div className="space-y-3 sm:hidden">
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: index * 0.07,
              ease: 'easeOut',
            }}
          >
            <ClayProductCard product={product} layout="row" />
          </motion.div>
        ))}
      </div>

      {/* Tablet & Desktop Responsive Product Grid */}
      <div className="hidden grid-cols-2 gap-6 sm:grid lg:grid-cols-3 lg:gap-7">
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.45,
              delay: index * 0.07,
              ease: 'easeOut',
            }}
          >
            <ClayProductCard product={product} layout="grid" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
