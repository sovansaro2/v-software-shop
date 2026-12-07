import { IDLE_MOBILE_STAGE_THEME } from '../data/products';
import { WorkspaceShowcase } from '../components/home/WorkspaceShowcase';
import { useCatalog } from '../context/CatalogContext';

/**
 * កម្មវិធីទូរស័ព្ទ (Mobile Apps Workspace — iOS & Android)
 */
export default function MobileAppsPage() {
  const { mobileProducts } = useCatalog();

  return (
    <WorkspaceShowcase
      products={mobileProducts}
      idleTheme={IDLE_MOBILE_STAGE_THEME}
      platformFilters={['all', 'iOS', 'Android']}
    />
  );
}
