import { CATEGORIES } from '../../data/products';
import { ClayCategoryCard } from '../products/ClayCategoryCard';

export function CategoriesSection() {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="mt-6 scroll-mt-24 sm:mt-10"
    >
      <h2
        id="categories-heading"
        className="mb-4 text-lg font-bold tracking-tight text-[#263832] sm:mb-6 sm:text-xl"
      >
        Categories
      </h2>

      {/* Three equal-width cards in one horizontal row across both mobile and desktop */}
      <div className="grid grid-cols-3 gap-3 sm:gap-6 md:gap-7">
        {CATEGORIES.map((category) => (
          <ClayCategoryCard key={category.id} category={category} />
        ))}
      </div>
    </section>
  );
}
