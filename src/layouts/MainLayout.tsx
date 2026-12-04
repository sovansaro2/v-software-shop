import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ClayNavigation } from '../components/layout/ClayNavigation';
import { Footer } from '../components/layout/Footer';
import { WaterDropletsBackground } from '../components/layout/WaterDropletsBackground';
import { ClayToastContainer } from '../components/ui/ClayToast';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();
  const isFullScreenWorkspace =
    location.pathname === '/' || location.pathname === '/mobile';

  return (
    <div className="relative min-h-screen text-[color:var(--tx)]">
      <ClayNavigation />

      {isFullScreenWorkspace ? (
        children
      ) : (
        <div className="relative flex min-h-screen flex-col pt-10">
          {/* Pure Tonal Daylight Caustic Washes & Transparent Water Droplets */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="caustic-wash caustic-1" />
            <div className="caustic-wash caustic-2" />
            <div className="caustic-wash caustic-3" />
          </div>
          <WaterDropletsBackground />

          <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 pb-6 pt-6 sm:px-6 sm:pt-8">
            <div className="mx-auto w-full max-w-[1140px]">{children}</div>
          </main>

          <div className="relative z-10">
            <Footer />
          </div>
        </div>
      )}

      <ClayToastContainer />
    </div>
  );
}
