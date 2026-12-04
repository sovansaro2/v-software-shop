import { useMemo } from 'react';
import { IDLE_MOBILE_STAGE_THEME, getMobileProducts } from '../data/products';
import { WorkspaceShowcase } from '../components/home/WorkspaceShowcase';

/**
 * កម្មវិធីទូរស័ព្ទ (Mobile Apps Workspace — iOS & Android)
 */
export default function MobileAppsPage() {
  const mobileProducts = useMemo(() => getMobileProducts(), []);

  return (
    <WorkspaceShowcase
      products={mobileProducts}
      idleTheme={IDLE_MOBILE_STAGE_THEME}
      platformFilters={['all', 'iOS', 'Android']}
    />
  );
}
