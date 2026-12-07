import { IDLE_STAGE_THEME } from '../data/products';
import { WorkspaceShowcase } from '../components/home/WorkspaceShowcase';
import { useCatalog } from '../context/CatalogContext';

/**
 * កម្មវិធីកុំព្យូទ័រ (Desktop Software Workspace)
 */
export default function HomePage() {
  const { desktopProducts } = useCatalog();

  return (
    <WorkspaceShowcase
      products={desktopProducts}
      idleTheme={IDLE_STAGE_THEME}
    />
  );
}
