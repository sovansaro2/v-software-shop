import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { ClayNavigation } from '../components/layout/ClayNavigation';
import { Footer } from '../components/layout/Footer';
import { StarfieldBackground } from '../components/layout/StarfieldBackground';
import { ClayToastContainer } from '../components/ui/ClayToast';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { MOTION_TRANSITION } from '../lib/motion';

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const isFullScreenWorkspace =
    location.pathname === '/' || location.pathname === '/mobile';
  const isStudioRoute =
    location.pathname === '/manage/new' ||
    location.pathname.startsWith('/manage/edit/');
  const isManageListRoute = location.pathname === '/manage';
  const isAccountRoute = location.pathname === '/account';

  const hideStarfield =
    isStudioRoute ||
    isManageListRoute ||
    isAccountRoute ||
    location.pathname.startsWith('/manage') ||
    location.pathname.startsWith('/account');

  return (
    <div className="relative min-h-screen text-[color:var(--tx)]">
      <ClayNavigation />

      {isFullScreenWorkspace ? (
        children
      ) : (
        <div className="relative flex min-h-screen flex-col pt-12">
          {/* Pure Luminous Daylight Washes & Interactive Celestial Starfield */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            <div className="caustic-wash caustic-1" />
            <div className="caustic-wash caustic-2" />
            <div className="caustic-wash caustic-3" />
          </div>
          {!hideStarfield && <StarfieldBackground />}

          <main
            className={`relative z-10 mx-auto w-full flex-1 px-4 pb-6 pt-5 sm:px-6 sm:pt-7 ${
              isStudioRoute ? 'max-w-[1560px]' : 'max-w-[1440px]'
            }`}
          >
            <div
              className={`mx-auto w-full ${
                isStudioRoute
                  ? 'max-w-[1520px]'
                  : isAccountRoute
                    ? 'max-w-[1380px]'
                    : isManageListRoute
                      ? 'max-w-[1260px]'
                      : 'max-w-[1140px]'
              }`}
            >
              <motion.div
                key={location.pathname}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={
                  prefersReduced
                    ? { duration: 0.01 }
                    : MOTION_TRANSITION.management
                }
              >
                {children}
              </motion.div>
            </div>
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
