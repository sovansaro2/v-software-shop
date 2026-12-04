import { useMemo } from 'react';
import { IDLE_STAGE_THEME, getDesktopProducts } from '../data/products';
import { WorkspaceShowcase } from '../components/home/WorkspaceShowcase';

/**
 * កម្មវិធីកុំព្យូទ័រ (Desktop Software Workspace)
 */
export default function HomePage() {
  const desktopProducts = useMemo(() => getDesktopProducts(), []);

  return (
    <WorkspaceShowcase
      products={desktopProducts}
      idleTheme={IDLE_STAGE_THEME}
    />
  );
}
