import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Expand,
  GripVertical,
  ImagePlus,
  Loader2,
  RefreshCw,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { AppScreenshotPreview } from '../products/AppScreenshotPreview';
import {
  SOFTWARE_CONSTRAINTS,
  isUploadedAssetUrl,
} from '../../lib/softwareValidation';
import { useLanguageStore } from '../../store/languageStore';
import { getTranslations } from '../../i18n/translations';

export interface GalleryUploadTask {
  id: string;
  fileName: string;
  progress: number;
  status: 'uploading' | 'error';
  error: string | null;
  file: File;
  replaceIndex?: number;
}

interface StudioMediaGalleryProps {
  screenshots: string[];
  uploadTasks: GalleryUploadTask[];
  error?: string;
  onAddFiles: (files: File[]) => void;
  onReplaceFile: (index: number, file: File) => void;
  onRetryTask: (taskId: string) => void;
  onDismissTask: (taskId: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onRemove: (index: number) => void;
}

export function StudioMediaGallery({
  screenshots,
  uploadTasks,
  error,
  onAddFiles,
  onReplaceFile,
  onRetryTask,
  onDismissTask,
  onReorder,
  onRemove,
}: StudioMediaGalleryProps) {
  const lang = useLanguageStore((state) => state.lang);
  const t = getTranslations(lang);

  const multiInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceTargetIdx, setReplaceTargetIdx] = useState<number | null>(null);
  const [dropActive, setDropActive] = useState(false);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const canAddMore = screenshots.length < SOFTWARE_CONSTRAINTS.SCREENSHOTS_MAX;
  const activeUploadCount = uploadTasks.filter(
    (task) => task.status === 'uploading'
  ).length;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % screenshots.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + screenshots.length) % screenshots.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIdx, screenshots.length]);

  const handleMultiChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length > 0) onAddFiles(files);
  };

  const handleReplaceChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file && replaceTargetIdx !== null) {
      onReplaceFile(replaceTargetIdx, file);
    }
    setReplaceTargetIdx(null);
  };

  const handleZoneDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDropActive(false);
    // Ignore internal card drag-reordering drops on the outer upload dropzone
    if (draggedIdx !== null) return;
    const files = Array.from(e.dataTransfer.files ?? []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length > 0) onAddFiles(files);
  };

  return (
    <div className="space-y-5">
      <input
        ref={multiInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        onChange={handleMultiChange}
        className="hidden"
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleReplaceChange}
        className="hidden"
      />

      {/* Multi-file Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          if (draggedIdx !== null) return;
          e.preventDefault();
          setDropActive(true);
        }}
        onDragLeave={() => setDropActive(false)}
        onDrop={handleZoneDrop}
        className={`flex flex-col items-center justify-between gap-3 rounded-2xl border border-dashed p-4 transition sm:flex-row ${
          dropActive
            ? 'border-[color:var(--bronze)] bg-[color:var(--surface-soft)]'
            : 'border-[color:var(--line)] studio-well'
        }`}
      >
        <div className="flex items-center gap-3 text-left">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[color:var(--line)] bg-white/85 text-[color:var(--tx)] dark:bg-white/[0.08] dark:text-[#E9DFC8]">
            {activeUploadCount > 0 ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
            )}
          </div>
          <div>
            <p className="text-sm font-bold text-[color:var(--tx)]">
              {t.studio.gallery.dropTitle}
            </p>
            <p className="mt-0.5 text-xs text-[color:var(--mut)]">
              {t.studio.gallery.dropSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-bold tabular-nums text-[color:var(--mut)]">
            {screenshots.length} / {SOFTWARE_CONSTRAINTS.SCREENSHOTS_MAX}
          </span>
          <button
            type="button"
            disabled={!canAddMore}
            onClick={() => multiInputRef.current?.click()}
            className="studio-btn-quiet inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold transition disabled:opacity-45 cursor-pointer"
          >
            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.studio.gallery.browseImages}</span>
          </button>
        </div>
      </div>

      {/* Live Per-File Upload Queue & Errors */}
      {uploadTasks.length > 0 && (
        <div className="space-y-2">
          {uploadTasks.map((task) => (
            <div
              key={task.id}
              className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                task.status === 'error'
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                  : 'border-[color:var(--line)] bg-white/65 text-[color:var(--tx)] dark:bg-white/[0.04]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2 font-medium">
                  {task.status === 'uploading' ? (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                  ) : (
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="truncate">
                    {task.fileName}
                    {task.error ? ` — ${task.error}` : ''}
                  </span>
                </span>

                {task.status === 'uploading' ? (
                  <span className="font-bold tabular-nums">{task.progress}%</span>
                ) : (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onRetryTask(task.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-600/15 px-2 py-1 font-semibold hover:bg-rose-600/25 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>{t.studio.iconStudio.retryBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissTask(task.id)}
                      aria-label="Dismiss error"
                      className="rounded-lg p-1 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {task.status === 'uploading' && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#1A1815] transition-all duration-150 dark:bg-[#E9DFC8]"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </p>
      )}

      {/* Reorderable Screenshot Grid */}
      {screenshots.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {screenshots.map((shot, idx) => {
              const isDropTarget = dragOverIdx === idx && draggedIdx !== idx;
              return (
                <motion.div
                  key={`${shot}-${idx}`}
                  layout
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  draggable
                  onDragStart={() => setDraggedIdx(idx)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (draggedIdx !== null && draggedIdx !== idx) {
                      setDragOverIdx(idx);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverIdx === idx) setDragOverIdx(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedIdx !== null && draggedIdx !== idx) {
                      onReorder(draggedIdx, idx);
                    }
                    setDraggedIdx(null);
                    setDragOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDraggedIdx(null);
                    setDragOverIdx(null);
                  }}
                  className={`group relative overflow-hidden rounded-2xl border bg-white/70 transition dark:bg-white/[0.04] ${
                    isDropTarget
                      ? 'border-[color:var(--bronze)] ring-2 ring-[color:var(--bronze)]/30'
                      : 'border-[color:var(--line)]'
                  }`}
                >
                  {/* Image Container Preserving Original Aspect Ratio */}
                  <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-black/[0.03] dark:bg-black/35">
                    {isUploadedAssetUrl(shot) ? (
                      <img
                        src={shot}
                        alt={`Screenshot ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="h-full w-full overflow-hidden">
                        <AppScreenshotPreview screenshotId={shot} />
                      </div>
                    )}

                    {/* Quick Inspect Overlay Button */}
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      aria-label={t.studio.gallery.previewFullscreen}
                      className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-xl border border-white/25 bg-black/55 text-white opacity-0 backdrop-blur-md transition group-hover:opacity-100 focus:opacity-100 hover:bg-black/75 cursor-pointer"
                    >
                      <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Card Footer: Drag Handle, Index, Accessible Reorder, Replace, Remove */}
                  <div className="flex items-center justify-between gap-2 border-t border-[color:var(--line)] px-3 py-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold tabular-nums text-[color:var(--mut)]">
                      <GripVertical
                        className="h-3.5 w-3.5 cursor-grab opacity-65"
                        aria-hidden="true"
                      />
                      <span>#{idx + 1}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onReorder(idx, idx - 1)}
                        aria-label={`Move screenshot ${idx + 1} left`}
                        className="rounded-lg p-1.5 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === screenshots.length - 1}
                        onClick={() => onReorder(idx, idx + 1)}
                        aria-label={`Move screenshot ${idx + 1} right`}
                        className="rounded-lg p-1.5 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceTargetIdx(idx);
                          replaceInputRef.current?.click();
                        }}
                        aria-label={`${t.studio.gallery.replaceImage} ${idx + 1}`}
                        title={t.studio.gallery.replaceImage}
                        className="rounded-lg p-1.5 text-[color:var(--mut)] transition hover:bg-[color:var(--surface-soft)] hover:text-[color:var(--tx)] cursor-pointer"
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemove(idx)}
                        aria-label={`Remove screenshot ${idx + 1}`}
                        className="rounded-lg p-1.5 text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
      ) : (
        <div className="rounded-2xl border border-[color:var(--line)] bg-white/45 px-5 py-6 text-center text-xs text-[color:var(--mut)] dark:bg-white/[0.02]">
          {t.studio.gallery.emptyHint}
        </div>
      )}

      {/* Fullscreen Lightbox Preview Modal */}
      <AnimatePresence>
        {lightboxIdx !== null && screenshots[lightboxIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={t.studio.gallery.lightboxTitle}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md sm:p-8"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#121422]/95 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)]"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-white">
                <span className="text-xs font-semibold tabular-nums">
                  {t.studio.gallery.lightboxTitle} · #{lightboxIdx + 1} /{' '}
                  {screenshots.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIdx(null)}
                  aria-label={t.studio.gallery.closeLightbox}
                  className="rounded-lg p-1.5 text-white/75 transition hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative flex flex-1 items-center justify-center bg-black/40 p-4 sm:p-6">
                {isUploadedAssetUrl(screenshots[lightboxIdx]) ? (
                  <img
                    src={screenshots[lightboxIdx]}
                    alt={`Screenshot ${lightboxIdx + 1}`}
                    referrerPolicy="no-referrer"
                    className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
                  />
                ) : (
                  <div className="w-full max-w-3xl">
                    <AppScreenshotPreview
                      screenshotId={screenshots[lightboxIdx]}
                    />
                  </div>
                )}

                {screenshots.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx(
                          (lightboxIdx - 1 + screenshots.length) %
                            screenshots.length
                        )
                      }
                      aria-label="Previous screenshot"
                      className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:bg-black/80 cursor-pointer"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIdx((lightboxIdx + 1) % screenshots.length)
                      }
                      aria-label="Next screenshot"
                      className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white transition hover:bg-black/80 cursor-pointer"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
