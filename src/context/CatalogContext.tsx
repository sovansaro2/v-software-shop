import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DESKTOP_PRODUCTS, MOBILE_PRODUCTS } from '../data/products';
import type { Product } from '../types/product';
import { useAuth } from './AuthContext';
import {
  fetchAllManagedSoftware,
  fetchPublishedSoftware,
  softwareDocToProduct,
  type SoftwareDocument,
} from '../services/softwareService';

interface CatalogContextValue {
  desktopProducts: Product[];
  mobileProducts: Product[];
  allAvailableProducts: Product[];
  managedItems: SoftwareDocument[];
  loading: boolean;
  refreshCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function mergeWithStarters(
  cloudProducts: Product[],
  starters: Product[]
): Product[] {
  const cloudIds = new Set(cloudProducts.map((p) => p.id));
  const cloudSlugs = new Set(cloudProducts.map((p) => p.slug));
  const remainingStarters = starters.filter(
    (p) =>
      p.status === 'available' &&
      !cloudIds.has(p.id) &&
      !cloudSlugs.has(p.slug)
  );
  return [...cloudProducts, ...remainingStarters];
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const { authReady, isAdmin } = useAuth();
  const [managedItems, setManagedItems] = useState<SoftwareDocument[]>([]);
  const [publishedDocs, setPublishedDocs] = useState<SoftwareDocument[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    try {
      if (isAdmin) {
        const allDocs = await fetchAllManagedSoftware();
        setManagedItems(allDocs);
        setPublishedDocs(allDocs.filter((doc) => doc.status === 'available'));
      } else {
        const publicDocs = await fetchPublishedSoftware();
        setPublishedDocs(publicDocs);
        setManagedItems([]);
      }
    } catch {
      // Keep graceful fallback to built-in catalog if offline
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady) return;
    void refreshCatalog();
  }, [authReady, refreshCatalog]);

  const value = useMemo<CatalogContextValue>(() => {
    const cloudAvailableProducts = publishedDocs.map(softwareDocToProduct);
    const cloudDesktop = cloudAvailableProducts.filter(
      (p) => p.deviceType === 'desktop'
    );
    const cloudMobile = cloudAvailableProducts.filter(
      (p) => p.deviceType === 'mobile'
    );

    const desktopProducts = mergeWithStarters(cloudDesktop, DESKTOP_PRODUCTS);
    const mobileProducts = mergeWithStarters(cloudMobile, MOBILE_PRODUCTS);
    const allAvailableProducts = [...desktopProducts, ...mobileProducts];

    return {
      desktopProducts,
      mobileProducts,
      allAvailableProducts,
      managedItems,
      loading,
      refreshCatalog,
    };
  }, [publishedDocs, managedItems, loading, refreshCatalog]);

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used inside CatalogProvider');
  }
  return ctx;
}
