import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronRight,
  Eye,
  Loader2,
  Plus,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { ClayCard } from '../components/ui/ClayCard';
import { ClayButton } from '../components/ui/ClayButton';
import { ClayInput, ClayTextarea } from '../components/ui/ClayInput';
import { ClayModal } from '../components/ui/ClayModal';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useLanguageStore } from '../store/languageStore';
import { useToastStore } from '../store/toastStore';
import { getTranslations } from '../i18n/translations';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type {
  ProductCategory,
  ProductPlatform,
  ProductStatus,
} from '../types/product';
import {
  DESKTOP_PLATFORMS,
  MOBILE_PLATFORMS,
  WEB_PLATFORMS,
  SOFTWARE_CONSTRAINTS,
  formatBytes,
  isUploadedAssetUrl,
  type SoftwareFormInput,
} from '../lib/softwareValidation';
import {
  createSoftwareItem,
  deleteUploadedAsset,
  downloadAdminDraftPackage,
  fetchSoftwareById,
  fetchSoftwarePrivatePackage,
  updateSoftwareItem,
  uploadSoftwareImage,
  uploadSoftwarePackage,
  type SoftwareDocument,
} from '../services/softwareService';
import { formatPlatforms } from '../utils/format';
import {
  PlatformVectorIcon,
  StudioPanel,
  StudioSectionHeading,
  StudioStatusLabel,
} from '../components/studio/StudioGlass';
import { IconStudio3D } from '../components/studio/IconStudio3D';
import {
  StudioCompactStepStrip,
  StudioSetupNav,
} from '../components/studio/StudioSetupNav';
import { StudioLivePreview } from '../components/studio/StudioLivePreview';
import { StudioInstallerUpload } from '../components/studio/StudioInstallerUpload';
import {
  StudioMediaGallery,
  type GalleryUploadTask,
} from '../components/studio/StudioMediaGallery';
import { StudioActionDock } from '../components/studio/StudioActionDock';
import {
  PublishConfirmDialog,
  UnsavedChangesDialog,
} from '../components/studio/StudioDialogs';
import {
  STUDIO_SECTION_ORDER,
  computeStudioReadiness,
  createEmptyForm,
  docToFormInput,
  parsePriceValue,
  serializeFormSnapshot,
  type AssetUploadState,
  type StudioSectionId,
} from '../components/studio/studioTypes';

const INITIAL_UPLOAD_STATE: AssetUploadState = {
  status: 'idle',
  progress: 0,
  error: null,
  fileName: '',
  lastFile: null,
};

export default function ApplicationStudioPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);
  const showToast = useToastStore((state) => state.showToast);
  const prefersReduced = useReducedMotion();

  const { authReady, user, isAdmin } = useAuth();
  const { managedItems, refreshCatalog } = useCatalog();

  const isEditRoute = Boolean(id);

  // Loaded edit record
  const [editingDoc, setEditingDoc] = useState<SoftwareDocument | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(isEditRoute);
  const [notFoundError, setNotFoundError] = useState(false);

  // Unified Studio form state (retained across all 7 sections)
  const [form, setForm] = useState<SoftwareFormInput>(() => createEmptyForm());
  const [priceText, setPriceText] = useState('0');
  const [baselineSnapshot, setBaselineSnapshot] = useState(() =>
    serializeFormSnapshot(createEmptyForm(), '0')
  );

  // Active workspace step
  const [activeSection, setActiveSection] = useState<StudioSectionId>('general');
  const [showValidationFeedback, setShowValidationFeedback] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Saving / publishing flags (prevent duplicate submissions)
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const submittingRef = useRef(false);

  // Upload states
  const [iconUpload, setIconUpload] = useState<AssetUploadState>(
    INITIAL_UPLOAD_STATE
  );
  const [packageUpload, setPackageUpload] = useState<AssetUploadState>(
    INITIAL_UPLOAD_STATE
  );
  const [galleryTasks, setGalleryTasks] = useState<GalleryUploadTask[]>([]);

  // Dialogs & tablet/mobile preview modal
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);
  const [unsavedDialogOpen, setUnsavedDialogOpen] = useState(false);
  const [pendingDestination, setPendingDestination] = useState<string | null>(
    null
  );
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  const managedItemsRef = useRef(managedItems);
  managedItemsRef.current = managedItems;
  const hydratedRouteKeyRef = useRef<string | null>(null);

  // Hydrate form strictly when route `id` changes (never reset on background `managedItems` updates)
  useEffect(() => {
    if (!authReady || !isAdmin) return;

    const targetRouteKey = id ?? '__new__';
    if (hydratedRouteKeyRef.current === targetRouteKey) return;

    if (!id) {
      hydratedRouteKeyRef.current = targetRouteKey;
      const fresh = createEmptyForm();
      setEditingDoc(null);
      setForm(fresh);
      setPriceText('0');
      setBaselineSnapshot(serializeFormSnapshot(fresh, '0'));
      setLoadingDoc(false);
      setNotFoundError(false);
      setIconUpload(INITIAL_UPLOAD_STATE);
      setPackageUpload(INITIAL_UPLOAD_STATE);
      setGalleryTasks([]);
      setShowValidationFeedback(false);
      setSubmitError(null);
      return;
    }

    const fromCache = managedItemsRef.current.find((item) => item.id === id);
    if (fromCache) {
      hydratedRouteKeyRef.current = targetRouteKey;
      const filled = docToFormInput(fromCache);
      const nextPrice = String(filled.price);
      setEditingDoc(fromCache);
      setForm(filled);
      setPriceText(nextPrice);
      setBaselineSnapshot(serializeFormSnapshot(filled, nextPrice));
      setLoadingDoc(false);
      setNotFoundError(false);
      setIconUpload(
        isUploadedAssetUrl(filled.icon)
          ? { status: 'confirmed', progress: 100, error: null }
          : INITIAL_UPLOAD_STATE
      );
      setPackageUpload(
        filled.packageUrl
          ? {
              status: 'confirmed',
              progress: 100,
              error: null,
              fileName: filled.packageFileName,
            }
          : INITIAL_UPLOAD_STATE
      );

      // Hydrate private packageUrl from software/{id}/private/package
      let cancelledPkg = false;
      void fetchSoftwarePrivatePackage(id)
        .then((privatePkg) => {
          if (cancelledPkg || !privatePkg) return;
          const mergedDoc: SoftwareDocument = {
            ...fromCache,
            hasPackage: Boolean(privatePkg.packageUrl),
            packageUrl: privatePkg.packageUrl,
            packageFileName: privatePkg.packageFileName || fromCache.packageFileName,
            fileSizeBytes: privatePkg.fileSizeBytes ?? fromCache.fileSizeBytes,
            sha256: privatePkg.sha256 || fromCache.sha256,
          };
          const hydratedForm = docToFormInput(mergedDoc);
          setEditingDoc(mergedDoc);
          setForm((prev) => ({
            ...prev,
            packageUrl: hydratedForm.packageUrl,
            packageFileName: hydratedForm.packageFileName,
            fileSizeBytes: hydratedForm.fileSizeBytes,
            sha256: hydratedForm.sha256,
          }));
          setBaselineSnapshot(serializeFormSnapshot(hydratedForm, nextPrice));
          if (hydratedForm.packageUrl) {
            setPackageUpload({
              status: 'confirmed',
              progress: 100,
              error: null,
              fileName: hydratedForm.packageFileName,
            });
          }
        })
        .catch(() => {
          // Keep base form if private package doc does not exist yet
        });

      return () => {
        cancelledPkg = true;
      };
    }

    let cancelled = false;
    setLoadingDoc(true);
    void fetchSoftwareById(id)
      .then((docData) => {
        if (cancelled) return;
        hydratedRouteKeyRef.current = targetRouteKey;
        if (!docData) {
          setNotFoundError(true);
          setLoadingDoc(false);
          return;
        }
        const filled = docToFormInput(docData);
        const nextPrice = String(filled.price);
        setEditingDoc(docData);
        setForm(filled);
        setPriceText(nextPrice);
        setBaselineSnapshot(serializeFormSnapshot(filled, nextPrice));
        setIconUpload(
          isUploadedAssetUrl(filled.icon)
            ? { status: 'confirmed', progress: 100, error: null }
            : INITIAL_UPLOAD_STATE
        );
        setPackageUpload(
          filled.packageUrl
            ? {
                status: 'confirmed',
                progress: 100,
                error: null,
                fileName: filled.packageFileName,
              }
            : INITIAL_UPLOAD_STATE
        );
        setNotFoundError(false);
        setLoadingDoc(false);
      })
      .catch(() => {
        if (!cancelled) {
          setNotFoundError(true);
          setLoadingDoc(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, isAdmin, id]);

  const currentSnapshot = useMemo(
    () => serializeFormSnapshot(form, priceText),
    [form, priceText]
  );
  const isDirty = currentSnapshot !== baselineSnapshot;

  const parsedPrice = useMemo(() => {
    const val = parsePriceValue(priceText);
    return val >= 0 ? val : 0;
  }, [priceText]);

  const readiness = useMemo(
    () => computeStudioReadiness(form, priceText, lang),
    [form, priceText, lang]
  );

  const busyUploads =
    iconUpload.status === 'uploading' ||
    packageUpload.status === 'uploading' ||
    galleryTasks.some((task) => task.status === 'uploading');

  // Browser tab close / refresh protection when dirty
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const statusText = useCallback(
    (status: ProductStatus) => {
      if (status === 'available') return t.manage.statusAvailable;
      if (status === 'draft') return t.manage.statusDraft;
      return t.manage.statusComingSoon;
    },
    [t.manage]
  );

  // Navigation with unsaved-changes guard
  const requestNavigate = (destination: string) => {
    if (isDirty) {
      setPendingDestination(destination);
      setUnsavedDialogOpen(true);
    } else {
      navigate(destination);
    }
  };

  // --- ICON UPLOAD HANDLERS ---
  const handleIconUpload = async (file: File) => {
    setSubmitError(null);
    setIconUpload({
      status: 'uploading',
      progress: 0,
      error: null,
      fileName: file.name,
      lastFile: file,
    });

    try {
      const previousIcon = form.icon;
      const result = await uploadSoftwareImage(file, (pct) => {
        setIconUpload((prev) => ({ ...prev, progress: pct }));
      });

      setForm((prev) => ({ ...prev, icon: result.url }));
      setIconUpload({
        status: 'confirmed',
        progress: 100,
        error: null,
        fileName: file.name,
        lastFile: null,
      });

      if (
        previousIcon &&
        previousIcon !== editingDoc?.icon &&
        previousIcon.startsWith('/api/uploads/')
      ) {
        void deleteUploadedAsset(previousIcon);
      }
    } catch (err) {
      setIconUpload({
        status: 'error',
        progress: 0,
        error: err instanceof Error ? err.message : t.manage.saveError,
        fileName: file.name,
        lastFile: file,
      });
    }
  };

  const handleRemoveCustomIcon = () => {
    const prevIcon = form.icon;
    setForm((prev) => ({ ...prev, icon: 'photopro' }));
    setIconUpload(INITIAL_UPLOAD_STATE);
    if (
      prevIcon &&
      prevIcon !== editingDoc?.icon &&
      prevIcon.startsWith('/api/uploads/')
    ) {
      void deleteUploadedAsset(prevIcon);
    }
  };

  // --- PACKAGE UPLOAD HANDLERS ---
  const handlePackageUpload = async (file: File) => {
    setSubmitError(null);
    const detectedSize = formatBytes(file.size);
    setPackageUpload({
      status: 'uploading',
      progress: 0,
      error: null,
      fileName: file.name,
      lastFile: file,
    });
    setForm((prev) => ({
      ...prev,
      fileSize: detectedSize,
      fileSizeBytes: file.size,
      packageFileName: file.name,
    }));

    try {
      const previousUrl = form.packageUrl;
      const result = await uploadSoftwarePackage(file, (pct) => {
        setPackageUpload((prev) => ({ ...prev, progress: pct }));
      });

      setForm((prev) => ({
        ...prev,
        packageUrl: result.url,
        packageFileName: result.originalName,
        fileSizeBytes: result.sizeBytes,
        fileSize: result.sizeFormatted,
        sha256: result.sha256 || '',
      }));
      setPackageUpload({
        status: 'confirmed',
        progress: 100,
        error: null,
        fileName: result.originalName,
        lastFile: null,
      });

      if (
        previousUrl &&
        previousUrl !== editingDoc?.packageUrl &&
        previousUrl.startsWith('/api/uploads/')
      ) {
        void deleteUploadedAsset(previousUrl);
      }
    } catch (err) {
      setPackageUpload({
        status: 'error',
        progress: 0,
        error: err instanceof Error ? err.message : t.manage.saveError,
        fileName: file.name,
        lastFile: file,
      });
    }
  };

  const handleRemovePackage = () => {
    const prevUrl = form.packageUrl;
    setForm((prev) => ({
      ...prev,
      packageUrl: '',
      packageFileName: '',
      fileSize: '',
      fileSizeBytes: 0,
      sha256: '',
    }));
    setPackageUpload(INITIAL_UPLOAD_STATE);
    if (
      prevUrl &&
      prevUrl !== editingDoc?.packageUrl &&
      prevUrl.startsWith('/api/uploads/')
    ) {
      void deleteUploadedAsset(prevUrl);
    }
  };

  // --- MEDIA GALLERY UPLOAD & REORDER HANDLERS ---
  const runGalleryUploadTask = async (task: GalleryUploadTask) => {
    try {
      const uploaded = await uploadSoftwareImage(task.file, (pct) => {
        setGalleryTasks((prev) =>
          prev.map((item) =>
            item.id === task.id
              ? { ...item, status: 'uploading', progress: pct, error: null }
              : item
          )
        );
      });

      if (typeof task.replaceIndex === 'number') {
        const targetIdx = task.replaceIndex;
        let oldUrl = '';
        setForm((prev) => {
          const next = [...prev.screenshots];
          oldUrl = next[targetIdx] || '';
          next[targetIdx] = uploaded.url;
          return { ...prev, screenshots: next };
        });
        if (
          oldUrl &&
          !editingDoc?.screenshots.includes(oldUrl) &&
          oldUrl.startsWith('/api/uploads/')
        ) {
          void deleteUploadedAsset(oldUrl);
        }
      } else {
        setForm((prev) => ({
          ...prev,
          screenshots: [...prev.screenshots, uploaded.url].slice(
            0,
            SOFTWARE_CONSTRAINTS.SCREENSHOTS_MAX
          ),
        }));
      }

      setGalleryTasks((prev) => prev.filter((item) => item.id !== task.id));
    } catch (err) {
      const message = err instanceof Error ? err.message : t.manage.saveError;
      setGalleryTasks((prev) =>
        prev.map((item) =>
          item.id === task.id
            ? { ...item, status: 'error', progress: 0, error: message }
            : item
        )
      );
    }
  };

  const handleAddGalleryFiles = (files: File[]) => {
    const activeAdditions = galleryTasks.filter(
      (task) => task.status === 'uploading' && task.replaceIndex === undefined
    ).length;
    const remainingSlots =
      SOFTWARE_CONSTRAINTS.SCREENSHOTS_MAX -
      form.screenshots.length -
      activeAdditions;

    if (remainingSlots <= 0) {
      showToast(
        lang === 'km'
          ? 'រូបភាពបង្ហាញដល់ចំនួនអតិបរមា ៥ សន្លឹកហើយ។'
          : 'Maximum of 5 screenshots reached.',
        'info'
      );
      return;
    }

    const batch = files.slice(0, remainingSlots);
    const newTasks: GalleryUploadTask[] = batch.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      fileName: file.name,
      progress: 0,
      status: 'uploading',
      error: null,
      file,
    }));

    setGalleryTasks((prev) => [...prev, ...newTasks]);
    for (const task of newTasks) {
      void runGalleryUploadTask(task);
    }
  };

  const handleReplaceGalleryFile = (index: number, file: File) => {
    const task: GalleryUploadTask = {
      id: `replace-${Date.now()}-${index}-${file.name}`,
      fileName: file.name,
      progress: 0,
      status: 'uploading',
      error: null,
      file,
      replaceIndex: index,
    };
    setGalleryTasks((prev) => [...prev, task]);
    void runGalleryUploadTask(task);
  };

  const handleRetryGalleryTask = (taskId: string) => {
    const found = galleryTasks.find((item) => item.id === taskId);
    if (!found) return;
    setGalleryTasks((prev) =>
      prev.map((item) =>
        item.id === taskId
          ? { ...item, status: 'uploading', progress: 0, error: null }
          : item
      )
    );
    void runGalleryUploadTask(found);
  };

  const handleReorderScreenshots = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      toIndex < 0 ||
      toIndex >= form.screenshots.length
    ) {
      return;
    }
    setForm((prev) => {
      const next = [...prev.screenshots];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...prev, screenshots: next };
    });
  };

  const handleRemoveScreenshot = (index: number) => {
    const url = form.screenshots[index];
    setForm((prev) => ({
      ...prev,
      screenshots: prev.screenshots.filter((_, i) => i !== index),
    }));
    if (
      url &&
      !editingDoc?.screenshots.includes(url) &&
      url.startsWith('/api/uploads/')
    ) {
      void deleteUploadedAsset(url);
    }
  };

  // --- PLATFORM & LIST HELPERS ---
  const togglePlatform = (platform: ProductPlatform) => {
    setForm((prev) => {
      const exists = prev.platforms.includes(platform);
      const nextPlatforms = exists
        ? prev.platforms.filter((p) => p !== platform)
        : [...prev.platforms, platform];
      const hasDesktopOrWeb = nextPlatforms.some(
        (p) => p === 'Windows' || p === 'macOS' || p === 'Linux' || p === 'Web'
      );
      return {
        ...prev,
        platforms: nextPlatforms,
        deviceType:
          hasDesktopOrWeb || nextPlatforms.length === 0 ? 'desktop' : 'mobile',
      };
    });
  };

  const moveListItem = (
    key: 'requirements' | 'changelogNotes',
    index: number,
    delta: -1 | 1
  ) => {
    setForm((prev) => {
      const list = [...prev[key]];
      const target = index + delta;
      if (target < 0 || target >= list.length) return prev;
      [list[index], list[target]] = [list[target], list[index]];
      return { ...prev, [key]: list };
    });
  };

  // --- BUILD CANDIDATE PAYLOAD ---
  const buildCandidatePayload = (
    overrideStatus?: ProductStatus
  ): SoftwareFormInput => {
    const rawPrice = parsePriceValue(priceText);
    return {
      ...form,
      price: rawPrice,
      taglineEn: form.taglineEn.trim() || form.tagline.trim(),
      descriptionEn: form.descriptionEn.trim() || form.description.trim(),
      changelogVersion: form.changelogVersion.trim() || form.version.trim(),
      status: overrideStatus ?? form.status,
    };
  };

  // --- SAVE DRAFT (NEVER AUTO-PUBLISHES) ---
  const handleSaveDraft = async (redirectAfter?: string) => {
    if (!user || submittingRef.current || busyUploads) return;

    const candidate = buildCandidatePayload('draft');
    const draftReadiness = computeStudioReadiness(candidate, priceText, lang);
    if (!draftReadiness.canPublish) {
      setShowValidationFeedback(true);
      const firstMissing = draftReadiness.missingRequired[0];
      if (firstMissing) {
        setActiveSection(firstMissing.section);
      }
      setUnsavedDialogOpen(false);
      showToast(
        firstMissing?.message || t.manage.saveError,
        'info'
      );
      return;
    }

    submittingRef.current = true;
    setSavingDraft(true);
    setSubmitError(null);

    try {
      let savedDoc: SoftwareDocument;
      if (editingDoc) {
        savedDoc = await updateSoftwareItem(editingDoc, candidate);
      } else {
        savedDoc = await createSoftwareItem(user, candidate);
      }

      const syncedForm = docToFormInput(savedDoc);
      const syncedPrice = String(syncedForm.price);
      setEditingDoc(savedDoc);
      setForm(syncedForm);
      setPriceText(syncedPrice);
      setBaselineSnapshot(serializeFormSnapshot(syncedForm, syncedPrice));

      await refreshCatalog();
      showToast(t.studio.draftSavedToast, 'success');
      setUnsavedDialogOpen(false);

      if (redirectAfter) {
        navigate(redirectAfter);
      } else if (!isEditRoute) {
        hydratedRouteKeyRef.current = savedDoc.id;
        navigate(`/manage/edit/${savedDoc.id}`, { replace: true });
      }
    } catch {
      setSubmitError(t.manage.saveError);
      showToast(t.manage.saveError, 'info');
    } finally {
      submittingRef.current = false;
      setSavingDraft(false);
    }
  };

  // --- REQUEST PUBLISH (VALIDATES & OPENS CONFIRMATION MODAL) ---
  const handleRequestPublish = () => {
    if (busyUploads || savingDraft || publishing) return;

    setShowValidationFeedback(true);
    if (!readiness.canPublish) {
      const firstMissing = readiness.missingRequired[0];
      if (firstMissing) {
        setActiveSection(firstMissing.section);
        showToast(firstMissing.message, 'info');
      }
      return;
    }

    // Default to 'available' if publishing while status is still 'draft'
    if (form.status === 'draft') {
      setForm((prev) => ({ ...prev, status: 'available' }));
    }
    setPublishDialogOpen(true);
  };

  const handleConfirmPublish = async () => {
    if (!user || submittingRef.current || busyUploads) return;

    const targetStatus: ProductStatus =
      form.status === 'draft' ? 'available' : form.status;
    const candidate = buildCandidatePayload(targetStatus);

    submittingRef.current = true;
    setPublishing(true);
    setSubmitError(null);

    try {
      if (editingDoc) {
        await updateSoftwareItem(editingDoc, candidate);
        await refreshCatalog();
        showToast(t.manage.savedToast, 'success');
      } else {
        await createSoftwareItem(user, candidate);
        await refreshCatalog();
        showToast(t.manage.publishedToast, 'success');
      }

      setPublishDialogOpen(false);
      navigate('/manage');
    } catch {
      setSubmitError(t.manage.saveError);
      setPublishDialogOpen(false);
      showToast(t.manage.saveError, 'info');
    } finally {
      submittingRef.current = false;
      setPublishing(false);
    }
  };

  // Step navigation
  const currentStepIndex = STUDIO_SECTION_ORDER.indexOf(activeSection);
  const goToStep = (nextIndex: number) => {
    const clamped = Math.max(
      0,
      Math.min(STUDIO_SECTION_ORDER.length - 1, nextIndex)
    );
    setActiveSection(STUDIO_SECTION_ORDER[clamped]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- AUTH & LOADING GATES ---
  if (!authReady || loadingDoc) {
    return (
      <div className="mx-auto max-w-md py-16">
        <ClayCard className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <Loader2
            className="h-5 w-5 animate-spin text-[color:var(--mut)]"
            aria-hidden="true"
          />
          <p className="text-sm text-[color:var(--mut)]">
            {t.login.loadingAccount}
          </p>
        </ClayCard>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md py-12">
        <ClayCard className="p-8 text-center">
          <h1 className="text-lg font-bold text-[color:var(--tx)]">
            {t.manage.signInRequiredTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[color:var(--mut)]">
            {t.manage.signInRequiredBody}
          </p>
          <div className="mt-6">
            <Link to="/login">
              <ClayButton>{t.manage.signInAction}</ClayButton>
            </Link>
          </div>
        </ClayCard>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md py-12">
        <ClayCard className="p-8 text-center">
          <h1 className="text-lg font-bold text-[color:var(--tx)]">
            {t.manage.restrictedTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[color:var(--mut)]">
            {t.manage.restrictedBody}
          </p>
          <div className="mt-6">
            <Link to="/">
              <ClayButton variant="secondary">{t.manage.backToStore}</ClayButton>
            </Link>
          </div>
        </ClayCard>
      </div>
    );
  }

  if (notFoundError) {
    return (
      <div className="mx-auto max-w-md py-12">
        <ClayCard className="p-8 text-center">
          <h1 className="text-lg font-bold text-[color:var(--tx)]">
            {t.studio.notFoundApp}
          </h1>
          <div className="mt-6">
            <Link to="/manage">
              <ClayButton variant="secondary">{t.manage.backToList}</ClayButton>
            </Link>
          </div>
        </ClayCard>
      </div>
    );
  }

  const fieldErrors = showValidationFeedback ? readiness.validationErrors : {};

  return (
    <div className="w-full pb-10">
      {/* =====================================================================
          STUDIO PAGE HEADER
         ===================================================================== */}
      <StudioPanel elevated className="mb-5 px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Back Button, Compact Breadcrumb & Localized Studio Title */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => requestNavigate('/manage')}
              aria-label={t.studio.back}
              className="studio-btn-quiet flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-1 text-[11px] text-[color:var(--mut)]"
              >
                <button
                  type="button"
                  onClick={() => requestNavigate('/manage')}
                  className="transition hover:text-[color:var(--tx)] cursor-pointer"
                >
                  {t.studio.breadcrumbManage}
                </button>
                <ChevronRight className="h-3 w-3 opacity-55" aria-hidden="true" />
                <span className="font-semibold text-[color:var(--tx)]">
                  {editingDoc ? t.studio.breadcrumbEdit : t.studio.breadcrumbNew}
                </span>
              </nav>

              <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                <h1 className="name-shimmer text-lg font-bold sm:text-xl">
                  {lang === 'km' ? t.studio.khmerTitle : t.studio.title}
                </h1>
                {(editingDoc || form.name.trim()) && (
                  <span className="truncate text-xs font-semibold tabular-nums text-[color:var(--bronze)]">
                    · {form.name.trim() || editingDoc?.name} · v
                    {form.version.trim() || '1.0.0'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Status, Mobile Preview, Quiet Save Draft & Primary Publish */}
          <div className="flex flex-wrap items-center gap-2">
            <StudioStatusLabel
              status={form.status}
              label={statusText(form.status)}
            />

            <button
              type="button"
              onClick={() => setMobilePreviewOpen(true)}
              className="studio-btn-quiet inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold transition xl:hidden cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[color:var(--bronze)]" aria-hidden="true" />
              <span>{t.studio.preview.openPreviewBtn}</span>
            </button>

            <button
              type="button"
              disabled={savingDraft || publishing || busyUploads}
              onClick={() => void handleSaveDraft()}
              className="studio-btn-quiet inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-medium transition disabled:opacity-50 cursor-pointer"
            >
              {savingDraft ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
              )}
              <span>
                {savingDraft ? t.studio.savingDraft : t.studio.saveDraft}
              </span>
            </button>

            <button
              type="button"
              disabled={savingDraft || publishing || busyUploads}
              onClick={handleRequestPublish}
              className="studio-btn-champagne inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-bold disabled:opacity-50 cursor-pointer"
            >
              {publishing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {publishing
                  ? t.studio.publishing
                  : editingDoc
                    ? t.studio.updatePublished
                    : t.studio.publishApp}
              </span>
            </button>
          </div>
        </div>
      </StudioPanel>

      {/* Tablet / Mobile Horizontal Step Strip */}
      <StudioCompactStepStrip
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        readiness={readiness}
      />

      {/* =====================================================================
          THREE-COLUMN SPATIAL APPLICATION STUDIO WORKSPACE
         ===================================================================== */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[224px_minmax(0,1fr)] xl:grid-cols-[224px_minmax(0,1fr)_344px] xl:gap-5 2xl:grid-cols-[232px_minmax(0,1fr)_364px]">
        {/* LEFT PANEL — FLOATING GLASS SETUP NAVIGATION */}
        <StudioSetupNav
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          readiness={readiness}
        />

        {/* CENTER PANEL — SPACIOUS FROSTED APPLICATION WORKSPACE */}
        <div className="min-w-0">
          <StudioPanel className="p-5 sm:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -3 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                {/* SECTION 1 — GENERAL INFORMATION */}
                {activeSection === 'general' && (
                  <>
                    <StudioSectionHeading
                      stepNumber={1}
                      title={t.studio.sections.general.title}
                    />

                    {/* Prominent 3D Application Icon Studio */}
                    <IconStudio3D
                      iconValue={form.icon}
                      uploadState={iconUpload}
                      onSelectFile={(file) => void handleIconUpload(file)}
                      onSelectPreset={(presetId) => {
                        setForm((prev) => ({ ...prev, icon: presetId }));
                        setIconUpload(INITIAL_UPLOAD_STATE);
                      }}
                      onRemoveCustomIcon={handleRemoveCustomIcon}
                      onRetryUpload={() => {
                        if (iconUpload.lastFile) {
                          void handleIconUpload(iconUpload.lastFile);
                        }
                      }}
                    />

                    {/* Name & Short Tagline */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <ClayInput
                        label={t.manage.nameLabel}
                        type="text"
                        placeholder={t.manage.namePlaceholder}
                        value={form.name}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        maxLength={SOFTWARE_CONSTRAINTS.NAME_MAX}
                        error={fieldErrors.name}
                        required
                      />

                      <ClayInput
                        label={t.manage.taglineLabel}
                        type="text"
                        placeholder={t.manage.taglinePlaceholder}
                        value={form.tagline}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            tagline: e.target.value,
                          }))
                        }
                        maxLength={SOFTWARE_CONSTRAINTS.TAGLINE_MAX}
                      />
                    </div>

                    {/* Category Segmented Cards */}
                    <div className="space-y-2">
                      <span className="block text-xs font-semibold text-[color:var(--tx)]">
                        {t.manage.categoryLabel}
                      </span>
                      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {(
                          [
                            ['software', t.manage.catSoftware],
                            ['utilities', t.manage.catUtilities],
                            ['tools', t.manage.catTools],
                            ['games', t.manage.catGames],
                          ] as [ProductCategory, string][]
                        ).map(([catId, label]) => {
                          const active = form.category === catId;
                          return (
                            <button
                              key={catId}
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({ ...prev, category: catId }))
                              }
                              className={`min-h-[42px] rounded-xl border px-3 text-xs font-semibold transition active:scale-[0.99] cursor-pointer ${
                                active
                                  ? 'border-[color:var(--accent)]/45 bg-white/90 text-[color:var(--tx)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[color:var(--accent)]/32 dark:bg-white/[0.11] dark:text-[color:var(--accent)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                                  : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--mut)] hover:border-black/15 hover:text-[color:var(--tx)] dark:hover:border-white/20'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Detailed Description */}
                    <div>
                      <ClayTextarea
                        label={t.manage.descriptionLabel}
                        rows={4}
                        placeholder={t.manage.descriptionPlaceholder}
                        value={form.description}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        maxLength={SOFTWARE_CONSTRAINTS.DESCRIPTION_MAX}
                      />
                      {form.description.trim().length > 0 && (
                        <p className="mt-1 text-right text-[11px] tabular-nums text-[color:var(--mut)]">
                          {form.description.trim().length} /{' '}
                          {SOFTWARE_CONSTRAINTS.DESCRIPTION_MAX}
                        </p>
                      )}
                    </div>
                  </>
                )}

                {/* SECTION 2 — PRICING & PLATFORMS */}
                {activeSection === 'pricing' && (
                  <>
                    <StudioSectionHeading
                      stepNumber={2}
                      title={t.studio.sections.pricing.title}
                    />

                    {/* Supported Platforms (Selectable Vector Cards — Zero Emojis) */}
                    <div className="space-y-3.5">
                      <span className="block text-xs font-semibold text-[color:var(--tx)]">
                        {t.studio.pricing.platformsTitle}
                      </span>

                      {/* Desktop Platforms */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-semibold text-[color:var(--mut)]">
                          {t.studio.pricing.desktopGroup}
                        </span>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          {DESKTOP_PLATFORMS.map((platform) => {
                            const active = form.platforms.includes(platform);
                            return (
                              <button
                                key={platform}
                                type="button"
                                onClick={() => togglePlatform(platform)}
                                aria-pressed={active}
                                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition active:scale-[0.99] cursor-pointer ${
                                  active
                                    ? 'border-[color:var(--accent)]/50 bg-white/90 text-[color:var(--tx)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[color:var(--accent)]/35 dark:bg-white/[0.11] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                                    : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--mut)] hover:border-black/15 hover:text-[color:var(--tx)] dark:hover:border-white/20'
                                }`}
                              >
                                <span className="flex items-center gap-2.5">
                                  <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                                      active
                                        ? 'bg-[color:var(--ink)] text-[color:var(--ivory)] dark:bg-[color:var(--accent)]'
                                        : 'bg-white/70 text-[color:var(--mut)] dark:bg-white/[0.07]'
                                    }`}
                                  >
                                    <PlatformVectorIcon
                                      platform={platform}
                                      className="h-4 w-4"
                                    />
                                  </span>
                                  <span className="text-sm font-bold">
                                    {platform}
                                  </span>
                                </span>
                                {active && (
                                  <Check className="h-4 w-4 text-[color:var(--bronze)]" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Mobile Platforms */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-semibold text-[color:var(--mut)]">
                          {t.studio.pricing.mobileGroup}
                        </span>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {MOBILE_PLATFORMS.map((platform) => {
                            const active = form.platforms.includes(platform);
                            return (
                              <button
                                key={platform}
                                type="button"
                                onClick={() => togglePlatform(platform)}
                                aria-pressed={active}
                                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition active:scale-[0.99] cursor-pointer ${
                                  active
                                    ? 'border-[color:var(--accent)]/50 bg-white/90 text-[color:var(--tx)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[color:var(--accent)]/35 dark:bg-white/[0.11] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                                    : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--mut)] hover:border-black/15 hover:text-[color:var(--tx)] dark:hover:border-white/20'
                                }`}
                              >
                                <span className="flex items-center gap-2.5">
                                  <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                                      active
                                        ? 'bg-[color:var(--ink)] text-[color:var(--ivory)] dark:bg-[color:var(--accent)]'
                                        : 'bg-white/70 text-[color:var(--mut)] dark:bg-white/[0.07]'
                                    }`}
                                  >
                                    <PlatformVectorIcon
                                      platform={platform}
                                      className="h-4 w-4"
                                    />
                                  </span>
                                  <span className="text-sm font-bold">
                                    {platform}
                                  </span>
                                </span>
                                {active && (
                                  <Check className="h-4 w-4 text-[color:var(--bronze)]" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Web Platform */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-semibold text-[color:var(--mut)]">
                          {t.studio.pricing.webGroup}
                        </span>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          {WEB_PLATFORMS.map((platform) => {
                            const active = form.platforms.includes(platform);
                            return (
                              <button
                                key={platform}
                                type="button"
                                onClick={() => togglePlatform(platform)}
                                aria-pressed={active}
                                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition active:scale-[0.99] cursor-pointer ${
                                  active
                                    ? 'border-[color:var(--accent)]/50 bg-white/90 text-[color:var(--tx)] shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[color:var(--accent)]/35 dark:bg-white/[0.11] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                                    : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] text-[color:var(--mut)] hover:border-black/15 hover:text-[color:var(--tx)] dark:hover:border-white/20'
                                }`}
                              >
                                <span className="flex items-center gap-2.5">
                                  <span
                                    className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                                      active
                                        ? 'bg-[color:var(--ink)] text-[color:var(--ivory)] dark:bg-[color:var(--accent)]'
                                        : 'bg-white/70 text-[color:var(--mut)] dark:bg-white/[0.07]'
                                    }`}
                                  >
                                    <PlatformVectorIcon
                                      platform={platform}
                                      className="h-4 w-4"
                                    />
                                  </span>
                                  <span className="text-sm font-bold">
                                    {platform}
                                  </span>
                                </span>
                                {active && (
                                  <Check className="h-4 w-4 text-[color:var(--bronze)]" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {fieldErrors.platforms && (
                        <p
                          className="text-xs font-medium text-rose-600 dark:text-rose-400"
                          role="alert"
                        >
                          {fieldErrors.platforms}
                        </p>
                      )}
                    </div>

                    {/* Free vs Paid Toggle */}
                    <div className="space-y-3 border-t border-[color:var(--line)] pt-5">
                      <span className="block text-xs font-semibold text-[color:var(--tx)]">
                        {t.studio.pricing.pricingModeLabel}
                      </span>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setPriceText('0')}
                          className={`rounded-2xl border p-3.5 text-left transition active:scale-[0.99] cursor-pointer ${
                            parsedPrice === 0
                              ? 'border-[color:var(--accent)]/50 bg-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[color:var(--accent)]/35 dark:bg-white/[0.1] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                              : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] hover:bg-white/55 dark:hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[color:var(--tx)]">
                              {t.studio.pricing.freeOption}
                            </span>
                            {parsedPrice === 0 && (
                              <Check className="h-4 w-4 text-[color:var(--bronze)]" />
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[color:var(--mut)]">
                            {t.studio.pricing.freeHint}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (parsedPrice <= 0) setPriceText('19');
                          }}
                          className={`rounded-2xl border p-3.5 text-left transition active:scale-[0.99] cursor-pointer ${
                            parsedPrice > 0
                              ? 'border-[color:var(--accent)]/50 bg-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[color:var(--accent)]/35 dark:bg-white/[0.1] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                              : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] hover:bg-white/55 dark:hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-[color:var(--tx)]">
                              {t.studio.pricing.paidOption}
                            </span>
                            {parsedPrice > 0 && (
                              <Check className="h-4 w-4 text-[color:var(--bronze)]" />
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[color:var(--mut)]">
                            {t.studio.pricing.paidHint}
                          </p>
                        </button>
                      </div>
                    </div>

                    {/* Price, Version & Release Date */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="studio-price-input"
                          className="text-xs font-semibold text-[color:var(--tx)]"
                        >
                          {t.studio.pricing.priceInputLabel}
                        </label>
                        <div className="relative">
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[color:var(--mut)]"
                          >
                            $
                          </span>
                          <input
                            id="studio-price-input"
                            type="number"
                            min="0"
                            max={SOFTWARE_CONSTRAINTS.PRICE_MAX}
                            step="0.01"
                            value={priceText}
                            onChange={(e) => setPriceText(e.target.value)}
                            className="glass-input min-h-[44px] w-full py-2 pl-8 pr-3.5 text-sm tabular-nums text-[color:var(--tx)] focus:outline-none"
                          />
                        </div>
                        {fieldErrors.price && (
                          <p
                            className="text-xs font-medium text-rose-600 dark:text-rose-400"
                            role="alert"
                          >
                            {fieldErrors.price}
                          </p>
                        )}
                      </div>

                      <ClayInput
                        label={t.manage.versionLabel}
                        type="text"
                        placeholder="1.0.0"
                        value={form.version}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            version: e.target.value,
                            changelogVersion:
                              prev.changelogVersion === prev.version ||
                              !prev.changelogVersion
                                ? e.target.value
                                : prev.changelogVersion,
                          }))
                        }
                        maxLength={SOFTWARE_CONSTRAINTS.VERSION_MAX}
                        error={fieldErrors.version}
                        required
                      />

                      <ClayInput
                        label={t.manage.releaseDateLabel}
                        type="text"
                        placeholder="Dec 2026"
                        value={form.releaseDate}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            releaseDate: e.target.value,
                            changelogDate:
                              prev.changelogDate === prev.releaseDate ||
                              !prev.changelogDate
                                ? e.target.value
                                : prev.changelogDate,
                          }))
                        }
                        maxLength={SOFTWARE_CONSTRAINTS.RELEASE_DATE_MAX}
                      />
                    </div>
                  </>
                )}

                {/* SECTION 3 — INSTALLATION FILES */}
                {activeSection === 'installer' && (
                  <>
                    <StudioSectionHeading
                      stepNumber={3}
                      title={t.studio.sections.installer.title}
                    />

                    <StudioInstallerUpload
                      packageUrl={form.packageUrl}
                      packageFileName={form.packageFileName}
                      fileSize={form.fileSize}
                      sha256={form.sha256}
                      sha256Error={fieldErrors.sha256}
                      uploadState={packageUpload}
                      onSelectFile={(file) => void handlePackageUpload(file)}
                      onRemovePackage={handleRemovePackage}
                      onSha256Change={(value) =>
                        setForm((prev) => ({ ...prev, sha256: value }))
                      }
                      onTestDownload={() => {
                        if (!form.packageUrl) return;
                        void downloadAdminDraftPackage(
                          form.packageUrl,
                          form.packageFileName
                        ).catch(() => {
                          showToast(t.manage.saveError, 'info');
                        });
                      }}
                      onRetryUpload={() => {
                        if (packageUpload.lastFile) {
                          void handlePackageUpload(packageUpload.lastFile);
                        }
                      }}
                    />
                  </>
                )}

                {/* SECTION 4 — MEDIA GALLERY */}
                {activeSection === 'gallery' && (
                  <>
                    <StudioSectionHeading
                      stepNumber={4}
                      title={t.studio.sections.gallery.title}
                    />

                    <StudioMediaGallery
                      screenshots={form.screenshots}
                      uploadTasks={galleryTasks}
                      error={fieldErrors.screenshots}
                      onAddFiles={handleAddGalleryFiles}
                      onReplaceFile={handleReplaceGalleryFile}
                      onRetryTask={handleRetryGalleryTask}
                      onDismissTask={(taskId) =>
                        setGalleryTasks((prev) =>
                          prev.filter((item) => item.id !== taskId)
                        )
                      }
                      onReorder={handleReorderScreenshots}
                      onRemove={handleRemoveScreenshot}
                    />
                  </>
                )}

                {/* SECTION 5 — SYSTEM REQUIREMENTS */}
                {activeSection === 'requirements' && (
                  <>
                    <StudioSectionHeading
                      stepNumber={5}
                      title={t.studio.sections.requirements.title}
                      rightSlot={
                        <button
                          type="button"
                          disabled={
                            form.requirements.length >=
                            SOFTWARE_CONSTRAINTS.REQUIREMENTS_MAX
                          }
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              requirements: [...prev.requirements, ''],
                            }))
                          }
                          className="studio-btn-quiet inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition disabled:opacity-45 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.manage.addRequirement}</span>
                        </button>
                      }
                    />

                    <div className="space-y-2.5">
                      {form.requirements.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[color:var(--line)] p-6 text-center text-xs text-[color:var(--mut)]">
                          {t.studio.list.emptyRequirements}
                        </div>
                      ) : (
                        form.requirements.map((req, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 rounded-2xl border border-[color:var(--line)] bg-white/55 p-2 dark:bg-white/[0.03]"
                          >
                            <span className="w-7 text-center text-xs font-bold tabular-nums text-[color:var(--mut)]">
                              {idx + 1}
                            </span>
                            <input
                              type="text"
                              value={req}
                              onChange={(e) => {
                                const val = e.target.value;
                                setForm((prev) => {
                                  const next = [...prev.requirements];
                                  next[idx] = val;
                                  return { ...prev, requirements: next };
                                });
                              }}
                              placeholder={t.manage.requirementPlaceholder}
                              maxLength={SOFTWARE_CONSTRAINTS.REQUIREMENT_LEN_MAX}
                              className="glass-input min-h-[40px] flex-1 px-3.5 py-2 text-sm text-[color:var(--tx)] focus:outline-none"
                            />
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  moveListItem('requirements', idx, -1)
                                }
                                aria-label={t.studio.list.moveUp}
                                className="rounded-lg p-2 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === form.requirements.length - 1}
                                onClick={() =>
                                  moveListItem('requirements', idx, 1)
                                }
                                aria-label={t.studio.list.moveDown}
                                className="rounded-lg p-2 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((prev) => ({
                                    ...prev,
                                    requirements: prev.requirements.filter(
                                      (_, i) => i !== idx
                                    ),
                                  }))
                                }
                                aria-label={t.studio.list.removeItem}
                                className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                      <p className="text-right text-[11px] tabular-nums text-[color:var(--mut)]">
                        {form.requirements.length} /{' '}
                        {SOFTWARE_CONSTRAINTS.REQUIREMENTS_MAX}
                      </p>
                    </div>
                  </>
                )}

                {/* SECTION 6 — RELEASE NOTES */}
                {activeSection === 'changelog' && (
                  <>
                    <StudioSectionHeading
                      stepNumber={6}
                      title={t.studio.sections.changelog.title}
                      rightSlot={
                        <button
                          type="button"
                          disabled={
                            form.changelogNotes.length >=
                            SOFTWARE_CONSTRAINTS.CHANGELOG_NOTES_MAX
                          }
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              changelogNotes: [...prev.changelogNotes, ''],
                            }))
                          }
                          className="studio-btn-quiet inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition disabled:opacity-45 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.manage.addChangelogNote}</span>
                        </button>
                      }
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <ClayInput
                        label={t.manage.changelogVersionLabel}
                        type="text"
                        placeholder={form.version || '1.0.0'}
                        value={form.changelogVersion}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            changelogVersion: e.target.value,
                          }))
                        }
                        maxLength={SOFTWARE_CONSTRAINTS.VERSION_MAX}
                      />
                      <ClayInput
                        label={t.manage.changelogDateLabel}
                        type="text"
                        placeholder={form.releaseDate || 'Dec 2026'}
                        value={form.changelogDate}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            changelogDate: e.target.value,
                          }))
                        }
                        maxLength={SOFTWARE_CONSTRAINTS.RELEASE_DATE_MAX}
                      />
                    </div>

                    <div className="space-y-2.5">
                      <span className="block text-xs font-semibold text-[color:var(--tx)]">
                        {t.manage.changelogNotesLabel}
                      </span>

                      {form.changelogNotes.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-[color:var(--line)] p-6 text-center text-xs text-[color:var(--mut)]">
                          {t.studio.list.emptyChangelog}
                        </div>
                      ) : (
                        form.changelogNotes.map((note, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2 rounded-2xl border border-[color:var(--line)] bg-white/55 p-2 dark:bg-white/[0.03]"
                          >
                            <span className="w-7 text-center text-xs font-bold tabular-nums text-[color:var(--mut)]">
                              {idx + 1}
                            </span>
                            <input
                              type="text"
                              value={note}
                              onChange={(e) => {
                                const val = e.target.value;
                                setForm((prev) => {
                                  const next = [...prev.changelogNotes];
                                  next[idx] = val;
                                  return { ...prev, changelogNotes: next };
                                });
                              }}
                              placeholder={t.manage.changelogNotePlaceholder}
                              maxLength={
                                SOFTWARE_CONSTRAINTS.CHANGELOG_NOTE_LEN_MAX
                              }
                              className="glass-input min-h-[40px] flex-1 px-3.5 py-2 text-sm text-[color:var(--tx)] focus:outline-none"
                            />
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  moveListItem('changelogNotes', idx, -1)
                                }
                                aria-label={t.studio.list.moveUp}
                                className="rounded-lg p-2 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={
                                  idx === form.changelogNotes.length - 1
                                }
                                onClick={() =>
                                  moveListItem('changelogNotes', idx, 1)
                                }
                                aria-label={t.studio.list.moveDown}
                                className="rounded-lg p-2 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] disabled:opacity-30 cursor-pointer"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((prev) => ({
                                    ...prev,
                                    changelogNotes: prev.changelogNotes.filter(
                                      (_, i) => i !== idx
                                    ),
                                  }))
                                }
                                aria-label={t.studio.list.removeItem}
                                className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                      <p className="text-right text-[11px] tabular-nums text-[color:var(--mut)]">
                        {form.changelogNotes.length} /{' '}
                        {SOFTWARE_CONSTRAINTS.CHANGELOG_NOTES_MAX}
                      </p>
                    </div>
                  </>
                )}

                {/* SECTION 7 — REVIEW & PUBLISH */}
                {activeSection === 'review' && (
                  <>
                    <StudioSectionHeading
                      stepNumber={7}
                      title={t.studio.sections.review.title}
                    />

                    {/* Dynamic Readiness Banner */}
                    {readiness.missingRequired.length > 0 ? (
                      <div
                        role="alert"
                        className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4"
                      >
                        <div className="flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>{t.studio.review.missingTitle}</span>
                        </div>
                        <ul className="mt-2.5 space-y-2">
                          {readiness.missingRequired.map((item) => (
                            <li
                              key={`${item.section}-${item.field}`}
                              className="flex flex-wrap items-center justify-between gap-2 text-xs text-rose-700 dark:text-rose-300"
                            >
                              <span>{item.message}</span>
                              <button
                                type="button"
                                onClick={() => setActiveSection(item.section)}
                                className="rounded-lg bg-rose-600/15 px-2.5 py-1 font-semibold hover:bg-rose-600/25 cursor-pointer"
                              >
                                {t.studio.review.fixAction}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                        <div>
                          <p className="text-sm font-bold">
                            {t.studio.review.allReadyTitle}
                          </p>
                          <p className="mt-0.5 text-xs opacity-90">
                            {t.studio.review.allReadyBody}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Real Section Completion Checklist */}
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-bold text-[color:var(--tx)]">
                        {t.studio.review.readinessTitle} (
                        <span className="tabular-nums">
                          {readiness.completionPercent}%
                        </span>
                        )
                      </h3>
                      <div className="divide-y divide-[color:var(--line)] rounded-2xl border border-[color:var(--line)] bg-white/55 dark:bg-white/[0.03]">
                        {STUDIO_SECTION_ORDER.slice(0, 6).map((secId) => {
                          const secStatus = readiness.sections[secId];
                          const secCopy = t.studio.sections[secId];
                          return (
                            <div
                              key={secId}
                              className="flex items-center justify-between gap-3 px-4 py-3"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                {secStatus.hasError ? (
                                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
                                ) : secStatus.completed ? (
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <span className="h-4 w-4 shrink-0 rounded-full border border-[color:var(--line)]" />
                                )}
                                <span className="truncate text-xs font-semibold text-[color:var(--tx)]">
                                  {secCopy.title}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="text-xs tabular-nums text-[color:var(--mut)]">
                                  {secStatus.summary}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setActiveSection(secId)}
                                  className="text-xs font-semibold text-[color:var(--bronze)] hover:underline cursor-pointer"
                                >
                                  {t.manage.editAction}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Upload Confirmation & Summary */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-[color:var(--line)] bg-white/55 p-4 dark:bg-white/[0.03]">
                        <h3 className="text-xs font-bold text-[color:var(--tx)]">
                          {t.studio.review.uploadsTitle}
                        </h3>
                        <dl className="mt-3 space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[color:var(--mut)]">
                              {t.studio.review.iconUploadLabel}
                            </dt>
                            <dd className="font-semibold text-[color:var(--tx)]">
                              {isUploadedAssetUrl(form.icon)
                                ? t.studio.review.customUploaded
                                : t.studio.review.presetSelected}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[color:var(--mut)]">
                              {t.studio.review.packageUploadLabel}
                            </dt>
                            <dd className="font-semibold tabular-nums text-[color:var(--tx)]">
                              {form.packageUrl
                                ? `${t.studio.installer.statusConfirmed} (${form.fileSize})`
                                : t.manage.noFileAttached}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[color:var(--mut)]">
                              {t.studio.review.galleryUploadLabel}
                            </dt>
                            <dd className="font-semibold tabular-nums text-[color:var(--tx)]">
                              {form.screenshots.length} /{' '}
                              {SOFTWARE_CONSTRAINTS.SCREENSHOTS_MAX}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="rounded-2xl border border-[color:var(--line)] bg-white/55 p-4 dark:bg-white/[0.03]">
                        <h3 className="text-xs font-bold text-[color:var(--tx)]">
                          {t.studio.review.summaryTitle}
                        </h3>
                        <dl className="mt-3 space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[color:var(--mut)]">
                              {t.manage.nameLabel}
                            </dt>
                            <dd className="truncate font-semibold text-[color:var(--tx)]">
                              {form.name.trim() || '—'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[color:var(--mut)]">
                              {t.panel.osLabel}
                            </dt>
                            <dd className="truncate font-semibold text-[color:var(--tx)]">
                              {form.platforms.length > 0
                                ? formatPlatforms(form.platforms)
                                : '—'}
                            </dd>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <dt className="text-[color:var(--mut)]">
                              {t.panel.price} · {t.panel.version}
                            </dt>
                            <dd className="font-semibold tabular-nums text-[color:var(--tx)]">
                              {parsedPrice <= 0
                                ? t.panel.free
                                : `$${parsedPrice}`}{' '}
                              · v{form.version.trim() || '1.0.0'}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    {/* Publication Status Selector */}
                    <div className="space-y-3 border-t border-[color:var(--line)] pt-5">
                      <h3 className="text-xs font-bold text-[color:var(--tx)]">
                        {t.studio.review.publishStatusTitle}
                      </h3>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {(
                          [
                            [
                              'available',
                              t.manage.statusAvailable,
                              t.studio.review.statusAvailableDesc,
                            ],
                            [
                              'draft',
                              t.manage.statusDraft,
                              t.studio.review.statusDraftDesc,
                            ],
                            [
                              'coming-soon',
                              t.manage.statusComingSoon,
                              t.studio.review.statusComingSoonDesc,
                            ],
                          ] as [ProductStatus, string, string][]
                        ).map(([statusId, label, desc]) => {
                          const active = form.status === statusId;
                          return (
                            <button
                              key={statusId}
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  status: statusId,
                                }))
                              }
                              className={`rounded-2xl border p-3.5 text-left transition active:scale-[0.99] cursor-pointer ${
                                active
                                  ? 'border-[color:var(--accent)]/50 bg-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-[color:var(--accent)]/35 dark:bg-white/[0.1] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                                  : 'border-[color:var(--line)] bg-[color:var(--surface-soft)] hover:bg-white/55 dark:hover:bg-white/[0.06]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[color:var(--tx)]">
                                  {label}
                                </span>
                                {active && (
                                  <Check className="h-3.5 w-3.5 text-[color:var(--bronze)]" />
                                )}
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-[color:var(--mut)]">
                                {desc}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}

                {/* Global Submission Error */}
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </StudioPanel>

          {/* BOTTOM FLOATING GLASS ACTION DOCK */}
          <StudioActionDock
            activeSection={activeSection}
            isDirty={isDirty}
            isEditMode={Boolean(editingDoc)}
            savingDraft={savingDraft}
            publishing={publishing}
            busyUploads={busyUploads}
            onPrevious={() => goToStep(currentStepIndex - 1)}
            onNext={() => goToStep(currentStepIndex + 1)}
            onCancel={() => requestNavigate('/manage')}
            onSaveDraft={() => void handleSaveDraft()}
            onRequestPublish={handleRequestPublish}
          />
        </div>

        {/* RIGHT PANEL — FLOATING GLASS LIVE STORE PREVIEW (DESKTOP XL+) */}
        <aside className="hidden xl:block">
          <div className="sticky top-16">
            <StudioLivePreview form={form} parsedPrice={parsedPrice} />
          </div>
        </aside>
      </div>

      {/* Tablet / Mobile Live Preview Modal */}
      <ClayModal
        open={mobilePreviewOpen}
        onClose={() => setMobilePreviewOpen(false)}
        title={t.studio.preview.title}
        maxWidthClass="max-w-lg"
      >
        <StudioLivePreview
          form={form}
          parsedPrice={parsedPrice}
          className="border-0 shadow-none"
        />
      </ClayModal>

      {/* Unsaved Changes Protection Dialog */}
      <UnsavedChangesDialog
        open={unsavedDialogOpen}
        savingDraft={savingDraft}
        onStay={() => {
          setUnsavedDialogOpen(false);
          setPendingDestination(null);
        }}
        onSaveDraftAndLeave={() =>
          void handleSaveDraft(pendingDestination ?? '/manage')
        }
        onDiscardAndLeave={() => {
          const dest = pendingDestination ?? '/manage';
          setUnsavedDialogOpen(false);
          setPendingDestination(null);
          navigate(dest);
        }}
      />

      {/* Final Publish Confirmation Dialog */}
      <PublishConfirmDialog
        open={publishDialogOpen}
        isEditMode={Boolean(editingDoc)}
        publishing={publishing}
        form={form}
        parsedPrice={parsedPrice}
        statusLabel={statusText(
          form.status === 'draft' ? 'available' : form.status
        )}
        onClose={() => setPublishDialogOpen(false)}
        onConfirm={() => void handleConfirmPublish()}
      />
    </div>
  );
}
