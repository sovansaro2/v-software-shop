import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { MainLayout } from './layouts/MainLayout';
import { ClayCard } from './components/ui/ClayCard';
import { ClayButton } from './components/ui/ClayButton';
import { FirebaseErrorBoundary } from './components/ui/FirebaseErrorBoundary';
import { FirebaseAuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { useLanguageStore } from './store/languageStore';
import { getTranslations } from './i18n/translations';

// Route-based code splitting across workspaces and secondary pages
const HomePage = lazy(() => import('./pages/HomePage'));
const MobileAppsPage = lazy(() => import('./pages/MobileAppsPage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const SupportPage = lazy(() => import('./pages/SupportPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const ManageSoftwarePage = lazy(() => import('./pages/ManageSoftwarePage'));
const ApplicationStudioPage = lazy(
  () => import('./pages/ApplicationStudioPage')
);
const LegalPage = lazy(() => import('./pages/LegalPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div
      aria-busy="true"
      className="mx-auto w-full max-w-[1140px] space-y-6 py-4"
    >
      <div className="glass-skeleton h-20 w-full rounded-[24px]" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="glass-skeleton h-64 rounded-[24px]" />
        <div className="glass-skeleton h-64 rounded-[24px]" />
      </div>
    </div>
  );
}

function NotFoundView() {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  return (
    <ClayCard className="mx-auto max-w-md p-10 text-center">
      <h1 className="text-xl font-bold text-[color:var(--tx)]">{t.notFound.title}</h1>
      <p className="mt-2 text-sm text-[color:var(--mut)]">
        {t.notFound.subtitle}
      </p>
      <div className="mt-6">
        <a href="/">
          <ClayButton>{t.notFound.backHome}</ClayButton>
        </a>
      </div>
    </ClayCard>
  );
}

export default function App() {
  return (
    <FirebaseErrorBoundary>
      <FirebaseAuthProvider>
        <CatalogProvider>
          <MotionConfig reducedMotion="user">
            <BrowserRouter>
              <ScrollToTop />
              <MainLayout>
                <Suspense fallback={<RouteFallback />}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/mobile" element={<MobileAppsPage />} />
                    <Route path="/products" element={<ProductsPage />} />
                    <Route
                      path="/games"
                      element={<ProductsPage lockedCategory="games" />}
                    />
                    <Route path="/support" element={<SupportPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/manage" element={<ManageSoftwarePage />} />
                    <Route
                      path="/manage/new"
                      element={<ApplicationStudioPage />}
                    />
                    <Route
                      path="/manage/edit/:id"
                      element={<ApplicationStudioPage />}
                    />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/account" element={<AccountPage />} />
                    <Route path="/privacy" element={<LegalPage kind="privacy" />} />
                    <Route path="/terms" element={<LegalPage kind="terms" />} />
                    <Route path="*" element={<NotFoundView />} />
                  </Routes>
                </Suspense>
              </MainLayout>
            </BrowserRouter>
          </MotionConfig>
        </CatalogProvider>
      </FirebaseAuthProvider>
    </FirebaseErrorBoundary>
  );
}
